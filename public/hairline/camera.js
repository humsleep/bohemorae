/**
 * Camera: a compact mirrorless camera on a tabletop tripod, turned a little
 * toward a bowl of rice on a cutting board. The pointer, read on a fixed plane
 * at the lens's height, sets the zoom by its distance to the camera: the
 * nearer, the further the three inner barrels slide out, one after another,
 * and the dashed field of view narrows onto the bowl. At rest the lens is half
 * out and its front glass is bright. The slider is the reach, in world units.
 *
 * The pattern: a continuous value on one spring, shown as stepped sections.
 */
const {
  Cam, circ, clamp, facing, fit, hull, lerp, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg,
  unproj, spring, stepS, mk, solid, put, place, flatDot, register, pointer, disposer,
} = HL;

const BX = 96, BY = 18, PHI = Math.atan2(BY, BX), cs = Math.cos(PHI), sn = Math.sin(PHI);
const ZL = 51, RAD = [15, 13.2, 11.4, 9.7], BASE = 10, VIS = 2.5, EXT = 15, RG = 6.8, REST = 0.34;
const LMAX = BASE + 3 * (VIS + EXT), STOPS = [24, 28, 35, 50, 70, 85];

/** Camera frame (u forward, v to its left) to world. */
const W = (u, v, z) => [u * cs - v * sn, u * sn + v * cs, z];
/** A ring drawn in the camera frame, turned toward the bowl. */
const turn = (ring) => ring.map((s) => ({ u: s.u * cs - s.v * sn, v: s.u * sn + s.v * cs, nu: s.nu * cs - s.nv * sn, nv: s.nu * sn + s.nv * cs }));
const box = (u0, v0, u1, v1, r, b) => [turn(rrect(u0, v0, u1, v1, r)), turn(rrect(u0 + b, v0 + b, u1 - b, v1 - b, r - b))];
const at = (ring, x, y) => ring.map((s) => ({ ...s, u: s.u + x, v: s.v + y }));

/** How far each section reaches along the lens axis at zoom z: the base is fixed, the three inner barrels slide out in turn. */
function spans(z) {
  const out = [];
  let u = 0;
  for (let k = 0; k < 4; k++) {
    const len = k === 0 ? BASE : VIS + EXT * clamp(z * 3 - (k - 1), 0, 1);
    out.push([u, u + len]);
    u += len;
  }
  return out;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = null;

  // Fitted with the lens all the way out, so the longest pose stays in the frame.
  const C = Cam(45, 0.5, 1.9);
  const feet = [195, 315, 75].map((a) => [Math.cos(rad(a)), Math.sin(rad(a))]);
  fit(C, [
    [54, -8, 0], [138, -8, 0], [138, 44, 0], [54, 44, 0], ...feet.map(([c, s]) => [30 * c, 30 * s, 0]),
    W(-8, -27, 74), W(-8, 25, 74), W(14, -27, 36), W(8, 25, 36), W(8 + LMAX, 12, ZL - 10), W(8 + LMAX, -8, ZL + 10),
  ], 200, 166);
  const P = proj(C), front = facing(C);

  // P is affine, so the lens's circles are one ellipse basis: A across, Bz up, D along the axis.
  const p0 = P(0, 0, 0), dif = (q) => [q[0] - p0[0], q[1] - p0[1]];
  const A = dif(P(-sn, cs, 0)), Bz = dif(P(0, 0, 1)), D = dif(P(cs, sn, 0)), det = A[0] * Bz[1] - Bz[0] * A[1];
  // The half of a front circle that faces back along the axis lies inside the barrel's outline: that half is the crease.
  const th = Math.atan2((A[0] * D[1] - A[1] * D[0]) / det, (Bz[1] * D[0] - Bz[0] * D[1]) / det) + Math.PI / 2;
  const ell = (c, r, t0 = 0, span = 2 * Math.PI, m = 32) => Array.from({ length: m + 1 }, (_, i) => {
    const t = t0 + (span * i) / m, a = Math.cos(t) * r, b = Math.sin(t) * r;
    return [c[0] + a * A[0] + b * Bz[0], c[1] + a * A[1] + b * Bz[1]];
  });
  const O = W(8, 2, ZL), Ps = (u) => P(O[0] + cs * u, O[1] + sn * u, ZL);

  const g = mk("g", {}, svg);
  // The board, with a hanging hole at its far end.
  const [br, bi] = rings(54, -8, 138, 44, 6, 1.6);
  put(solid(g), prism(P, front, br, bi, 0, 4));
  mk("path", { d: poly(ringAt(P, at(circ(3.2, 24), 129, 18), 4)), class: "nf lo" }, g);

  // The tripod: two legs behind the column, one in front of it, all under the body.
  const leg = ([c, s]) => seg(P(4 * c, 4 * s, 22), P(30 * c, 30 * s, 0));
  mk("path", { d: leg(feet[0]) + leg(feet[1]), class: "nf" }, g);
  put(solid(g), prism(P, front, circ(4.2, 32), circ(3, 32), 20, 36));
  mk("path", { d: leg(feet[2]), class: "nf" }, g);
  feet.forEach(([c, s]) => place(flatDot(g, C, 1.1, "dot off"), P(30 * c, 30 * s, 0)));

  // The body: grip first, the body over its back, then the viewfinder hump, which tapers.
  const [gr, gi] = box(-8, -27, 14, -15, 4, 1.2);
  put(solid(g), prism(P, front, gr, gi, 36, 66));
  const [bo, bn] = box(-8, -27, 8, 25, 5, 1.6);
  put(solid(g), prism(P, front, bo, bn, 36, 66));
  const foot = turn(rrect(-7, -9, 5, 9, 3)), top = turn(rrect(-6, -7, 2, 7, 2.5)), tin = turn(rrect(-4.8, -5.8, 0.8, 5.8, 1.3));
  put(solid(g), { sil: poly(hull(ringAt(P, foot, 66).concat(ringAt(P, top, 74)))), crease: open(ringAt(P, run(tin, front), 74)) });
  const shutter = W(9, -21, 66);
  mk("circle", { r: 1.3, cx: P(...shutter)[0], cy: P(...shutter)[1], class: "dot off" }, g);

  // The field of view, a dashed guide painted before the lens so the barrel covers where it starts.
  const fov = mk("path", { class: "nf dash" }, g);
  const secs = RAD.map(() => solid(g));
  const glass = mk("path", { class: "nf hi" }, g), inner = mk("path", { class: "nf lo" }, g);

  // The bowl, with its lip and a mound of rice, then chopsticks resting in front.
  const bowl = [[circ(8, 48), 4], [circ(15.5, 48), 12], [circ(17, 48), 20]].map(([r, z]) => ringAt(P, at(r, BX, BY), z));
  put(solid(g), { sil: poly(hull(bowl.flat())), crease: open(ringAt(P, run(at(circ(17, 48), BX, BY), front), 20)) });
  mk("path", { d: poly(ringAt(P, at(circ(15.6, 48), BX, BY), 20)), class: "nf lo" }, g);
  const rice = [0, 2, 4, 5.5, 6.5].flatMap((h) => ringAt(P, at(circ(14.6 * Math.sqrt(1 - (h / 7) ** 2), 32), BX, BY), 20 + h));
  mk("path", { d: poly(hull(rice)) }, g);
  mk("path", { d: seg(P(66, 35, 4.4), P(110, 41, 4.4)) + seg(P(66, 37.4, 4.4), P(110, 43.4, 4.4)), class: "nf" }, g);

  function drawLens(z) {
    const sp = spans(z);
    sp.forEach(([a, b], k) => {
      const ca = Ps(a), cb = Ps(b), r = RAD[k];
      put(secs[k], { sil: poly(hull(ell(ca, r).concat(ell(cb, r)))), crease: open(ell(cb, r, th, Math.PI)) });
    });
    const F = Ps(sp[3][1]), w = lerp(26, 7, z);
    glass.setAttribute("d", poly(ell(F, RG)));
    inner.setAttribute("d", poly(ell(F, RG * 0.55)));
    fov.setAttribute("d", seg(F, P(BX - sn * w, BY + cs * w, 4)) + seg(F, P(BX + sn * w, BY - cs * w, 4)));
  }

  const zs = spring(REST);
  let drawn = REST;
  drawLens(REST);
  const B = register(stage, (dt) => {
    const moving = stepS(zs, dt), z = clamp(zs.x, 0, 1);
    if (z !== drawn) { drawn = z; drawLens(z); }
    return moving;
  });
  bag.add(B.unregister);

  /** Zoom from the pointer's distance to the camera, read from the target so the bright section and the read-out never chase the spring. */
  function retarget() {
    let k = -1;
    if (over) {
      zs.t = clamp(1 - Math.max(0, Math.hypot(over[0], over[1]) - 12) / R, 0, 1);
      k = clamp(Math.ceil(zs.t * 3), 0, 3);
      read.textContent = STOPS[Math.round(zs.t * 5)] + "mm";
    } else { zs.t = REST; read.textContent = "rest"; }
    secs.forEach((s, i) => s.sil.classList.toggle("hi", i === k));
    glass.classList.toggle("hi", k < 0);
    B.wake();
  }
  read.textContent = "rest";

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], ZL); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "camera",
  means: "삼각대 위 카메라가 그릇을 겨눕니다. 포인터가 다가올수록 줌 렌즈가 마디마디 늘어나며 그릇을 당겨 찍습니다.",
  rules: [1, 5, 8, 9],
  range: [40, 70, 110],
  tour: [[230, 215], [170, 120], [135, 90], null],
  mount,
});
