// Everything that grows, and the shadow the reef throws on itself.
// ---------- everything that grows
const plants = [];
const POL = {
  maze: 0,
  mushroom: 0,
  rock: 0,
  ledge: 0,
  fan: 0,
  barrel: 0,
  clam: 0,
  urchin: 0,
  cucumber: 0,
  star: 26,
  rubble: 0,
  leather: 34,
  honeycomb: 0,
  bubble: 0,
  flowerpot: 0,
  hammer: 0,
  xenia: 0,
  suncoral: 0,
  bubbletip: 0,
  pencil: 0,
  slug: 0,
  shrimp: 0
};
for (const id in all) {
  const sway = { fan: 0.1, anemone: 0.12, leather: 0.035, bubbletip: 0.1, xenia: 0.07, hammer: 0.05, flowerpot: 0.05 }[id],
    pol = POL[id] ?? 30;
  const stone = id == 'rock' || id == 'ledge',
    d = {
      ...(stone ? { ROCKY: 1 } : {}),
      WRAP: id == 'anemone' || id == 'leather' ? '.35' : '.12',
      ...(sway && !calm ? { SWAY: sway.toFixed(3) } : {}),
      ...(pol ? { POLYPS: pol.toFixed(1) } : {}),
      ...(!stone && !['urchin', 'pencil', 'star', 'cucumber', 'rubble', 'slug', 'shrimp', 'clam', 'barrel'].includes(id)
        ? { CORAL: 1 }
        : {})
    };
  const n = all[id].length,
    g = shape[id],
    scan = scans.indexOf(id);
  let m, fine, away;
  if (scan >= 0) {
    const S = { SCAN: 1, CORAL: 1, WRAP: '.18', ...(['honeycomb', 'maze'].includes(id) ? { DOME: 1 } : {}) },
      t = tex[5 + scan];
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    m = mat(LIFE_V, LIFE_F, S, {}, { side: THREE.DoubleSide });
    away = mat(LIFE_V, LIFE_F, { ...S, AWAY: 1 }, {}, { side: THREE.DoubleSide });
    fine = mat(LIFE_V, LIFE_F, { ...S, FINE: 1 }, { uMap: { value: t } }, { side: THREE.DoubleSide });
  } else
    m =
      fine =
      away =
        mat(LIFE_V, (stone ? ROCK : '') + LIFE_F, d, stone ? { uRock: { value: tex[3] }, uRockN: { value: tex[4] } } : {}, {
          side: THREE.DoubleSide
        });
  // the list is kept in 5 m squares, so a whole square behind you costs one question
  const squares = new Map();
  for (const o of all[id]) {
    const k = (Math.floor(o.p.x / 5) + 99) * 400 + Math.floor(o.p.z / 5) + 99;
    let q = squares.get(k);
    if (!q) squares.set(k, (q = { p: V(0, 0, 0), r: 0, s: 0, list: [] }));
    q.list.push(o);
    q.p.add(o.p);
    q.s = Math.max(q.s, o.s);
  }
  for (const q of squares.values()) {
    q.p.multiplyScalar(1 / q.list.length);
    for (const o of q.list) q.r = Math.max(q.r, o.p.distanceTo(q.p) + o.r);
  }
  plants.push({
    id,
    dome: ['honeycomb', 'maze'].includes(id),
    list: all[id],
    squares: [...squares.values()],
    near: crowd(g.near, fine, Math.min(n, small ? 12 : 20)),
    mid: crowd(g.mid || g.far, ['honeycomb', 'maze'].includes(id) ? away : m, Math.min(n, small ? 160 : 320)),
    far: crowd(g.far, away, n),
    dot: crowd(g.dot, away, n)
  });
}
// what grows near a point, without asking all of it
const BUSH = 3,
  bush = new Map(),
  bushKey = (x, z) => (Math.floor(x / BUSH) + 99) * 400 + Math.floor(z / BUSH) + 99;
for (const s of plants)
  if (!['crust', 'rubble', 'mushroom', 'star', 'urchin', 'slug', 'shrimp', 'cucumber', 'pencil'].includes(s.id))
    for (const o of s.list) {
      const k = bushKey(o.p.x, o.p.z);
      bush.has(k) || bush.set(k, []);
      bush.get(k).push({ p: o.p, s: o.s, id: s.id, o, y: o.p.y + o.s * shape[s.id].h * 0.45, r: o.s * 0.42 });
    }
const around = (x, z, fn) => {
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const l = bush.get(bushKey(x + i * BUSH, z + j * BUSH));
      if (l) l.forEach(fn);
    }
};
const FAR = small ? 34 : 46,
  look = V(0, 0, -1),
  eye = U.uEye.value,
  d3 = V(0, 0, 0),
  w0 = V(0, 0, 0),
  sM = new THREE.Matrix4(),
  fine = [];
const reachOf = s => Math.min(FAR, (5 + s * (small ? 80 : 110)) * zoom); // how far off a coral of this size is still drawn
// four shapes: a full scan at arm's length, a lighter one across the room, then two silhouettes. cone = how wide you look; -1 = everything, for shadows
function sow(cone) {
  fine.length = 0;
  for (const s of plants) {
    s.near.count = s.mid.count = s.far.count = s.dot.count = 0;
    const roomy = s.mid.instanceMatrix.count;
    for (const q of s.squares) {
      d3.subVectors(q.p, eye);
      const R = d3.length();
      if (R - q.r > reachOf(q.s) || (cone > -1 && R > q.r * 1.5 + 2 && d3.dot(look) / R < cone - q.r / R)) continue;
      for (const o of q.list) {
        d3.subVectors(o.p, eye);
        const r = d3.length(),
          lim = reachOf(o.s);
        if (r > lim) continue;
        if (cone < 0) {
          if (o.s > 0.25 && r < 24) put(s.far, o.m, o.own);
          continue;
        }
        if (r > 2.5 + o.r && d3.dot(look) / r < cone - o.r / r) continue;
        const e = (r - o.r * 0.6) / zoom;
        if (e < 0.5 + o.s * (s.dome ? 5.5 : 3.2) * reach) fine.push([e / (o.s + 0.15), o, s]);
        else if (e < o.s * 9 * reach && s.mid.count < roomy) put(s.mid, o.m, o.own);
        else if (r > lim * 0.7) {
          const g = smooth(lim, lim * 0.7, r);
          put(s.dot, sM.copy(o.m).scale(w0.set(g, g, g)), o.own);
        } else put(e < o.s * 24 * reach ? s.far : s.dot, o.m, o.own);
      }
    }
  } // small things grow out of the distance, they never blink on
  fine.sort((a, b) => a[0] - b[0]);
  let left = small ? 14 : 32;
  for (const [, o, s] of fine)
    if (left > 0 && s.near.count < s.near.instanceMatrix.count) {
      left--;
      put(s.near, o.m, o.own);
    } else put(s.mid.count < s.mid.instanceMatrix.count ? s.mid : s.far, o.m, o.own); // whatever fills your view gets the full scan
  for (const s of plants) {
    done(s.near);
    done(s.mid);
    done(s.far);
    done(s.dot);
  }
}

// ---------- shadows of the reef on itself, redrawn as you travel
const shT = new THREE.WebGLRenderTarget(SH, SH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
U.uShadow.value = shT.texture;
const shC = new THREE.OrthographicCamera(-21, 21, 21, -21, 1, 90),
  shM = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }),
  shAt = V(1e3, 0, 0);
function castShadows() {
  shAt.copy(eye);
  const c = V(eye.x, floorAt(eye.x, eye.z), eye.z),
    grain = 42 / SH;
  for (const i of [0, 1]) {
    const ax = V(0, 0, 0).setFromMatrixColumn(shC.matrixWorld, i),
      a = c.dot(ax);
    c.addScaledVector(ax, Math.round(a / grain) * grain - a);
  } // whole texels only, or every edge would crawl
  shC.position.copy(c).addScaledVector(sunDir, 45);
  shC.lookAt(c);
  shC.updateMatrixWorld();
  U.uShadowM.value.multiplyMatrices(shC.projectionMatrix, shC.matrixWorldInverse);
  const hide = [
      sky,
      snow,
      air,
      sparks,
      soft,
      eggs,
      ...(guest ? [guest.mesh] : []),
      ...shoals.flatMap(f => [f.near, f.far]),
      ...fishes.flatMap(f => [f.near, f.far])
    ],
    was = hide.map(o => o.visible);
  hide.forEach(o => (o.visible = false));
  sow(-1);
  scene.overrideMaterial = shM;
  gl.setClearColor(0xffffff, 1);
  gl.setRenderTarget(shT);
  gl.clear();
  gl.render(scene, shC);
  gl.setRenderTarget(null);
  gl.setClearColor(0x0b5d78, 1);
  scene.overrideMaterial = null;
  hide.forEach((o, i) => (o.visible = was[i]));
  U.uShadowOn.value = 1;
  sown = 0;
}
