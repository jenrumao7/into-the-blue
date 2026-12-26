// Below the reach of divers: animals built here from simple shapes, seen mostly by the light they make themselves.
const DEEP_V = `
attribute float lit;attribute vec4 own;varying vec3 vP,vN,vL;varying float vLit;uniform float uT;
void main(){
  vec3 p=position,n=normal;vLit=lit;vL=p;
  #ifdef BELL
    float beat=sin(uT*BELL+own.w),low=smoothstep(.1,-.25,p.y);
    p.xz*=1.+beat*.16*smoothstep(.45,-.1,p.y);p.y+=beat*.04;
    p.xz+=low*vec2(sin(uT*.9+own.w+p.y*3.),cos(uT*.7+own.w*2.+p.y*2.6))*.16*min(-p.y,2.);
  #endif
  #ifdef EARS
    p.y+=smoothstep(.3,.75,abs(p.z))*sin(uT*2.2+own.w)*.28;
  #endif
  #ifdef SWIM
    float back=.5-p.x;p.SWIM+=sin(uT*1.3+own.w-back*2.6)*back*back*.09;
  #endif
  #ifdef CHAIN
    p.y+=sin(p.x*9.+uT*.5+own.w)*.05;p.z+=cos(p.x*7.+uT*.4+own.w)*.06;
  #endif
  vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(instanceMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;
}`;
const DEEP_F = `
varying vec3 vP,vN,vL;varying float vLit;uniform vec3 uSkin,uGlow;uniform float uClear;
void main(){
  vec3 v=uEye-vP;float r=length(v);v/=r;vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;float rim=pow(1.-dot(n,v),2.);
  vec3 skin=uSkin*(.55+.5*vnoise(vL.xz*vec2(14.,60.)+vL.y*9.)+.4*vnoise(vL.xy*vec2(70.,160.)))*(vLit<-.5?.02:1.);
  vec3 l=normalize(uLamp-vP);float side=.12+.95*pow(max(dot(n,l),0.),1.4),wet=pow(max(dot(n,normalize(l+v)),0.),40.);
  vec3 e=lightAt(vP,n,1.,.3);vec3 c=(skin*side+wet*.10)*e+uGlow*(max(vLit,0.)+rim*uClear*.35)/uGain.g*exp(-r*.02);
  gl_FragColor=vec4(seen(c,vP),mix(1.,clamp(.16+rim*.75+max(vLit,0.),0.,1.),uClear));
}`;

const Shapes = (() => {
  // lathe: [radius, height] pairs, turned about the upright axis, or laid along x with the nose at +x
  const turn = (p, n, lay) => {
    const g = new THREE.LatheGeometry(
      new THREE.SplineCurve(p.map(q => new THREE.Vector2(q[0], q[1]))).getPoints(p.length * 4).map(q => ((q.x = Math.max(q.x, 0)), q)),
      n
    );
    if (lay) g.rotateZ(-Math.PI / 2);
    return g;
  };
  const move = (g, x, y, z) => (g.translate(x, y, z), g),
    ball = (r, x, y, z) => move(new THREE.SphereGeometry(r, 10, 8), x, y, z);
  const flat = p => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
    g.setIndex(p.slice(2).flatMap((_, i) => [0, i + 1, i + 2]));
    g.computeVertexNormals();
    return g;
  };
  // join parts into one geometry; lit is how strongly each part shines, or a function of position
  const join = parts => {
    const P = [],
      N = [],
      L = [],
      I = [];
    for (const [g, lit] of parts) {
      const a = g.attributes.position,
        b = g.attributes.normal,
        o = P.length / 3;
      for (let i = 0; i < a.count; i++) {
        P.push(a.getX(i), a.getY(i), a.getZ(i));
        N.push(b.getX(i), b.getY(i), b.getZ(i));
        L.push(typeof lit == 'function' ? lit(a.getX(i), a.getY(i), a.getZ(i)) : lit);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(o + g.index.getX(i));
      else for (let i = 0; i < a.count; i++) I.push(o + i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('lit', new THREE.Float32BufferAttribute(L, 1));
    g.setIndex(I);
    return g;
  };
  const arms = (n, r, len, w, lit) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 6.283,
        g = new THREE.CylinderGeometry(w, w * 0.2, len, 4, 16, true);
      return [move(g, Math.cos(a) * r, -len / 2, Math.sin(a) * r), lit];
    });
  const bell = [
    [0, 0.4],
    [0.14, 0.385],
    [0.28, 0.32],
    [0.4, 0.2],
    [0.47, 0.05],
    [0.49, -0.03],
    [0.45, -0.05],
    [0.36, 0.04],
    [0.2, 0.16],
    [0, 0.2]
  ];
  return {
    jelly: () =>
      join([
        [turn(bell, 28), (x, y, z) => (Math.hypot(x, z) > 0.46 ? 0.55 : 0.04)],
        ...arms(16, 0.45, 1.5, 0.008, 0.28),
        ...arms(4, 0.1, 0.85, 0.035, 0.12)
      ]),
    dumbo: () =>
      join([
        [
          turn(
            [
              [0, 0.42],
              [0.2, 0.38],
              [0.31, 0.24],
              [0.33, 0.06],
              [0.46, -0.14],
              [0.6, -0.27],
              [0.4, -0.2],
              [0, -0.05]
            ],
            24
          ),
          0.02
        ],
        ...[-1, 1].map(s => {
          const e = new THREE.SphereGeometry(1, 16, 12);
          e.scale(0.17, 0.035, 0.3);
          e.rotateX(-s * 0.35);
          return [move(e, -0.03, 0.27, s * 0.5), 0.02];
        }),
        ...arms(8, 0.4, 0.3, 0.05, 0.04),
        [ball(0.055, 0.27, 0.13, 0.17), -1],
        [ball(0.055, 0.27, 0.13, -0.17), -1]
      ]),
    chain: () =>
      join([
        [new THREE.CylinderGeometry(0.0025, 0.0025, 1, 5, 60, true).rotateZ(Math.PI / 2), 0.5],
        ...Array.from({ length: 46 }, (_, i) => [
          ball(0.005 + 0.004 * (i % 3), i / 46 - 0.5, -0.004, 0.006 * (i % 2 ? 1 : -1)),
          i % 3 ? 0.35 : 1.1
        ])
      ]),
    // a borrowed body with a row of small lamps along the belly
    lamps: g => {
      const p = g.attributes.position,
        L = new Float32Array(p.count);
      g.computeBoundingBox();
      const b = g.boundingBox;
      for (let i = 0; i < p.count; i++) L[i] = p.getY(i) < mix(b.min.y, b.max.y, 0.42) && Math.sin(p.getX(i) * 46) > 0.35 ? 1 : 0;
      const o = new THREE.BufferGeometry();
      o.setAttribute('position', p);
      o.setAttribute('normal', g.attributes.normal);
      o.setAttribute('lit', new THREE.BufferAttribute(L, 1));
      o.setIndex(g.index);
      return o;
    }
  };
})();

// who lives where: depth band in metres, how many, size, speed, box they roam around you, skin, light, how see-through
const DEPTHS = {
  jelly: {
    d: [45, 900],
    n: 9,
    s: [0.3, 0.9],
    v: 0.12,
    box: 15,
    skin: [0.5, 0.35, 0.6],
    glow: [0.25, 0.55, 1],
    clear: 1,
    defs: { BELL: '1.7' },
    up: 1
  },
  // m = one of the painted models, lamps = how closely its rows of lights are set, len = metres, v = speed
  lantern: { m: 'myctophum', d: [150, 1300], n: 110, s: [0.07, 0.12], v: 0.7, box: 9, lamps: 60, shoal: 2.4 },
  hatchet: { m: 'hatchet', d: [120, 700], n: 46, s: [0.05, 0.08], v: 0.3, box: 6, lamps: 80, shoal: 1.3 },
  tuna: { m: 'tuna', d: [45, 320], n: 34, s: [1.1, 1.7], v: 2.6, box: 20, shoal: 6 },
  hammerhead: { m: 'hammerhead', d: [36, 330], n: 3, s: [2.8, 3.8], v: 1, box: 20 },
  sunfish: { m: 'sunfish', d: [45, 520], n: 1, s: [1.5, 1.9], v: 0.4, box: 18 },
  nautilus: { m: 'nautilus', d: [90, 620], n: 4, s: [0.2, 0.26], v: 0.12, box: 9, up: 1 },
  coelacanth: { m: 'coelacanth', d: [150, 520], n: 2, s: [1.4, 1.8], v: 0.25, box: 14 },
  oarfish: { m: 'oarfish', d: [190, 1000], n: 1, s: [5, 7], v: 0.3, box: 17 },
  football: { m: 'football', d: [240, 3000], n: 4, s: [0.35, 0.6], v: 0.15, box: 9, star: 1000, near: 1.4 },
  lancetfish: { m: 'lancetfish', d: [110, 1700], n: 3, s: [1.1, 1.6], v: 0.6, box: 14 },
  viper: { m: 'viper', d: [380, 2400], n: 7, s: [0.24, 0.34], v: 0.35, box: 9, lamps: 95 },
  dragonfish: { m: 'dragonfish', d: [220, 1500], n: 7, s: [0.22, 0.34], v: 0.4, box: 9, lamps: 110 },
  barreleye: { m: 'barreleye', d: [560, 860], n: 4, s: [0.13, 0.17], v: 0.1, box: 6 },
  roughy: { m: 'roughy', d: [480, 1500], n: 26, s: [0.35, 0.5], v: 0.35, box: 12, shoal: 3 },
  goblin: { m: 'goblin', d: [290, 1300], n: 1, s: [3, 3.4], v: 0.5, box: 15 },
  frilled: { m: 'frilled', d: [260, 1300], n: 2, s: [1.4, 1.8], v: 0.4, box: 14 },
  loosejaw: { m: 'loosejaw', d: [500, 3900], n: 5, s: [0.2, 0.26], v: 0.3, box: 8, lamps: 70 },
  fangtooth: { m: 'fangtooth', d: [500, 2300], n: 7, s: [0.14, 0.18], v: 0.3, box: 7 },
  grenadier: { m: 'grenadier', d: [1900, 4800], n: 8, s: [0.7, 1], v: 0.35, box: 12 },
  cuskeel: { m: 'cuskeel', d: [3000, 8300], n: 7, s: [0.16, 0.22], v: 0.2, box: 8 },
  whale: { m: 'sperm', d: [120, 1300], n: 1, s: [13, 13], v: 1.6, box: 34, star: 200, near: 12 },
  squid: {
    d: [350, 1100],
    n: 1,
    s: [6, 6],
    v: 0.5,
    box: 22,
    skin: [0.62, 0.16, 0.1],
    glow: [0.1, 0, 0],
    clear: 0,
    defs: { SWIM: 'y' },
    star: 700,
    near: 8
  },
  chain: {
    d: [400, 3800],
    n: 3,
    s: [7, 13],
    v: 0.1,
    box: 20,
    skin: [0.5, 0.3, 0.4],
    glow: [0.55, 0.45, 1],
    clear: 0.5,
    defs: { CHAIN: 1 }
  },
  dumbo: {
    d: [2200, 6800],
    n: 3,
    s: [0.5, 0.9],
    v: 0.2,
    box: 11,
    skin: [0.75, 0.36, 0.38],
    glow: [0.2, 0.05, 0.05],
    clear: 0,
    defs: { EARS: 1, BELL: '2.2' },
    star: 4000,
    near: 2.6,
    up: 1
  }
};
