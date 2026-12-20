/**
 * Lamp: an articulated desk lamp on a desk, beside a parcel ready to ship.
 * The pointer is projected onto the desk. Near the lamp, the arm lifts, the
 * shade swings to aim at the pointer and the light comes on: a cone and a pool
 * outlined on the desk, dim when faint, bright when on. At rest the lamp is
 * off, its shade bowed over the parcel, whose edge is the one bright mark.
 * The slider is the lamp's reach, in desk units.
 *
 * The pattern: a continuous field, with one object answering. Springs for the
 * aim and the light, a falloff with a floor, and a hit test on the desk plane.
 */
const {
  Cam, clamp, facing, fit, hull, lerp, open, poly, prism, proj, rings, unproj,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const BASE = [28, 78], PH = 26, PC = [99, 46], L1 = 55, L2 = 50, ZS = 9;

const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The lamp's pose for an aim point on the desk and a light share: shoulder, elbow, head and the shade's axis. */
function pose(tx, ty, on) {
  const dx = tx - BASE[0], dy = ty - BASE[1], dist = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / dist, uy = dy / dist;
  const r = clamp(dist * 0.8, 46, 64), zh = lerp(50, 82, on);
  const D = Math.hypot(r, zh - ZS), a = Math.atan2(zh - ZS, r);
  const b = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const er = L1 * Math.cos(a + b), ez = ZS + L1 * Math.sin(a + b);
  const H = [BASE[0] + ux * r, BASE[1] + uy * r, zh];
  return {
    S: [BASE[0], BASE[1], ZS], E: [BASE[0] + ux * er, BASE[1] + uy * er, ez], H,
    d: norm([tx - H[0], ty - H[1], lerp(PH, 0, on) - H[2]]),
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.6);
  fit(C, [[0, 0, -5], [140, 0, -5], [0, 110, -5], [140, 110, -5], [28, 78, 96], [90, 40, 96]], 200, 166);
  const P = proj(C), front = facing(C);
  // The direction toward the camera: the world direction P flattens to a point.
  const O = P(0, 0, 0), cx = P(1, 0, 0), cy = P(0, 1, 0), cz = P(0, 0, 1);
  let V = norm(cross([cx[0] - O[0], cy[0] - O[0], cz[0] - O[0]], [cx[1] - O[1], cy[1] - O[1], cz[1] - O[1]]));
  if (V[2] < 0) V = V.map((v) => -v);
  let R = value, over = null;

  /** A rod between two world points: the hull of two screen circles of its radius. */
  const rod = (a, b, r) => {
    const A = P(...a), B = P(...b), s = r * C.S, pts = [];
    for (let k = 0; k < 12; k++) {
      const c = Math.cos(k * Math.PI / 6) * s, n = Math.sin(k * Math.PI / 6) * s;
      pts.push([A[0] + c, A[1] + n], [B[0] + c, B[1] + n]);
    }
    return poly(hull(pts));
  };
  /** n + 1 screen points round a circle of radius rr about c, square to the axis d, from t0 over span. */
  const circle = (c, d, rr, n, t0 = 0, span = 2 * Math.PI) => {
    let u = cross(d, [0, 0, 1]);
    u = Math.hypot(...u) < 1e-3 ? [1, 0, 0] : norm(u);
    const v = cross(d, u), out = [];
    for (let k = 0; k <= n; k++) { const t = t0 + (span * k) / n; out.push(P(...add(add(c, u, rr * Math.cos(t)), v, rr * Math.sin(t)))); }
    return { out, u, v };
  };

  const g = mk("g", {}, svg);
  const [dr, di] = rings(0, 0, 140, 110, 8, 2.2);
  put(solid(g), prism(P, front, dr, di, -5, 0));
  const light = mk("path", { class: "nf lo dash" }, g);
  const parcel = solid(g);
  const [pr, pi] = rings(80, 30, 118, 62, 3, 1.4);
  put(parcel, prism(P, front, pr, pi, 0, PH));
  mk("path", { class: "nf lo", d: open([P(82, 46, PH), P(118, 46, PH), P(118, 46, 3)]) }, parcel.g);

  const lamp = mk("g", {}, g);
  const [br, bi] = rings(BASE[0] - 11, BASE[1] - 11, BASE[0] + 11, BASE[1] + 11, 11, 1.6);
  put(solid(lamp), prism(P, front, br, bi, 0, 5));
  mk("path", { class: "sil", d: rod([BASE[0], BASE[1], 5], [BASE[0], BASE[1], ZS], 2.4) }, lamp);
  const lower = mk("path", { class: "sil" }, lamp);
  const upper = mk("g", {}, lamp), upRod = mk("path", { class: "sil" }, upper), knob = mk("path", { class: "sil" }, upper);
  const shade = solid(lamp);
  let order = "", drawn = "", lightCls = "";

  const tx = spring(PC[0]), ty = spring(PC[1]), on = spring(0, { eps: 0.002 });

  function draw() {
    const o = clamp(on.x, 0, 1), key = `${tx.x.toFixed(2)} ${ty.x.toFixed(2)} ${o.toFixed(3)}`;
    if (key === drawn) return;
    drawn = key;
    const { S, E, H, d } = pose(tx.x, ty.x, o);
    lower.setAttribute("d", rod(S, E, 1.8));
    upRod.setAttribute("d", rod(E, H, 1.8));
    knob.setAttribute("d", rod(E, E, 3.2));
    const lip = add(H, d, 20), rim = circle(lip, d, 14, 24).out;
    const t0 = Math.atan2(dot(circle(H, d, 1, 1).v, V), dot(circle(H, d, 1, 1).u, V));
    put(shade, {
      sil: poly(hull(circle(H, d, 4.5, 12).out.concat(circle(add(H, d, 3), d, 5, 12).out, rim))),
      // The open rim shows only when it faces the viewer; otherwise a band round the near side.
      crease: dot(d, V) > 0.15 ? poly(rim) : open(circle(add(H, d, 15), d, 11.3, 12, t0 - Math.PI / 2, Math.PI).out),
    });
    // Paint the arms and the shade far to near, moving groups only when the order changes.
    const parts = [[lower, dot(add(S, E), V)], [upper, dot(add(E, H), V)], [shade.g, 2 * dot(add(H, d, 10), V)]].sort((a, b) => a[1] - b[1]);
    const ord = parts.map((p) => (p[0] === lower ? "l" : p[0] === upper ? "u" : "s")).join("");
    if (ord !== order) { order = ord; parts.forEach((p) => lamp.appendChild(p[0])); }

    const cls = o >= 0.5 ? "nf hi" : o >= 0.25 ? "nf dash" : "nf lo dash";
    if (cls !== lightCls) { lightCls = cls; light.setAttribute("class", cls); }
    parcel.sil.classList.toggle("hi", o < 0.5);
    if (o < 0.06) { light.setAttribute("d", ""); return; }
    const rp = 14 + 10 * o, pool = [];
    for (let k = 0; k < 32; k++) pool.push(P(tx.x + rp * Math.cos((k * Math.PI) / 16), ty.x + rp * Math.sin((k * Math.PI) / 16), 0));
    light.setAttribute("d", poly(hull(rim.concat(pool))) + " " + poly(pool));
  }

  const B = register(stage, (dt) => {
    const m = [tx, ty, on].map((s) => stepS(s, dt)).some(Boolean);
    draw();
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (!over) {
      tx.t = PC[0]; ty.t = PC[1]; on.t = 0;
      read.textContent = "rest";
    } else {
      const q = [clamp(over[0], 6, 134), clamp(over[1], 6, 104)];
      const o = clamp(1.15 - Math.hypot(q[0] - BASE[0], q[1] - BASE[1]) / R, 0, 1), w = clamp(o * 1.6, 0, 1);
      // The lamp turns only over the desk in front of it, and never aims at its own foot.
      const an = clamp(Math.atan2(q[1] - BASE[1], q[0] - BASE[0]), -1.4, 1.05), ds = Math.max(44, Math.hypot(q[0] - BASE[0], q[1] - BASE[1]));
      const ax = clamp(BASE[0] + ds * Math.cos(an), 6, 134), ay = clamp(BASE[1] + ds * Math.sin(an), 6, 104);
      tx.t = lerp(PC[0], ax, w); ty.t = lerp(PC[1], ay, w); on.t = o;
      const pct = Math.round(o * 10) * 10;
      read.textContent = pct > 0 ? `불 켜짐 ${pct}%` : "불 꺼짐";
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "lamp",
  means: "퇴근 후 책상 위 스탠드가 손이 다가오면 고개를 들어 불을 켜고, 포장해 둔 상품 상자 곁을 그쪽으로 비춥니다.",
  rules: [1, 3, 4, 5, 6],
  range: [90, 140, 200],
  tour: [[132, 210], [243, 190], [307, 208], null],
  mount,
});
