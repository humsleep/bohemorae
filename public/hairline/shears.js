/**
 * Shears: a pair of hair-cutting shears lying across a flat cutting comb, the
 * comb coarse at one end and fine at the other. The pointer's x opens the
 * blades about the pivot screw, on one spring: left closes them, right opens
 * them wide, and the finger rings swing apart as the blades do. At rest they
 * lie a little open and the pivot screw holds the bright stroke; while the
 * pointer is on the stage it goes to the two cutting edges. The slider is the
 * widest the blades open, in degrees.
 *
 * The pattern: scrub. One spring, a hit test on the pointer's x alone (the
 * geometry never decides it), thin plates as two outlines.
 */
const { Cam, clamp, facing, fillet, fit, prism, proj, rad, circ, poly, seg, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const CT = 2.5, T = 1.8, L = 74, REST = 13, PIV = [70, 16], PHI = -62, X0 = 80, X1 = 320;

/** The comb, flat: a spine along y 0..10, eight coarse teeth then fourteen fine ones, toward +y. Outline with radii. */
function comb() {
  const pts = [[0, 0], [150, 0], [150, 30]], rs = [5, 5, 1.2];
  const tooth = (x, w, len) => { pts.push([x + w, len], [x + w, 10], [x, 10], [x, len]); rs.push(1.1, 0.7, 0.7, 1.1); };
  for (let x = 146.5; x > 77; x -= 5) tooth(x - 2.6, 2.6, 28);
  for (let x = 70; x > 4; x -= 8.2) tooth(x - 4.4, 4.4, 31);
  pts.push([0, 32]); rs.push(1.2);
  return fillet(pts, rs, 3);
}

const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);

/**
 * One half, flat in its own (u, v): u along the shears from the pivot, the
 * blade on +v, the shank crossing to -v and ending in a ring of outer radius R
 * at (-SH, -RO). `tang` adds the finger rest. Returns the outline and the
 * ring's hole, wound the other way so the hole stays open.
 */
function half(SH, RO, R, r, tang) {
  const c = [-SH, -RO], beta = Math.atan2(RO, SH), pts = [[L, 0], [L * 0.5, 6.8], [10, 7.6], [-5, 6.2]], rs = [0.8, 30, 4, 4];
  // round the far side of the ring, from where the shank meets it to where it leaves
  for (let k = 0; k <= 10; k++) {
    const a = beta + rad(24) + (k / 10) * rad(312);
    pts.push([c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]); rs.push(k === 0 || k === 10 ? 2.5 : 3);
    if (tang && k === 6) { pts.push([c[0] + (R + 9) * Math.cos(a + 0.35), c[1] + (R + 9) * Math.sin(a + 0.35)]); rs.push(2.2); }
  }
  pts.push([1, -5.5], [6, 0]); rs.push(4, 1.5);
  const out = fillet(pts, rs, 3);
  let hole = circ(r, 28).map((q) => [c[0] + q.u, c[1] + q.v]);
  if (Math.sign(area(hole)) === Math.sign(area(out))) hole = hole.reverse();
  return { out, hole };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let max = value, over = false;

  const halves = [
    { side: -1, z: CT, ...half(40, 14, 11, 7.6, true) }, // the finger half, underneath
    { side: 1, z: CT + T, ...half(29, 12, 9.5, 6.4, false) }, // the thumb half, on top
  ];
  /** A local point of half h opened th degrees, in world x, y. */
  const at = (h, th) => {
    const a = rad(PHI + h.side * th / 2), ca = Math.cos(a), sa = Math.sin(a);
    return ([u, v]) => [PIV[0] + u * ca - v * h.side * sa, PIV[1] + u * sa + v * h.side * ca];
  };

  // Fitted to the comb and the shears both shut and at the widest the slider allows.
  const C = Cam(45, 0.5, 2.1), ext = [[0, 0, 0], [150, 0, 0], [150, 32, 0], [0, 32, 0]];
  for (const th of [0, 60]) for (const h of halves) for (const p of h.out) ext.push([...at(h, th)(p), h.z + T]);
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);
  const ring = (pts, z) => poly(pts.map((p) => P(p[0], p[1], z)));

  const g = mk("g", {}, svg), cb = comb();
  mk("path", { d: ring(cb, 0), class: "lo" }, g);
  mk("path", { d: ring(cb, CT), class: "sil" }, g);

  for (const h of halves) {
    const hg = mk("g", {}, g);
    h.lo = mk("path", { class: "lo" }, hg);
    h.top = mk("path", { class: "sil" }, hg);
    h.edge = mk("path", { class: "nf sil" }, hg);
  }
  // the pivot screw, a short round boss with a slot across it
  const zs = CT + 2 * T, sr = circ(3.2, 24).map((q) => ({ ...q, u: q.u + PIV[0], v: q.v + PIV[1] }));
  const si = circ(2.3, 24).map((q) => ({ ...q, u: q.u + PIV[0], v: q.v + PIV[1] }));
  const screw = solid(g);
  put(screw, prism(P, front, sr, si, zs, zs + 1.3));
  screw.sil.classList.add("hi");
  const ax = [Math.cos(rad(PHI)) * 2, Math.sin(rad(PHI)) * 2];
  mk("path", { d: seg(P(PIV[0] - ax[0], PIV[1] - ax[1], zs + 1.3), P(PIV[0] + ax[0], PIV[1] + ax[1], zs + 1.3)), class: "nf lo" }, g);

  const sp = spring(REST, { eps: 0.02 });
  let drawn = NaN;
  function draw() {
    if (sp.x === drawn) return;
    drawn = sp.x;
    const th = clamp(sp.x, 0, 80);
    for (const h of halves) {
      const w = at(h, th), out = h.out.map(w), hole = h.hole.map(w);
      h.lo.setAttribute("d", ring(out, h.z) + ring(hole, h.z));
      h.top.setAttribute("d", ring(out, h.z + T) + ring(hole, h.z + T));
      h.edge.setAttribute("d", seg(P(...w([8, 0]), h.z + T), P(...w([L - 3, 0]), h.z + T)));
    }
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  let px = null;
  function retarget() {
    over = px !== null;
    sp.t = over ? clamp((px - X0) / (X1 - X0), 0, 1) * max : REST;
    read.textContent = over ? `날 ${Math.round(sp.t)}°` : "rest";
    for (const h of halves) h.edge.classList.toggle("hi", over);
    screw.sil.classList.toggle("hi", !over);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { px = p[0]; retarget(); },
    leave: () => { px = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  draw();

  return {
    set: (v) => { max = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "shears",
  means: "빗 위에 놓인 미용 가위: 포인터를 오른쪽으로 옮길수록 날이 넓게 벌어지고, 왼쪽으로 가면 닫힙니다.",
  rules: [1, 3, 5, 8],
  range: [30, 45, 60],
  tour: [[110, 160], [310, 150], [215, 170], null],
  mount,
});
