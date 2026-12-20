/**
 * Laptop: a laptop on a desk beside a squared stack of printed handouts. The
 * nearer the pointer comes to the laptop, the further its lid opens on the
 * hinge, from nearly shut to leaning back past upright, on one spring. Opened
 * past 60°, the screen's text lines take the bright stroke and the sleep light
 * on the front edge gives it up. At rest the lid is ajar at 15° and the sleep
 * light is the bright mark. The slider is the reach, in viewBox units.
 *
 * The pattern: a continuous answer on one part. The pointer is measured from a
 * fixed screen anchor, never from the lid on screen, so the lid moving cannot
 * change its own target.
 */
const {
  Cam, clamp, fit, lerp, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg, facing,
  spring, stepS, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const W = 96, D = 66, BH = 4.5, TK = 1.8, PB = 5;
const SHUT = 5, REST = 15, OPEN = 112, AWAKE = 60;
const HX0 = W + 16, HX1 = HX0 + 42, HY0 = 6, HY1 = HY0 + 58, SH = 1.3, NS = 5;

/** Share of the full opening at u reaches from the anchor: 1 within 30%, easing to 0 at the reach and beyond. */
const falloff = (u) => {
  const s = clamp((u - 0.3) / 0.7, 0, 1);
  return 1 - s * s * (3 - 2 * s);
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = null;
  const C = Cam(45, 0.5, 1.5);
  const top = BH + D * Math.sin(rad(OPEN)) + TK;
  fit(C, [[-12, -12, -PB], [HX1 + 12, -12, -PB], [-12, D + 12, -PB], [HX1 + 12, D + 12, -PB],
    [0, D * Math.cos(rad(OPEN)) - TK, top], [W, D * Math.cos(rad(OPEN)) - TK, top]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // the desk, a low rounded slab under both
  const [dr, di] = rings(-12, -12, HX1 + 12, D + 12, 10, 2.2);
  put(solid(g), prism(P, front, dr, di, -PB, 0));

  // the base: a slab, its key grid, the trackpad, and a sleep light on the front edge
  const [br, bi] = rings(0, 0, W, D, 6, 1.4);
  put(solid(g), prism(P, front, br, bi, 0, BH));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
    place(flatDot(g, C, 1.35, "dot off"), P(11 + c * 6.7, 9 + r * 6.4, BH));
  }
  mk("path", { d: poly(ringAt(P, rrect(W / 2 - 17, D - 25, W / 2 + 17, D - 6, 3, 4), BH)), class: "nf lo" }, g);
  const led = mk("circle", { r: 1.2, class: "dot" }, g);
  place(led, P(W / 2, D, BH * 0.5));

  // the lid: a thin plate in its own plane, the hidden face under the seen one; screen parts on the inner face
  const lg = mk("g", {}, g);
  const under = mk("path", { class: "lo" }, lg), over_ = mk("path", { class: "sil" }, lg);
  const bezel = mk("path", { class: "nf lo" }, lg), lines = mk("path", { class: "nf lo" }, lg);
  const outline = rrect(0, 0, W, D, 6, 4).map((q) => [q.u, q.v]);
  const screen = rrect(5, 6, W - 5, D - 5, 3, 4).map((q) => [q.u, q.v]);
  const TEXT = [[D - 14, 12, 52], [D - 23, 12, 80], [D - 29, 12, 74], [D - 35, 12, 82], [D - 41, 12, 60], [D - 50, 12, 70]];

  const wind = (f) => { const a = f(0, 0), b = f(W, 0), d = f(0, D); return (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); };
  const WIND0 = wind((u, v) => P(u, v, BH));
  let drawn = NaN, awake = null;
  function drawLid(th) {
    if (th === drawn) return;
    drawn = th;
    const s = Math.sin(rad(th)), c = Math.cos(rad(th));
    const inn = (u, v) => P(u, v * c, BH + v * s);
    const out = (u, v) => P(u, v * c - TK * s, BH + v * s + TK * c);
    const fi = outline.map((p) => inn(p[0], p[1])), fo = outline.map((p) => out(p[0], p[1]));
    // the inner face is seen when its projected outline winds against the base's top; the screen is drawn once it is not edge-on
    const wi = wind(inn) / WIND0, seen = wi < 0, lit = wi < -0.12;
    under.setAttribute("d", poly(seen ? fo : fi));
    over_.setAttribute("d", poly(seen ? fi : fo));
    bezel.setAttribute("d", lit ? poly(screen.map((p) => inn(p[0], p[1]))) : "");
    lines.setAttribute("d", lit ? TEXT.map(([v, u0, u1]) => seg(inn(u0, v), inn(u1, v))).join("") : "");
  }
  function setAwake(on) {
    if (on === awake) return;
    awake = on;
    lines.setAttribute("class", on ? "nf hi" : "nf lo");
    led.setAttribute("class", on ? "dot off" : "dot");
  }

  // the handouts: a squared stack, its sheet edges on the near sides, printed lines and a staple on top
  const HZ = NS * SH;
  const [hr, hi] = rings(HX0, HY0, HX1, HY1, 1.6, 0.8);
  const hg = mk("g", {}, g);
  put(solid(hg), prism(P, front, hr, hi, 0, HZ));
  const edges = [];
  for (let k = 1; k < NS; k++) edges.push(open(ringAt(P, run(hr, front), k * SH)));
  mk("path", { d: edges.join(""), class: "nf lo" }, hg);
  const print = [[HY0 + 9, 8, 26], [HY0 + 16, 6, 36], [HY0 + 21, 6, 34], [HY0 + 26, 6, 37], [HY0 + 31, 6, 30],
    [HY0 + 38, 6, 36], [HY0 + 43, 6, 24]];
  mk("path", { d: print.map(([y, a, b]) => seg(P(HX0 + a, y, HZ), P(HX0 + b, y, HZ))).join(""), class: "nf lo" }, hg);
  mk("path", { d: seg(P(HX0 + 3, HY0 + 6.5, HZ), P(HX0 + 6.5, HY0 + 3, HZ)), class: "nf" }, hg);

  // where the pointer is measured from: the laptop's middle on screen, which never moves
  const A = P(W / 2, D / 2, BH + 16);
  const lid = spring(REST, { eps: 0.05 });

  const B = register(stage, (dt) => {
    const m = stepS(lid, dt);
    drawLid(lid.x);
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (over) {
      lid.t = lerp(SHUT, OPEN, falloff(Math.hypot(over[0] - A[0], over[1] - A[1]) / R));
      read.textContent = `화면 ${Math.round(lid.t)}°`;
    } else {
      lid.t = REST;
      read.textContent = "rest";
    }
    setAwake(lid.t >= AWAKE);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = p; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  retarget();

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "laptop",
  means: "책상 위 노트북은 손이 가까이 올수록 화면을 열고, 멀어지면 덮개를 닫아 갑니다. 옆에는 강의 자료가 가지런히 놓여 있습니다.",
  rules: [1, 3, 5, 6],
  range: [70, 120, 180],
  tour: [[330, 250], [250, 205], [172, 170], null],
  mount,
});
