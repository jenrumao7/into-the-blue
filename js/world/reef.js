// The place: one generic Indo-Pacific reef, 130 m across, built the same way every visit.
const WORLD = 130;
const rnd = (s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
})(20);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
const h2 = (x, y) => {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const vn = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y);
  let f = x - i,
    g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  return mix(mix(h2(i, j), h2(i + 1, j), f), mix(h2(i, j + 1), h2(i + 1, j + 1), f), g);
};
const fbm = (x, y) => vn(x, y) * 0.5 + vn(x * 2.1 + 5, y * 2.1) * 0.27 + vn(x * 4.3, y * 4.3 + 9) * 0.15 + vn(x * 8.7, y * 8.7) * 0.08;

// Coral heads standing on the sand: x, z, radius, height
const HEADS = [
  [-7, 3, 3.4, 5.2],
  [8.5, 1, 2.6, 3.8],
  [2, 11, 4, 5.6],
  [-16, 12, 4.6, 7],
  [17, 13, 4.2, 6.5],
  [-4, 22, 3.2, 4.6],
  [11, 24, 4.4, 6.8],
  [-24, 24, 5, 7.5],
  [27, 25, 4.6, 7],
  [-12, 33, 4.4, 6.5],
  [4, 36, 4.8, 7],
  [22, 38, 4, 5.5],
  [-32, 8, 3.6, 5],
  [33, 8, 3.8, 5.5],
  [-1, -1.5, 1.3, 1.5],
  [5, 5.5, 1.2, 1.4],
  [-11, 16.5, 1.4, 1.7],
  [13, 8, 1.1, 1.2],
  [-20, 3, 1.5, 2]
];
// Pinnacles: towers of rock rising out of deeper water to the west
const TOWERS = [
  [-38, -3, 4.6, 19],
  [-44, 13, 5, 24],
  [-33, 17, 3.6, 13],
  [-49, 1, 4, 20],
  [-41, 24, 3.4, 15]
];

// Two ways down besides the drop-off: a canyon that cuts through the coral heads, and a blue hole in the sand
const HOLE = [-34, 35, 7.6, -44],
  canyonX = z => (z < 14 ? 24 : z < 26 ? mix(24, 19, smooth(14, 26, z)) : mix(19, 13, smooth(26, 44, z)));

const MOUNDS = HEADS.concat(TOWERS);

// old coral heads grown into each other: rounded knobs with gaps between, 0 in a gap to 1 on a crown
const knobs = (x, z) => {
  const i = Math.floor(x),
    j = Math.floor(z);
  let a = 9,
    b = 9,
    tall = 0;
  for (let m = -1; m < 2; m++)
    for (let n = -1; n < 2; n++) {
      const X = i + m + 0.15 + h2(i + m, j + n) * 0.7 - x,
        Z = j + n + 0.15 + h2(i + m + 71, j + n + 13) * 0.7 - z,
        d = Math.sqrt(X * X + Z * Z);
      if (d < a) {
        b = a;
        a = d;
        tall = h2(i + m + 5, j + n + 37);
      } else if (d < b) b = d;
    }
  return smooth(0, 0.34, b - a) * (0.25 + 0.75 * tall) * Math.sqrt(Math.max(0, 1 - a * a * 0.9));
};

// Height of the bottom, and how much of it is rock (1) or sand (0)
function bed(x, z) {
  // spurs of reef with sand grooves running up between them
  const spur = Math.sin(x * 0.27 + Math.sin(x * 0.09) * 2 + vn(x * 0.1, z * 0.05) * 2);
  const front = -9 + spur * 4.2 + (fbm(x * 0.08 + 3, z * 0.08) - 0.5) * 7;
  const t = smooth(front + 7, front - 17, z);
  let y =
    -13.6 -
    smooth(0, 34, z) * 6.5 -
    smooth(34, 62, z) * 12 -
    smooth(44, 59, z) * 44 +
    (vn(x * 0.06, z * 0.06) - 0.5) * 1.6 +
    (vn(x * 0.22, z * 0.22) - 0.5) * 0.35;
  // the reef is an island: the sand falls away on every side but the shallow one, and each side is its own dive
  const bend = (vn(z * 0.13, 4) - 0.5) * 7,
    off = smooth(-20, 2, z),
    W = -x + bend,
    E = x + bend;
  const west = smooth(19, 42, W) * (1 - 0.85 * smooth(24, 31, z) * smooth(-46, -41, x)) * off,
    e1 = smooth(27.5, 31, E) * smooth(4, 12, Math.abs(x - canyonX(z))),
    e2 = smooth(36, 39.5, E),
    e3 = smooth(44, 49, E);
  y -= west * 17 + smooth(47, 58, W) * 30 * off;
  y -= (e1 * 6.5 + e2 * 8 + e3 * 13 + smooth(51, 60, E) * 30) * off;
  const step = 4 * Math.max(e1 * (1 - e1), e2 * (1 - e2), e3 * (1 - e3)) * off,
    knoll = smooth(27, 31, E) * off * smooth(0.5, 0.62, fbm(x * 0.17 + 20, z * 0.17));
  y += knoll * 2.4 * (0.5 + vn(x * 0.5, z * 0.5)) + 4 * step * (fbm(x * 0.35, z * 0.35) - 0.45);
  const top = -2.7 + (fbm(x * 0.13, z * 0.13) - 0.5) * 2.6;
  y = mix(y, top, Math.pow(t, 0.8));
  let rock = smooth(0.02, 0.09, t);
  if (t > 0.02) {
    // the reef front: buttresses, then heads the size of a car, then of a chair, stepped into ledges
    const w = (vn(x * 0.45, z * 0.45) - 0.5) * 1.6,
      k = smooth(0.02, 0.3, t),
      s = 1.7;
    y +=
      k *
      ((knobs(x * 0.23 + w * 0.3, z * 0.2) - 0.35) * 3 * (1 - 0.55 * smooth(0.75, 1, t)) +
        (knobs(x * 0.62 + 7 + w * 0.5, z * 0.62) - 0.35) * 0.95);
    const l = y / s + vn(x * 0.16 + 40, z * 0.16) * 1.5,
      f = l - Math.floor(l);
    y += k * (1 - smooth(0.7, 0.95, t)) * 0.75 * s * (smooth(0.28, 0.72, f) - f);
  }
  const groove = smooth(-0.45, -0.9, spur) * smooth(-40, -22, z);
  y -= groove * t * 3.2;
  rock *= 1 - groove * 0.95;
  rock = Math.max(rock, smooth(0.08, 0.25, step), smooth(0.1, 0.45, knoll), smooth(49, 53, W) * off, smooth(52, 55, E) * off);
  for (const [a, b, r, h] of MOUNDS) {
    if (Math.abs(x - a) > r * 2.2 || Math.abs(z - b) > r * 2.2) continue; // most are nowhere near, and this runs a million times
    const D = Math.hypot(x - a, z - b);
    if (D > r * 2.2) continue;
    const X = (x - a) / (D + 0.3),
      Z = (z - b) / (D + 0.3),
      wob = 1 + (vn(X * 1.3 + a + 9, Z * 1.3 + b) - 0.5) * 0.8 + (vn(X * 3.1 + a, Z * 3.1 + b + 9) - 0.5) * 0.35,
      d = D / (r * wob);
    if (d < 1.5) {
      const q = d / 1.25,
        s = q < 1 ? Math.pow(1 - Math.pow(q, 2.6), 1.15) : 0;
      const lumps = vn(x * 0.55 + b, z * 0.55 + a);
      y += s * (h < 10 ? h * (0.7 + 0.55 * lumps) : h * 0.86 + (lumps - 0.5) * 5 + (vn(x * 1.4, z * 1.4 + a) - 0.5) * 1.6); // a tall one ends in a broad, broken top, not a needle
      rock = Math.max(rock, smooth(1.42, 1.2, d));
    }
  }
  const cut =
    smooth(3.9 + vn(z * 0.35, 3) * 1.6, 1.9, Math.abs(x - canyonX(z) - (vn(z * 0.2, 8) - 0.5) * 3)) * smooth(1, 16, z) * smooth(52, 45, z);
  if (cut > 0) {
    y -= cut * (8 + smooth(10, 40, z) * 7);
    if (cut > 0.04 && cut < 0.93) rock = 1;
  }
  const hd = Math.hypot(x - HOLE[0], z - HOLE[1]) * (1 + (vn(x * 0.4, z * 0.4) - 0.5) * 0.22);
  if (hd < HOLE[2] + 1.6) {
    const q = smooth(HOLE[2], HOLE[2] - 2.2, hd);
    y = mix(y, HOLE[3] + (vn(x * 0.5, z * 0.5) - 0.5) * 1.2, q);
    if (q < 0.95) rock = 1;
  }
  const wall = smooth(43, 47, z);
  rock = Math.max(rock, wall);
  y += wall * (fbm(x * 0.3, z * 0.3) - 0.5) * 5; // the reef ends at a drop-off
  y += rock * ((fbm(x * 0.6, z * 0.6) - 0.5) * 1.5 + (fbm(x * 1.7 + 8, z * 1.7) - 0.5) * 0.75);
  return [Math.min(y, -1.5), rock];
}
const ground = (x, z) => bed(x, z)[0];
function slope(x, z, e = 0.35) {
  const a = ground(x - e, z) - ground(x + e, z),
    b = ground(x, z - e) - ground(x, z + e);
  return new THREE.Vector3(a, 2 * e, b).normalize();
}

// What grows where: depth range, how many tries, size in metres, how flat the ground must be, what it sits on
const GROWS = {
  table: {
    d: [2, 22],
    n: 330,
    s: [0.9, 2.3],
    up: 0.6,
    flat: 0.55,
    c: ['#7d6340/#d8c79a', '#5f7350/#c4d8a4', '#7a5a66/#d9bccb', '#86684e/#c9b6e6']
  },
  staghorn: {
    d: [2, 24],
    n: 760,
    s: [0.6, 1.3],
    up: 0.7,
    flat: 0.45,
    c: ['#a8742f/#f2dcae', '#74748a/#e2e6ff', '#7c5636/#ecd6b4', '#806478/#e6d6ea']
  },
  acropora: {
    d: [2, 14],
    n: 420,
    s: [0.45, 1],
    up: 0.6,
    flat: 0.35,
    c: ['#84707f/#e6dcee', '#6d8a54/#e4f2b4', '#a8625e/#f7d0d4', '#927648/#f0e2b4']
  },
  millepora: {
    d: [2, 12],
    n: 420,
    s: [0.35, 0.8],
    up: 0.4,
    flat: 0.3,
    c: ['#b4553c/#ffc39c', '#6e8c4a/#ffb4c4', '#7c5a78/#dcc0dc', '#a8505f/#ffc6b6']
  },
  cauliflower: {
    d: [2, 18],
    n: 520,
    s: [0.25, 0.55],
    up: 0.3,
    flat: 0.2,
    c: ['#b8647a/#ffc4cf', '#8a6440/#e6cc9c', '#7d8240/#e4e2a0', '#a05c86/#f0bce0']
  },
  finger: {
    d: [2, 16],
    n: 380,
    s: [0.35, 0.9],
    up: 0.5,
    flat: 0.25,
    c: ['#94703f/#b6b4ec', '#8a5a62/#f4c6d0', '#6b7a56/#dce8b4', '#7e6888/#dccfee']
  },
  nest: { d: [4, 18], n: 180, s: [0.3, 0.55], up: 0.5, flat: 0.2, c: ['#c06a80/#ffd0d8', '#b89440/#fbecb0', '#9c5f94/#f2c4ee'] },
  honeycomb: { d: [3, 32], n: 420, s: [0.3, 1.1], up: 0.15, flat: 0.1, c: ['#86592f/#6fb06a', '#8c7438/#c9d67a', '#7a4a52/#7cc0a4'] },
  maze: { d: [3, 32], n: 520, s: [0.4, 1.6], up: 0.2, flat: 0.15, c: ['#9a6f38/#5f9a62', '#8a5f56/#a4c8b8', '#77703c/#b4ac68'] },
  crust: {
    d: [3, 34],
    n: 520,
    s: [0.5, 1.5],
    up: 0,
    flat: 0,
    c: ['#8c6672/#cfb0b8', '#a85c3c/#f0a878', '#5f7a52/#b4d09c', '#9c5068/#eca4b4']
  },
  leather: { d: [4, 30], n: 300, s: [0.35, 0.9], up: 0.6, flat: 0.25, c: ['#e6dcc4', '#c8bc8c', '#d8c8c0'] },
  whorl: { d: [7, 32], n: 360, s: [0.5, 1.4], up: 0.4, flat: 0.2, c: ['#8a5836/#f0d4b0', '#74604c/#dccab0', '#5f7c50/#d4e8b0'] },
  scroll: { d: [5, 34], n: 380, s: [0.5, 1.5], up: 0.4, flat: 0.2, c: ['#a8604c/#f8c8b0', '#6a8c58/#d8f0b8', '#a07c34/#f4e09c'] },
  mushroom: { d: [4, 20], n: 160, s: [0.14, 0.25], up: 0.2, flat: 0.7, c: ['#c8b490', '#a8b088'] },
  clam: { d: [2, 12], n: 90, s: [0.16, 0.32], up: 0.2, flat: 0.5, c: ['#ffffff'] },
  fan: { d: [9, 44], n: 420, s: [0.6, 1.7], up: 0.9, flat: 0, c: ['#c8604a', '#a05a86', '#d09040'] },
  barrel: { d: [8, 44], n: 150, s: [0.45, 1.1], up: 0.9, flat: 0.3, c: ['#c8a090', '#a87c6c'] },
  rock: { d: [2, 32], n: 260, s: [0.4, 1.7], up: 0.2, flat: 0, c: ['#c8a898', '#a89a80', '#b090a0'] },
  ledge: { d: [4, 32], n: 110, s: [1.2, 3.4], up: 0.3, flat: 0, c: ['#b89a88', '#a0907a'] },
  urchin: { d: [2, 16], n: 140, s: [0.28, 0.45], up: 0, flat: 0, c: ['#8a8090'] },
  star: { d: [2, 26], n: 70, s: [0.14, 0.24], up: 0, flat: 0.3, c: ['#ffffff', '#ffb090'] },
  rubble: { d: [2, 30], n: 620, s: [0.18, 0.55], up: 0, flat: 0.55, sand: 1, c: ['#d8cdb8', '#b8a898', '#c0a8a8'] },
  cucumber: { d: [6, 26], n: 26, s: [0.35, 0.55], up: 0, flat: 0.8, sand: 2, c: ['#ffffff'] },
  bubble: { d: [6, 24], n: 60, s: [0.18, 0.4], up: 0.3, flat: 0.2, c: ['#ffffff', '#f0ecd0'] },
  flowerpot: { d: [4, 20], n: 70, s: [0.25, 0.6], up: 0.3, flat: 0.3, c: ['#ffffff', '#b8c890', '#c8b0a0'] },
  hammer: { d: [6, 24], n: 60, s: [0.25, 0.55], up: 0.3, flat: 0.2, c: ['#ffffff', '#d0c890'] },
  xenia: { d: [3, 18], n: 80, s: [0.25, 0.5], up: 0.3, flat: 0.35, c: ['#ffffff', '#e0d0c0'] },
  suncoral: { d: [7, 44], n: 200, s: [0.16, 0.38], up: 0.1, flat: 0, wall: 0.55, c: ['#ff95bc'] }, // lives off food, not light, so it can hang in the shade
  pencil: { d: [2, 12], n: 26, s: [0.16, 0.24], up: 0, flat: 0, c: ['#ffffff', '#e0b0a0'] }
};
const COL = {};
const col = h => COL[h] || (COL[h] = new THREE.Color(h).convertSRGBToLinear());
// a scanned coral wears two colours, flesh/tips (flesh/mouths on the domes); the second travels to the shader inside one number
const packed = c => {
  const h = c.clone().convertLinearToSRGB(),
    b = x => Math.round(clamp(x, 0, 1) * 255);
  return b(h.r) * 65536 + b(h.g) * 256 + b(h.b);
};

const GRID = few => (few ? 0.5 : 0.34);
// height of the bottom as it is drawn, for things too small to forgive a few centimetres
function onBed(x, z, t) {
  const u = (x + WORLD / 2) / t,
    v = (z + WORLD / 2) / t,
    i = Math.floor(u),
    j = Math.floor(v),
    f = u - i,
    g = v - j,
    at = (i, j) => ground(i * t - WORLD / 2, j * t - WORLD / 2),
    b = at(i + 1, j),
    c = at(i, j + 1);
  if (f + g < 1) {
    const a = at(i, j);
    return a + (b - a) * f + (c - a) * g;
  }
  const d = at(i + 1, j + 1);
  return d + (c - d) * (1 - f) + (b - d) * (1 - g);
}

const LEDGY = ['whorl', 'scroll', 'maze', 'honeycomb', 'staghorn', 'finger', 'leather'],
  PLATES = ['table', 'staghorn', 'acropora', 'whorl', 'scroll', 'millepora'],
  SOFT = ['fan', 'leather', 'xenia', 'suncoral', 'barrel'],
  LITTLE = ['star', 'pencil', 'urchin', 'clam', 'slug', 'shrimp']; // lie flat on the rock, so a few centimetres would bury them
function plantReef(few) {
  const all = {},
    feet = [],
    up = new THREE.Vector3(0, 1, 0),
    q = new THREE.Quaternion(),
    yaw = new THREE.Quaternion(),
    M = new THREE.Matrix4();
  let roll = rnd;
  const add = (id, x, z, s, sink = 0.06) => {
    const rnd = roll;
    const g = GROWS[id],
      e = Math.max(0.3, s * 0.3),
      n = slope(x, z, Math.max(0.25, s * 0.35)),
      y0 = Math.min(ground(x, z), (ground(x + e, z) + ground(x - e, z) + ground(x, z + e) + ground(x, z - e)) / 4 + 0.05),
      y = LITTLE.includes(id) ? onBed(x, z, GRID(few)) : y0; // sits into a peak, never above it
    q.setFromUnitVectors(up, n.clone().lerp(up, g.up).normalize());
    yaw.setFromAxisAngle(up, id == 'fan' ? 0.35 + (rnd() - 0.5) * 0.7 : rnd() * 6.283);
    q.multiply(yaw);
    const k = [1, 0.85 + rnd() * 0.35, 1],
      p = new THREE.Vector3(x, y - s * sink, z);
    const [t, tip] = g.c[(rnd() * g.c.length) | 0].split('/').map(col),
      b = 0.8 + rnd() * 0.4;
    const own = new Float32Array([t.r * b, t.g * b, t.b * b, tip ? packed(tip) : rnd() * 6.28]);
    if (tip) rnd();
    (all[id] = all[id] || []).push({
      p,
      s,
      own,
      m: new THREE.Matrix4().compose(p, q.clone(), new THREE.Vector3(s * k[0], s * k[1], s * k[2])),
      r: s * 0.75
    });
    feet.push([
      x,
      z,
      s * (id == 'table' ? 0.62 : id == 'fan' ? 0.22 : 0.52),
      id == 'rubble' || id == 'star' ? 0.45 : 0.85,
      tip ? t.clone().lerp(tip, 0.3) : null
    ]);
  };
  const deepWall = () => {
    const k = rnd(),
      a = rnd() * 6.283;
    if (k < 0.2) {
      const r = HOLE[2] - 2.4 + rnd() * 3;
      return [HOLE[0] + Math.cos(a) * r, HOLE[1] + Math.sin(a) * r];
    } // round the blue hole
    if (k < 0.42) {
      const z = 4 + rnd() * 40;
      return [canyonX(z) + (rnd() < 0.5 ? -1 : 1) * (1.6 + rnd() * 3), z];
    }
    if (k < 0.62) return [(rnd() < 0.35 ? 29.5 : rnd() < 0.55 ? 38 : 46.5) + (rnd() - 0.5) * 6, -6 + rnd() * 48];
    if (k < 0.8) {
      const t = TOWERS[(rnd() * TOWERS.length) | 0],
        r = t[2] * (0.5 + rnd() * 1.3);
      return [t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r];
    }
    return [(rnd() - 0.5) * 80, 44 + rnd() * 13];
  };
  // colonies of one kind settle near each other
  for (const id in GROWS) {
    const g = GROWS[id];
    let made = 0,
      cx = 0,
      cz = 0;
    for (let i = 0; i < g.n * 16 && made < g.n * 1.7; i++) {
      if (i % 5 == 0 || !cx) {
        cx = (rnd() - 0.5) * 104;
        cz = rnd() < 0.62 ? -30 + rnd() * 32 : rnd() * 48;
        if (rnd() < 0.5) {
          const h = MOUNDS[(rnd() * MOUNDS.length) | 0];
          cx = h[0] + (rnd() - 0.5) * h[2] * 2;
          cz = h[1] + (rnd() - 0.5) * h[2] * 2;
        }
        if (g.d[1] > 29 && rnd() < 0.4) [cx, cz] = deepWall();
        if (LEDGY.includes(id) && rnd() < 0.45) {
          cx = (rnd() < 0.4 ? 30 : rnd() < 0.6 ? 38 : 46) + (rnd() - 0.5) * 4;
          cz = -4 + rnd() * 46;
        }
      }
      const x = cx + (rnd() + rnd() - 1) * 3,
        z = cz + (rnd() + rnd() - 1) * 3,
        [y, rock] = bed(x, z),
        d = -y;
      if (d < g.d[0] || d > g.d[1]) continue;
      if (
        g.sand
          ? rock > (g.sand == 1 ? 0.5 : 0.05) ||
            (g.sand == 1 && bed(x + 0.9, z + 0.6)[1] < 0.03 && bed(x - 0.9, z - 0.7)[1] < 0.03 && rnd() < 0.88)
          : rock < 0.55
      )
        continue;
      if ((x < -25 && PLATES.includes(id) && rnd() < 0.75) || (x > 27 && SOFT.includes(id) && rnd() < 0.75)) continue; // soft corals and fans own the pinnacles, plates and branches the terraces
      const st = slope(x, z).y;
      if (st < g.flat || st > (g.wall || 1)) continue;
      const s = mix(g.s[0], g.s[1], Math.pow(rnd(), 1.7));
      add(
        id,
        x,
        z,
        s,
        id == 'rock'
          ? 0.3
          : id == 'ledge'
            ? 0.22
            : id == 'crust'
              ? 0.03
              : id == 'rubble'
                ? 0.05
                : id == 'star' || id == 'urchin'
                  ? -0.02
                  : id == 'clam'
                    ? 0.13
                    : 0.07
      );
      made++;
    }
  }
  // carpet of small growth between the big colonies
  const tiny = ['cauliflower', 'finger', 'crust', 'leather', 'honeycomb', 'millepora', 'acropora', 'nest', 'maze'];
  for (let i = 0; i < (few ? 7000 : 11000); i++) {
    let x = (rnd() - 0.5) * 100,
      z = -28 + rnd() * 30;
    if (i % 5 > 2) {
      x = (rnd() < 0.4 ? 30 : rnd() < 0.6 ? 38 : 46) + (rnd() - 0.5) * 8;
      z = -4 + rnd() * 46;
    }
    if (i % 5 < 2) {
      const h = HEADS[(rnd() * HEADS.length) | 0];
      x = h[0] + (rnd() - 0.5) * h[2] * 2.4;
      z = h[1] + (rnd() - 0.5) * h[2] * 2.4;
    }
    const [y, rock] = bed(x, z);
    if (rock < 0.6 || -y > (x > 27 ? 40 : 25)) continue;
    const n = slope(x, z).y,
      k = Math.min(5, 1 / n); // walls have more surface than a map shows
    for (let j = 0; j < k; j++) {
      const e = j ? 0.5 : 0,
        X = x + (rnd() - 0.5) * e,
        Z = z + (rnd() - 0.5) * e;
      add(tiny[(rnd() * tiny.length) | 0], X, Z, 0.11 + Math.pow(rnd(), 2) * (n < 0.6 ? 0.5 : 0.3), 0.1);
    }
  }
  for (let i = 0; i < (few ? 4200 : 8600); i++) {
    const [x, z] = deepWall();
    if (-ground(x, z) < 46)
      add(['crust', 'cauliflower', 'leather', 'finger', 'suncoral', 'maze'][(rnd() * 6) | 0], x, z, 0.16 + Math.pow(rnd(), 2) * 0.75, 0.1);
  } // life on the drop-off
  // anemones the clownfish live in
  const bare = []; // room kept free around the animals that sit still
  const host = (id, spots, s) => {
    const out = [];
    for (const [hx, hz] of spots) {
      let best = null;
      for (let i = 0; i < 60; i++) {
        const x = hx + (rnd() - 0.5) * 4,
          z = hz + (rnd() - 0.5) * 4,
          n = slope(x, z).y,
          y = ground(x, z);
        const v = n * 3 + y * 0.25;
        if (bed(x, z)[1] > 0.8 && (!best || v > best[2])) best = [x, z, v];
      }
      if (best) {
        GROWS[id] = GROWS[id] || { up: 0.5, c: ['#ffffff'] };
        add(id, best[0], best[1], s, 0.08);
        bare.push([best[0], best[1], s * 0.6]);
        out.push(new THREE.Vector3(best[0], ground(best[0], best[1]), best[1]));
      }
    }
    return out;
  };
  const nemo = host(
      'anemone',
      [
        [-7, 3],
        [8.5, 1],
        [2, 11]
      ],
      0.62
    ),
    nemo2 = host(
      'bubbletip',
      [
        [-11, 16.5],
        [17, 13],
        [-1, -1.5]
      ],
      0.42
    ),
    nemo3 = host(
      'anemone',
      [
        [-16, 12],
        [11, 24]
      ],
      0.6
    ),
    nemo4 = host(
      'bubbletip',
      [
        [-4, 22],
        [-24, 24]
      ],
      0.45
    );
  // holes in the rock for moray eels, each with a cleaner shrimp at the door
  const dens = [];
  GROWS.shrimp = { up: 0, c: ['#ffffff'] };
  for (const [hx, hz] of [
    [-7, 3],
    [2, 11],
    [-16, 12],
    [11, 24],
    [17, 13],
    [-24, 24],
    [27, 25],
    [22, 38]
  ]) {
    let best = null;
    for (let i = 0; i < 160; i++) {
      const x = hx + (rnd() - 0.5) * 10,
        z = hz + (rnd() - 0.5) * 10,
        n = slope(x, z, 0.5);
      if (bed(x, z)[1] < 0.95) continue;
      const v = -Math.abs(n.y - 0.45);
      if (!best || v > best.v) best = { x, z, n, v };
    }
    if (best) {
      const { x, z, n } = best,
        h = Math.hypot(n.x, n.z) || 1;
      bare.push([x + (n.x / h) * 0.15, z + (n.z / h) * 0.15, 0.3]);
      dens.push({ p: new THREE.Vector3(x, onBed(x, z, GRID(few)) + 0.04, z), f: new THREE.Vector3(n.x / h, 0.16, n.z / h).normalize() });
      add('shrimp', x + (n.z / h) * 0.2 + n.x * 0.1, z - (n.x / h) * 0.2 + n.z * 0.1, 0.07, 0);
    }
  }
  GROWS.slug = { up: 0, c: ['#ffffff'] };
  for (let i = 0, k = 0; i < 4000 && k < 26; i++) {
    const h = HEADS[i % HEADS.length],
      x = h[0] + (rnd() - 0.5) * h[2] * 2.2,
      z = h[1] + (rnd() - 0.5) * h[2] * 2.2;
    if (bed(x, z)[1] > 0.9 && slope(x, z).y > 0.35) {
      add('slug', x, z, 0.03 + rnd() * 0.01, 0);
      bare.push([x, z, 0.05]);
      k++;
    }
  }
  // a level patch of deeper sand where a pufferfish draws his circle
  let circle = null;
  for (let i = 0; i < 2600; i++) {
    const x = (rnd() - 0.5) * 60,
      z = 16 + rnd() * 24,
      y = ground(x, z);
    if (y > -17 || y < -25) continue;
    let m = 0;
    for (let a = 0; a < 8; a++)
      m = Math.max(
        m,
        bed(x + Math.cos(a * 0.785) * 2, z + Math.sin(a * 0.785) * 2)[1],
        Math.abs(ground(x + Math.cos(a * 0.785) * 1.2, z + Math.sin(a * 0.785) * 1.2) - y)
      );
    if (!circle || m < circle.m) circle = { x, z, m };
  }
  bare.push([circle.x, circle.z, 1.5]);
  // thickets: on a healthy reef top there is hardly any bare rock. One kind to a patch, patches side by side. (Its own dice, so nothing else moves.)
  {
    let n = 0;
    roll = () => h2(++n, 7717);
    const kinds = [
      'staghorn',
      'millepora',
      'cauliflower',
      'acropora',
      'table',
      'finger',
      'millepora',
      'staghorn',
      'honeycomb',
      'nest',
      'crust',
      'maze'
    ];
    for (let i = 0, made = 0; i < 9000 && made < (few ? 420 : 640); i++) {
      const h = HEADS[(roll() * HEADS.length) | 0],
        top = roll() < 0.55,
        cx = top ? h[0] + (roll() - 0.5) * h[2] * 2 : (roll() - 0.5) * 80,
        cz = top ? h[1] + (roll() - 0.5) * h[2] * 2 : -28 + roll() * 30,
        id = kinds[(roll() * kinds.length) | 0],
        g = GROWS[id],
        d = -ground(cx, cz);
      if (d > 15 || bed(cx, cz)[1] < 0.8) continue;
      made++;
      for (let k = 0, m = 4 + roll() * 6; k < m; k++) {
        const a = roll() * 6.283,
          q = Math.sqrt(roll()) * 1.15,
          x = cx + Math.cos(a) * q,
          z = cz + Math.sin(a) * q,
          s = mix(g.s[0] * 0.55, g.s[1] * 0.8, Math.pow(roll(), 1.6));
        if (bed(x, z)[1] > 0.7 && slope(x, z).y > 0.3) add(id, x, z, s, 0.08);
      }
    }
    // then every gap that is left: find bare rock, largest corals first, and grow what suits the slope there
    const CELL = 1.7,
      taken = new Map(),
      key = (x, y, z) => (Math.floor(x / CELL) + 99) * 4e4 + (Math.floor(y / CELL) + 99) * 200 + Math.floor(z / CELL) + 99,
      take = (p, s) => {
        const k = key(p.x, p.y, p.z);
        taken.has(k) || taken.set(k, []);
        taken.get(k).push([p.x, p.y, p.z, s]);
      },
      free = (x, y, z, s) => {
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++)
            for (let k = -1; k < 2; k++)
              for (const o of taken.get(key(x + i * CELL, y + j * CELL, z + k * CELL)) || [])
                if (o[3] > s * 0.45 && (o[0] - x) ** 2 + (o[1] - y) ** 2 + (o[2] - z) ** 2 < ((o[3] + s) * 0.33) ** 2) return false; // a big one grows over the small fry
        return true;
      },
      TOP = ['staghorn', 'acropora', 'table', 'millepora', 'cauliflower', 'staghorn', 'finger', 'acropora', 'nest'],
      WALL = ['whorl', 'scroll', 'crust', 'millepora', 'cauliflower', 'scroll', 'finger', 'whorl', 'maze'];
    for (const id in all) for (const o of all[id]) take(o.p, o.s);
    // the rock is measured once on a grid and searched there; asking bed() each time doubled the wait to dive
    const G = 0.27,
      W = Math.ceil(106 / G),
      lie = Array.from({ length: W * W }, (_, i) => bed((i % W) * G - 53, ((i / W) | 0) * G - 53)),
      at = (x, z, k) => {
        const u = (x + 53) / G,
          v = (z + 53) / G,
          i = Math.floor(u),
          j = Math.floor(v),
          n = i + j * W;
        return mix(mix(lie[n][k], lie[n + 1][k], u - i), mix(lie[n + W][k], lie[n + W + 1][k], u - i), v - j);
      },
      level = (x, z) => 0.7 / Math.hypot(at(x + 0.35, z, 0) - at(x - 0.35, z, 0), 0.7, at(x, z + 0.35, 0) - at(x, z - 0.35, 0)); // slope().y
    // size, spread, and how closely the rock is searched
    for (const [size, more, step] of few
      ? [
          [0.7, 0.7, 0.9],
          [0.4, 0.35, 0.55]
        ]
      : [
          [0.7, 0.7, 0.8],
          [0.38, 0.35, 0.4],
          [0.2, 0.18, 0.3]
        ])
      for (let i = -52; i < 52; i += step)
        for (let j = -30; j < 44; j += step) {
          const x0 = i + roll() * step,
            z0 = j + roll() * step,
            rock = at(x0, z0, 1);
          if (at(x0, z0, 0) < -26 || rock < 0.05) continue;
          const up = level(x0, z0),
            hold = up < 0.75 ? 0.05 : 0.6; // sand slides off anything steep, so that is rock too
          if (rock < hold) continue;
          for (let k = Math.min(4, 1 / up); k > 0; k--) {
            const x = x0 + (roll() - 0.5) * step,
              z = z0 + (roll() - 0.5) * step,
              y = at(x, z, 0),
              s = size + roll() * more;
            if (!free(x, y, z, s) || at(x, z, 1) < hold) continue;
            const kinds = level(x, z) > 0.5 ? TOP : WALL,
              patch = h2(Math.floor(x / 2.4 + vn(x * 0.7, z * 0.7)), Math.floor(z / 2.4 + vn(x * 0.7 + 9, z * 0.7)));
            add(kinds[((roll() < 0.8 ? patch : roll()) * kinds.length) | 0], x, z, s, 0.08);
            take({ x, y, z }, s);
          }
        }
    roll = rnd;
  }
  for (const id in all)
    if (!['anemone', 'bubbletip', 'shrimp', 'slug'].includes(id))
      all[id] = all[id].filter(o => bare.every(([x, z, r]) => Math.hypot(o.p.x - x, o.p.z - z) > r + o.s * 0.45));
  // a patch of open sand for the garden eels
  let sand = null;
  for (let i = 0; i < 900; i++) {
    const x = (rnd() - 0.5) * 50,
      z = 6 + rnd() * 26,
      y = ground(x, z);
    if (y > -14.5 || y < -21) continue;
    let m = 0;
    for (let a = 0; a < 8; a++) m = Math.max(m, bed(x + Math.cos(a * 0.785) * 2.6, z + Math.sin(a * 0.785) * 2.6)[1]);
    const v = -m * 20 - Math.hypot(x - 4, z - 17) * 0.1;
    if (!sand || v > sand.v) sand = { x, z, v };
  }
  return { all, feet, nemo, nemo2, nemo3, nemo4, dens, sand, circle };
}

function buildBed(step) {
  const N = Math.round(WORLD / step),
    C = 10,
    P = (N + 1) * (N + 1),
    H = new Float32Array(P),
    K = new Float32Array(P),
    out = [];
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= N; i++) {
      const [y, k] = bed(i * step - WORLD / 2, j * step - WORLD / 2);
      H[i + j * (N + 1)] = y;
      K[i + j * (N + 1)] = k;
    }
  const at = (i, j) => H[clamp(i, 0, N) + clamp(j, 0, N) * (N + 1)],
    n = N / C;
  for (let cz = 0; cz < C; cz++)
    for (let cx = 0; cx < C; cx++) {
      const i0 = Math.round(cx * n),
        i1 = Math.round((cx + 1) * n),
        j0 = Math.round(cz * n),
        j1 = Math.round((cz + 1) * n),
        w = i1 - i0 + 1,
        pos = [],
        nor = [],
        kind = [],
        idx = [];
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const y = at(i, j);
          pos.push(i * step - WORLD / 2, y, j * step - WORLD / 2);
          const a = at(i - 1, j) - at(i + 1, j),
            b = at(i, j - 1) - at(i, j + 1),
            l = Math.hypot(a, 2 * step, b);
          nor.push(a / l, (2 * step) / l, b / l);
          let o = 0;
          for (const r of [2, 5]) o += Math.max(0, (at(i - r, j) + at(i + r, j) + at(i, j - r) + at(i, j + r)) / 4 - y) / (r * step); // hollows get less light
          kind.push(K[i + j * (N + 1)], clamp(1 - o * 0.75, 0.25, 1));
          if (i < i1 && j < j1) {
            const v = i - i0 + (j - j0) * w;
            idx.push(v, v + w, v + 1, v + 1, v + w, v + w + 1);
          }
        }
      const h = j1 - j0 + 1,
        every2 = n => [...Array(n).keys()].filter(i => i % 2 == 0 || i == n - 1),
        U2 = every2(w),
        V2 = every2(h),
        sparse = [];
      for (let b = 1; b < V2.length; b++)
        for (let a = 1; a < U2.length; a++) {
          const [p, q, r, t] = [V2[b - 1] * w + U2[a - 1], V2[b] * w + U2[a - 1], V2[b - 1] * w + U2[a], V2[b] * w + U2[a]];
          sparse.push(p, q, r, r, q, t);
        }
      hem(w, h).forEach((v, n, all) => {
        const k = w * h + n,
          to = (n + 1) % all.length;
        pos.push(pos[v * 3], pos[v * 3 + 1] - HEM, pos[v * 3 + 2]);
        nor.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]);
        kind.push(kind[v * 2], kind[v * 2 + 1]);
        for (const I of [idx, sparse]) I.push(v, all[to], w * h + to, v, w * h + to, k);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 2));
      g.setIndex(idx);
      g.sparse = new THREE.BufferGeometry(); // the same points, every second one: enough for a hillside in the haze
      for (const k in g.attributes) g.sparse.setAttribute(k, g.attributes[k]);
      g.sparse.setIndex(sparse);
      g.finer = (cut, little) => finer(g, step, cut, w, h, (i, j) => at(i0 + i, j0 + j), little);
      out.push(g);
    }
  return out;
}
// Pieces of ground meet along their rims. Each has a hem hanging down there, so a fine piece can lie next to a coarse one and no water shows through
const HEM = 0.5;
function hem(w, h) {
  const v = [];
  for (let i = 0; i < w - 1; i++) v.push(i);
  for (let j = 0; j < h - 1; j++) v.push(w - 1 + j * w);
  for (let i = w - 1; i > 0; i--) v.push(i + (h - 1) * w);
  for (let j = h - 1; j > 0; j--) v.push(j * w);
  return v;
}
// The same piece of ground cut finer: rounded between the coarse points, and rough where it is rock.
const SOFTEN = 0.6;
function* finer(g, step, cut, w, h, at, little) {
  const { position: P, normal: N, kind: K } = g.attributes,
    W = (w - 1) * cut + 1,
    D = (h - 1) * cut + 1,
    rims = hem(W, D),
    all = W * D + rims.length,
    pos = new Float32Array(all * 3),
    nor = new Float32Array(all * 3),
    kind = new Float32Array(all * 2),
    hold = new Float32Array(W * D),
    idx = new Uint32Array(((W - 1) * (D - 1) + rims.length) * 6),
    // a smooth curve past four heights: it rounds a lone high one off instead of making it a pyramid
    curve = (a, b, c, d, t) => {
      const u = 1 - t,
        t2 = t * t,
        soft = (u * u * u * a + (3 * t2 * t - 6 * t2 + 4) * b + (3 * u * u * u - 6 * u * u + 4) * c + t2 * t * d) / 6;
      return SOFTEN * soft + (1 - SOFTEN) * (b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))));
    };
  for (let j = 0; j < D; j++) {
    for (let i = 0; i < W; i++) {
      const a = Math.min((i / cut) | 0, w - 2),
        b = Math.min((j / cut) | 0, h - 2),
        f = i / cut - a,
        e = j / cut - b,
        k = a + b * w,
        o = i + j * W,
        // the same two triangles the coarse piece draws
        lerp = (A, c) => {
          const v = o => A.array[(k + o) * A.itemSize + c],
            p = v(1),
            q = v(w);
          if (f + e < 1) return v(0) + (p - v(0)) * f + (q - v(0)) * e;
          return v(w + 1) + (q - v(w + 1)) * (1 - f) + (p - v(w + 1)) * (1 - e);
        };
      const rock = lerp(K, 0),
        x = lerp(P, 0),
        z = lerp(P, 2);
      hold[o] = smooth(0, 1.5 * cut, Math.min(i, j, W - 1 - i, D - 1 - j));
      let give = 1;
      for (const q of little) {
        const r = Math.hypot(q.p.x - x, q.p.z - z);
        if (r < q.s + 0.5) give = Math.min(give, smooth(q.s * 0.5 + (step / cut) * 1.5, q.s + 0.5, r)); // it stays put under anything small enough to be buried
      }
      const [nx, ny, nz] = [lerp(N, 0), lerp(N, 1), lerp(N, 2)],
        row = r => curve(at(a - 1, b + r), at(a, b + r), at(a + 1, b + r), at(a + 2, b + r), f),
        y = mix(lerp(P, 1), curve(row(-1), row(0), row(1), row(2), e), give),
        // ledges and knuckles, deeper on steep walls where nothing sits
        rough =
          (0.5 - Math.abs(vn((x + y * 0.6) * 2.3 + 40, (z - y * 0.7) * 2.3) - 0.5) * 2) * 0.7 +
          (vn((x - y) * 6.1, (z + y) * 6.1 + 7) - 0.5) * 0.5,
        push = rough * give * smooth(0.55, 0.9, rock) * mix(0.05, 0.22, smooth(0.8, 0.35, ny));
      pos.set([x + nx * push, y + ny * push, z + nz * push], o * 3);
      nor.set([nx, ny, nz], o * 3);
      kind.set([rock, lerp(K, 1)], o * 2);
      if (i < W - 1 && j < D - 1) idx.set([o, o + W, o + 1, o + 1, o + W, o + W + 1], (i + j * (W - 1)) * 6);
    }
    yield;
  }
  for (let j = 1; j < D - 1; j++) {
    for (let i = 1; i < W - 1; i++) {
      const o = (i + j * W) * 3,
        d = (s, c) => pos[o + s * 3 + c] - pos[o - s * 3 + c],
        nx = d(W, 1) * d(1, 2) - d(W, 2) * d(1, 1),
        ny = d(W, 2) * d(1, 0) - d(W, 0) * d(1, 2),
        nz = d(W, 0) * d(1, 1) - d(W, 1) * d(1, 0),
        l = Math.hypot(nx, ny, nz) || 1,
        t = hold[o / 3];
      nor[o] = mix(nor[o], nx / l, t);
      nor[o + 1] = mix(nor[o + 1], ny / l, t);
      nor[o + 2] = mix(nor[o + 2], nz / l, t);
    }
    yield;
  }
  rims.forEach((v, n) => {
    const k = W * D + n,
      to = (n + 1) % rims.length;
    pos.set([pos[v * 3], pos[v * 3 + 1] - HEM, pos[v * 3 + 2]], k * 3);
    nor.set([nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]], k * 3);
    kind.set([kind[v * 2], kind[v * 2 + 1]], k * 2);
    idx.set([v, rims[to], W * D + to, v, W * D + to, k], ((W - 1) * (D - 1) + n) * 6);
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('kind', new THREE.BufferAttribute(kind, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}
// Soft contact shade under everything that sits on the bottom
function footprints(feet, size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d'),
    k = size / WORLD;
  x.fillStyle = '#000';
  x.fillRect(0, 0, size, size);
  for (const [a, b, r, s] of feet) {
    const X = (a + WORLD / 2) * k,
      Y = (b + WORLD / 2) * k,
      R = Math.max(r * k * 1.35, 1.5),
      g = x.createRadialGradient(X, Y, 0, X, Y, R);
    g.addColorStop(0, `rgba(255,255,255,${s})`);
    g.addColorStop(0.55, `rgba(255,255,255,${s * 0.6})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(X - R, Y - R, 2 * R, 2 * R);
  }
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  return t;
}
// The same reef from far off: every coral's colour laid on the ground, for eyes too distant to see its shape
function farColours(feet, size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d'),
    k = size / WORLD;
  x.fillStyle = 'rgba(120,100,80,0.004)';
  x.fillRect(0, 0, size, size);
  for (const [a, b, r, , t] of feet)
    if (t) {
      const h = t.clone().convertLinearToSRGB();
      x.fillStyle = `rgba(${(h.r * 255) | 0},${(h.g * 255) | 0},${(h.b * 255) | 0},.85)`;
      x.beginPath();
      x.arc((a + WORLD / 2) * k, (b + WORLD / 2) * k, Math.max(r * k * 1.15, 1), 0, 7);
      x.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.premultiplyAlpha = true;
  return t;
}
