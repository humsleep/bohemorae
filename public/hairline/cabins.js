/**
 * Cabins: two wooden forest cabins on one plate, among three firs. The small
 * one, 숲 동, has a big glass window on its gable end and a deck before it;
 * the large one, 마루 동, is taller, with a window up in its gable for the
 * loft. The cabin under the pointer lifts its roof on the 700ms lift curve and
 * shows its inside, a bed or a loft floor; the other stays shut. The slider is
 * how high the roof lifts, in world units.
 *
 * The pattern: discrete items, as Riffle. Each body is an open-topped box built
 * like Riffle's tray, so what is inside hides behind its near walls; each roof
 * is the hull of its eave ring and its ridge (rule 09, a top smaller than its
 * foot). The hit test is the hull of the cabin at rest and at its highest
 * lift, which never moves under the pointer (rule 01).
 */
const {
  Cam, disposer, facing, fit, hull, mk, open, place, pointer, poly, prism, proj, put,
  register, ringAt, rings, rrect, run, seg, solid, tset, tval, tdone, tween,
} = HL;

// ax: the ridge runs along x or y. The near gable end faces +x or +y.
const CABINS = [
  { name: "숲 동", x0: -46, y0: 4, x1: -20, y1: 26, h: 19, rh: 11, ax: "x" },
  { name: "마루 동", x0: 2, y0: -40, x1: 40, y1: -8, h: 25, rh: 17, ax: "y" },
];
// firs: x, y, foot radius, height
const FIRS = [[-24, -26, 7.5, 40], [-54, -12, 6, 30], [54, 6, 5.5, 24]];
const O = 3.5, B = 1.6, WR = 2.5, FT = 1.6, MAX = 32;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());
const at = (ring, dx, dy) => ring.map((q) => ({ ...q, u: q.u + dx, v: q.v + dy }));
const ridgeEnds = (c) => c.ax === "x"
  ? [[c.x0 - O, (c.y0 + c.y1) / 2], [c.x1 + O, (c.y0 + c.y1) / 2]]
  : [[(c.x0 + c.x1) / 2, c.y0 - O], [(c.x0 + c.x1) / 2, c.y1 + O]];

/** Whether a screen point is inside a convex polygon. */
function inside(pts, [x, y]) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], c = Math.sign((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]));
    if (c && s && c !== s) return false;
    s = s || c;
  }
  return true;
}

/** An open-topped body, as Riffle's tray: far half, then what is inside, then the near walls and their marks. */
function body(P, front, c, g) {
  const outer = rrect(c.x0, c.y0, c.x1, c.y1, WR, 5), inner = rrect(c.x0 + B, c.y0 + B, c.x1 - B, c.y1 - B, WR - B, 5);
  mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, c.h)))), class: "sil" }, g);
  const rim = mk("path", { d: poly(ringAt(P, inner, c.h)), class: "nf" }, g);
  // the floor sits high inside, as in a cut-away model, so the lifted roof shows it
  const fz = c.h - 7;
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), fz)), class: "nf lo" }, g);
  // inside: a bed in the far corner, or a loft floor over the far half
  const [r, n] = c.ax === "x"
    ? rings(c.x0 + 2.5, c.y0 + 2.5, c.x0 + 10, c.y0 + 11, 1.6, 0.8)
    : rings(c.x0 + B, c.y0 + B, c.x1 - B, c.y0 + 14, 1, 0.7);
  put(solid(g), prism(P, front, r, n, c.ax === "x" ? fz : fz + 3.5, fz + (c.ax === "x" ? 2.5 : 5)));
  const iF = LR(ringAt(P, run(inner, front), c.h)), oT = LR(ringAt(P, run(outer, front), c.h)), oB = LR(ringAt(P, run(outer, front), 0));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  const rimF = mk("path", { d: open(iF), class: "nf" }, g);
  const sil = mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);
  // marks: a door on one near face, windows on the other
  const onY = (u0, v0, u1, v1, r) => poly(rrect(u0, v0, u1, v1, r, 3).map((q) => P(q.u, c.y1, q.v)));
  const onX = (u0, v0, u1, v1, r) => poly(rrect(u0, v0, u1, v1, r, 3).map((q) => P(c.x1, q.u, q.v)));
  const mark = (d, cls) => mk("path", { d, class: cls }, g);
  if (c.ax === "x") {
    mark(onY(c.x0 + 6, 0, c.x0 + 13, 11.5, 1.2), "nf");
    mark(onX(c.y0 + 3, 3, c.y1 - 3, 14, 1.2), "nf");
    mark(seg(P(c.x1, (c.y0 + c.y1) / 2, 3), P(c.x1, (c.y0 + c.y1) / 2, 14)), "nf lo");
    // the deck before the glass
    const [dr, di] = rings(c.x1 + 1, c.y0 + 1, c.x1 + 13, c.y1 - 1, 1.5, 0.8);
    put(solid(g), prism(P, front, dr, di, 0, 2.2));
  } else {
    mark(onX(c.y1 - 13, 0, c.y1 - 6, 13, 1.2), "nf");
    mark(onX(c.y0 + 6, 8, c.y0 + 14, 17, 1.2), "nf");
    mark(onY(c.x0 + 7, 9, c.x0 + 16, 18, 1.2), "nf");
  }
  return { rim, rimF, sil };
}

/** A roof lifted by L: the hull of its eave ring (with its fascia's depth) and its ridge; the crease is the ridge and the near rake. */
function roof(P, c, L) {
  const foot = rrect(c.x0 - O, c.y0 - O, c.x1 + O, c.y1 + O, 1.5, 3);
  const [a, b] = ridgeEnds(c), z = c.h + L, zr = z + c.rh;
  const ridge = c.ax === "x" ? rrect(a[0], a[1] - 0.6, b[0], b[1] + 0.6, 0.5, 2) : rrect(a[0] - 0.6, a[1], b[0] + 0.6, b[1], 0.5, 2);
  const sil = poly(hull(ringAt(P, foot, z - FT).concat(ringAt(P, foot, z), ringAt(P, ridge, zr))));
  const crease = seg(P(a[0], a[1], zr), P(b[0], b[1], zr)) + seg(P(c.x1 + O, c.y1 + O, z), P(b[0], b[1], zr));
  // the fascia's top along the near long side, and for the loft a window in the near gable
  let lo = c.ax === "x" ? seg(P(c.x0 - O, c.y1 + O, z), P(c.x1 + O, c.y1 + O, z)) : seg(P(c.x1 + O, c.y0 - O, z), P(c.x1 + O, c.y1 + O, z));
  if (c.ax === "y") lo += poly(rrect(b[0] - 3.5, 2.5, b[0] + 3.5, 9.5, 1, 3).map((q) => P(q.u, b[1], z + q.v)));
  return { sil, crease, lo };
}

/** A fir: a trunk and two cones, each the hull of its foot and its tip, the upper one over the lower. */
function fir(P, front, [x, y, R, H], g) {
  const [tr, ti] = rings(x - 1.3, y - 1.3, x + 1.3, y + 1.3, 1.3, 0.5);
  put(solid(g), prism(P, front, tr, ti, 0, 6));
  const cone = (r, z0, z1) => put(solid(g), {
    sil: poly(hull(ringAt(P, at(rrect(-r, -r, r, r, r, 4), x, y), z0).concat(ringAt(P, at(rrect(-0.5, -0.5, 0.5, 0.5, 0.5, 2), x, y), z1)))),
    crease: "",
  });
  cone(R, 5, H * 0.68);
  cone(R * 0.72, H * 0.42, H);
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;

  // fitted with the tall cabin's roof at its highest lift, so no pose leaves the frame
  const C = Cam(45, 0.5, 1.85), M = CABINS[1];
  fit(C, [[-64, -52, -3], [68, -52, 0], [-64, 44, -3], [68, 44, -3], [-54, -12, 30], [-24, -26, 40], [M.x1, M.y0, M.h + MAX + M.rh]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [gr, gi] = rings(-64, -52, 68, 44, 12, 2);
  put(solid(g), prism(P, front, gr, gi, -3, 0));

  // paint back to front, by x + y
  const items = [
    ...FIRS.map((f) => ({ k: f[0] + f[1], f })),
    ...CABINS.map((c, i) => ({ k: (c.x0 + c.x1 + c.y0 + c.y1) / 2, c, i })),
  ].sort((p, q) => p.k - q.k);
  const cabins = [];
  let lamp;
  for (const it of items) {
    if (it.f) { fir(P, front, it.f, g); continue; }
    const c = it.c, cg = mk("g", {}, g), parts = body(P, front, c, cg);
    // a lamp by the small cabin's door: where the eye starts
    if (it.i === 0) { lamp = mk("circle", { r: 1.3, class: "dot" }, cg); place(lamp, P(c.x0 + 15.5, c.y1 + 0.3, 9)); }
    const rs = solid(cg), lo = mk("path", { class: "nf lo" }, rs.g);
    // the hit area: the cabin at rest and at its highest lift, so nothing under the pointer moves out of it
    const area = hull([0, MAX].flatMap((L) => {
      const f = rrect(c.x0 - O, c.y0 - O, c.x1 + O, c.y1 + O, 1.5, 3);
      return ringAt(P, f, 0).concat(ringAt(P, f, c.h + L + c.rh));
    }));
    cabins[it.i] = { c, parts, rs, lo, area, L: tween(0), last: -1 };
  }

  const R = register(stage, (_dt, now) => {
    let moving = false;
    for (const cb of cabins) {
      const L = tval(cb.L, now);
      if (L !== cb.last) { const r = roof(P, cb.c, L); put(cb.rs, r); cb.lo.setAttribute("d", r.lo); cb.last = L; }
      if (!tdone(cb.L, now)) moving = true;
    }
    return moving;
  });
  bag.add(R.unregister);

  let act = -1;
  /** Lifts cabin a's roof (-1 shuts both); the other follows 40ms later. */
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    cabins.forEach((cb, i) => {
      tset(cb.L, i === a ? lift : 0, now, Math.abs(i - from) * 40);
      cb.rs.sil.classList.toggle("hi", i === a);
      cb.parts.rim.classList.toggle("hi", i === a);
      cb.parts.rimF.classList.toggle("hi", i === a);
    });
    lamp.setAttribute("class", a < 0 ? "dot" : "dot m");
    read.textContent = a < 0 ? "rest" : cabins[a].c.name;
    R.wake();
  }
  const hit = (p) => {
    for (let i = cabins.length - 1; i >= 0; i--) if (inside(cabins[i].area, p)) return i;
    return -1;
  };

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return {
    set: (v) => { lift = v; if (act >= 0) setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "cabins",
  means: "숲 속 독채 두 채: 손을 올린 채의 지붕이 들려 그 안이 보이고, 다른 채는 닫힌 채로 남는다.",
  rules: [1, 4, 5, 9],
  range: [16, 24, 32],
  tour: [[129, 126], [251, 117], null],
  mount,
});
