// Specks in the water, breath, and other small things that drift.
// ---------- drifting specks and breath
const gone = { value: V(0, 0, 0) }; // how far the current has carried the water
const pts = (n, v, f, o) => {
  const g = new THREE.BufferGeometry(),
    p = new Float32Array(n * 3),
    k = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    p.set([rnd() * 7, rnd() * 7, rnd() * 7], i * 3);
    k.set([rnd(), rnd()], i * 2);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('k', new THREE.BufferAttribute(k, 2));
  const m = new THREE.Points(g, mat(v, f, {}, { uPx: { value: 900 }, uGone: gone }, { transparent: true, depthWrite: false, ...o }));
  m.frustumCulled = false;
  m.renderOrder = 10;
  scene.add(m);
  return m;
};
const snow = pts(
  small ? 260 : 520,
  `attribute vec2 k;uniform vec3 uEye,uGone;uniform float uT,uPx,uDeep,uMurk;varying float a;varying vec3 vP;void main(){vec3 p=position+uGone+vec3(0.,mod(uDeep,7.),0.)+vec3(sin(uT*.13+k.x*9.)*.5+uT*.03,-uT*.012,cos(uT*.11+k.y*9.)*.4);p=mod(p-uEye+3.5,7.)-3.5;float r=length(p);a=smoothstep(3.5,2.2,r)*smoothstep(.25,.8,r)*(.12+.38*k.x*k.x)*(1.+1.4*uMurk);vP=p+uEye;gl_Position=projectionMatrix*viewMatrix*vec4(p+uEye,1.);gl_PointSize=clamp(uPx*(.0011+.0022*k.y*k.y)/r,1.,5.);}`,
  `varying float a;varying vec3 vP;void main(){float d=length(gl_PointCoord-.5);vec3 l=uLamp-vP;float q=length(l);vec3 c=exp(-KD*uDepth)*vec3(1.3,1.4,1.35)*uDay+beam(l/q,q)*.22;gl_FragColor=vec4(tone(c),a*smoothstep(.5,.1,d)*mix(1.,clamp(dot(c,uGain),0.,1.),step(uDay,.5)));}`
);
// plankton that flash when something stirs them: only the dark lets you see it
const stir = { value: 0 },
  sparks = pts(
    small ? 500 : 1100,
    `attribute vec2 k;uniform vec3 uEye,uGone;uniform float uT,uPx,uDeep,uStir;varying float a;void main(){vec3 p=mod(position*1.3+uGone+vec3(sin(uT*.2+k.y*9.)*.4,mod(uDeep,9.1),0.)-uEye+4.55,9.1)-4.55;float r=length(p),f=uT*(.5+k.y)+k.x*40.,n=floor(f);a=step(1.-uStir,fract(sin(n*12.9+k.x*78.)*43758.5))*pow(1.-fract(f),3.)*smoothstep(4.5,2.5,r)*smoothstep(.2,.7,r);gl_Position=projectionMatrix*viewMatrix*vec4(p+uEye,1.);gl_PointSize=a*clamp(uPx*(.006+.008*k.y)/r,2.,14.);}`,
    `varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.25,.85,1.)*a*(exp(-d*d*5.)+.8*exp(-d*d*40.))*(1.-smoothstep(.8,1.,d)),1.);}`,
    { blending: THREE.AdditiveBlending }
  );
sparks.material.uniforms.uStir = stir;
// breath. Most bubbles are a few millimetres across; the odd big one flattens into a wobbling cap
const NB = small ? 380 : 900,
  air = pts(
    NB,
    `attribute vec2 k;uniform float uPx;varying float a,vK,vBig;varying vec3 vP;void main(){vP=position;vK=k.y;vBig=smoothstep(.007,.026,k.x);a=step(.0001,k.x);vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=uPx*k.x*(1.+vBig*.5)/max(-p.z,.12);a*=min(1.,s*.6);gl_PointSize=step(.0001,k.x)*clamp(s,1.6,70.);}`,
    `varying float a,vK,vBig;varying vec3 vP;void main(){vec2 q=gl_PointCoord*2.-1.;q.x+=.05*vBig*sin(uT*11.+vK*40.);q.y=q.y*(1.+vBig*1.5)+vBig*(.55*q.x*q.x-.12+.10*sin(q.x*6.+uT*13.+vK*30.));float r=length(q);if(r>1.)discard;
    float rim=smoothstep(.55,.95,r),top=smoothstep(.2,-.8,q.y);vec3 v=normalize(vP-uEye);
    vec3 sky=veil(normalize(vec3(v.x,.85,v.z)),uDepth),sea=veil(v,uDepth),day=exp(-KD*uDepth)*uDay+uTorch*.03;
    vec3 c=mix(sea*1.05,sky*1.5,rim*.55+top*.45)+day*(.9*smoothstep(.30,.0,length(q-vec2(-.28,-.45)))+.35*rim*top);
    gl_FragColor=vec4(tone(c),a*(.13+.62*rim+.25*top)*smoothstep(1.,.90,r));}`
  );
{
  const p = air.geometry.attributes.k.array;
  for (let i = 0; i < NB; i++) p[i * 2] = 0;
}
const bub = Array.from({ length: NB }, () => ({ p: V(0, 0, 0), v: 0, r: 0, w: rnd() * 9, out: V(0, 0, 0) }));
let nb = 0;
function puff(big) {
  const b = bub[(nb = (nb + 1) % NB)],
    side = rnd() < 0.5 ? -1 : 1,
    wide = Math.min(1, cam.aspect * 0.75);
  b.out.set(0, 0, 0);
  b.r = 0.0007 + Math.pow(rnd(), 3) * 0.0045 + (rnd() < 0.05 ? 0.004 + rnd() * 0.007 : 0);
  if (big) {
    b.p
      .copy(eye)
      .addScaledVector(right, (rnd() - 0.5) * 1.9 * wide)
      .addScaledVector(fwd, 0.5 + rnd() * 1.6)
      .add(w1.set(0, -0.3 - rnd() * 1.2, 0));
    b.v = 0.15 + rnd() * 0.2;
    return;
  }
  // a breath leaves at the mouth and slips past your cheeks: in from the sides of your sight, then up.
  // level with the head wherever you look, or it would seem to come out of the reef
  const ahead = 0.3 + rnd() * 0.2,
    brim = ahead * Math.tan((cam.fov * Math.PI) / 360) * zoom * cam.aspect;
  b.p
    .copy(eye)
    .addScaledVector(right, side * brim * (1 + rnd() * 0.12))
    .add(w1.set(-Math.sin(me.yaw) * ahead, -0.02 - rnd() * 0.1, -Math.cos(me.yaw) * ahead));
  b.out.copy(right).multiplyScalar(-side * brim * (0.4 + rnd() * 1.4));
  b.v = 0.1;
}
const burst = n => {
  for (let i = 0; i < (calm ? n / 4 : n); i++) puff(1);
};
function rise(dt, T) {
  const p = air.geometry.attributes.position,
    k = air.geometry.attributes.k;
  bub.forEach((b, i) => {
    if (b.r > 0) {
      b.v = Math.min(b.v + dt * 1.6, 0.17 + Math.min(b.r * 55, 0.2));
      b.p.y += b.v * dt;
      b.p.addScaledVector(b.out, dt);
      b.out.multiplyScalar(Math.exp(-dt * 4));
      const z = 0.06 + b.r * 9;
      b.p.x += (Math.sin(T * 7 + b.w) * z + me.v.x * 0.35 + U.uFlow.value.x) * dt;
      b.p.z += (Math.cos(T * 6 + b.w * 2) * z + me.v.z * 0.35 + U.uFlow.value.z) * dt;
      if (b.p.y > -0.03 || b.p.distanceTo(eye) > 14) b.r = 0;
    }
    p.array[i * 3] = b.p.x;
    p.array[i * 3 + 1] = b.p.y;
    p.array[i * 3 + 2] = b.p.z;
    k.array[i * 2] = b.r * 2;
  });
  p.needsUpdate = k.needsUpdate = true;
}

// ink, and sand kicked up by a beak: soft puffs that spread and fade
const NS = small ? 90 : 200,
  soft = pts(
    NS,
    `attribute vec2 k;attribute vec3 c;uniform float uPx;varying float a;varying vec3 vP,vC;void main(){vP=position;vC=c;a=k.y;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=k.y>0.?clamp(uPx*k.x/max(-p.z,.2),1.,180.):0.;}`,
    `varying float a;varying vec3 vP,vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(seen(vC*(exp(-KD*uDepth)*uDay+uTorch*.05),vP),a*smoothstep(1.,.0,d));}`
  ),
  bits = Array.from({ length: NS }, () => ({ p: V(0, -99, 0), v: V(0, 0, 0), t: 0, l: 1, r: 0, a: 0 }));
let ns = 0;
soft.geometry.setAttribute('c', new THREE.BufferAttribute(new Float32Array(NS * 3), 3));
soft.geometry.attributes.k.array.fill(0);
function smoke(at, n, r, c, al, life) {
  for (let i = 0; i < n; i++) {
    const j = (ns = (ns + 1) % NS),
      b = bits[j];
    b.p.copy(at);
    b.v.set(rnd() - 0.5, rnd() * 0.7 - 0.25, rnd() - 0.5).multiplyScalar(r * 5);
    b.t = b.l = life * (0.6 + rnd() * 0.4);
    b.r = r * (0.8 + rnd());
    b.a = al;
    soft.geometry.attributes.c.array.set(c, j * 3);
  }
  soft.geometry.attributes.c.needsUpdate = true;
}
function settle(dt) {
  const p = soft.geometry.attributes.position,
    k = soft.geometry.attributes.k;
  let any = 0;
  bits.forEach((b, i) => {
    if (b.t > 0) {
      any = 1;
      b.t -= dt;
      b.v.multiplyScalar(Math.exp(-dt * 2.4));
      b.p.addScaledVector(b.v, dt).addScaledVector(U.uFlow.value, dt * 0.7);
    }
    const q = 1 - b.t / b.l;
    p.array.set([b.p.x, b.p.y, b.p.z], i * 3);
    k.array[i * 2] = b.r * (1 + q * 3.2);
    k.array[i * 2 + 1] = b.t > 0 ? b.a * (1 - q) * smooth(0, 0.08, q) : 0;
  });
  soft.visible = !!any;
  p.needsUpdate = k.needsUpdate = true;
}
// a few minutes into the night the corals let go of their eggs, and it snows upward
const lay = { value: 0 },
  eggs = pts(
    small ? 300 : 700,
    `attribute vec2 k;uniform vec3 uEye,uGone;uniform float uT,uPx,uLay;varying float a;varying vec3 vP;void main(){vec3 p=mod(position*1.4+uGone+vec3(sin(uT*.3+k.x*9.)*.3,uT*(.05+.05*k.y),cos(uT*.25+k.y*9.)*.3)-uEye+4.9,9.8)-4.9;float r=length(p);a=step(k.x,uLay)*smoothstep(4.9,3.2,r)*smoothstep(.2,.5,r);vP=p+uEye;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);gl_PointSize=a*clamp(uPx*(.0035+.002*k.y)/r,1.5,14.);}`,
    `varying float a;varying vec3 vP;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;vec3 n=vec3(q.x,-q.y,sqrt(max(1.-d*d,0.)));vec3 l=normalize(uLamp-vP);vec3 e=lightAt(vP,vec3(0.,1.,0.),1.,.6);gl_FragColor=vec4(seen(vec3(.92,.62,.50)*(e+uGain.g*.0+beam(l,length(uLamp-vP))*.5)*(.6+.4*n.z),vP),a*smoothstep(1.,.8,d));}`
  );
eggs.material.uniforms.uLay = lay;

// a pufferfish's circle, ploughed into the sand
{
  const N = 112,
    M = 34,
    g = new THREE.BufferGeometry(),
    p = [],
    q = [],
    ix = [];
  const lift = (r, a) =>
    r > 1.14
      ? -0.05
      : 0.012 +
        (r > 0.34
          ? 0.1 * smooth(0.34, 0.5, r) * smooth(1.1, 0.98, r) * (0.5 + 0.5 * Math.cos(a * 26 + Math.sin(r * 9) * 0.15))
          : 0.012 * Math.sin(a * 7 + r * 30) * Math.sin(r * 40)) +
        0.07 * Math.exp(-Math.pow((r - 1.03) / 0.05, 2));
  for (let j = 0; j <= M; j++)
    for (let i = 0; i <= N; i++) {
      const r = (j / M) * 1.18,
        a = (i / N) * 6.283,
        x = circle.x + Math.cos(a) * r,
        z = circle.z + Math.sin(a) * r;
      p.push(x, onBed(x, z, GRID(small)) + lift(r, a), z);
      q.push(0, 1);
      if (i < N && j < M) {
        const v = i + j * (N + 1);
        ix.push(v, v + 1, v + N + 1, v + 1, v + N + 2, v + N + 1);
      }
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(q, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(200) < 0) {
    for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
    g.setIndex(ix);
    g.computeVertexNormals();
  }
  const m = new THREE.Mesh(g, bedMat);
  scene.add(m);
  beds.push(m);
}
