/**
 * Sot: a cast-iron rice pot (gamasot) on a low round burner. A squat bowl, a
 * wide flat flange round its waist, a short upper body, and a heavy domed lid
 * with a knob. The pointer is a field: the nearer it comes, the higher the lid
 * lifts on its spring, and curls of steam rise from the gap, the farther the
 * longer. Far away the lid rests closed. At rest the lid sits just ajar with
 * one faint wisp, and the knob is the bright mark; once the lid is open the
 * whole lid takes the bright stroke. The slider is how high the lid can lift.
 *
 * Hit test: the pointer is put on a fixed plane at the mouth's height, which
 * never moves, and only its distance to the pot's axis is read.
 */
const {
  Cam, circ, facing, fit, hull, open, poly, proj, ringAt, run, unproj,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const N = 44; // samples round every ring: the rounds are large on screen
const ZB = 7, ZW = ZB + 24, ZF = ZW + 3, ZM = ZF + 18; // burner top, waist, flange top, mouth
const REST = 3, OPEN = 8, REACH = 110, LMAX = 34; // LMAX: range's far end, for the fit
const STEAM = [ // [angle round the rim, lift it starts at, sway side]: right, left, back
  [-0.25 * Math.PI, 1.2, 1], [0.75 * Math.PI, 7, -1], [-0.62 * Math.PI, 13, -1],
];

/** 1 close to the pot, easing down to 0 (closed) at the reach and beyond. */
const falloff = (u) => {
  const t = Math.min(1, Math.max(0, (u - 0.3) / 0.7));
  return 1 - t * t * (3 - 2 * t);
};

/** A round solid: the hull of rings [r, z], and one crease ring [r, z] (front run) or a closed path. */
const shape = (P, front, stack, cr, whole) => ({
  sil: poly(hull(stack.flatMap(([r, z]) => ringAt(P, circ(r, N), z)))),
  crease: whole ? poly(ringAt(P, circ(cr[0], N), cr[1])) : open(ringAt(P, run(circ(cr[0], N), front), cr[1])),
});

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  const e = 40; // screen-left/right extremes of the flange
  fit(C, [[e, -e, ZW], [-e, e, ZW], [-e, -e, ZW], [22, 22, 0], [0, 0, ZM + LMAX + 24], [36, -36, ZM + LMAX / 2 + 34]], 200, 166);
  const P = proj(C), front = facing(C);
  let max = value, over = null;

  const g = mk("g", {}, svg);
  // Back to front, bottom to top: burner, bowl, flange, upper body, steam, lid, knob.
  put(solid(g), shape(P, front, [[31, 0], [29, ZB]], [27.5, ZB]));
  put(solid(g), shape(P, front, [[19, ZB], [31, ZB + 9], [39, ZB + 18], [42, ZW]], [40, ZW]));
  put(solid(g), shape(P, front, [[56, ZW], [56, ZF]], [54.4, ZF]));
  put(solid(g), shape(P, front, [[42, ZF], [41, ZF + 11], [37, ZM]], [34.5, ZM], true));
  const steam = STEAM.map(() => mk("path", { class: "nf lo", d: "" }, g));
  const lid = solid(g), knob = solid(g);
  knob.sil.classList.add("hi"); // the rest mark: where the eye starts

  const sp = spring(REST, { eps: 0.03 });
  let drawn = NaN;

  function draw() {
    const L = Math.max(0, sp.x);
    if (L === drawn) return;
    drawn = L;
    const z0 = ZM + L;
    put(lid, shape(P, front, [[39.5, z0], [39.5, z0 + 3], [36, z0 + 9], [28, z0 + 15], [14, z0 + 19.5]], [37.8, z0 + 3]));
    put(knob, shape(P, front, [[5, z0 + 18.5], [7.5, z0 + 24]], [6, z0 + 24]));
    // A curl rises from the gap once the lid passes its start; longer the higher the lid.
    STEAM.forEach(([a, th, side], i) => {
      if (L <= th) { steam[i].setAttribute("d", ""); return; }
      const len = Math.min(34, 11 + (L - th) * 1.25), zs = ZM + L * 0.5;
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16, out = 40 + t * len * 0.22;
        const sway = (Math.sin(t * 7.2 + i * 2) * 3.4 + side * 5) * t; // along the screen's horizontal, world (1, -1)
        pts.push(P(Math.cos(a) * out + sway * 0.707, Math.sin(a) * out - sway * 0.707, zs + t * len));
      }
      steam[i].setAttribute("d", open(pts));
    });
  }
  function hi() {
    lid.sil.classList.toggle("hi", over !== null && sp.t > OPEN);
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  function retarget() {
    if (over) {
      sp.t = max * falloff(Math.hypot(over[0], over[1]) / REACH);
      read.textContent = sp.t > OPEN ? "뚜껑 열림" : "뚜껑 닫힘";
    } else { sp.t = REST; read.textContent = "rest"; }
    hi();
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], ZM); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";
  draw();

  return {
    set: (v) => { max = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "sot",
  means: "가까이 가면 솥뚜껑이 들리고 김이 오르는, 불 위에 앉은 솥밥",
  rules: [1, 3, 5, 9],
  range: [12, 22, 34],
  tour: [[60, 60], [330, 130], [200, 120], null],
  mount,
});
