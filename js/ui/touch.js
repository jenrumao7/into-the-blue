// Pointing at an animal or a coral.
// ---------- touching things
const met = new Map(Array.isArray(store.met) ? store.met.filter(m => Array.isArray(m) && LIFE[m[0]]) : []),
  name = $('name');
let held = null,
  heldT = 0;
function pick(x, y, wide, alive) {
  const ray = V((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
    .unproject(cam)
    .sub(eye)
    .normalize();
  let best = null,
    score = 1e9;
  const tryIt = (id, p, s, o, w) => {
    if (!LIFE[id]) return;
    w2.subVectors(p, eye);
    const r = w2.length();
    if (r > Math.min(FAR, 16 * zoom)) return;
    const off = Math.acos(clamp(w2.dot(ray) / r, -1, 1)),
      can = Math.max((s * 0.55) / r, w / zoom) * (wide ? 1.8 : 1);
    if (off < can) {
      const q = r * (0.5 + off / can) * (w > 0.03 ? 0.55 : 1);
      if (q < score) {
        score = q;
        best = { id, p, o, s };
      }
    }
  };
  for (const g of dwell) if (g.mesh.visible) for (const a of g.list) tryIt(a.id, a.p, a.s, a, 0.05);
  if (sub) return best;
  if (guest) for (const a of guest.list) tryIt(a.id, a.p, a.s, a, 0.05);
  for (const a of agents) tryIt(a.id, a.p, a.s, a, 0.045);
  for (const s of shoals) for (const o of s.list) tryIt(s.id, o.p, o.s, o, 0.03);
  if (!alive)
    for (const s of plants)
      if (LIFE[s.id])
        for (const o of s.list)
          if (o.s > 0.13 || s.id == 'slug' || s.id == 'shrimp') {
            w3.copy(o.p);
            w3.y += o.s * shape[s.id].h * 0.5;
            tryIt(s.id, w3.clone(), o.s, o, 0.012);
          }
  return best;
}
// meeting an animal: its name floats beside it, and a slip of paper offers the rest
function meet(id, o, unasked) {
  held = o;
  heldT = performance.now();
  name.textContent = LIFE[id][0];
  const first = !met.has(id);
  if (first) met.set(id, Math.max(1, Math.round(depthNow())));
  if (!trip.met.has(id)) {
    trip.met.set(id, { t: trip.t, d: depthNow(), pic: '' });
    shots.push({ id, o, tries: 0 });
  }
  const [co, how, d, fact] = HOW[id];
  slip(
    {
      id,
      t: LIFE[id][0],
      s: how == co ? co : co + '. ' + how + '.',
      m: fact,
      at: () => o.p,
      kept: !unasked,
      facts: [
        ['Lives', d.replace('-', ' to ') + ' m'],
        ['Latin', LIFE[id][1]]
      ],
      u: LIFE[id][2]
    },
    1
  );
}
function touch(x, y, wide) {
  const best = pick(x, y, wide);
  if (!best) return;
  if (want > 1.15 && !best.o.m) follow = best;
  meet(best.id, best);
}
function label(now) {
  if (!held) return;
  if (now - heldT > 3400) {
    held = null;
    return;
  }
  w1.copy(held.p);
  w1.y += held.s * 0.35;
  w1.project(cam);
  const seen = w1.z < 1 && Math.abs(w1.x) < 1.05 && Math.abs(w1.y) < 1.05;
  name.classList.toggle('on', seen && now - heldT < 2600);
  if (!seen) return; // it fades where it last stood, and never pins itself to the edge
  const hw = name.offsetWidth / 2,
    low = w1.y < 0 ? 84 : 12, // clear of the depth gauge and the zoom
    x = clamp(((w1.x + 1) / 2) * innerWidth, hw + low, innerWidth - hw - low),
    top = x - hw < 190 || x + hw > innerWidth - 84 ? 68 : 14, // and of the buttons in the corners
    y = clamp(((1 - w1.y) / 2) * innerHeight - 34, top, innerHeight - 90);
  name.style.transform = `translate(${(x - hw).toFixed(1)}px,${y.toFixed(1)}px)`;
}
