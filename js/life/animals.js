// Single animals: who they are, where they live, what they do.
// ---------- animals
// len = metres, v = usual speed, way = how they live
const KINDS = {
  chromis: { n: 90, len: 0.1, v: 0.25, way: 'hover', homes: 5, r: 1.1 },
  anthias: { n: 110, len: 0.11, v: 0.3, way: 'hover', homes: 5, r: 1.3 },
  clown: { n: 7, len: 0.11, v: 0.18, way: 'hover', homes: 0, r: 0.3 },
  snapper: { n: 46, len: 0.27, v: 0.35, way: 'school', r: 1.8, up: 1.3 },
  redtooth: { n: 40, len: 0.27, v: 0.4, way: 'school', r: 3.2, up: 4.5 },
  trevally: { n: 11, len: 0.85, v: 1, way: 'school', r: 2.6, up: 5 },
  butterfly: { n: 8, len: 0.19, v: 0.3, way: 'pair' },
  idol: { n: 7, len: 0.21, v: 0.4, way: 'pair' },
  tang: { n: 10, len: 0.25, v: 0.45, way: 'pair' },
  emperor: { n: 4, len: 0.36, v: 0.35, way: 'pair' },
  trigger: { n: 3, len: 0.36, v: 0.35, way: 'pair' },
  cleaner: { n: 6, len: 0.1, v: 0.3, way: 'pair' },
  napoleon: { n: 1, len: 1.4, v: 0.5, way: 'pair', up: 2 },
  lionfish: { n: 3, len: 0.32, v: 0.04, way: 'pair', up: 0.25 },
  blacktip: { n: 3, len: 1.45, v: 0.85, way: 'cruise', up: 1.6 },
  turtle: { n: 2, len: 1.05, v: 0.42, way: 'cruise', up: 2.6 },
  manta: { n: 1, len: 2.4, v: 0.95, way: 'cruise', up: 6.5 },
  ray: { n: 3, len: 0.75, v: 0.3, way: 'cruise', up: 0.12 },
  damsel: { n: 34, len: 0.06, v: 0.25, way: 'hover', homes: 1, r: 0.8 },
  humbug: { n: 26, len: 0.07, v: 0.2, way: 'hover', homes: 1, r: 0.5 },
  firefish: { n: 6, len: 0.07, v: 0.12, way: 'hover', homes: 1, r: 0.35 },
  clark: { n: 5, len: 0.11, v: 0.2, way: 'hover', homes: 0, r: 0.4 },
  convict: { n: 26, len: 0.17, v: 0.35, way: 'school', r: 1.5, up: 0.7 },
  batfish: { n: 6, len: 0.42, v: 0.35, way: 'school', r: 1.3, up: 3.2 },
  squid: { n: 7, len: 0.32, v: 0.3, way: 'school', r: 1.2, up: 2.2 },
  threadfin: { n: 6, len: 0.18, v: 0.3, way: 'pair' },
  raccoon: { n: 4, len: 0.17, v: 0.3, way: 'pair' },
  regal: { n: 3, len: 0.2, v: 0.3, way: 'pair' },
  bicolor: { n: 6, len: 0.13, v: 0.3, way: 'pair' },
  boxfish: { n: 2, len: 0.24, v: 0.2, way: 'pair' },
  puffer: { n: 2, len: 0.38, v: 0.22, way: 'pair' },
  grouper: { n: 3, len: 0.28, v: 0.12, way: 'pair', up: 0.12 },
  barracuda: { n: 1, len: 1.25, v: 0.6, way: 'cruise', up: 4.6 },
  eagle: { n: 1, len: 2.6, v: 0.8, way: 'cruise', up: 3.4 },
  zebra: { n: 1, len: 2, v: 0.5, way: 'cruise', up: 0.4 },
  moray: { n: 4, len: 1.6, v: 0, way: 'den' },
  garden: { n: small ? 34 : 56, len: 0.42, v: 0, way: 'garden' },
  // d = the depths it keeps to, on = the coral it lives in, as = whose shape it borrows
  picasso: { n: 3, len: 0.22, v: 0.35, way: 'pair', d: [2, 7] },
  lemonpeel: { n: 5, len: 0.12, v: 0.3, way: 'pair', d: [3, 20] },
  flame: { n: 4, len: 0.1, v: 0.3, way: 'pair', d: [6, 40], up: 0.2 },
  sailfin: { n: 4, len: 0.3, v: 0.35, way: 'pair', d: [2, 34] },
  foxface: { n: 4, len: 0.2, v: 0.3, way: 'pair', d: [3, 25] },
  sixline: { n: 5, len: 0.07, v: 0.25, way: 'pair', d: [2, 20], up: 0.15 },
  melanurus: { n: 6, len: 0.11, v: 0.35, way: 'pair', d: [2, 15] },
  tusk: { n: 3, len: 0.24, v: 0.3, way: 'pair', d: [5, 28] },
  copperband: { n: 3, len: 0.17, v: 0.28, way: 'pair', d: [2, 25] },
  klein: { n: 10, len: 0.13, v: 0.3, way: 'pair', d: [8, 44] },
  saddle: { n: 2, len: 0.2, v: 0.3, way: 'pair', d: [2, 30] },
  naso: { n: 6, len: 0.35, v: 0.45, way: 'pair', d: [3, 42], up: 0.8 },
  blueface: { n: 3, len: 0.35, v: 0.32, way: 'pair', d: [8, 34] },
  cowfish: { n: 2, len: 0.3, v: 0.16, way: 'pair', d: [4, 40], up: 0.25 },
  porcupine: { n: 3, len: 0.36, v: 0.22, way: 'pair', d: [3, 35] },
  mandarin: { n: 3, len: 0.06, v: 0.05, way: 'pair', d: [3, 17], up: 0.04 },
  parrot: { n: 8, len: 0.4, v: 0.5, way: 'pair', d: [2, 22] },
  cuttle: { n: 3, len: 0.4, v: 0.14, way: 'pair', d: [4, 26], up: 0.45 },
  giantgrouper: { n: 2, len: 1.9, v: 0.3, way: 'pair', d: [20, 44], up: 0.9 },
  moon: { n: small ? 9 : 16, len: 0.3, v: 0, way: 'drift' },
  powder: { n: 22, len: 0.2, v: 0.4, way: 'school', r: 1.5, up: 0.7, d: [2, 14] },
  catfish: { n: small ? 30 : 60, len: 0.15, v: 0.22, way: 'school', r: 0.42, up: 0.22, d: [4, 26] },
  amberjack: { n: 9, len: 0.95, v: 1.1, way: 'school', r: 2.6, up: 2.6, d: [20, 46] },
  azure: { n: 32, len: 0.06, v: 0.22, way: 'hover', homes: 4, r: 0.7, d: [2, 18], on: ['staghorn', 'acropora'] },
  lyretail: {
    n: small ? 44 : 80,
    len: 0.1,
    v: 0.3,
    way: 'hover',
    homes: 6,
    r: 1.3,
    d: [5, 30],
    on: ['acropora', 'millepora', 'barrel', 'table']
  },
  pajama: { n: 16, len: 0.07, v: 0.12, way: 'hover', homes: 2, r: 0.35, d: [2, 14], on: ['nest', 'finger', 'staghorn'] },
  domino: { n: 14, len: 0.1, v: 0.25, way: 'hover', homes: -2, r: 0.7 },
  skunk: { n: 8, len: 0.09, v: 0.18, way: 'hover', homes: -3, r: 0.3 },
  tomato: { n: 1, len: 0.12, v: 0.22, way: 'hover', homes: -4, r: 0.35 },
  maroon: { n: 2, len: 0.13, v: 0.2, way: 'hover', homes: -5, r: 0.35 },
  flamehawk: { n: 4, len: 0.08, v: 0, way: 'sit', on: ['cauliflower'], d: [2, 16] },
  longhawk: { n: 4, len: 0.11, v: 0, way: 'sit', on: ['fan'], d: [10, 44] },
  blenny: { n: 5, len: 0.08, v: 0, way: 'sit', on: ['maze', 'honeycomb'], d: [2, 20] },
  kuda: { n: 2, len: 0.1, v: 0, way: 'sit', on: ['fan'], d: [9, 24] },
  pygmy: { n: 6, len: 0.01, v: 0, way: 'sit', on: ['fan'], d: [16, 40] },
  boxer: { n: 4, len: 0.09, v: 0, way: 'sit', on: ['ledge', 'barrel'], d: [4, 40] },
  lobster: { n: 4, len: 0.34, v: 0, way: 'sit', on: ['ledge'], d: [4, 32] },
  watchman: { n: 4, len: 0.09, v: 0, way: 'sit', on: ['rubble'], d: [3, 18] },
  honeymoray: { n: 2, len: 1.5, v: 0, way: 'den', from: 4 },
  snowflake: { n: 2, len: 0.7, v: 0, way: 'den', from: 6 },
  ribbon: { n: 3, len: 1, v: 0, way: 'garden', by: [3.4, 0.6] },
  octopus: { n: 4, len: 0.62, v: 0, way: 'octopus' },
  rover: { as: 'moray', n: 1, len: 1.4, v: 0.42, way: 'cruise', up: 0.16 },
  partner: { as: 'grouper', n: 1, len: 0.5, v: 0.6, way: 'pair', up: 0.5 },
  sandpuffer: { as: 'puffer', n: 1, len: 0.12, v: 0.16, way: 'cruise', up: 0.08 }
};
const kin = id => (LIFE[id] ? id : KINDS[id].as); // the name it goes by
const NIGHT = {
  lionfish: 7,
  blacktip: 1.5,
  moray: 1,
  squid: 1.2,
  snapper: 1.2,
  porcupine: 2,
  raccoon: 1,
  giantgrouper: 1,
  cuttle: 0.6,
  rover: 1.4,
  partner: 1,
  puffer: 1,
  parrot: 0.05,
  sandpuffer: 0
}; // who is busier after dark; the other small fish tuck into the coral
const LOOPS = {
  blacktip: [
    [4, 24, 20, 15],
    [-14, 24, 15, 10],
    [12, 10, 17, 9]
  ],
  turtle: [
    [-3, 8.5, 9, 6],
    [16, 20, 12, 9]
  ],
  manta: [[2, 20, 24, 17]],
  ray: [
    [-9, 11, 4, 3],
    [12, 18, 5, 4],
    [3, 29, 6, 4]
  ],
  barracuda: [[7, 13, 13, 9]],
  eagle: [[-4, 26, 20, 12]],
  zebra: [[5, 29, 9, 6]],
  rover: [[1, 12, 6.5, 5.5]],
  sandpuffer: [[circle.x, circle.z, 0.8, 0.8]]
};
const near4 = (ids, x, z) =>
  ids
    .flatMap(i => all[i] || [])
    .filter(o => o.s > (ids[0] == 'rubble' ? 0.3 : 0.6))
    .sort((a, b) => Math.hypot(a.p.x - x, a.p.z - z) - Math.hypot(b.p.x - x, b.p.z - z))[0];
// how each body moves: sideways like a fish, up and down like a whale, or on wings
const GAIT = {
  turtle: { WINGS: '.55', WINGLAG: '1.6' },
  manta: { WINGS: '.42', WINGLAG: '2.6' },
  oceanmanta: { WINGS: '.40', WINGLAG: '2.6' },
  ray: { WINGS: '.16', WINGLAG: '9.0' },
  eagle: { WINGS: '.55', WINGLAG: '2.2' },
  garden: { EEL: 1 },
  ribbon: { EEL: 1 },
  moon: { PULSE: 1 },
  octopus: { CREEP: 1, CAMO: 1 },
  cuttle: { FISH: '.014', BANDS: 1 },
  whaleshark: { FISH: '.05' }
};
// a whale shark's head is broad and flat, with the mouth right at the front
{
  const p = shape.whaleshark.near.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      side = Math.sign(z),
      // the eyes move with the head but keep their own shape
      [ex, ey, ez] = Math.hypot(x - 0.4545, y + 0.02, Math.abs(z) - 0.1055) < 0.0118 ? [0.4545, -0.02, 0.1055 * side] : [x, y, z],
      t = smooth(0.12, 0.5, ex);
    p.setXYZ(
      i,
      (ex > 0.4 ? 0.4 + (ex - 0.4) * 0.62 : ex) + (x - ex) * 0.7,
      ey * (1 + t * 0.25) + (y - ey) * 0.7,
      ez * (1 + t * t * 1.5) + (z - ez) * 0.7
    );
  }
}
for (const id of ['humpback', 'orca', 'dolphin', 'dugong', 'sperm']) GAIT[id] = { FISH: '.05', FLUKE: 1 };
const WAG = {
  blacktip: '.075',
  zebra: '.10',
  lionfish: '.03',
  boxfish: '.02',
  cowfish: '.02',
  puffer: '.025',
  porcupine: '.025',
  squid: '.012',
  moray: '.05',
  rover: '.11',
  whaleshark: '.05',
  hammerhead: '.075',
  tiger: '.065',
  sunfish: '.03',
  sailfish: '.05',
  oarfish: '.05',
  frilled: '.09',
  nautilus: '.004',
  lobster: '.0',
  boxer: '.0',
  pygmy: '.01',
  kuda: '.015',
  flamehawk: '.01',
  longhawk: '.01',
  blenny: '.015',
  watchman: '.015',
  snowflake: '.05',
  honeymoray: '.05'
};
function hide(as, id = as, more = {}) {
  const mv = GAIT[id] || GAIT[as] || { FISH: WAG[id] || WAG[as] || '.062' },
    map = skins[as];
  return mat(
    LIFE_V,
    (mv.CAMO ? ROCK : '') + (COATS[as] ? COAT_KIT : '') + LIFE_F,
    {
      WRAP: '.3',
      SHINE: ['turtle', 'ray', 'octopus'].includes(as) ? '.10' : '.32',
      ...mv,
      ...(COATS[as] ? { COAT: one(COATS[as]) } : {}),
      ...(map ? { MAP: 1, ...(as == 'turtle' || as == 'garden' ? {} : { CUT: 1 }) } : {}),
      ...more
    },
    { uMap: { value: map || null }, ...(mv.CAMO ? { uRock: { value: tex[3] }, uRockN: { value: tex[4] } } : {}) },
    { side: THREE.DoubleSide, ...(as == 'moon' ? { transparent: true, depthWrite: false } : {}) }
  );
}
const fishes = [],
  agents = [];
// a place on the reef at the right depth: half on the coral heads, the rest anywhere, the drop-off, the canyon and the blue hole included
const edgeSpot = () => {
  const q = rnd();
  if (q < 0.25) {
    const a = rnd() * 6.283,
      u = HOLE[2] - 1.8 + rnd() * 2;
    return [HOLE[0] + Math.cos(a) * u, HOLE[1] + Math.sin(a) * u];
  }
  if (q < 0.42) {
    const z = 8 + rnd() * 36;
    return [canyonX(z) + (rnd() - 0.5) * 6, z];
  }
  if (q < 0.58) return [(rnd() < 0.4 ? 30 : rnd() < 0.6 ? 38 : 46) + (rnd() - 0.5) * 5, -4 + rnd() * 44];
  if (q < 0.72) {
    const t = TOWERS[(rnd() * TOWERS.length) | 0],
      a = rnd() * 6.283,
      u = t[2] * (0.6 + rnd());
    return [t[0] + Math.cos(a) * u, t[1] + Math.sin(a) * u];
  }
  return [(rnd() - 0.5) * 70, 44 + rnd() * 9];
};
const spot = (d = [1, 24]) => {
  for (let i = 0; i < 90; i++) {
    let x, z;
    if (d[1] > 24 && rnd() < 0.6) [x, z] = edgeSpot();
    else {
      const h = HEADS[(rnd() * HEADS.length) | 0],
        w = rnd() < 0.7;
      x = w ? h[0] + (rnd() - 0.5) * h[2] * 2.6 : (rnd() - 0.5) * 70;
      z = w ? h[1] + (rnd() - 0.5) * h[2] * 2.6 : -24 + rnd() * 24;
    }
    const y = floorAt(x, z);
    if (-y >= d[0] && -y <= d[1]) return V(x, y, z);
  }
  return V(0, floorAt(0, 8), 8);
};
// an open bit of rock with nothing growing on it
const bareRock = (d, near) => {
  let best = null;
  for (let i = 0; i < 260; i++) {
    const p = near ? V(near.x + (rnd() - 0.5) * 12, 0, near.z + (rnd() - 0.5) * 12) : spot(d);
    p.y = floorAt(p.x, p.z);
    if (-p.y < d[0] || -p.y > d[1] || bed(p.x, p.z)[1] < 0.9) continue;
    const n = slope(p.x, p.z, 0.3);
    if (n.y < 0.45) continue;
    let c = 1.2;
    around(p.x, p.z, o => {
      const q = Math.hypot(o.p.x - p.x, o.p.z - p.z) - o.s * 0.5;
      if (q < c) c = q;
    });
    const v = c + n.y * 0.3;
    if (!best || v > best.v) best = { p, n, v };
  }
  return best;
};
for (const id in KINDS) {
  const k = KINDS[id],
    s = shape[k.as || id],
    m = hide(k.as || id, id);
  const f = { id, k, near: crowd(s.near, m, k.n), far: crowd(s.far, m, k.n), list: [] };
  fishes.push(f);
  let homes = [];
  if (k.homes < -1) homes = k.homes == -2 ? nemo2 : k.homes == -3 ? nemo3 : [nemo4[k.homes + 5]];
  else if (k.on && k.way == 'hover') {
    const c = k.on.flatMap(i => all[i] || []).filter(o => o.s > (id == 'pajama' ? 0.3 : 0.45) && -o.p.y > k.d[0] && -o.p.y < k.d[1]);
    for (let i = 0; i < k.homes; i++) {
      const o = c[(rnd() * c.length) | 0];
      homes.push(o.p.clone().add(V(0, o.s * 0.45, 0)));
    }
  } else if (id == 'clown') homes = nemo;
  else if (id == 'clark') homes = nemo2;
  else if (id == 'firefish')
    homes = [
      [-6, 9],
      [6, 8],
      [-1, 16]
    ].map(([x, z]) =>
      near4(['rubble'], x, z)
        .p.clone()
        .add(V(0, 0.25, 0))
    );
  else if (id == 'damsel' || id == 'humbug')
    homes = (
      id == 'damsel'
        ? [
            [-9, 1],
            [-4, -4],
            [9, 4],
            [3, 9]
          ]
        : [
            [-5, 6],
            [4, 13],
            [-14, 10],
            [10, 1]
          ]
    ).map(([x, z]) => {
      const o = near4(['staghorn', 'acropora', 'millepora'], x, z);
      return o.p.clone().add(V(0, o.s * 0.4, 0));
    });
  else if (k.way == 'hover')
    homes = [
      [-6, 5],
      [1, 12],
      [8, 2.5],
      [-15, 13],
      [0, -1],
      [15, 14],
      [-4, 21],
      [-9, -9],
      [7, -8],
      [11, 23]
    ]
      .slice(id == 'anthias' ? 0 : 3)
      .concat(
        id == 'anthias'
          ? []
          : [
              [2, 10],
              [-7, 4]
            ]
      )
      .filter((_, i) => i % 2 == (id == 'anthias' ? 0 : 1) || i > 6)
      .map(([x, z]) => {
        const o = near4(['acropora', 'staghorn', 'table', 'cauliflower', 'millepora'], x, z);
        return o.p.clone().add(V(0, o.s * 0.45, 0));
      });
  const lead = { t: V(0, 0, 0), p: spot(k.d), next: 0 };
  if (id == 'snapper') lead.p = V(-3.5, -9, 8);
  if (id == 'trevally') lead.p = V(6, -6, 18);
  if (id == 'redtooth') lead.p = V(-10, -6, 14);
  if (id == 'convict') lead.p = V(-5, -7, 2);
  if (id == 'batfish') lead.p = V(3, -7, 12);
  if (id == 'squid') lead.p = V(-12, -5, 10);
  if (k.d) lead.p.y += k.up;
  lead.t.copy(lead.p);
  for (let i = 0; i < k.n; i++) {
    const h = homes.length ? homes[i % homes.length] : null,
      a = {
        id: kin(id),
        kind: id,
        k,
        h,
        lead,
        i,
        p: V(0, 0, 0),
        v: V(rnd() - 0.5, 0, rnd() - 0.5)
          .normalize()
          .multiplyScalar(0.2),
        t: V(0, 0, 0),
        next: 0,
        s: k.len * (0.72 + rnd() * 0.42),
        ph: rnd() * 9,
        off: V(rnd() - 0.5, (rnd() - 0.5) * 0.6, rnd() - 0.5).multiplyScalar(2 * (k.r || 1)),
        sp: 0.8 + rnd() * 0.4,
        fl: -20,
        u: rnd() * 6.28,
        M: new THREE.Matrix4(),
        f: V(1, 0, 0)
      };
    if (h)
      a.p
        .copy(h)
        .addScaledVector(a.off, 0.7)
        .add(V(0, k.r * 0.5, 0));
    else if (k.way == 'school') a.p.copy(lead.p).add(a.off);
    else if (k.way == 'den') {
      const d = dens[(i + (k.from || 0)) % dens.length];
      a.den = d;
      a.f.copy(d.f);
      a.p.copy(d.p);
      a.out = 1;
    } else if (k.way == 'garden') {
      const q = Math.sqrt((i + 0.5) / k.n) * 2.3,
        w = i * 2.4;
      a.p.set(
        sand.x + Math.cos(w) * q + (rnd() - 0.5) * 0.2 + (k.by ? k.by[0] : 0),
        0,
        sand.z + Math.sin(w) * q + (rnd() - 0.5) * 0.2 + (k.by ? k.by[1] : 0)
      );
      a.out = 1;
    } else if (k.way == 'sit') {
      // it lives on one coral: a point on that coral, facing out
      const c = k.on.flatMap(q => all[q] || []).filter(o => o.s > (k.on[0] == 'rubble' ? 0.3 : 0.4) && -o.p.y > k.d[0] && -o.p.y < k.d[1]);
      if (id == 'pygmy' && f.fan) c.length = 0;
      const o = f.fan || c[(rnd() * c.length) | 0],
        fan = o.k == 'fan' || k.on[0] == 'fan';
      if (id == 'pygmy') f.fan = o;
      const g = shape[k.on.find(q => all[q] && all[q].includes(o))];
      w0.set(fan ? (rnd() - 0.5) * 0.35 : 0, fan ? (0.45 + rnd() * 0.35) * g.h : g.h * 0.97, fan ? 0.035 : 0).applyMatrix4(o.m);
      a.p.copy(w0);
      const u = rnd() * 6.28;
      if (k.on[0] == 'ledge' || k.on[0] == 'rubble') {
        a.p.set(o.p.x + Math.cos(u) * o.s * 0.55, 0, o.p.z + Math.sin(u) * o.s * 0.55);
        a.p.y = onBed(a.p.x, a.p.z, GRID(small));
      }
      if (fan) {
        w0.set(1, 0, 0).transformDirection(o.m);
        a.f.copy(w0).multiplyScalar(rnd() < 0.5 ? 1 : -1);
      } else a.f.set(Math.cos(u), 0, Math.sin(u));
      a.p.y += a.s * s.h * 0.46;
    } else if (k.way == 'octopus') a.o = [1, 0, 0, a.ph];
    else if (k.way == 'drift') a.p.set((rnd() - 0.5) * 50, -3 - rnd() * 16, rnd() * 46);
    else if (k.way == 'cruise') {
      a.loop = LOOPS[id][i % LOOPS[id].length];
      a.dir = i % 2 ? -1 : 1;
      a.u = [2.2, 4, 1][i % 3];
      a.p.set(a.loop[0] + Math.cos(a.u) * a.loop[2], -8, a.loop[1] + Math.sin(a.u) * a.loop[3]);
    } else {
      a.p.copy(
        i < 2 && id != 'napoleon'
          ? k.d
            ? spot([k.d[0], Math.min(k.d[1], k.d[0] + 9)])
            : V([-5, 3, 7, -8][(i * 2 + id.length) % 4], 0, [7, 14, 5, 6][(i + id.length) % 4])
          : spot(k.d)
      );
    }
    a.fl = floorAt(a.p.x, a.p.z);
    if (!h && k.way != 'school' && k.v) a.p.y = Math.min(a.fl + (k.up || 0.4), -1.2);
    if (k.v) a.p.y = Math.max(a.p.y, a.fl + 0.3);
    a.t.copy(a.p);
    f.list.push(a);
    agents.push(a);
  }
}
const kindOf = id => fishes.find(f => f.id == id).list;
const w1 = V(0, 0, 0),
  w2 = V(0, 0, 0),
  X = V(0, 0, 0),
  Y = V(0, 0, 0),
  Z = V(0, 0, 0),
  UP = V(0, 1, 0);
// two octopuses live alone. Two more sit an arm's length apart, for a reason
const octo = kindOf('octopus'),
  homesO = [bareRock([5, 14], V(-7, 0, 3)), bareRock([6, 18], V(2, 0, 11))];
{
  const c = homesO[1] || homesO[0];
  let g = bareRock([5, 20], V(-16, 0, 12)) || c;
  octo.forEach((o, i) => {
    const h = i < 2 ? homesO[i] : g;
    o.home = h;
    o.n = h.n.clone();
    o.p.copy(h.p);
    o.t.copy(h.p);
    o.state = 0;
    o.wait = 0;
    if (i == 3) {
      w0.set(h.n.y, 0, -h.n.x).setLength(0.95);
      let b = null;
      for (let k = 0; k < 8; k++) {
        const a = k * 0.785,
          x = h.p.x + Math.cos(a) * 0.95,
          z = h.p.z + Math.sin(a) * 0.95,
          e = Math.abs(floorAt(x, z) - h.p.y);
        if (!b || e < b.e) b = { x, z, e };
      }
      o.p.set(b.x, floorAt(b.x, b.z), b.z);
      o.t.copy(o.p);
      o.n = slope(b.x, b.z, 0.3);
    }
    o.s = i == 3 ? 0.5 : i == 2 ? 0.66 : o.s;
  });
}
// his arm, reaching across to her
(() => {
  const a = octo[3],
    b = octo[2],
    q = [0, 0.25, 0.5, 0.75, 1].map(t =>
      a.p
        .clone()
        .lerp(b.p, mix(0.02, 0.95, t))
        .add(V(Math.sin(t * 5) * 0.03, 0.05 + Math.sin(t * 3.14) * 0.17, Math.cos(t * 4) * 0.03))
    ),
    g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 30, 0.022, 8),
    n = g.attributes.position.count,
    c = new Float32Array(n * 4),
    uv = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < n; i++) {
    c.set([0.78, 0.52, 0.42, 1], i * 4);
    const t = uv.getX(i),
      o = new THREE.CatmullRomCurve3(q).getPointAt(clamp(t, 0, 1)),
      k = 1.25 - 0.95 * t;
    p.setXYZ(i, o.x + (p.getX(i) - o.x) * k, o.y + (p.getY(i) - o.y) * k, o.z + (p.getZ(i) - o.z) * k);
  }
  g.setAttribute('tint', new THREE.BufferAttribute(c, 4));
  const m = crowd(g, octo.length && fishes.find(f => f.id == 'octopus').near.material, 1);
  put(m, new THREE.Matrix4(), [0.35, 0, 0, 1]);
  done(m);
  return m;
})();
function octopus(a, dt, T, away) {
  const o = a.o,
    pair = a.i > 1;
  o[3] = a.ph;
  if (a.state == 0) {
    a.wait -= dt;
    const spook = pair ? 1.1 : 2.3;
    o[0] = mix(o[0], pair ? 0.25 : 1, 1 - Math.exp(-dt * 2.2));
    o[1] = mix(o[1], 0, 1 - Math.exp(-dt * 2));
    o[2] = mix(o[2], a.i == 3 ? 0.9 : 0, 1 - Math.exp(-dt * 3));
    if (away < spook && !pair && a.wait < 0) {
      a.state = 1;
      a.wait = 0.55;
      if (inView(a.p, 6) && clear(a.p)) say('camo', { at: () => a.p });
    } else if (pair && away < spook) o[1] = mix(o[1], 0.6, 1 - Math.exp(-dt * 5));
  } else if (a.state == 1) {
    o[0] = mix(o[0], 0, 1 - Math.exp(-dt * 12));
    o[1] = mix(o[1], 1, 1 - Math.exp(-dt * 12));
    if ((a.wait -= dt) < 0) {
      let b = null;
      for (let i = 0; i < 4; i++) {
        const q = bareRock([4, 20], a.home.p);
        if (q && (!b || q.p.distanceTo(eye) > b.p.distanceTo(eye))) b = q;
      }
      a.state = 2;
      if (b) {
        a.t.copy(b.p);
        a.n2 = b.n;
      }
      smoke(a.p, small ? 16 : 34, 0.16, [0.012, 0.01, 0.014], 0.5, 5);
      Sound.tone(190, 70, 0.35, 0.2);
    }
  } else if (a.state == 3) {
    a.wait -= dt;
    const t = 14 - a.wait; // it was the rock: colour floods in, it walks a little, and it is gone again
    if (away < 1.3) {
      a.state = 1;
      a.wait = 0.4;
      return;
    }
    const own = smooth(1.2, 3, t) * smooth(13.5, 11.5, t);
    o[0] = 1 - own * (0.82 + 0.18 * Math.sin(T * 2.6));
    o[1] = 0.1 * own * Math.max(0, Math.sin(T * 1.7));
    o[2] = 0;
    if (t > 2.8 && t < 11) {
      w2.subVectors(a.t, a.p);
      const l = w2.length();
      if (l > 0.05) {
        a.p.addScaledVector(w2, Math.min(1, (dt * 0.22 * (1 + 0.8 * Math.sin(T * 3.2))) / l));
        a.p.y = floorAt(a.p.x, a.p.z);
        a.n.lerp(a.n2, Math.min(1, dt * 0.6)).normalize();
        a.u += Math.sin(T * 1.1) * dt * 0.5;
      }
    }
    if (t > 2 && !a.told && inView(a.p, 9)) {
      a.told = 1;
      say('reveal', { at: () => a.p });
    }
    if (a.wait < 0) {
      a.state = 0;
      a.wait = 3;
    }
  } else {
    w2.subVectors(a.t, a.p);
    const l = w2.length();
    a.p.addScaledVector(w2, Math.min(1, ((dt * 2.1) / Math.max(l, 0.01)) * (1 + 0.5 * Math.sin(T * 7))));
    a.p.y = Math.max(a.p.y, floorAt(a.p.x, a.p.z) + Math.min(0.5, l * 0.4));
    o[1] = mix(o[1], 0.25, dt);
    if (l < 0.12) {
      a.state = 0;
      a.wait = 6;
      a.n.copy(a.n2 || a.n);
    }
  }
  const fly = a.state == 2;
  Y.copy(
    fly
      ? w1
          .copy(w2)
          .normalize()
          .multiplyScalar(-1)
          .add(w0.set(0, 0.6, 0))
          .normalize()
      : a.n
  );
  X.set(Math.cos(a.u), 0, Math.sin(a.u));
  Z.crossVectors(X, Y).normalize();
  X.crossVectors(Y, Z);
  const e = fly ? 0.62 : 1;
  a.M.makeBasis(X, Y, Z)
    .scale(w1.set(a.s * e, a.s * (fly ? 1.5 : 1), a.s * e))
    .setPosition(a.p.x + a.n.x * a.s * 0.15, a.p.y + a.s * shape.octopus.h * (fly ? 0 : 0.4), a.p.z + a.n.z * a.s * 0.15);
}
// the cleaning station: the big wrasse comes, holds still, and lets the little ones work
const big = kindOf('napoleon')[0],
  desk = (() => {
    const o = near4(['maze', 'honeycomb', 'table'], -4, 22);
    return V(o.p.x, floorAt(o.p.x, o.p.z) + 1.7, o.p.z);
  })(),
  docked = T => env.night < 0.4 && (T + 20) % 95 < 48;
const rover = kindOf('rover')[0],
  partner = kindOf('partner')[0];
function live(dt, T) {
  let k = 0;
  const dark = env.night,
    flowing = U.uFlow.value.length();
  for (const a of agents) {
    const K = a.k;
    k++;
    const away = a.p.distanceTo(eye);
    let push = 1;
    if (!K.v) {
      const s = a.s;
      a.ph += dt * (K.way == 'den' ? 0.9 : 1);
      if (K.way == 'octopus') {
        octopus(a, dt, T, away);
        continue;
      }
      if (K.way == 'sit') {
        if (a.dance) {
          waltz(a, dt, T);
          continue;
        }
        const near = smooth(1.1, 0.5, away) * (K.on[0] == 'maze' || K.on[0] == 'rubble' ? 1 : 0);
        X.copy(a.f);
        if (K.on[0] != 'fan') X.applyAxisAngle(UP, Math.sin(T * 0.23 + a.i * 2) * 0.5 * smooth(0.2, 0.8, Math.sin(T * 0.37 + a.ph * 0.1)));
        Z.crossVectors(X, UP).normalize();
        Y.crossVectors(Z, X);
        a.M.makeBasis(X, Y, Z)
          .scale(w1.set(s, s, s))
          .setPosition(a.p.x, a.p.y - near * s * 1.2, a.p.z);
        a.ph += dt * 3;
        continue;
      } // blennies and gobies duck into a hole
      if (K.way == 'drift') {
        a.ph += dt * 2.2;
        a.p.addScaledVector(U.uFlow.value, dt * 0.9);
        a.p.y += (Math.sin(a.ph * 0.5) * 0.1 + Math.sin(T * 0.05 + a.i) * 0.03) * dt;
        a.p.x += dt * 0.03;
        for (const q of ['x', 'z']) {
          const e = a.p[q] - eye[q];
          if (e > 22) a.p[q] -= 44;
          else if (e < -22) a.p[q] += 44;
        }
        const f = floorAt(a.p.x, a.p.z) + 1;
        if (a.p.y < f) a.p.y = f;
        a.p.y = Math.min(a.p.y, -1);
        X.set(Math.cos(a.u), 0, Math.sin(a.u));
        Y.set(Math.sin(T * 0.11 + a.i) * 0.25, 1, Math.cos(T * 0.13 + a.i) * 0.25).normalize();
        Z.crossVectors(X, Y).normalize();
        X.crossVectors(Y, Z);
        a.M.makeBasis(X, Y, Z)
          .scale(w1.set(s, s, s))
          .setPosition(a.p);
        continue;
      }
      if (K.way == 'garden') {
        // garden eels stand in their burrows and sink away when a diver comes near
        a.out = mix(a.out, smooth(1.7, 3.6, away), 1 - Math.exp(-dt * (away < 3 ? 3.5 : 0.5)));
        X.set(Math.sin(T * 0.7 + a.ph * 0.3) * 0.1 + 0.06, 1, Math.sin(T * 0.5 + a.i) * 0.08).normalize();
        Y.set(-1, 0, Math.sin(a.i * 7) * 0.35);
        Z.crossVectors(X, Y).normalize();
        Y.crossVectors(Z, X);
        a.p.y = a.fl + (a.out * (0.5 + 0.2 * Math.sin(a.i * 5)) - 0.52) * s;
      } else {
        // a moray watches from its hole, and draws back a little
        a.out = mix(a.out, smooth(0.7, 1.8, away), 1 - Math.exp(-dt * 1.5));
        X.copy(a.f);
        a.reach = 0.12 + dark * 0.22;
        X.x += Math.sin(T * 0.35 + a.i * 2) * 0.12;
        X.y += Math.sin(T * 0.5 + a.i) * 0.05;
        X.normalize();
        Z.crossVectors(X, UP).normalize();
        Y.crossVectors(Z, X);
        a.p.copy(a.den.p).addScaledVector(X, (-0.3 + a.reach * a.out) * s);
      }
      a.M.makeBasis(X, Y, Z)
        .scale(w1.set(s, s, s))
        .setPosition(a.p);
      continue;
    }
    if ((k + beat) % 6 == 0) a.fl = floorAt(a.p.x, a.p.z);
    if (K.way == 'hover') {
      // little fish keep to their coral, and dive into it when a diver comes too close
      const scare = clamp(1.6 - away / 1.5, 0, 1);
      if (T > a.next) {
        a.next = T + 0.6 + rnd() * 2.6;
        a.t.copy(a.h).add(w1.set(rnd() - 0.5, rnd() * 0.9 + 0.1, rnd() - 0.5).multiplyScalar(K.r * 2 * (rnd() * 0.5 + 0.5)));
      }
      w1.copy(a.t);
      if (dark > 0.3) w1.lerp(a.h, dark * 0.85);
      if ((a.kind == 'clown' || a.kind == 'tomato') && away < 2.6 && dark < 0.4 && a.i < 2) {
        const q = 0.5 + 0.5 * Math.sin(T * 2.4 + a.i * 3);
        w1.lerpVectors(a.h, eye, 0.25 + 0.45 * q);
        w1.y = mix(a.h.y, eye.y - 0.12, 0.3 + 0.4 * q);
        push = 7;
        if (away < 2 && inView(a.p, 4)) say('guard', { at: () => a.p });
      } else if (scare > 0) {
        w1.lerp(a.h, scare);
        push += scare * 5;
      }
      for (const f of fright) {
        const l = a.p.distanceTo(f);
        if (l < 2.4) {
          w1.copy(a.h).addScaledVector(w2.subVectors(a.p, f).normalize(), 0.6);
          push = 7;
        }
      }
    } else if (K.way == 'school') {
      const L = a.lead;
      if (a.i == 0) {
        if (T > L.next || L.p.distanceTo(L.t) < 1.5) {
          L.next = T + 14 + rnd() * 14;
          if (K.d) L.t.copy(spot(K.d)).setY(0);
          else {
            const h = HEADS[(rnd() * 8) | 0];
            L.t.set(h[0] + (rnd() - 0.5) * 9, 0, h[1] + (rnd() - 0.5) * 9);
          }
        }
        w2.subVectors(L.t, L.p).setY(0);
        const l = w2.length() || 1;
        L.p.addScaledVector(w2, (dt * K.v * Math.min(1, l * 0.4)) / l);
        L.p.y = mix(L.p.y, Math.min(floorAt(L.p.x, L.p.z) + K.up, -1.5), dt * 0.5);
      }
      w1.copy(L.p).add(a.off);
      if (a.kind == 'catfish') w1.y += Math.sin(T * 1.3 + a.ph) * 0.14 + 0.12;
      w1.x += Math.sin(T * 0.25 + a.ph) * 0.5;
      w1.y += Math.sin(T * 0.4 + a.ph * 2) * 0.2;
      w1.z += Math.cos(T * 0.22 + a.ph) * 0.5;
      w2.subVectors(w1, a.p);
      if (w2.length() < 0.5) w1.copy(a.p).addScaledVector(w3.subVectors(L.t, L.p).setY(0).normalize(), 1);
      push = clamp(w2.length() * 0.9, 0.35, 2.4);
      if (away < 2.2) {
        w1.addScaledVector(w2.subVectors(a.p, eye).normalize(), (2.2 - away) * 2.5);
        push += 2;
      }
    } else if (K.way == 'pair') {
      if ((T > a.next || a.p.distanceTo(a.t) < 0.3) && a.kind == 'parrot' && away < 11 && dark < 0.4 && a.fl > -30 && a.p.y - a.fl < 1) {
        Sound.crunch(0.16 * smooth(11, 1, away));
        smoke(w0.copy(a.p).setY(a.p.y - 0.1), 5, 0.05, [0.62, 0.56, 0.46], 0.12, 3.5);
        if (away < 6 && inView(a.p, 6) && clear(a.p)) say('parrot', { at: () => a.p });
      }
      if (T > a.next || a.p.distanceTo(a.t) < 0.3) {
        a.next = T + 3 + rnd() * 7;
        const lone = a.i % 2 == 0 || a.id == 'napoleon',
          mate = lone ? null : agents[k - 2];
        if (mate && mate.id == a.id) a.t.copy(mate.t).add(w1.set(rnd() - 0.5, 0, rnd() - 0.5));
        else {
          const r = a.id == 'lionfish' || K.v < 0.17 ? 1 : 4.5;
          a.t.set(a.p.x + (rnd() - 0.5) * r * 2, 0, a.p.z + (rnd() - 0.5) * r * 2);
          const f = floorAt(a.t.x, a.t.z);
          if (
            -f > (K.d ? K.d[1] : 24) ||
            (K.d && -f < K.d[0]) ||
            Math.abs(a.t.x) > 50 ||
            a.t.z > (K.d && K.d[1] > 30 ? 54 : 44) ||
            a.t.z < -32 ||
            bed(a.t.x, a.t.z)[1] < 0.3
          ) {
            const n = spot(K.d);
            if (a.p.distanceTo(n) < 16 || away > FAR) a.t.copy(n);
            else a.t.copy(a.p);
          }
        }
        a.t.y = floorAt(a.t.x, a.t.z) + (K.up || 0.35) + rnd() * 0.5;
      }
      w1.copy(a.t);
      if (dark > 0.3) push = mix(1, NIGHT[a.kind] || 0.12, dark);
      if (a == big && docked(T)) {
        w1.copy(desk);
        if (a.p.distanceTo(desk) > 4) push = 1.6;
      }
      if (a.kind == 'cleaner' && a.i < 4 && docked(T)) {
        w1.copy(big.p.distanceTo(desk) < 1.6 ? big.p : desk).add(
          w0.set(Math.sin(T * 0.7 + a.i * 1.7) * 0.62, Math.sin(T * 0.9 + a.i * 2.3) * 0.3, Math.cos(T * 0.6 + a.i * 2.1) * 0.3)
        );
        push = 1.3;
      }
      if (a == partner) {
        w1.copy(rover.p).addScaledVector(rover.f, -0.5);
        w1.x += Math.sin(T * 0.3) * 0.5;
        w1.y += 0.45;
        push = clamp(a.p.distanceTo(w1), 0.5, 2.2);
      }
      if (away < 1.3) {
        w1.copy(a.p).addScaledVector(w2.subVectors(a.p, eye).setY(0.05).normalize(), 2);
        push = 3.2;
      }
    } else {
      const [cx, cz, rx, rz] = a.loop;
      a.u += (a.dir * dt * K.v) / ((rx + rz) / 2);
      const wob = 1 + 0.18 * Math.sin(a.u * 3 + a.i);
      w1.set(cx + Math.cos(a.u) * rx * wob, 0, cz + Math.sin(a.u) * rz * wob);
      if (a.kind == 'rover' && away < 3) push = 0.5;
      const ahead = floorAt(w1.x, w1.z);
      w1.y = Math.min(Math.max(ahead, a.fl) + K.up + (K.up > 1 ? Math.sin(T * 0.1 + a.i * 2) * 0.7 : 0), -1.2);
      push = clamp(a.p.distanceTo(w1) * 0.7, 0.7, 1.8) * (dark > 0.3 ? NIGHT[a.id] || 1 : 1);
      if (a.id == 'turtle' && (a.air = (T + a.i * 55) % 110 < 17)) {
        w1.y = -0.62;
        push = 1.5;
        if (away < 15 && inView(a.p) && clear(a.p)) say('breath', { at: () => a.p });
      } // up for a breath of air
      if (away < 2.4 && a.kind != 'sandpuffer') {
        w1.addScaledVector(w2.subVectors(a.p, eye).setY(0).normalize(), (2.4 - away) * 2);
      }
    }
    if (a.go) {
      a.go.t -= dt;
      w1.copy(a.go.p);
      push = a.go.v / (K.v * a.sp);
      if (a.p.distanceTo(w1) < a.go.r || a.go.t < 0) {
        const f = a.go.then;
        a.go = null;
        if (f) f();
      }
    }
    // steer smoothly towards the wish, never through the ground
    w2.subVectors(w1, a.p);
    const l = w2.length() || 1,
      want = K.v * a.sp * push * Math.min(1, l * 2.5 + 0.12);
    w2.multiplyScalar(want / l);
    w2.y *= 0.75;
    if (a.kind == 'cuttle') a.o = [1, 1, 1 + smooth(5.5, 3, away), a.ph];
    const low = a.fl + a.s * 0.35 + (K.way == 'cruise' && K.up > 1 ? 0.7 : 0.04);
    if (a.p.y < low) {
      w2.y += 0.7;
      a.p.y += (low - a.p.y) * Math.min(1, dt * 3);
    }
    a.v.lerp(w2, 1 - Math.exp(-dt * (a.go ? 2.6 : K.len > 0.6 ? 0.9 : push > 2 ? 7 : 2.4)));
    a.p.addScaledVector(a.v, dt);
    const sp = a.v.length();
    if (sp > 0.015) {
      w2.copy(a.v).multiplyScalar(1 / sp);
      w2.y = clamp(w2.y, -0.42, 0.42);
      if (flowing > 0.15 && K.way != 'cruise')
        w2.addScaledVector(U.uFlow.value, -Math.min(1.6, (1.1 * flowing) / (sp + 0.25)) / flowing).normalize();
      a.f.lerp(w2, 1 - Math.exp(-dt * (a.go ? 3.5 : K.len > 0.6 ? 1.3 : 4.5))).normalize();
    }
    a.ph +=
      dt *
      (K.len > 0.6
        ? a.id == 'turtle'
          ? 1.55
          : a.id == 'manta'
            ? 1.35
            : a.id == 'eagle'
              ? 1.9
              : a.id == 'ray'
                ? 5
                : 2.1 + sp * 1.4
        : 4 + Math.min((sp / a.s) * 2.6, 14) + flowing * 5);
    X.copy(a.f);
    Z.crossVectors(X, UP).normalize();
    Y.crossVectors(Z, X);
    a.M.makeBasis(X, Y, Z);
    const e = a.M.elements,
      s = a.s;
    for (let i = 0; i < 11; i++) if (i % 4 < 3) e[i] *= s;
    e[12] = a.p.x;
    e[13] = a.p.y;
    e[14] = a.p.z;
  }
  shoalsLive(dt, T);
  for (const f of fishes) {
    f.near.count = f.far.count = 0;
    for (const a of f.list) {
      d3.subVectors(a.p, eye);
      const r = d3.length();
      if (r > FAR || r > a.s * 230 * zoom) continue;
      if (r > 2 + a.s && d3.dot(look) / r < edge - a.s / r) continue;
      put(r < a.s * (small ? 14 : 24) * zoom ? f.near : f.far, a.M, f.id == 'turtle' ? [0.5, 0.88, 0.95, a.ph] : a.o || [1, 1, 1, a.ph]);
    }
    done(f.near);
    done(f.far);
  }
}
const w3 = V(0, 0, 0),
  fright = []; // where something with teeth is, this instant
