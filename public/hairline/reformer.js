/**
 * Reformer: a pilates reformer. A long frame on short legs, a footbar leaning
 * over the foot end, four springs in the open bed, and a padded carriage with
 * two shoulder blocks and a headrest riding on the rails. The pointer's place
 * along the frame, read on the rail-top plane (which never moves), sets how
 * far the carriage slides out; the springs stretch behind it. Near the footbar
 * it is home. At rest the carriage sits a little out and the footbar is bright.
 * The slider is the carriage's full travel, in cm.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run,
  spring, stepS, unproj, mk, pointer, put, register, disposer, solid,
} = HL;

const L = 150, W = 40, ZL = 5, ZR = 17, ZC = 22, RT = 4, END = 6; // frame, rails, carriage top
const LC = 58, HOME = 24, CM = 1.6, REST_CM = 12;                 // carriage length, home, cm per unit
const XF = 10, HF = 24, LEAN = 24, TUBE = 3.5, TK = 2.4;          // footbar
const SY = [8, 16, 24, 32], SR = 1.5, SZ = 14.5, TURNS = 11;      // springs
const A = 30, B = 138;                                            // pointer x: home .. full travel

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let maxCm = value, over = null;

  const C = Cam(45, 0.5, 2.02);
  const sa = Math.sin(rad(LEAN)), ca = Math.cos(rad(LEAN));
  fit(C, [[-2, -2, 0], [L + 2, W + 2, 0], [L + 2, -2, 0], [-2, W + 2, 0],
    [XF + HF * sa, 0, ZR + HF * ca], [XF + HF * sa, W, ZR + HF * ca]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b);
    const s = solid(g); put(s, prism(P, front, ring, inner, z0, z1)); return s;
  };

  // The frame, back to front: legs; the far half of an open box (body, bed rim, floor seam);
  // the gear bar and springs inside it; then the near walls, one opaque piece.
  for (const [x, y] of [[1, 1], [L - 6, 1], [1, W - 6], [L - 6, W - 6]]) box(x, y, x + 5, y + 5, 1.6, 0.7, 0, ZL);
  const outer = rrect(0, 0, L, W, 3, 6), inner = rrect(END, RT, L - END, W - RT, 2, 6);
  const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());
  mk("path", { d: poly(hull(ringAt(P, outer, ZL).concat(ringAt(P, outer, ZR)))), class: "sil" }, g);
  mk("path", { d: poly(ringAt(P, inner, ZR)), class: "nf" }, g);
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), ZL + 1.5)), class: "nf lo" }, g);
  box(END, RT, END + 3, W - RT, 1.4, 0.6, ZR - 5.5, ZR - 2);
  const springs = mk("path", { class: "nf lo" }, g);
  const iF = LR(ringAt(P, run(inner, front), ZR)), oT = LR(ringAt(P, run(outer, front), ZR)), oB = LR(ringAt(P, run(outer, front), ZL));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  mk("path", { d: open(iF), class: "nf" }, g);
  mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);

  // The footbar: a U-shaped bar standing on the rails and leaning over the bed, with its thickness behind.
  const U = fillet([[0, 0], [RT, 0], [RT, HF - TUBE], [W - RT, HF - TUBE], [W - RT, 0], [W, 0], [W, HF], [0, HF]],
    [0.6, 0.6, 2, 2, 0.6, 0.6, 5, 5]);
  const onBar = (dx, dz) => U.map(([v, w]) => P(XF + w * sa + dx, v, ZR + w * ca + dz));
  mk("path", { d: poly(onBar(-TK * ca, TK * sa)), class: "lo" }, g);
  const bar = mk("path", { d: poly(onBar(0, 0)), class: "sil hi" }, g);

  // The carriage and what rides on it, redrawn only when its spring moves.
  const car = solid(g), blockF = solid(g), head = solid(g), blockN = solid(g);
  const parts = [car, blockF, head, blockN];

  /** The headrest: a pad whose top rises toward the head end. */
  function headrest(x0) {
    const foot = rrect(x0, W / 2 - 6, x0 + 9, W / 2 + 6, 2.5, 4), top = rrect(x0 + 0.8, W / 2 - 5.2, x0 + 8.2, W / 2 + 5.2, 1.8, 4);
    const lift = (q) => P(q.u, q.v, ZC + 1.2 + (q.u - x0) * 0.36);
    return { sil: poly(hull(ringAt(P, foot, ZC).concat(foot.map(lift)))), crease: open(run(top, front).map(lift)) };
  }

  function coil(yc, x0, x1) {
    const pts = [], n = TURNS * 8;
    for (let k = 0; k <= n; k++) {
      const t = k / n, a = t * TURNS * 2 * Math.PI;
      pts.push(P(x0 + (x1 - x0) * t, yc + SR * Math.cos(a), SZ + SR * Math.sin(a)));
    }
    return open(pts);
  }

  let drawn = NaN;
  function draw(d) {
    if (d === drawn) return;
    drawn = d;
    const x = HOME + d, xe = x + LC;
    springs.setAttribute("d", SY.map((y) => coil(y, END + 4, x + 3)).join(""));
    put(car, prism(P, front, ...rings(x, 1.5, xe, W - 1.5, 4, 1.4), ZR, ZC));
    put(blockF, prism(P, front, ...rings(xe - 16, W / 2 - 14, xe - 11, W / 2 - 6, 1.8, 0.8), ZC, ZC + 8));
    put(head, headrest(xe - 10));
    put(blockN, prism(P, front, ...rings(xe - 16, W / 2 + 6, xe - 11, W / 2 + 14, 1.8, 0.8), ZC, ZC + 8));
  }

  const sp = spring(REST_CM / CM);
  const Bk = register(stage, (dt) => { const m = stepS(sp, dt); draw(Math.round(sp.x * 100) / 100); return m; });
  bag.add(Bk.unregister);

  function retarget() {
    const on = over !== null;
    if (on) {
      const cm = clamp((over[0] - A) / (B - A), 0, 1) * maxCm;
      sp.t = cm / CM;
      read.textContent = `캐리지 ${Math.round(cm)}cm`;
    } else { sp.t = REST_CM / CM; read.textContent = "rest"; }
    bar.classList.toggle("hi", !on);
    for (const s of parts) s.sil.classList.toggle("hi", on);
    Bk.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], ZR); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  draw(sp.x);

  return {
    set: (v) => { maxCm = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "reformer",
  means: "필라테스 리포머: 포인터가 프레임을 따라 멀어질수록 캐리지가 밀려 나가며 스프링이 늘어나고, 풋바 가까이에서는 제자리로 돌아온다.",
  rules: [1, 3, 5, 9],
  range: [30, 45, 60],
  tour: [[207, 165], [271, 198], [138, 131], null],
  mount,
});
