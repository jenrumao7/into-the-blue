// Life below the reef.
// ---------- the deep, seen from a small submarine. The sub stays put in the scene and the water moves past: deep = metres added
// open water below the reef is seen by a technical diver (tech) or from the submarine
let sub = false,
  tech = false,
  deep = 0;
const BOTTOM = 10935,
  HOLD = 42,
  TECH = GATES[1].d,
  depthNow = () => deep - eye.y;
const gauss = () => rnd() + rnd() + rnd() - 1.5;
const dwell = [];
for (const id in DEPTHS) {
  const k = DEPTHS[id],
    g = k.m ? shape[k.m].near : id == 'squid' ? Shapes.lamps(shape.squid.near) : Shapes[id]();
  const m = k.m
    ? hide(k.m, k.m, k.lamps ? { LAMPS: k.lamps.toFixed(1) } : {})
    : new THREE.ShaderMaterial({
        vertexShader: DEEP_V,
        fragmentShader: WATER + DEEP_F,
        defines: { ...defs, ...k.defs },
        uniforms: { ...U, uSkin: { value: V(...k.skin) }, uGlow: { value: V(...k.glow) }, uClear: { value: k.clear } },
        side: THREE.DoubleSide,
        transparent: !!k.clear,
        depthWrite: k.clear < 1
      });
  dwell.push({
    id,
    k,
    mesh: crowd(g, m, k.n),
    list: Array.from({ length: k.n }, (_, i) => ({
      id,
      p: k.shoal
        ? V(gauss() * k.shoal, gauss() * k.shoal * 0.6 - HOLD, gauss() * k.shoal)
        : V((rnd() - 0.5) * 2 * k.box, (rnd() - 0.5) * 2 * k.box - HOLD, (rnd() - 0.5) * 2 * k.box),
      s: mix(k.s[0], k.s[1], rnd()),
      yaw: rnd() * 6.28,
      w: rnd() * 9,
      i
    }))
  });
}
function deepLive(dt, T, fall) {
  const d = depthNow();
  for (const g of dwell) {
    const k = g.k,
      m = g.mesh,
      B = k.box;
    m.count = 0;
    const lo = g.id == 'jelly' && env.night > 0.4 && !sub ? 4 : k.d[0];
    if (d < lo * 0.8 || d > k.d[1] * 1.15) {
      m.visible = false;
      continue;
    }
    for (const a of g.list) {
      a.p.y += fall;
      const yaw = k.shoal ? T * 0.05 + Math.sin(a.w) * 0.35 : a.yaw + Math.sin(T * 0.06 + a.w) * 0.6;
      X.set(Math.cos(yaw), k.up ? 0 : Math.sin(T * 0.1 + a.w) * 0.12, Math.sin(yaw)).normalize();
      a.p.addScaledVector(X, k.v * dt);
      if (k.up) a.p.y += Math.sin(T * 0.4 + a.w) * 0.1 * dt;
      // whatever drifts out of range comes back on the far side
      for (const q of ['x', 'y', 'z']) {
        const e = a.p[q] - eye[q];
        if (e > B) a.p[q] -= 2 * B;
        else if (e < -B) a.p[q] += 2 * B;
      }
      d3.subVectors(a.p, eye);
      const r = d3.length(),
        mine = deep - a.p.y;
      if (mine < lo || mine > k.d[1] || mine > BOTTOM - 0.8 || (!sub && (a.p.y > -1 || a.p.y < floorAt(a.p.x, a.p.z) + 0.8))) continue;
      if (r < k.near * 0.5 && k.star) continue;
      if (r < 0.7) a.p.addScaledVector(d3, 0.4);
      Z.crossVectors(X, UP).normalize();
      Y.crossVectors(Z, X);
      sM.makeBasis(X, Y, Z)
        .scale(w0.set(a.s, a.s, a.s))
        .setPosition(a.p);
      put(m, sM, [1, 1, 1, k.m ? a.w + T * (a.s > 1 ? 1.6 : 6) : a.w]);
    }
    done(m);
  }
  abyss.visible = mud.visible = sub && d > BOTTOM - 60;
  if (abyss.visible) {
    abyss.position.set(eye.x, deep - BOTTOM - 1.7, eye.z);
    mud.position.y = abyss.position.y + 0.02;
  } else mud.position.set(eye.x, 0, eye.z);
}
// the dark is wide and your lamp is small, so every few seconds something comes to look at the light
let nextPass = 3,
  rate = 0;
const passed = {};
function parade(dt, T, fall) {
  rate = mix(rate, fall / dt, 0.2);
  if (!sub || (nextPass -= dt) > 0) return;
  nextPass = calm ? 8 : 4.5;
  const d = depthNow(),
    drop = clamp(rate * 1.4, -30, 30),
    at = d + drop,
    c = dwell
      .filter(g => g.k.d[0] < at - 1 && g.k.d[1] > at + 1 && g.k.star != 200)
      .sort((a, b) => (passed[a.id] || 0) - (passed[b.id] || 0))[0];
  if (!c) return;
  passed[c.id] = T + 1;
  const k = c.k,
    far = [...c.list].sort((a, b) => b.p.distanceTo(eye) - a.p.distanceTo(eye))[0],
    q = k.shoal ? k.shoal * 0.9 + 1 : k.defs && k.defs.CHAIN ? 8 : 1 + far.s * 1.9,
    side = rnd() < 0.5 ? 1 : -1;
  w1.copy(eye)
    .addScaledVector(w0.set(fwd.x, 0, fwd.z).normalize(), q)
    .addScaledVector(right, -side * q * 0.8 * Math.min(1, cam.aspect));
  w1.y -= q * 0.05 + drop;
  if (k.shoal) {
    w2.set(0, 0, 0);
    c.list.forEach(a => w2.add(a.p));
    w2.multiplyScalar(1 / c.list.length);
    w2.subVectors(w1, w2);
    c.list.forEach(a => a.p.add(w2));
    return;
  }
  far.p.copy(w1);
  far.yaw = Math.atan2(right.z * side, right.x * side) - Math.sin(T * 0.06 + far.w) * 0.6;
}
// arriving at a new depth, its best-known animal swims by
function star(at) {
  for (const g of dwell)
    if (g.k.star == at) {
      const a = g.list[0],
        q = g.k.near;
      a.yaw = Math.atan2(right.z, right.x);
      a.w = 0;
      a.p
        .copy(eye)
        .addScaledVector(w1.set(fwd.x, 0, fwd.z).normalize(), q)
        .addScaledVector(right, -q * 0.55);
      a.p.y -= q * 0.06 + fall;
    }
}
const abyss = (() => {
  const g = new THREE.PlaneGeometry(80, 80, 40, 40);
  g.rotateX(-Math.PI / 2);
  const n = g.attributes.position.count,
    k = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) k[i * 2 + 1] = 1;
  g.setAttribute('kind', new THREE.BufferAttribute(k, 2));
  const m = new THREE.Mesh(g, bedMat);
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return m;
})();
const mud = crowd(shape.cucumber.near, plants.find(p => p.id == 'cucumber').near.material, 9);
for (let i = 0; i < 9; i++) {
  const a = i * 2.4,
    r = 1.6 + i * 0.55;
  put(mud, sM.compose(V(Math.cos(a) * r, 0, Math.sin(a) * r), new THREE.Quaternion().setFromAxisAngle(UP, a * 3), V(0.5, 0.5, 0.5)), [
    1.5,
    1.3,
    1.6,
    a
  ]);
}
mud.instanceMatrix.needsUpdate = mud.own.needsUpdate = true;
mud.visible = false;
const reefShown = on => {
  beds.forEach(b => (b.visible = on));
  if (!on)
    for (const f of [...plants, ...fishes, ...shoals])
      for (const m of [f.near, f.mid, f.far, f.dot])
        if (m) {
          m.count = 0;
          m.visible = false;
        }
};
