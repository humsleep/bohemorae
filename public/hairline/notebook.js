/**
 * Notebook: an open spiral-bound workbook on a desk, a pencil beside it. The
 * pointer is put on the ground; past the right page's edge the top sheet
 * lifts, and the further the pointer crosses towards the left, the further it
 * turns over the coils, its corner leading. At rest that corner is already
 * up. The slider is the sweep: how far a hand crosses for a whole turn.
 *
 * The pattern: a continuous position. One spring on the turn, a hit test on
 * the ground plane, which never moves, and a rest that already curls.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, lerp, open, poly, prism, proj, rad, rings, ringAt, run, unproj,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const W = 64, L = 88, U0 = 3, CV = 1.4, TL = 3.6, TR = 6.4, ZC = 5, CR = 4.6, NC = 11, REST = 16;
const E = [W + 12, 10], Q = [W + 34, 78], PR = 3.2; // the pencil: eraser end and point, on the desk

/** Closed outline points, cut so no edge is longer than `step`: a long edge must bend with the page. */
function dense(pts, step) {
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  });
  return out;
}
const line = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, k) => [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);

// A page in its own (u, v): u from the spine, v along it. A squared box for working, then three ruled lines.
const SHEET = dense(fillet([[U0, 0], [W, 0], [W, L], [U0, L]], [1, 2.6, 2.6, 1]), 6);
const MARKS = [];
for (let u = U0 + 7; u <= W - 5; u += 7.5) MARKS.push(line([u, 8], [u, 45.5]));
for (let v = 8; v <= 46; v += 7.5) MARKS.push(line([U0 + 7, v], [W - 6.5, v]));
for (const v of [58, 68, 78]) MARKS.push(line([U0 + 7, v], [W - 6.5, v]));

/** The pencil, lying along E → Q: one hull for its silhouette, and the seams a pencil has as marks. */
function pencil(P) {
  const dx = Q[0] - E[0], dy = Q[1] - E[1], len = Math.hypot(dx, dy), d = [dx / len, dy / len], n = [-d[1], d[0]];
  const phi = Math.atan2(0.5, 0.612 * (n[0] + n[1])); // the ring angle that faces the camera most
  const at = (s, r, t) => P(E[0] + d[0] * s + r * Math.cos(t) * n[0], E[1] + d[1] * s + r * Math.cos(t) * n[1], PR + r * Math.sin(t));
  const ring = (s, r, t0 = 0, t1 = 2 * Math.PI) => Array.from({ length: 17 }, (_, k) => at(s, r, lerp(t0, t1, k / 16)));
  const arc = (s, r) => open(ring(s, r, phi - Math.PI / 2, phi + Math.PI / 2));
  const B = len - 13, side = (t) => open([at(10, PR, t), at(B, PR, t)]);
  return {
    sil: poly(hull([...ring(0, PR), ...ring(B, PR), P(Q[0], Q[1], PR)])),
    seams: arc(5, PR) + arc(10, PR) + arc(B, PR) + side(phi - rad(30)) + side(phi + rad(30)),
    lead: arc(len - 4, PR * 4 / 13),
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let sweep = value, over = null, drawn = NaN;

  // Fitted with the sheet standing upright on the spine, its tallest pose.
  const C = Cam(45, 0.5, 1.85);
  fit(C, [[-W - 3, -3, 0], [W + 3, L + 3, 0], [-W - 3, L + 3, 0], [W + 3, -3, 0], [0, 0, TR + W], [0, L, TR + W], [Q[0], Q[1], 0]], 200, 166);
  const P = proj(C), front = facing(C);

  /** A page point at turn p: the spine side lags at 180·p², the near outer corner leads from REST to 180. */
  function sheet(u, v, p) {
    const w = ((u - U0) / (W - U0)) ** 1.5 * (0.35 + 0.65 * v / L);
    const th = rad(lerp(180 * p * p, lerp(REST, 180, p), w)), z = lerp(TR, TL, p);
    return P(u * Math.cos(th), v, z + u * Math.sin(th));
  }
  const flat = (sx, z) => (pts) => open(pts.map(([u, v]) => P(sx * u, v, z)));

  const g = mk("g", {}, svg);
  // Back to front: the left half (smaller x), then the right half.
  for (const [sx, top] of [[-1, TL], [1, TR]]) {
    const xs = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);
    const [c0, c1] = xs(1, W + 3), [p0, p1] = xs(U0, W);
    const [cr, ci] = rings(c0, -3, c1, L + 3, 4, 1.2);
    put(solid(g), prism(P, front, cr, ci, 0, CV));
    const [sr, si] = rings(p0, 0, p1, L, 2.6, 1.2);
    put(solid(g), prism(P, front, sr, si, CV, top));
    mk("path", { d: open(ringAt(P, run(sr, front), (CV + top) / 2)), class: "nf lo" }, g);
    mk("path", { d: MARKS.map(flat(sx, top)).join(""), class: "nf lo" }, g);
  }

  // The top sheet of the right half: the one that turns.
  const leaf = mk("path", { class: "sil hi" }, g), ink = mk("path", { class: "nf lo" }, g);

  // The coils, drawn only above the paper they pass through.
  const a0 = Math.asin((TR - ZC) / CR), a1 = Math.PI + Math.asin((ZC - TL) / CR);
  let coils = "";
  for (let k = 0; k < NC; k++) {
    const y = 5 + k * (L - 10) / (NC - 1);
    coils += open(Array.from({ length: 13 }, (_, j) => {
      const a = lerp(a0, a1, j / 12);
      return P(CR * Math.cos(a), y + 1.4 * (a - a0) / Math.PI, ZC + CR * Math.sin(a));
    }));
  }
  mk("path", { d: coils, class: "nf" }, g);

  const pen = pencil(P);
  mk("path", { d: pen.sil, class: "sil" }, g);
  mk("path", { d: pen.seams, class: "nf lo" }, g);
  mk("path", { d: pen.lead, class: "nf" }, g);

  const sp = spring(0);
  function draw() {
    if (sp.x === drawn) return;
    drawn = sp.x;
    const p = clamp(sp.x, 0, 1);
    leaf.setAttribute("d", poly(SHEET.map(([u, v]) => sheet(u, v, p))));
    ink.setAttribute("d", MARKS.map((m) => open(m.map(([u, v]) => sheet(u, v, p)))).join(""));
  }
  draw();

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  /** The turn from the pointer's ground point: a lift once it is near, then the further left, the further over. */
  function retarget() {
    const near = over && over[0] > -W - 20 && over[0] < W + 30 && over[1] > -20 && over[1] < L + 20;
    sp.t = near ? 0.08 + 0.92 * clamp((W + 10 - over[0]) / sweep, 0, 1) : 0;
    read.textContent = !near ? "rest" : sp.t < 0.5 ? "13쪽" : "14쪽";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (pt) => { over = unproj(C, pt[0], pt[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { sweep = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "notebook",
  means: "펼친 스프링 문제집: 포인터가 다가오면 맨 위 장이 들리고, 왼쪽으로 갈수록 스프링을 넘어 더 넘어갑니다.",
  rules: [1, 3, 5, 8],
  range: [160, 120, 80],
  tour: [[268, 235], [192, 198], [127, 165], null],
  mount,
});
