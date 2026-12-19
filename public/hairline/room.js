/**
 * Room: an isometric cut-away of one apartment room on its slab: two back walls,
 * a window in the left one, a kitchen counter and an upper cabinet along the
 * right one. A cover, the room before the work, sits over it like a lid, ajar
 * at the near corner. The pointer is projected onto the ground; the nearer it
 * is to the room's middle, the further the cover tilts back and lifts, on one
 * spring. The slider is the reach, in world units.
 *
 * The pattern: a continuous field with one part. A hit test on the ground plane,
 * which never moves, a falloff that reaches a floor, and a rest that is ajar.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg, unproj,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const W = 100, D = 80, HW = 54, SB = 10, SH = 7, HS = 60;
// The cover's tilt at rest and fully open, in degrees, and its lift. Past about 38° its open underside would face the camera.
const T0 = 12, T1 = 34, LIFT = 14;

/** A world point carried with the cover: swung up by th degrees about its left bottom edge, the hinge, then lifted. */
function carry(x, y, z, th, lift) {
  const px = x + SH, c = Math.cos(rad(th)), s = Math.sin(rad(th));
  return [px * c - z * s - SH, y, px * s + z * c + lift];
}

/** The share of the cover's opening for a pointer u reaches from the room's middle: full to 30%, nothing past the reach. */
const falloff = (u) => clamp(1 - (u - 0.3) / 0.7, 0, 1);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = null;

  const C = Cam(45, 0.5, 1.5);
  const [cr, ci] = rings(-SH, -SH, W + SH, D + SH, 6, 2);
  const cover = (th, lift) => [0, HS].flatMap((z) => cr.map((q) => carry(q.u, q.v, z, th, lift)));
  fit(C, [[-SB, -SB, -6], [W + SB, D + SB, -6], [W + SB, -SB, -6], [-SB, D + SB, -6], ...cover(T0, 0), ...cover(T1, LIFT)], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [a, i] = rings(x0, y0, x1, y1, r, b); const el = solid(g); put(el, prism(P, front, a, i, z0, z1)); return el; };
  const face = (pts, cls) => mk("path", { d: poly(pts), class: cls }, g);
  const lines = (pairs, cls) => mk("path", { d: pairs.map(([a, b]) => seg(P(...a), P(...b))).join(""), class: cls }, g);

  // Back to front: the slab and the floor's boards, the right wall, then the left wall, which stands in front of its end.
  box(-SB, -SB, W + SB, D + SB, 7, 2.2, -6, 0);
  lines([16, 32, 48, 64].map((y) => [[0, y, 0], [W, y, 0]]), "nf lo");
  box(-5, -5, W, 0, 1.5, 1, 0, HW);
  // The window over the sink, set into the right wall's inner face: its frame, then the glass edge and the mullion.
  const onRight = (ring) => ring.map((q) => P(q.u, 0, q.v));
  face(onRight(rrect(68, 36, 94, 51, 2, 4)), "nf");
  mk("path", { d: poly(onRight(rrect(70, 38, 92, 49, 1, 4))) + seg(P(81, 0, 38), P(81, 0, 49)), class: "nf lo" }, g);
  box(-5, 0, 0, D, 1.5, 1, 0, HW);

  // The kitchen: the upper cabinet, the toe-kick, the base, the worktop, with doors and a sink.
  const kitchen = [box(30, 0, 62, 12, 1.5, 0.9, 34, 52)];
  lines([[[46, 12, 36], [46, 12, 50]]], "nf lo");
  box(34, 0, 96, 15, 1.2, 0.7, 0, 5);
  kitchen.push(box(33, 0, 97, 18, 1.5, 0.9, 5, 28));
  lines([55, 76].map((x) => [[x, 18, 8], [x, 18, 25]]), "nf lo");
  kitchen.push(box(32, 0, 98, 21, 1.6, 0.8, 28, 31.5));
  face(ringAt(P, rrect(72, 5, 90, 16, 3, 4), 31.5), "nf lo");

  // The cover, painted last: an opaque box, a silhouette and one crease, carried by the spring.
  const lid = solid(g), cRun = run(ci, front);
  const o = spring(0, { eps: 0.002 });
  let drawn = NaN, lit = null;
  function drawLid() {
    if (o.x === drawn) return;
    drawn = o.x;
    const th = T0 + (T1 - T0) * o.x, lift = LIFT * o.x;
    const pts = cover(th, lift).map((p) => P(...p));
    put(lid, { sil: poly(hull(pts)), crease: open(cRun.map((q) => P(...carry(q.u, q.v, HS, th, lift)))) });
  }
  // One highlight: the cover's edge while it is mostly shut, the kitchen's once the pointer opens it.
  function light(k) {
    if (k === lit) return;
    lit = k;
    lid.sil.classList.toggle("hi", !k);
    kitchen.forEach((el) => el.sil.classList.toggle("hi", k));
  }
  light(false);

  const B = register(stage, (dt) => { const m = stepS(o, dt); drawLid(); return m; });
  bag.add(B.unregister);

  function retarget() {
    if (!over) { o.t = 0; read.textContent = "rest"; light(false); B.wake(); return; }
    o.t = falloff(Math.hypot(over[0] - W / 2, over[1] - D / 2) / R);
    read.textContent = `주방 공개 ${Math.round(o.t * 100)}%`;
    light(o.t > 0.35);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "room",
  means: "시공 전의 덮개를 손으로 가까이 가져가면 뚜껑처럼 들려, 주방과 창이 있는 완성된 방이 드러납니다.",
  rules: [1, 3, 5, 6],
  range: [70, 110, 160],
  tour: [[224, 285], [213, 227], [351, 232], null],
  mount,
});
