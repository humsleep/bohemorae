/**
 * Drip: a gooseneck kettle beside a pour-over dripper that sits on a glass
 * cup. As the pointer comes near the dripper, the kettle lifts and tilts on one
 * spring; past the pour point a thin stream falls from the spout into the cone,
 * and the coffee level on the cup's glass rises on a spring of its own. At
 * rest the kettle stands upright, its spout bright, the cup a fifth full. The
 * slider is the reach, in viewBox units.
 *
 * The pattern: a field of one value. Closeness to a fixed point (the dripper's
 * rest centre, which never moves) sets the pour; the kettle's pose is a
 * function of that one spring.
 */
const {
  Cam, circ, clamp, facing, fit, hull, open, poly, prism, proj, rad, ringAt, run, seg,
  spring, stepS, disposer, mk, place, pointer, put, register, solid,
} = HL;

const CR = 15, CH = 25, FR = 18, FZ = 27, CF = 9, CT = 19, DZ = 41, DI = 17.4; // cup, flange, cone
const D = 68, KF = 14, KT = 11, KH = 26, KL = 7; // kettle: distance from the dripper, foot and top radius, height, lid seam
const TILT = 40, LIFT = 44, SLIDE = 9, POUR = 0.6, L0 = 0.2, L1 = 0.85, SW = 1.3;
const A = [Math.SQRT1_2, -Math.SQRT1_2], T = [Math.SQRT1_2, Math.SQRT1_2]; // toward the dripper (screen right), toward the viewer
// the gooseneck, in the kettle's own (s, z): out of the body low, up, then over and a little down
const SPOUT = [[11, 5], [17, 6], [21, 10], [23, 18], [25, 27], [28, 34], [33, 37], [39, 37], [43, 35]];
const HANDLE = Array.from({ length: 9 }, (_, k) => [-11.5 - 7 * Math.sin((Math.PI * k) / 8), 14 + 10 * Math.cos((Math.PI * k) / 8)]);

/** Two rounds of corner cutting, so the gooseneck bends without a sharp joint (rule 09). */
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cut = (pts) => [pts[0], ...pts.slice(1).flatMap((b, i) => [mix(pts[i], b, 0.25), mix(pts[i], b, 0.75)]), pts[pts.length - 1]];
const smooth = (pts) => cut(cut(pts));

/** The kettle's local (s toward the dripper, t across, z up) to world at pour p: lifted first so the spout clears the rim, slid by the pour point, tilted about its front foot all the way. */
function kettleAt(p) {
  const th = rad(TILT * p), c = Math.cos(th), sn = Math.sin(th), up = Math.min(1, p / 0.35), slide = Math.min(1, p / POUR);
  return (s, t, z) => {
    const ds = s - KF, s1 = KF + ds * c + z * sn + SLIDE * slide - D, z1 = -ds * sn + z * c + LIFT * up;
    return [s1 * A[0] + t * T[0], s1 * A[1] + t * T[1], z1];
  };
}

/** A ribbon of half-width w (viewBox units) round a screen polyline: the spout as a thin tube that hides what is behind it. */
function ribbon(pts, w) {
  const side = (k) => pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    return [q[0] - (dy / n) * w * k, q[1] + (dx / n) * w * k];
  });
  return poly(side(1).concat(side(-1).reverse()));
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = null;

  // Fitted with the kettle at full pour, so the lifted pose stays in frame at any reach.
  const C = Cam(45, 0.5, 2.5);
  const k0 = kettleAt(0), k1 = kettleAt(1), kh = kettleAt(0.4);
  const ext = [];
  for (const f of [k0, kh, k1]) for (const [s, z] of [[-KF - 9, 0], [-KF - 9, KH], [KF, 0], [KF, KH], [43, 35], [-21, 24]]) for (const t of [-KF, KF]) ext.push(f(s, t, z));
  for (const q of circ(FR, 16)) ext.push([q.u, q.v, 0], [q.u, q.v, DZ]);
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);

  const cup = circ(CR, 24), fl = circ(FR, 24), cf = circ(CF, 20), ct = circ(CT, 24), ci = circ(DI, 24);
  const foot = circ(KF, 24), top = circ(KT, 24), lid = circ(KL, 20);
  const g = mk("g", {}, svg);

  // back to front: the cup's handle, the cup and its level, the flange, the cone and its open rim
  const h0 = [CR - 1, 0], cupHandle = Array.from({ length: 9 }, (_, k) => {
    const f = (Math.PI * k) / 8, r = h0[0] + 8 * Math.sin(f);
    return P(r * A[0], r * A[1], 13 + 8 * Math.cos(f));
  });
  mk("path", { d: open(cupHandle), class: "nf sil" }, g);
  put(solid(g), prism(P, front, cup, null, 0, CH));
  const level = mk("path", { class: "nf lo" }, g);
  put(solid(g), prism(P, front, fl, null, CH, FZ));
  const cone = solid(g);
  put(cone, { sil: poly(hull(ringAt(P, cf, FZ).concat(ringAt(P, ct, DZ)))), crease: poly(ringAt(P, ci, DZ)) });

  // the kettle: handle behind its body, then body, lid seam and knob, then the spout in front
  const kg = mk("g", {}, g);
  const handle = mk("path", { class: "nf sil" }, kg), body = solid(kg);
  const knob = mk("circle", { r: 1.9, class: "dot m" }, kg), spout = mk("path", { class: "sil hi" }, kg);
  const stream = mk("path", { class: "nf hi" }, g);

  const tilt = spring(0, { eps: 0.002 }), fill = spring(L0, { eps: 0.002 });
  let drawn = NaN, drawnL = NaN, pouring = false;

  function drawKettle(p) {
    const f = kettleAt(p), KP = (u, v, z) => P(...f(u, v, z));
    put(body, { sil: poly(hull(ringAt(KP, foot, 0).concat(ringAt(KP, top, KH)))), crease: poly(ringAt(KP, lid, KH)) });
    place(knob, KP(0, 0, KH + 1.5));
    handle.setAttribute("d", open(HANDLE.map(([s, z]) => KP(s, 0, z))));
    spout.setAttribute("d", ribbon(smooth(SPOUT.map(([s, z]) => KP(s, 0, z))), SW * C.S));
    const [ts, tz] = SPOUT[SPOUT.length - 1], tip = f(ts, 0, tz);
    stream.setAttribute("d", p >= POUR ? seg(P(...tip), P(tip[0], tip[1], DZ)) : "");
    if ((p >= POUR) !== pouring) {
      pouring = p >= POUR;
      spout.classList.toggle("hi", !pouring); level.classList.toggle("hi", pouring); level.classList.toggle("lo", !pouring);
    }
  }

  const B = register(stage, (dt) => {
    const m = stepS(tilt, dt) | stepS(fill, dt);
    if (tilt.x !== drawn) { drawn = tilt.x; drawKettle(clamp(drawn, 0, 1)); }
    if (fill.x !== drawnL) { drawnL = fill.x; level.setAttribute("d", open(ringAt(P, run(cup, front), 1.5 + (CH - 4) * drawnL))); }
    return !!m;
  });
  bag.add(B.unregister);

  // The pour is closeness to the dripper's rest centre, a fixed screen point: full within 40% of the reach, none past it.
  const Q = P(0, 0, (CH + DZ) / 2);
  function retarget() {
    const d = over ? Math.hypot(over[0] - Q[0], over[1] - Q[1]) : Infinity;
    const p = clamp((R - d) / (R * 0.6), 0, 1), pour = clamp((p - POUR) / (1 - POUR), 0, 1);
    tilt.t = p; fill.t = L0 + (L1 - L0) * pour;
    const pct = `잔 ${Math.round(fill.t * 100)}%`;
    read.textContent = p <= 0 ? "rest" : p >= POUR ? `붓는 중, ${pct}` : pct;
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (pt) => { over = pt; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "drip",
  means: "포인터가 드리퍼에 다가가면 주전자가 들려 기울며 물을 붓고, 잔의 커피 높이가 차오릅니다.",
  rules: [1, 3, 5, 8],
  range: [80, 120, 170],
  tour: [[210, 150], [290, 160], [340, 230], null],
  mount,
});
