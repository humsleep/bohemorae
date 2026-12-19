/**
 * Polish: three nail polish bottles on a small oval tray, told apart by shape:
 * a square body under a plain cap, a squat round body under a tall slim cap,
 * and a tall slim body under a cap that tapers. At rest the middle cap sits
 * loose and tilted. The bottle under the pointer lifts its cap straight up and
 * shows the brush stem; the loose cap seats itself, staggered outwards. The
 * slider is how far the cap lifts, in world units.
 *
 * The pattern: discrete items (Riffle). Tweens, a stagger by distance, and a
 * hit test on static bands round each bottle's resting centre.
 */
const {
  Cam, fit, facing, hull, open, poly, prism, proj, ringAt, rings, rrect, run,
  tween, tset, tval, tdone, disposer, mk, solid, put, pointer, reflect, register,
} = HL;

const R2 = Math.SQRT1_2, TH = 3, STEP = 40, LMAX = 26, LOOSE = 2.5, TILT = 9;
/** Tray-local (a along the screen, b into it) to world x, y. */
const W = (a, b) => [(a + b) * R2, (b - a) * R2];
// a, b: spot on the tray; hw, r, bh: body half-width, corner, height; nr, nh: neck; cf, ct, ch: cap foot and top radius, height; lvl: polish level
const BOTTLES = [
  { name: "누드 베이지", a: -38, b: 4, hw: 11, r: 4, bh: 28, nr: 4.5, nh: 5, cf: 6.5, ct: 6.5, ch: 26, lvl: 0.68 },
  { name: "코랄", a: -5, b: -7, hw: 13, r: 13, bh: 18, nr: 4.5, nh: 4, cf: 5.2, ct: 5.2, ch: 30, lvl: 0.55, loose: true },
  { name: "탑코트", a: 31, b: 7, hw: 8, r: 3, bh: 38, nr: 4, nh: 4, cf: 6.8, ct: 4.2, ch: 22, lvl: 0.8 },
];

/** A ring in tray-local terms (an oval tray along the screen), turned into world x, y. */
const turn = (ring) => ring.map((q) => { const [u, v] = W(q.u, q.v), [nu, nv] = W(q.nu, q.nv); return { u, v, nu, nv }; });
const disc = (cx, cy, r, n) => rrect(cx - r, cy - r, cx + r, cy + r, r, n);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;

  const tray = turn(rrect(-58, -22, 52, 22, 18, 14)), trayIn = turn(rrect(-56, -20, 50, 20, 16, 14));
  const spots = BOTTLES.map((b) => W(b.a, b.b));
  // The camera is fitted to the tray, its reflection, and every cap at the highest lift.
  const C = Cam(45, 0.5, 2.3);
  const pts = tray.map((q) => [q.u, q.v, -8]).concat(tray.map((q) => [q.u, q.v, TH]));
  BOTTLES.forEach((b, i) => { const [x, y] = spots[i]; for (const d of [-1, 1]) pts.push([x + d * b.cf, y - d * b.cf, TH + b.bh + b.ch + LMAX]); });
  fit(C, pts, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, tray, 0, 14);
  put(solid(g), prism(P, front, tray, trayIn, 0, TH));

  const bottles = BOTTLES.map((b, i) => {
    const [cx, cy] = spots[i], top = TH + b.bh, b1 = b.r > 6 ? 14 : 4;
    const body = rrect(cx - b.hw, cy - b.hw, cx + b.hw, cy + b.hw, b.r, b1);
    const bodyIn = rrect(cx - b.hw + 1.6, cy - b.hw + 1.6, cx + b.hw - 1.6, cy + b.hw - 1.6, Math.max(0.5, b.r - 1.6), b1);
    return {
      ...b, i, cx, cy, top, body, bodyIn,
      neck: rings(cx - b.nr, cy - b.nr, cx + b.nr, cy + b.nr, b.nr, 1),
      stem: rings(cx - 1.1, cy - 1.1, cx + 1.1, cy + 1.1, 1.1, 0.4),
      foot: disc(cx, cy, b.cf, 8), capTop: disc(cx, cy, b.ct, 8), capIn: disc(cx, cy, b.ct - 1.2, 8),
      rz: b.loose ? LOOSE : 0, rt: b.loose ? TILT : 0,
    };
  });

  // Back to front by depth on the tray; within a bottle: body, polish line, neck, stem, cap.
  bottles.slice().sort((p, q) => p.b - q.b).forEach((bt) => {
    const grp = mk("g", {}, g);
    put(solid(grp), prism(P, front, bt.body, bt.bodyIn, TH, bt.top));
    mk("path", { d: open(ringAt(P, run(bt.body, front), TH + bt.bh * bt.lvl)), class: "nf lo" }, grp);
    put(solid(grp), prism(P, front, bt.neck[0], bt.neck[1], bt.top, bt.top + bt.nh));
    bt.stemEl = solid(grp); bt.cap = solid(grp);
    bt.z = tween(bt.rz); bt.t = tween(bt.rt); bt.drawn = "";
  });

  /** The cap's points: ring at height h above its foot, the cap lifted by z and leaned th degrees about its foot's centre, towards +a. */
  function capAt(bt, ring, h, z, th) {
    const s = Math.sin((th * Math.PI) / 180), c = Math.cos((th * Math.PI) / 180), z0 = bt.top + z;
    return ring.map((q) => {
      const o = (q.u - bt.cx - (q.v - bt.cy)) * R2, d = o * c + h * s - o;
      return P(q.u + d * R2, q.v - d * R2, z0 - o * s + h * c);
    });
  }

  function draw(bt, z, th) {
    const key = z.toFixed(2) + "," + th.toFixed(2);
    if (key === bt.drawn) return;
    bt.drawn = key;
    const sil = poly(hull(capAt(bt, bt.foot, 0, z, th).concat(capAt(bt, bt.capTop, bt.ch, z, th))));
    put(bt.cap, { sil, crease: open(capAt(bt, run(bt.capIn, front), bt.ch, z, th)) });
    // the stem shows only between the neck's mouth and the lifted cap
    const zs = bt.top + bt.nh, ze = bt.top + z + 1;
    put(bt.stemEl, ze > zs + 0.3 ? prism(P, front, bt.stem[0], bt.stem[1], zs, ze) : { sil: "", crease: "" });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    bottles.forEach((bt) => { draw(bt, tval(bt.z, now), tval(bt.t, now)); if (!tdone(bt.z, now) || !tdone(bt.t, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // Hit bands: round each bottle's resting centre on screen, from the tray up past the highest cap. They never move.
  const band = bottles.map((bt) => ({ x: P(bt.cx, bt.cy, 0)[0], y0: P(bt.cx, bt.cy, bt.top + bt.ch + LMAX)[1] - 8, y1: P(bt.cx, bt.cy, 0)[1] + 34 }));
  function hit([x, y]) {
    let best = -1, bd = 34;
    band.forEach((h, i) => { const d = Math.abs(x - h.x); if (y > h.y0 && y < h.y1 && d < bd) { bd = d; best = i; } });
    return best;
  }

  let act = -1;
  const mark = (a) => bottles.forEach((bt, i) => {
    const on = a < 0 ? bt.loose : i === a;
    bt.cap.sil.classList.toggle("hi", !!on); bt.stemEl.sil.classList.toggle("hi", i === a);
  });
  /** Opens bottle a (-1 puts them all back); the others seat their caps, staggered outwards from it. */
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    bottles.forEach((bt, i) => {
      const delay = Math.abs(i - from) * STEP;
      tset(bt.z, a < 0 ? bt.rz : i === a ? lift : 0, now, delay);
      tset(bt.t, a < 0 ? bt.rt : 0, now, delay);
    });
    mark(a);
    read.textContent = a < 0 ? "rest" : bottles[a].name;
    B.wake();
  }
  mark(-1);
  read.textContent = "rest";

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; if (act >= 0) setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "polish",
  means: "쟁반 위 매니큐어 병 세 개. 포인터가 닿은 병은 긴 뚜껑을 들어 붓대를 보여 주고, 헐겁던 뚜껑은 제자리에 닫힌다.",
  rules: [1, 2, 5, 9],
  range: [10, 18, 26],
  tour: [[120, 135], [196, 133], [278, 128], null],
  mount,
});
