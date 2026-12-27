// Each frame, and the start.
// ---------- each frame
let way = 0,
  dusk = 0,
  reach = 1,
  ratio = Math.min(devicePixelRatio || 1, 1.5),
  edge = 0.4,
  sown = 0,
  beat = 0,
  last = 0,
  late = 0,
  beats = 0,
  pace = 0.016,
  shown = 0,
  bedShown = 0,
  sownZ = 1;
const sownAt = V(0, 0, 0),
  sownL = V(0, 0, 0);
// heat-haze where warm water meets cold, and the slow swim of too much nitrogen: drawn only while there is some
let warpT = null;
const warp = new THREE.ShaderMaterial({
  uniforms: { uPic: { value: null }, uT: U.uT, uS: { value: 0 }, uD: { value: 0 } },
  vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  depthTest: false,
  fragmentShader: `varying vec2 q;uniform sampler2D uPic;uniform float uT,uS,uD;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y)-.5;}
  void main(){vec2 o=uS*vec2(n(q*vec2(9.,26.)+uT*.9)+.5*n(q*vec2(24.,60.)-uT),n(q*vec2(7.,30.)-uT*.8))*.017+uD*vec2(sin(q.y*5.+uT*.8),cos(q.x*4.+uT*.6))*.011;vec2 s=(q-.5)*uD*.014,c=q+o;
    vec3 p=vec3(texture2D(uPic,c+s).r,texture2D(uPic,c).g,texture2D(uPic,c-s).b);gl_FragColor=vec4(mix(p,texture2D(uPic,c+o*1.7).rgb,uS*.35),1.);}`
});
const warpScene = new THREE.Scene(),
  warpQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), warp);
warpQuad.frustumCulled = false;
warpScene.add(warpQuad);
function paint(d) {
  const k = calm ? 0.3 : 1,
    s = sub ? 0 : Math.exp(-Math.pow((d - COLD) / 0.95, 2)) * k,
    n = sub ? 0 : smooth(28, 40, d) * k * 0.6;
  warp.uniforms.uS.value = s;
  warp.uniforms.uD.value = n;
  if (s + n < 0.01) {
    gl.setRenderTarget(null);
    gl.render(scene, cam);
    return;
  }
  const w = sea.width,
    h = sea.height;
  if (!warpT || warpT.width != w || warpT.height != h) {
    if (warpT) warpT.dispose();
    warpT = gl.capabilities.isWebGL2 && !small ? new THREE.WebGLMultisampleRenderTarget(w, h) : new THREE.WebGLRenderTarget(w, h);
    warp.uniforms.uPic.value = warpT.texture;
  }
  gl.setRenderTarget(warpT);
  gl.clear();
  gl.render(scene, cam);
  gl.setRenderTarget(null);
  gl.render(warpScene, cam);
}
function size() {
  const w = innerWidth,
    h = innerHeight;
  gl.setPixelRatio(ratio);
  gl.setSize(w, h, false);
  cam.aspect = w / h;
  lens();
  sown = 0;
}
function lens() {
  const t = Math.tan(((innerWidth > innerHeight ? 62 : 74) * Math.PI) / 360) / zoom;
  U.uZoom.value = zoom;
  cam.fov = (Math.atan(t) * 360) / Math.PI;
  cam.updateProjectionMatrix();
  edge = Math.cos(Math.min(Math.atan(t * Math.hypot(1, cam.aspect)) + 0.12, 3));
  snow.material.uniforms.uPx.value =
    air.material.uniforms.uPx.value =
    soft.material.uniforms.uPx.value =
    eggs.material.uniforms.uPx.value =
      (innerHeight * ratio) / (2 * t);
  if (Math.abs(zoom / sownZ - 1) > 0.12) {
    sownZ = zoom;
    sown = 0;
  }
}
addEventListener('resize', size);
size();
function frame(now) {
  requestAnimationFrame(frame);
  const real = (now - last) / 1000;
  last = now;
  if ($('book').open) return;
  const dt = (pace = mix(pace, clamp(real, 0.001, 0.05), 0.3));
  beat++;
  const T = (U.uT.value = (U.uT.value + dt) % 3600);
  swim(dt, T);
  see(dt, beat < 3);
  if (!sub) live(dt, T);
  deepLive(dt, T, fall);
  parade(dt, T, fall);
  visit(dt, T);
  moments(dt, T);
  rise(dt, T);
  settle(dt);
  asking(dt);
  dusk += env.night > 0.9 ? dt : -dusk;
  lay.value = smooth(25, 45, dusk % 240) * smooth(130, 100, dusk % 240);
  eggs.visible = lay.value > 0.01;
  const d = depthNow();
  if (me.in) {
    if (!swapping) levels(d, dt);
    onDive(dt, d);
  }
  if (beat % 9 == 0) notice(dt * 9, now);
  if (!sub && eye.distanceTo(shAt) > 5) castShadows();
  if (!sub) carveGround(1.2);
  if (!sub)
    if (!sown || now - sown > 700 || sownAt.distanceTo(eye) > 0.35 || sownL.dot(look) < 0.9985) {
      sow(edge);
      sown = now || 1;
      sownAt.copy(eye);
      sownL.copy(look);
    }
  paint(d);
  if (shots.length) snapshot();
  label(now);
  const dm = Math.round(d);
  if (me.in && dm !== shown) {
    shown = dm;
    $('depth').textContent = dm.toLocaleString('en') + ' m';
    $('temp').textContent = Math.round(warmth(d)) + '°';
    $('bar').textContent = bars(d);
  }
  if (me.in && beat % 8 == 0) {
    const f = Math.round(sub ? BOTTOM : -floorAt(me.p.x, me.p.z));
    if (f != bedShown) {
      bedShown = f;
      $('bed').textContent = f.toLocaleString('en') + ' m';
      $('under').setAttribute('aria-label', 'Sea bed at ' + f + ' metres');
    }
    $('you').style.transform = `translateY(${(clamp(d / Math.max(f, 1), 0, 1) * 26).toFixed(1)}px)`;
    const has = !sub && d < 38 && !auto.on && deeper(me.p.x, me.p.z, w1);
    $('way').classList.toggle('none', !has);
    if (has) {
      const a = Math.atan2(w1.x, -w1.z) + me.yaw;
      way += Math.atan2(Math.sin(a - way), Math.cos(a - way)) * 0.25;
      $('way').style.transform = `rotate(${way.toFixed(2)}rad)`;
    }
  }
  if (auto.on && beat % 8 == 0) leading();
  if (tech) techMax = Math.max(techMax, d);
  if (beat % 12 == 0) {
    Sound.setDepth(d, env.rain);
    Sound.flow(Math.min(1, U.uFlow.value.length()));
  }
  // keep it smooth: fewer pixels when a device falls behind
  if (real < 0.25 && beat > 10) {
    late += real;
    if (++beats >= 40) {
      const t = late / beats;
      late = beats = 0;
      if (t > 0.0235) {
        if (ratio > 0.7) {
          ratio = Math.max(0.7, ratio * clamp(Math.sqrt(0.0175 / t), 0.6, 0.92));
          size();
        } else if (reach > 0.45) reach -= 0.15;
      }
    }
  } // a slow device gives up fine detail, never how far the reef can be seen; in one step to what the device can hold, most often while the start screen is still up
}
// one still from any place, for checking the light and the reef without waiting
window.Dive = {
  me,
  live,
  inView,
  get last() {
    return lastMoment;
  },
  trip,
  openLog,
  tale,
  shots,
  MOMENTS,
  moments,
  kuda,
  deeper,
  most,
  get busy() {
    return busy;
  },
  set busy(v) {
    busy = v;
  },
  set nextMoment(v) {
    nextMoment = v;
  },
  set nextGuest(v) {
    nextGuest = v;
  },
  ballAt,
  tides,
  invite,
  get guest() {
    return guest;
  },
  visit,
  octo,
  ball,
  circle,
  desk,
  big,
  rover,
  partner,
  get raid() {
    return raid;
  },
  say,
  slip,
  away,
  told,
  meet,
  flowAt,
  set tide(v) {
    tide = v;
  },
  get tideNow() {
    return tide;
  },
  set dusk(v) {
    dusk = v;
  },
  smoke,
  kindOf,
  get sureness() {
    return sureness;
  },
  asking,
  scene,
  agents,
  plants,
  sow,
  castShadows,
  gl,
  U,
  keys,
  floorAt,
  get ratio() {
    return ratio;
  },
  get zoom() {
    return zoom;
  },
  get follow() {
    return follow;
  },
  get sub() {
    return sub;
  },
  get tech() {
    return tech;
  },
  board,
  bars,
  breath: () => bub.filter(b => b.r > 0).length,
  speed,
  get up1() {
    return up1;
  },
  notice,
  stale,
  levels,
  get deep() {
    return deep;
  },
  get ask() {
    return ask;
  },
  get env() {
    return env;
  },
  on,
  shoals,
  dwell,
  answer,
  star,
  diveSub,
  auto,
  lead,
  dialled,
  planned,
  get stop() {
    return stop;
  },
  get warned() {
    return warned;
  },
  set deepest(v) {
    deepest = v;
  },
  about,
  alarm,
  step(dt) {
    swim(dt, (U.uT.value += dt));
  },
  setDeep(d) {
    deep = d - HOLD;
  },
  reefShown,
  still(x, y, z, yaw, pitch, lamp, secs = 3, z1 = 1) {
    zoom = want = z1;
    follow = null;
    lens();
    Object.assign(me, { yaw, pitch, vy: 0, vp: 0 });
    me.v.set(0, 0, 0);
    torch = !!lamp;
    for (let i = 0; i < secs * 20; i++) {
      me.p.set(x, y, z);
      if (sub) me.p.y = -HOLD;
      U.uT.value += 0.05;
      swim(0.05, U.uT.value);
      see(0.05, true);
      if (!sub) live(0.05, U.uT.value);
      moments(0.05, U.uT.value);
      deepLive(0.05, U.uT.value, 0);
      parade(0.05, U.uT.value, 0);
      visit(0.05, U.uT.value);
      rise(0.05, U.uT.value);
      settle(0.05);
    }
    if (!sub) {
      castShadows();
      sow(edge);
      carveGround(1e4);
    }
    paint(depthNow());
    return gl.info.render.triangles;
  }
};
// everything the dive will need goes to the graphics card now, while you wait anyway, not in the middle of a swim
gl.compile(scene, cam);
gl.compile(warpScene, cam);
for (const p of gl.info.programs) p.getUniforms();
if (small) tex.forEach(t => gl.initTexture(t));
else
  scene.traverse(m => {
    const u = m.material && m.material.uniforms;
    if (u)
      for (const k in u)
        if (u[k].value && u[k].value.isTexture && u[k].value.image && !u[k].value.isRenderTargetTexture && u[k].value != shT.texture)
          gl.initTexture(u[k].value);
  });
swim(0.001, 0);
for (let i = 0; i < 90; i++) live(0.05, (U.uT.value += 0.05));
closeUps();
requestAnimationFrame(t => {
  last = t;
  frame(t);
  $('fill').style.strokeDashoffset = 0;
  $('enter').disabled = $('guided').disabled = false;
});
