// Starts here: checks for graphics, loads the models and pictures, then runs the parts of the dive in order.
// The parts are plain scripts that share one scope, so there is nothing to build: edit a file and reload.
const $ = id => document.getElementById(id),
  V = (x, y, z) => new THREE.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  small = innerWidth < 600 || matchMedia('(pointer:coarse)').matches;
const sea = $('sea'),
  fail = t => {
    const p = document.createElement('p');
    p.className = 'nogl';
    p.setAttribute('role', 'alert');
    p.textContent = t;
    document.body.append(p);
  };
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(62, 1, 0.06, 140);
cam.rotation.order = 'YXZ';
let gl, life, scans, tex;
const skins = {};
const PARTS = [
  'world/light',
  'world/seabed',
  'world/models',
  'world/coats',
  'world/plants',
  'life/animals',
  'life/schools',
  'life/deep',
  'diver/bubbles',
  'life/visitors',
  'life/moments',
  'world/current',
  'diver/swim',
  'ui/touch',
  'ui/log',
  'ui/notes',
  'ui/kit',
  'ui/levels',
  'ui/guide',
  'loop'
];

(async () => {
  try {
    gl = new THREE.WebGLRenderer({ canvas: sea, antialias: !small, powerPreference: 'high-performance' });
  } catch (e) {
    return fail('This dive needs WebGL. Try a current browser with graphics turned on.');
  }
  gl.autoClear = true;
  gl.setClearColor(0x0b5d78, 1);

  // ---------- loading
  // a busy server may refuse a file for a moment: ask again, a little later each time, before giving up
  const again = async (f, k = 0) => {
    try {
      return await f();
    } catch (e) {
      if (k > 3) throw e;
      await new Promise(r => setTimeout(r, 500 * 2 ** k));
      return again(f, k + 1);
    }
  };
  try {
    let n = 0;
    const get = async f => {
      const r = await fetch(f);
      if (!r.ok) throw 0;
      const rd = r.body.getReader(),
        bits = [];
      let mine = 0;
      for (;;) {
        const { done, value } = await rd.read().catch(e => {
          n -= mine;
          throw e;
        });
        if (done) break;
        bits.push(value);
        n += value.length;
        mine += value.length;
        $('fill').style.strokeDashoffset = 100 - Math.min(80, (n / 134e5) * 80);
      }
      return JSON.parse(await new Blob(bits).text());
    };
    life = (await Promise.all(['life', 'more', 'coral'].map(f => again(() => get('assets/models/' + f + '.json'))))).flat();
  } catch (e) {
    return fail('The reef did not load. Check your connection and reload the page.');
  }
  const loader = new THREE.TextureLoader(),
    pic = (f, rep = true) =>
      again(
        () =>
          new Promise((ok, no) =>
            loader.load(
              f,
              t => {
                t.flipY = false;
                if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
                t.anisotropy = small ? 4 : 8;
                ok(t);
              },
              0,
              no
            )
          )
      );
  scans = life.filter(r => r.scan).map(r => r.id);
  const files = [
    ...['caustics', 'sand', 'sand-n', 'rock', 'rock-n'].map(n => 'assets/ground/' + n + '.webp'),
    ...scans.map(i => 'assets/corals/' + i + '.webp')
  ];
  try {
    tex = await Promise.all(files.map(f => pic(f)));
    await Promise.all(
      life
        .filter(r => r.tex && r.kind == 'swim')
        .map(async r => {
          skins[r.id] = await pic('assets/fish/' + r.tex, false);
        })
    );
  } catch (e) {
    return fail('The reef did not load. Check your connection and reload the page.');
  }
  $('fill').style.strokeDashoffset = 8;
  await new Promise(r => setTimeout(r, 30));

  // async = false: they download together and run in this order
  try {
    await Promise.all(
      PARTS.map(
        p =>
          new Promise((ok, no) => {
            const s = document.createElement('script');
            s.src = 'js/' + p + '.js';
            s.async = false;
            s.onload = ok;
            s.onerror = no;
            document.head.append(s);
          })
      )
    );
  } catch (e) {
    return fail('The dive did not load. Check your connection and reload the page.');
  }
})();
