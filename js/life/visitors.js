// Rare visitors.
// ---------- the ones you only see if you turn round
// d = how deep you must be, n = how many come, v = metres a second, night = more likely after dark
const RARE = [
  { id: 'whaleshark', len: 9, d: [5, 46], n: 1, v: 1.5 },
  { id: 'oceanmanta', len: 4.6, d: [6, 46], n: 2, v: 1.6 },
  { id: 'hammerhead', len: 3.6, d: [14, 46], n: 3, v: 1.7, night: 2 },
  { id: 'tiger', len: 3.8, d: [6, 46], n: 1, v: 1.5, night: 3 },
  { id: 'dolphin', len: 2.5, d: [1, 24], n: 6, v: 3 },
  { id: 'sailfish', len: 2.5, d: [1, 20], n: 2, v: 3.4 },
  { id: 'dugong', len: 2.6, d: [2, 18], n: 1, v: 1.1 },
  { id: 'sunfish', len: 2, d: [14, 46], n: 1, v: 0.9 },
  { id: 'humpback', len: 12.5, d: [9, 46], n: 1, v: 2 },
  { id: 'orca', len: 6, d: [4, 40], n: 3, v: 2.8 }
];
let guest = null,
  nextGuest = 20,
  lastGuest = '';
const inView = (p, r = 30) => {
  w3.subVectors(p, eye);
  const l = w3.length();
  return l < r && w3.dot(look) / l > edge + 0.05;
};
function invite(id) {
  const d = depthNow(),
    c = id
      ? RARE.filter(r => r.id == id)
      : RARE.filter(r => d >= r.d[0] && d <= r.d[1] && r.id != lastGuest).flatMap(r =>
          Array(r.night && env.night > 0.5 ? r.night : 1).fill(r)
        ),
    r = c[(rnd() * c.length) | 0];
  if (!r) return false;
  // it crosses behind your back, from one side to the other, as close as its size allows
  const back = V(-fwd.x, 0, -fwd.z).normalize(),
    dir = V(right.x, 0, right.z).multiplyScalar(rnd() < 0.5 ? 1 : -1);
  for (const gap of [1, 1.5, 2.1]) {
    const mid = V(eye.x, 0, eye.z).addScaledVector(back, clamp(r.len * 0.42 + 1.6, 2.6, 7) * gap);
    let y = eye.y + 0.3;
    for (let q = -9; q <= 9; q++) {
      const x = mid.x + dir.x * q * 1.5,
        z = mid.z + dir.z * q * 1.5;
      y = Math.max(y, floorAt(x, z) + r.len * 0.2 + 0.8);
    }
    if (y > -r.len * 0.12 - 0.5 || y > eye.y + 4.5 || Math.hypot(mid.x, mid.z) > 58) continue;
    guest = {
      r,
      dir,
      mid,
      y,
      s: -19,
      seen: 0,
      mesh: r.mesh || (r.mesh = crowd(shape[r.id].near, hide(r.id), r.n)),
      list: Array.from({ length: r.n }, (_, i) => ({
        id: r.id,
        s: r.len * (1 - i * 0.07),
        p: V(0, -99, 0),
        f: V(0, 0, 0),
        off: V(-i * r.len * 0.62, ((i % 2) - 0.3) * r.len * 0.22 * Math.min(i, 1), (i % 2 ? 1 : -1) * Math.ceil(i / 2) * r.len * 0.42),
        ph: i * 1.7
      }))
    };
    lastGuest = r.id;
    Sound.call(r.id, -Math.sign(dir.dot(right)));
    return true;
  }
  return false;
}
