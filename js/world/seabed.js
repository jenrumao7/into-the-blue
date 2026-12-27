// The ground you swim over, the way deeper from anywhere, and the open water around it.
// ---------- bottom
const { all, feet, nemo, nemo2, nemo3, nemo4, dens, sand, circle } = plantReef(small);
const bedMat = mat(
  BED_V,
  ROCK + BED_F,
  {},
  {
    uSand: { value: tex[1] },
    uSandN: { value: tex[2] },
    uRock: { value: tex[3] },
    uRockN: { value: tex[4] },
    uFoot: { value: footprints(feet, small ? 1024 : 2048) },
    uFar: { value: farColours(feet, small ? 1024 : 2048) }
  }
);
const beds = buildBed(GRID(small)).map(g => {
  const m = new THREE.Mesh(g, bedMat);
  scene.add(m);
  return m;
});
// the pieces of ground around you are cut finer, a little each frame, so rock has knuckles and not folded-paper edges
const NEAR_GROUND = small ? 6 : 9,
  grounds = beds.map(m => {
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox,
      little = LITTLE.flatMap(id => all[id]).filter(o => b.distanceToPoint(o.p) < 1);
    return { m, b, little, coarse: m.geometry, sparse: m.geometry.sparse, job: null };
  });
function carveGround(ms) {
  const e = U.uEye.value,
    till = performance.now() + ms;
  for (const q of grounds) {
    const off = Math.hypot(Math.max(q.b.min.x - e.x, 0, e.x - q.b.max.x), Math.max(q.b.min.z - e.z, 0, e.z - q.b.max.z));
    const g = q.m.geometry,
      fine = g != q.coarse && g != q.sparse;
    if (off > NEAR_GROUND + 6 || !fine) {
      if (fine) g.dispose();
      q.m.geometry = off > 20 ? q.sparse : q.coarse;
    }
    if (off > NEAR_GROUND) q.job = null;
    else if (!fine) {
      q.job = q.job || q.coarse.finer(small ? 2 : 3, q.little);
      while (performance.now() < till) {
        const { value, done } = q.job.next();
        if (!done) continue;
        q.m.geometry = value;
        q.job = null;
        break;
      }
    }
  }
}
// a quick copy of the ground for swimming over
const FN = 260,
  FS = WORLD / FN,
  FH = new Float32Array((FN + 1) ** 2);
for (let j = 0; j <= FN; j++) for (let i = 0; i <= FN; i++) FH[i + j * (FN + 1)] = ground(i * FS - WORLD / 2, j * FS - WORLD / 2);
const floorAt = (x, z) => {
  x = clamp((x + WORLD / 2) / FS, 0, FN - 0.01);
  z = clamp((z + WORLD / 2) / FS, 0, FN - 0.01);
  const i = x | 0,
    j = z | 0,
    f = x - i,
    g = z - j,
    k = i + j * (FN + 1);
  return mix(mix(FH[k], FH[k + 1], f), mix(FH[k + FN + 1], FH[k + FN + 2], f), g);
};

// which way leads deeper, from anywhere: walk back from the deep edge, counting climbs as hard work
const WN = 52,
  WS = 2,
  wy = new Float32Array(WN * WN),
  wd = new Float32Array(WN * WN).fill(1e9),
  wx = i => ((i % WN) - WN / 2) * WS,
  wz = i => (((i / WN) | 0) - WN / 2) * WS + 10;
for (let i = 0; i < WN * WN; i++) {
  wy[i] = floorAt(wx(i), wz(i));
  if (Math.hypot(wx(i), wz(i) - 10) > 49) wy[i] = 99;
  else if (wy[i] < -41.5) wd[i] = 0;
}
for (let on = 1, n = 0; on && n < 90; n++) {
  on = 0;
  for (let q = 0; q < WN * WN; q++) {
    const i = n % 2 ? WN * WN - 1 - q : q,
      x = i % WN,
      z = (i / WN) | 0;
    if (wy[i] > 9 || !wd[i] || x < 1 || z < 1 || x > WN - 2 || z > WN - 2) continue;
    for (const j of [i - 1, i + 1, i - WN, i + WN, i - WN - 1, i - WN + 1, i + WN - 1, i + WN + 1]) {
      const c =
        wd[j] +
        ((Math.abs(i - j) % WN == 1 && Math.abs(i - j) < 2) || Math.abs(i - j) == WN ? WS : WS * 1.41) +
        Math.max(0, wy[j] - wy[i]) * 5;
      if (c < wd[i] - 0.01) {
        wd[i] = c;
        on = 1;
      }
    }
  }
}
const deeper = (x, z, out) => {
  let i = clamp(Math.round(x / WS + WN / 2), 1, WN - 2) + clamp(Math.round((z - 10) / WS + WN / 2), 1, WN - 2) * WN;
  if (wd[i] > 1e8) {
    out.set(-x, 0, 10 - z).normalize();
    return true;
  }
  if (!wd[i]) {
    if (floorAt(x, z) < -42) return false;
    out.copy(slope(x, z, 1.5)).setY(0);
    return out.lengthSq() > 0.01 && !!out.normalize();
  }
  for (let n = 0; n < 3; n++) {
    let b = i;
    for (const j of [i - 1, i + 1, i - WN, i + WN, i - WN - 1, i - WN + 1, i + WN - 1, i + WN + 1]) if (wd[j] < wd[b]) b = j;
    i = b;
  }
  out.set(wx(i) - x, 0, wz(i) - z);
  return out.lengthSq() > 0.01 && !!out.normalize();
};

// ---------- open water all around
const sky = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), mat(SKY_V, SKY_F, {}, {}, { side: THREE.BackSide, depthWrite: false }));
sky.frustumCulled = false;
sky.renderOrder = 9;
scene.add(sky);
