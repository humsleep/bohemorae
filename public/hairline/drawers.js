/**
 * Drawers: a three-drawer filing cabinet. The drawer under the pointer slides
 * out on the 700ms lift curve and shows the hanging folders inside it, their
 * tabs staggered; the other drawers shut, staggered outwards from it. At rest
 * the middle drawer stands open a crack and its pull is the bright mark. Each
 * drawer's label card holds one, two or three dots. The slider is how far a
 * drawer comes out, in world units.
 *
 * The pattern: discrete items, as Riffle. The hit test reads the cabinet's
 * front face, which never moves, so a drawer sliding out from under the
 * pointer cannot change the choice.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, prism, proj, rings, ringAt, rrect, run,
  tdone, tset, tval, tween, disposer, mk, place, pointer, put, reflect, register, solid,
} = HL;

const W = 52, D = 60, PL = 5, DH = 30, H = PL + 3 * DH + 3, FT = 2.4, CRACK = 9;
const BX0 = 7, BX1 = W - 7, WT = 1.6, DEPTH = 46, NF = 6, FG = 6.4, TW = 11, TH = 4.5, TABS = [11, 21, 31];
const NAMES = ["종합소득세", "부가세 신고", "장부"]; // bottom to top

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** A hanging folder's outline in its own (x, z) plane: a body, a top bar that hooks over the rails, a tab at t0. */
function folder(z0, zt, t0) {
  const xl = BX0 + WT + 1.4, xr = BX1 - WT - 1.4, XL = BX0 + WT + 0.2, XR = BX1 - WT - 0.2, b0 = zt - 1, b1 = zt + 1.2;
  return fillet(
    [[xl, z0 + 2], [xr, z0 + 2], [xr, b0], [XR, b0], [XR, b1], [t0 + TW, b1], [t0 + TW, b1 + TH], [t0, b1 + TH], [t0, b1], [XL, b1], [XL, b0], [xl, b0]],
    [1.5, 1.5, 0.5, 0.5, 0.5, 0.8, 1.6, 1.6, 0.8, 0.5, 0.5, 0.5],
  );
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let out = value;

  // Fitted to the cabinet with a drawer at its furthest, so nothing leaves the frame in any pose.
  const C = Cam(45, 0.5, 1.92), YM = D + 50 + FT;
  fit(C, [[0, 0, -10], [W, 0, 0], [W, D, -10], [0, D, 0], [0, 0, H], [0, YM, PL + 3 * DH], [W, YM, PL], [0, YM, PL]], 200, 166);
  const P = proj(C), front = facing(C);
  const at = (y) => (x, z) => P(x, y, z);
  const plate = (y, pts) => poly(pts.map(([x, z]) => at(y)(x, z)));
  const xz = (ring) => ring.map((q) => [q.u, q.v]);

  const g = mk("g", {}, svg);
  const [cr, ci] = rings(0, 0, W, D, 4, 1.6);
  reflect(svg, g, P, front, cr, 0, 14);
  put(solid(g), prism(P, front, cr, ci, 0, H));
  // the openings the drawers slide out of; a shut drawer's front covers its own
  for (let i = 0; i < 3; i++) mk("path", { d: plate(D, xz(rrect(6, PL + i * DH + 3, W - 6, PL + (i + 1) * DH - 3, 2, 4))), class: "nf lo" }, g);

  const drawers = [];
  for (let i = 0; i < 3; i++) {
    const zb = PL + i * DH, zt = zb + DH, z0 = zb + 4, z1 = zt - 8;
    const grp = mk("g", {}, g), el = (cls) => mk("path", { class: cls }, grp);
    const far = [el("sil"), el("nf")];
    const folders = [];
    for (let k = NF - 1; k >= 0; k--) folders.push({ k, shape: folder(z0, z1, TABS[(k + i) % 3]), back: el("lo"), face: el("") });
    const near = [el("fo"), el("nf lo"), el("nf"), el("nf sil")];
    const panel = fillet([[3, zb + 0.8], [W - 3, zb + 0.8], [W - 3, zt - 0.8], [3, zt - 0.8]], [2.5, 2.5, 2.5, 2.5]);
    const pBack = el("lo"), pFace = el("sil");
    const pull = xz(rrect(W / 2 - 8, zb + 10, W / 2 + 8, zb + 15, 2.5, 4)), grip = xz(rrect(W / 2 - 6.6, zb + 11.3, W / 2 + 6.6, zb + 13.7, 1.2, 4));
    const card = xz(rrect(W / 2 - 7, zb + 18.5, W / 2 + 7, zb + 24.5, 1.2, 4));
    const hPull = el("nf"), hGrip = el("nf lo"), hCard = el("nf lo");
    // the drawer's place, counted in dots on its label card: one at the top, three at the bottom
    const dots = [];
    for (let k = 0; k < 3 - i; k++) dots.push(mk("circle", { r: 1.05, class: "dot off" }, grp));
    const rest = i === 1 ? CRACK : 0;
    drawers.push({ i, zb, z0, z1, far, folders, near, panel, pBack, pFace, pull, grip, card, hPull, hGrip, hCard, dots, rest, s: tween(rest), drawn: NaN });
  }

  function draw(dr, s) {
    if (s === dr.drawn) return;
    dr.drawn = s;
    const yf = D + s, show = s > 2.5;
    const set = (node, d) => node.setAttribute("d", d);
    if (show) {
      const [outer, inner] = rings(BX0, Math.max(D - 2, yf - DEPTH), BX1, yf, 3, WT);
      set(dr.far[0], poly(hull(ringAt(P, outer, dr.z0).concat(ringAt(P, outer, dr.z1)))));
      set(dr.far[1], poly(ringAt(P, inner, dr.z1)));
      const iF = LR(ringAt(P, run(inner, front), dr.z1)), oT = LR(ringAt(P, run(outer, front), dr.z1)), oB = LR(ringAt(P, run(outer, front), dr.z0));
      [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), open(oT), open(iF), open([oT[0], ...oB, oT[oT.length - 1]])].forEach((d, n) => set(dr.near[n], d));
    } else [...dr.far, ...dr.near].forEach((n) => set(n, ""));
    // only the folders already past the cabinet's face are drawn; the rest are still inside it
    for (const f of dr.folders) {
      const y = yf - 4 - f.k * FG, vis = show && y > D + 1;
      set(f.back, vis ? plate(y - 0.9, f.shape) : "");
      set(f.face, vis ? plate(y, f.shape) : "");
    }
    set(dr.pBack, plate(yf, dr.panel));
    set(dr.pFace, plate(yf + FT, dr.panel));
    set(dr.hPull, plate(yf + FT, dr.pull));
    set(dr.hGrip, plate(yf + FT, dr.grip));
    set(dr.hCard, plate(yf + FT, dr.card));
    dr.dots.forEach((c, k) => place(c, P(W / 2 + (k - (dr.dots.length - 1) / 2) * 3.4, yf + FT, dr.zb + 21.5)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const dr of drawers) { draw(dr, tval(dr.s, now)); if (!tdone(dr.s, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the pointer read on the cabinet's front face at rest, in its own (x, z) coordinates. It never moves.
  const o = P(0, D, 0), ex = P(1, D, 0), ez = P(0, D, 1);
  const a1 = [ex[0] - o[0], ex[1] - o[1]], a2 = [ez[0] - o[0], ez[1] - o[1]], det = a1[0] * a2[1] - a1[1] * a2[0];
  function hit([sx, sy]) {
    const qx = sx - o[0], qy = sy - o[1];
    const x = (qx * a2[1] - qy * a2[0]) / det, z = (a1[0] * qy - a1[1] * qx) / det;
    if (x < -3 || x > W + 3 || z < PL || z >= PL + 3 * DH) return -1;
    return clamp(Math.floor((z - PL) / DH), 0, 2);
  }

  let act = -1;
  function mark(a) {
    drawers.forEach((dr, i) => {
      dr.pFace.classList.toggle("hi", i === a);
      dr.hPull.classList.toggle("hi", a < 0 ? i === 1 : i === a);
      dr.dots.forEach((c) => c.classList.toggle("m", i === a));
    });
  }
  /** Pulls drawer a out (-1 puts the cabinet back at rest). The others shut, staggered outwards from it. */
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : 1;
    act = a;
    drawers.forEach((dr, i) => tset(dr.s, a < 0 ? dr.rest : i === a ? out : 0, now, Math.abs(i - from) * 45));
    mark(a);
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }
  mark(-1);
  read.textContent = "rest";

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { out = v; setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "drawers",
  means: "세 칸짜리 서류 캐비닛: 포인터가 닿은 서랍이 미끄러져 나와 안에 걸린 서류철을 보여 주고, 나머지 서랍은 닫힙니다.",
  rules: [1, 2, 5, 9, 10],
  range: [26, 38, 50],
  tour: [[203, 125], [203, 225], [203, 175], null],
  mount,
});
