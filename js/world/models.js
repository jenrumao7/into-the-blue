// Models unpacked from the loaded files, and crowds of them drawn in one go.
// ---------- models
const raw = (s, T) => {
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i);
  return new T(u.buffer);
};
const shape = {};
function unpack(r) {
  const q = raw(r.p, Int16Array),
    p = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) p[i] = (q[i] / 32767) * r.size;
  const A = {
    position: new THREE.BufferAttribute(p, 3),
    normal: new THREE.BufferAttribute(raw(r.n, Int8Array), 3, true),
    tint: new THREE.BufferAttribute(raw(r.c, Uint8Array), 4, true)
  };
  if (r.uv) A.uv = new THREE.BufferAttribute(raw(r.uv, Uint16Array), 2, true);
  const make = ix => {
    const h = new THREE.BufferGeometry();
    for (const k in A) h.setAttribute(k, A[k]);
    h.setIndex(new THREE.BufferAttribute(raw(ix, Uint16Array), 1));
    return h;
  };
  return {
    near: make(r.near),
    mid: r.mid && make(r.mid),
    far: r.far && make(r.far),
    dot: r.dot && make(r.dot),
    h: r.h,
    tex: r.tex,
    kind: r.kind
  };
}
for (const r of life) shape[r.id] = unpack(r);
life = null;
function crowd(geo, m, n) {
  const g = geo.clone();
  const own = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  own.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('own', own);
  const x = new THREE.InstancedMesh(g, m, n);
  x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  x.frustumCulled = false;
  x.count = 0;
  x.own = own;
  scene.add(x);
  return x;
}
const put = (x, m, o) => {
  const i = x.count++;
  m.toArray(x.instanceMatrix.array, i * 16);
  x.own.array.set(o, i * 4);
};
const done = x => {
  x.visible = x.count > 0;
  if (!x.count) return;
  x.instanceMatrix.updateRange.count = x.count * 16;
  x.own.updateRange.count = x.count * 4;
  x.instanceMatrix.needsUpdate = x.own.needsUpdate = true;
}; // send the graphics card only what is in view
