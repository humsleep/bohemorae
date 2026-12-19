/**
 * Chair: a dental treatment chair on its base plate, a lift column under the
 * seat, a leg rest sloping to the feet, an armrest on the near side, and the
 * operating lamp on a post, its arm reaching over the headrest. The pointer's
 * x scrubs the backrest from upright (left) to reclined (right) on a spring;
 * the headrest rides with it and the lamp head turns to stay aimed at it.
 * At rest the backrest leans back a little and the lamp is the bright mark.
 * The slider is the furthest recline, in degrees.
 *
 * The pattern: scrub. One spring, a hit test on the pointer's x alone (the
 * screen never moves), and tilted solids built as slabs: two rounded rings,
 * their hull, and one crease on the face that looks at the camera.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, run, unproj,
  spring, stepS, disposer, mk, pointer, put, register, solid,
} = HL;

const REST = 14, X0 = 110, X1 = 290;
const PIV = [0, 0, 30], LAMP = [-6, 0, 100];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.84);
  let P = proj(C);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (o, ...vs) => vs.reduce((p, [v, s]) => [p[0] + v[0] * s, p[1] + v[1] * s, p[2] + v[2] * s], o);
  const Y = [0, 1, 0];
  // The backrest's frame at th degrees: up its length, and its front face's normal.
  const frame = (th) => ({ up: [-Math.sin(rad(th)), 0, Math.cos(rad(th))], fr: [Math.cos(rad(th)), 0, Math.sin(rad(th))] });

  const [bR, bI] = rings(-12, -2, 12, 38, 6, 1.4), [hR, hI] = rings(-8, 41, 8, 52, 5, 1.2);
  const [lR, lI] = rings(-13, -7, 13, 7, 7, 1.4);
  // The lamp aims at a point in front of the headrest, where a face would be.
  const aim = (th) => { const { up, fr } = frame(th); return add(PIV, [up, 46], [fr, 8]); };
  const lampFrame = (th) => {
    const t = aim(th), dx = t[0] - LAMP[0], dz = t[2] - LAMP[2], l = Math.hypot(dx, dz);
    const n = [-dx / l, 0, -dz / l]; // its back, the side away from the light
    return { n, e: [n[2], 0, -n[0]] };
  };

  // Fit to both ends of the swing, the lamp's top and the feet.
  const ext = [[-24, -28, 0], [50, 20, 0], [-8, -26, 110], [72, 12, 12], [72, -12, 12]];
  for (const th of [0, 85]) { const { up } = frame(th); ext.push(add(PIV, [up, 53], [Y, 8]), add(PIV, [up, 53], [Y, -8])); }
  fit(C, ext, 200, 166);
  P = proj(C);
  const front = facing(C);
  const o2 = P(0, 0, 0), g0 = unproj(C, o2[0], o2[1], 10), toCam = [g0[0], g0[1], 10];

  /** A tilted solid: ring laid on (o, a, b), thick along n from t0 to t1; its hull, and the crease on the face that looks at the camera. */
  function slab(ring, inner, o, a, b, n, t0, t1) {
    const at = (s, t) => P(...add(o, [a, s.u], [b, s.v], [n, t]));
    const sil = poly(hull(ring.map((s) => at(s, t0)).concat(ring.map((s) => at(s, t1)))));
    const tv = dot(n, toCam) > 0 ? t1 : t0;
    const keep = (s) => dot(add([0, 0, 0], [a, s.nu], [b, s.nv]), toCam) > 0;
    return { sil, crease: open(run(inner, keep).map((s) => at(s, tv))) };
  }

  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [R, I] = rings(x0, y0, x1, y1, r, b); return put(solid(g), prism(P, front, R, I, z0, z1)); };
  // Back to front: base, lamp post, backrest and headrest, column, seat, leg rest, armrest, then the lamp, highest and nearest.
  box(-24, -28, 50, 20, 10, 2.2, 0, 4);
  box(-11, -26, -5, -20, 3, 1, 4, 104);
  const back = solid(g), head = solid(g);
  box(9, -7, 25, 7, 6, 1.2, 4, 26);
  box(0, -13, 36, 13, 6, 1.6, 26, 32);
  const legDir = [Math.cos(rad(-24)), 0, Math.sin(rad(-24))], legN = [-legDir[2], 0, legDir[0]];
  const [gR, gI] = rings(-12, 0, 12, 36, 6, 1.4);
  put(solid(g), slab(gR, gI, [34, 0, 32], Y, legDir, legN, -6, 0));
  box(6, 11, 11, 16, 2.2, 0.8, 29, 37);
  box(3, 12, 29, 18, 3, 1, 37, 41);
  box(-10, -24, -2, 2, 3, 1, 104, 109);
  const lamp = solid(g);
  lamp.sil.classList.add("hi");

  const sp = spring(REST, { eps: 0.02 });
  let maxA = value, drawn = NaN, over = false;

  function draw() {
    const th = sp.x;
    if (th === drawn) return;
    drawn = th;
    const { up, fr } = frame(th), lf = lampFrame(th);
    put(back, slab(bR, bI, PIV, Y, up, fr, -6, 0));
    put(head, slab(hR, hI, PIV, Y, up, fr, -5, 1));
    put(lamp, slab(lR, lI, LAMP, Y, lf.e, lf.n, -3, 3));
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  let px = null;
  function retarget() {
    over = px !== null;
    sp.t = over ? clamp((px - X0) / (X1 - X0), 0, 1) * maxA : REST;
    back.sil.classList.toggle("hi", over);
    head.sil.classList.toggle("hi", over);
    lamp.sil.classList.toggle("hi", !over);
    read.textContent = over ? `등받이 ${Math.round(sp.t)}°` : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { px = p[0]; retarget(); },
    leave: () => { px = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  draw();
  read.textContent = "rest";

  return {
    set: (v) => { maxA = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "chair",
  means: "포인터를 옆으로 옮기면 진료 의자 등받이가 세움에서 눕힘까지 기울고, 조명이 머리받침을 따라간다",
  rules: [1, 3, 5, 9],
  range: [50, 70, 85],
  tour: [[130, 170], [290, 170], [210, 170], null],
  mount,
});
