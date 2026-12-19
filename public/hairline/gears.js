/**
 * Gears: three spur gears of different sizes, meshed flat on a machined base
 * plate, each on a short shaft with a raised hub. The pointer's angle round the
 * big gear's centre turns it; the two small gears it drives turn the other way
 * at the ratio of their teeth, so the teeth stay engaged. At rest the big
 * gear's punched timing mark sits bright in the mesh. The slider is the index
 * step, in degrees, that the big gear snaps to.
 *
 * The pattern: one continuous input (an angle) on a spring, read on a plane
 * that never moves; every other angle derives from it, so nothing can slip.
 */
const {
  Cam, circ, facing, fillet, fit, prism, proj, rad, rings, ringAt, unproj, spring, stepS,
  poly, seg, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const M = 3.6, T = 5, Z0 = 3, Z1 = Z0 + T, HUB = 2.5, SH = 3, PB = 5, REST = 30;
const N1 = 20, R1 = (M * N1) / 2;
// the big gear at the origin; each small one meshes with it at angle a (degrees)
const SPEC = [
  { n: N1, a: null, hub: 9 },
  { n: 10, a: REST, hub: 5.5 },
  { n: 14, a: 158, hub: 7 },
];

/** A gear's outline in its own frame: n trapezoid teeth, tips and roots rounded. */
function outline(n) {
  const R = (M * n) / 2, ra = R + M, rf = R - 1.25 * M, p = (2 * Math.PI) / n, pts = [], rs = [];
  for (let k = 0; k < n; k++) {
    for (const [r, h] of [[rf, -0.3], [ra, -0.16], [ra, 0.16], [rf, 0.3]]) {
      pts.push([r * Math.cos((k + h) * p), r * Math.sin((k + h) * p)]);
      rs.push(r === ra ? 0.9 : 1.1);
    }
  }
  return fillet(pts, rs, 2);
}

const ringC = (cx, cy, r) => circ(r, 36).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let step = value;

  const gears = SPEC.map((s) => {
    const R = (M * s.n) / 2, d = s.a === null ? 0 : R1 + R, q = s.n / N1;
    const cx = s.a === null ? 0 : d * Math.cos(rad(s.a)), cy = s.a === null ? 0 : d * Math.sin(rad(s.a));
    // phase so that at big angle a, a big tooth points at this gear and this gear shows it a gap
    const ph = s.a === null ? 0 : s.a + 180 + 180 / s.n + s.a / q;
    return { ...s, R, cx, cy, ratio: s.a === null ? 1 : -1 / q, ph, shape: outline(s.n), drawn: NaN };
  });
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const g of gears) {
    x0 = Math.min(x0, g.cx - g.R - M); x1 = Math.max(x1, g.cx + g.R + M);
    y0 = Math.min(y0, g.cy - g.R - M); y1 = Math.max(y1, g.cy + g.R + M);
  }
  x0 -= 9; y0 -= 9; x1 += 9; y1 += 9;

  const C = Cam(45, 0.5, 1.6);
  const top = Z1 + HUB + SH;
  fit(C, [[x0, y0, -PB], [x1, y1, -PB], [x1, y0, -PB], [x0, y1, -PB], [x0, y0, top], [x1, y0, top], [x0, y1, top]], 200, 166);
  const P = proj(C), front = facing(C);

  const root = mk("g", {}, svg);
  const [pr, pi] = rings(x0, y0, x1, y1, 10, 2.2);
  put(solid(root), prism(P, front, pr, pi, -PB, 0));
  // four mounting holes, counterbored into the plate's corners
  for (const [hx, hy] of [[x0 + 7, y0 + 7], [x1 - 7, y0 + 7], [x0 + 7, y1 - 7], [x1 - 7, y1 - 7]]) {
    mk("path", { d: poly(ringAt(P, ringC(hx, hy, 2.6), 0)), class: "nf" }, root);
    mk("path", { d: poly(ringAt(P, ringC(hx, hy, 1.4), 0)), class: "nf lo" }, root);
  }

  // back to front by the centre's x + y
  for (const g of gears.slice().sort((a, b) => a.cx + a.cy - (b.cx + b.cy))) {
    const grp = mk("g", {}, root);
    g.bot = mk("path", { class: "sil" }, grp);
    g.body = mk("path", { class: "fo" }, grp);
    g.sil = mk("path", { class: "sil nf" }, grp);
    g.cr = mk("path", { class: "lo nf" }, grp);
    if (g.a === null) g.holes = mk("path", { class: "nf" }, grp);
    put(solid(grp), prism(P, front, ringC(g.cx, g.cy, g.hub), ringC(g.cx, g.cy, g.hub - 1.2), Z1, Z1 + HUB));
    put(solid(grp), prism(P, front, ringC(g.cx, g.cy, 2.6), ringC(g.cx, g.cy, 1.7), Z1 + HUB, top));
    // paired timing marks: punched on the big gear's tooth and beside the gap it meets
    g.mark = g.a === REST ? flatDot(grp, C, 1.2, "dot m") : g.a === null ? flatDot(grp, C, 1.2, "dot") : null;
  }
  const big = gears[0];

  /** World points of gear g turned to th degrees. */
  function turned(g, th) {
    const c = Math.cos(rad(th)), s = Math.sin(rad(th));
    return g.shape.map(([u, v]) => [g.cx + u * c - v * s, g.cy + u * s + v * c]);
  }
  function drawGear(g, th) {
    if (th === g.drawn) return;
    g.drawn = th;
    const w = turned(g, th), at = (z) => w.map((q) => P(q[0], q[1], z));
    g.bot.setAttribute("d", poly(at(Z0)));
    g.body.setAttribute("d", [1, 2, 3, 4].map((i) => poly(at(Z0 + (T * i) / 4))).join(""));
    // the top edge: bright where it is the outline, dim where it turns down into a face we see
    const t = at(Z1);
    let sil = "", cr = "";
    for (let i = 0; i < w.length; i++) {
      const j = (i + 1) % w.length, a = w[i], b = w[j];
      const s = seg(t[i], t[j]);
      if (front({ nu: b[1] - a[1], nv: a[0] - b[0] })) cr += s; else sil += s;
    }
    g.sil.setAttribute("d", sil);
    g.cr.setAttribute("d", cr);
    if (g.holes) {
      let d = "";
      for (let k = 0; k < 4; k++) {
        const h = rad(th + 45 + 90 * k), r = (g.hub + g.R - 1.25 * M) / 2;
        d += poly(ringAt(P, ringC(g.cx + r * Math.cos(h), g.cy + r * Math.sin(h), 5.4), Z1));
      }
      g.holes.setAttribute("d", d);
    }
    if (g.mark) {
      const h = g.holes ? rad(th) : rad(th - 180 / g.n), r = g.holes ? g.R - 0.4 : g.R - 1.25 * M - 1.6;
      place(g.mark, P(g.cx + r * Math.cos(h), g.cy + r * Math.sin(h), Z1));
    }
  }

  const ang = spring(REST, { eps: 0.02 });
  function drawAll() {
    for (const g of gears) drawGear(g, g.ph + g.ratio * ang.x);
  }
  const B = register(stage, (dt) => {
    const m = stepS(ang, dt);
    drawAll();
    return m;
  });
  bag.add(B.unregister);

  let phi = null;
  function retarget() {
    // the nearest stop to where the pointer points, unwound next to the current target so it never spins the long way
    const s = phi === null ? REST : REST + Math.round((phi - REST) / step) * step;
    ang.t = s + 360 * Math.round((ang.t - s) / 360);
    const on = phi !== null;
    for (const el of [big.bot, big.sil]) el.classList.toggle("hi", on);
    big.mark.setAttribute("class", on ? "dot m" : "dot");
    read.textContent = on ? `큰 기어 ${(((s - REST) % 360) + 360) % 360}°` : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    // the plane of the gears' tops never moves, so the angle read from it cannot flicker
    move: (p) => {
      const [x, y] = unproj(C, p[0], p[1], Z1);
      if (Math.hypot(x - big.cx, y - big.cy) < 4) return;
      phi = (Math.atan2(y - big.cy, x - big.cx) * 180) / Math.PI;
      retarget();
    },
    leave: () => { phi = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  drawAll();

  return {
    set: (v) => { step = v; if (phi !== null) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "gears",
  means: "맞물린 기어 세 개 가운데 큰 기어를 포인터로 돌리면, 작은 기어 둘이 잇수 비율대로 반대로 돌아갑니다.",
  rules: [1, 5, 6, 8, 9],
  range: [1, 15, 45],
  tour: [[179, 157], [244, 149], [189, 176], null],
  mount,
});
