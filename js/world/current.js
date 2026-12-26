// Moving water.
// ---------- moving water
// Natural: the tide does what it likes. Mostly slack, then a current builds, carries you off along the edge, and dies away
const FLOWS = [
  ['Natural', -1],
  ['Still', 0],
  ['Drift', 1],
  ['Strong', 2],
  ['Surge', 3],
  ['Down', 4]
];
let fi = 0,
  tide = 0,
  pull = 1,
  nature = 0,
  turn = 0;
const run = V(0, 0, 0);
function tides(dt) {
  if (FLOWS[fi][1] >= 0 || !me.in || sub) return;
  nature += dt;
  const t = nature - turn * 170;
  if (t > 170) {
    turn++;
    return;
  }
  if (t < 40) {
    tide = 0;
    pull = 0;
  } else {
    if (!tide) {
      const q = rnd();
      tide = q < 0.62 ? 1 : q < 0.85 ? 2 : 3;
    }
    pull = smooth(40, 62, t) * smooth(168, 142, t);
    const felt = U.uFlow.value.length();
    if (tide == 2) {
      if (felt > 0.6) alarm('strong');
    } else if (felt > 0.25 && !auto.on) say(tide == 1 ? 'drift' : 'surge');
  }
} // spoken of once you can feel it
function flowAt(p, T, out) {
  out.set(0, 0, 0);
  if (!tide || sub) return out;
  const f0 = floorAt(p.x, p.z),
    h = clamp(p.y - f0, 0, 9),
    low = mix(0.3, 1, smooth(0.4, 3, h)) * (0.85 + 0.15 * Math.sin(T * 0.41 + p.x * 0.1)); // slower close to the reef: that is where divers shelter
  // one wide slow turn round the island. From the middle it takes you out to the edge, then along the wall, the pinnacles or the terraces
  const x = p.x / 1.25,
    z = p.z - 14,
    r = Math.hypot(x, z) || 1,
    ring = V0 =>
      out
        .set(z / r, 0, -x / r)
        .multiplyScalar(V0 * low * smooth(0, 6, r))
        .addScaledVector(w0.set(x / r, 0, z / r), clamp((29 - r) / 10, -1, 0.7) * V0 * 0.6 * low);
  if (tide == 1) ring(0.45);
  else if (tide == 2) ring(1.3);
  else if (tide == 3) out.set(0.35, 0, 1).multiplyScalar(Math.sin(T * 0.8) * 1.0 * Math.exp(p.y * 0.07) * (calm ? 0.3 : 1));
  else {
    ring(0.3);
    const g = slope(p.x, p.z, 1.5);
    out.y =
      -0.7 *
      Math.max(smooth(40, 46, p.z), smooth(0.9, 0.6, g.y), smooth(9, 5, Math.hypot(p.x - HOLE[0], p.z - HOLE[1]))) *
      smooth(0.8, 3, h) *
      smooth(46, 30, -p.y);
  }
  return out.multiplyScalar(pull);
}
