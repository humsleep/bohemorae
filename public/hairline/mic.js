/**
 * Mic: a microphone on a boom stand, on a low stage riser, a round stool
 * beside it. The pointer is put on the riser's top plane, which never moves;
 * the boom swings toward it, clamped to a reach, and the mic head tilts down
 * the nearer it is. At rest the boom leans over the empty stool and the mic
 * points at its seat, which holds the bright edge; a pointer gives the bright
 * to the mic head. The slider is the reach, in degrees either side of front.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, rings, rrect, unproj,
  spring, stepS, disposer, mk, pointer, put, register, solid,
} = HL;

const RX = 92, RY = 80, RH = 7;                          // the riser
const SX = 30, SY = 24, PH = RH + 58;                     // the stand's foot, the boom's pivot height
const BL = 36, BK = 13;                                   // boom: front length, back length
/** The boom leans with the mic: level when the mic looks steeply down, raised when it looks out far. */
const BP = (t) => 2 + (t + 50) * 0.4;
const TX = 22, TY = 64, TH = RH + 28, TR = 12;            // the stool: centre, seat top, seat radius
// FRONT: the audience sits off the riser's right face, so "front" never points the boom down the camera's line.
const HR = 5.6, HD = 18.5, S = 1.95, FACE = RH + 40, FRONT = 10, V = [0.6124, 0.6124, 0.5];
const deg = (r) => (r * 180) / Math.PI;

const dir = (yaw, pitch) => [Math.cos(rad(pitch)) * Math.cos(rad(yaw)), Math.cos(rad(pitch)) * Math.sin(rad(yaw)), Math.sin(rad(pitch))];
const add = (p, d, s) => [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s];
const depth = (p) => p[0] * V[0] + p[1] * V[1] + p[2] * V[2];
/** A round footprint and its crease, with enough steps to stay round when large (rule 09). */
const disc = (x, y, R, b) => [rrect(x - R, y - R, x + R, y + R, R, 14), rrect(x - R + b, y - R + b, x + R - b, y + R - b, R - b, 14)];
/** n screen points round c at screen radius r. */
const round = (c, r, n = 20) => Array.from({ length: n }, (_, k) => [c[0] + r * Math.cos((k * 2 * Math.PI) / n), c[1] + r * Math.sin((k * 2 * Math.PI) / n)]);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, over = null;

  // Rest: the boom turned toward the stool, the mic aimed down at its seat.
  const RYAW = deg(Math.atan2(TY - SY, TX - SX)) - FRONT;
  const tilt0 = (d, h) => clamp(deg(Math.atan2(h - PH, d)), -50, -4);
  const RTILT = tilt0(Math.hypot(TX - SX, TY - SY) - BL, TH);

  const C = Cam(45, 0.5, S);
  const pts = [[0, 0, 0], [RX, RY, 0], [RX, 0, 0], [0, RY, 0], [SX, SY, PH + 8]];
  for (let r = -90; r <= 90; r += 15) for (const t of [-50, -4]) {
    const tip = add([SX, SY, PH], dir(FRONT + r, BP(t)), BL);
    pts.push(add(add(tip, dir(FRONT + r, t), HD), [0, 0, 1], HR + 1), add(add(tip, dir(FRONT + r, t), HD), [0, 0, 1], -HR - 1));
    pts.push(add([SX, SY, PH], dir(FRONT + r, BP(t)), -BK - 4));
  }
  fit(C, pts, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [rr, ri] = rings(0, 0, RX, RY, 10, 2.2);
  put(solid(g), prism(P, front, rr, ri, 0, RH));

  // The stand: a heavy round foot and a pole, which never move.
  const stand = mk("g", {}, g);
  put(solid(stand), prism(P, front, ...disc(SX, SY, 10, 1.6), RH, RH + 2.6));
  put(solid(stand), prism(P, front, ...disc(SX, SY, 1.5, 0.5), RH + 2.6, PH));

  // The stool: three legs, back to front, under a round seat.
  const stool = mk("g", {}, g);
  [225, 345, 105].map((a) => [TX + 7.5 * Math.cos(rad(a)), TY + 7.5 * Math.sin(rad(a))])
    .sort((a, b) => a[0] + a[1] - b[0] - b[1])
    .forEach(([x, y]) => put(solid(stool), prism(P, front, ...disc(x, y, 1.3, 0.4), RH, TH - 4)));
  const seat = solid(stool);
  put(seat, prism(P, front, ...disc(TX, TY, TR, 1.8), TH - 4, TH));

  // The arm: boom, counterweight, clutch knob, mic body and head; re-sorted by depth as it turns.
  const arm = mk("g", {}, g);
  const piece = (cls) => mk("path", { class: cls }, mk("g", {}, arm));
  const boom = piece("sil"), weight = piece("sil"), knob = piece("sil"), body = piece("sil"), head = piece("sil");
  const seam = mk("path", { class: "nf lo" }, head.parentNode);
  const band = mk("path", { class: "nf lo" }, weight.parentNode);
  const yaw = spring(RYAW), tl = spring(RTILT);
  let drawn = "", order = "", armFront = null;

  const cap = (a, b, ra, rb) => poly(hull(round(P(...a), ra * S).concat(round(P(...b), rb * S))));
  /** The visible half of a ring of radius r round centre c, square to axis d, on a ball of radius R centred at o. */
  function ring(c, d, r, o, R) {
    const u = Math.hypot(d[0], d[1]) > 0.1 ? [-d[1], d[0], 0] : [1, 0, 0], n = Math.hypot(...u);
    const e = [u[0] / n, u[1] / n, u[2] / n], f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
    const q = Array.from({ length: 33 }, (_, k) => { const a = (k * Math.PI) / 16; return add(add(c, e, r * Math.cos(a)), f, r * Math.sin(a)); });
    const vis = q.map((p) => depth(p) - depth(o) > -0.15 * R);
    let s = vis.findIndex((v, k) => v && !vis[(k + 31) % 32]);
    if (s < 0) return vis[0] ? poly(q.slice(0, 32).map((p) => P(...p))) : "";
    const out = [];
    for (let k = s; vis[k % 32] && out.length < 32; k++) out.push(P(...q[k % 32]));
    return open(out);
  }

  function draw() {
    const key = yaw.x.toFixed(2) + "," + tl.x.toFixed(2);
    if (key === drawn) return;
    drawn = key;
    const Q = [SX, SY, PH], db = dir(FRONT + yaw.x, BP(tl.x)), dm = dir(FRONT + yaw.x, tl.x);
    const tip = add(Q, db, BL), w0 = add(Q, db, -BK + 7), w1 = add(Q, db, -BK);
    const m0 = add(tip, dm, -2), m1 = add(tip, dm, HD - 4), hc = add(tip, dm, HD);
    boom.setAttribute("d", cap(add(Q, db, -BK + 1), tip, 1, 1));
    weight.setAttribute("d", cap(w0, w1, 3.4, 3.4));
    band.setAttribute("d", ring(add(w0, db, -2.2), db, 3.4, add(w0, db, -2.2), 3.4));
    knob.setAttribute("d", cap(Q, Q, 2.8, 2.8));
    body.setAttribute("d", cap(m0, m1, 1.6, 2.6));
    head.setAttribute("d", cap(hc, hc, HR, HR));
    seam.setAttribute("d", ring(add(hc, dm, -2.4), dm, Math.sqrt(HR * HR - 5.76), hc, HR));
    // paint order by depth: the knob always over the boom it clamps
    const ks = [[boom, depth(add(Q, db, (BL - BK) / 2))], [weight, depth(add(w0, db, -3.5))], [body, depth(add(tip, dm, 6))], [head, depth(hc)]];
    ks.push([knob, Math.max(ks[0][1], depth(Q)) + 0.1]);
    ks.sort((a, b) => a[1] - b[1]);
    const o = ks.map((k) => [boom, weight, knob, body, head].indexOf(k[0])).join("");
    if (o !== order) { order = o; ks.forEach((k) => arm.append(k[0].parentNode)); }
    const af = depth(hc) > depth([TX, TY, TH]);
    if (af !== armFront) { armFront = af; af ? stool.after(arm) : arm.after(stool); }
  }

  const B = register(stage, (dt) => {
    const m = stepS(yaw, dt) | stepS(tl, dt);
    draw();
    return !!m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (!over) {
      yaw.t = RYAW; tl.t = RTILT;
      read.textContent = "rest";
    } else {
      const dx = over[0] - SX, dy = over[1] - SY, d = Math.hypot(dx, dy);
      if (d > 3) {
        const rel = ((deg(Math.atan2(dy, dx)) - FRONT + 540) % 360) - 180;
        yaw.t = clamp(rel, -reach, reach);
        tl.t = tilt0(d - BL, FACE);
        read.textContent = Math.abs(rel) <= 20 ? "정면" : rel > 0 ? "객석 왼쪽" : "객석 오른쪽";
      }
    }
    seat.sil.classList.toggle("hi", !over);
    head.classList.toggle("hi", !!over);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], RH); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  retarget();

  return {
    set: (v) => { reach = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "mic",
  means: "붐 스탠드의 마이크가 다가오는 사람 쪽으로 몸을 돌리고 고개를 숙여, 객석 어디서든 말을 건넬 준비가 되어 있음을 보여 줍니다.",
  rules: [1, 3, 5, 8],
  range: [20, 55, 90],
  tour: [[120, 244], [255, 238], [299, 195], null],
  mount,
});
