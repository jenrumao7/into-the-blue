// The light everything shares, and how a material is made.
// ---------- shared light
const sunDir = V(0.34, 1, 0.36).normalize(),
  SH = small ? 1024 : 2048;
const U = {
  uT: { value: 0 },
  uDepth: { value: 3 },
  uTorch: { value: V(0, 0, 0) },
  uLamp: { value: V(0, 0, 0) },
  uAim: { value: V(0, 0, -1) },
  uZoom: { value: 1 },
  uShadowOn: { value: 0 },
  uSun: { value: sunDir },
  uGain: { value: V(1, 1, 1) },
  uEye: { value: V(0, 0, 0) },
  uCaus: { value: tex[0] },
  uShadow: { value: null },
  uShadowM: { value: new THREE.Matrix4() },
  uDeep: { value: 0 },
  uDay: { value: 1 },
  uRain: { value: 0 },
  uMurk: { value: 0 },
  uFluo: { value: 0 },
  uFlow: { value: V(0, 0, 0) },
  KV: { value: V(...KV) }
};
const defs = { SHADOW: SH.toFixed(1), TAPS: small ? 5 : 10, HAZE: small ? 4 : 8, SHAFTS: small ? 6 : 14, WORLD: WORLD.toFixed(1) };
const mat = (v, f, d = {}, u = {}, o = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: v,
    fragmentShader: WATER + f,
    defines: { ...defs, ...d },
    extensions: { derivatives: true },
    uniforms: { ...U, ...u },
    ...o
  });
