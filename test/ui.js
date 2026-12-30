// node test/ui.js desk|phone a|b|c|d|e|f|g|h, or desk m : one part of the checks, stepping the clock by hand
// a, b, c: controls, depth, log. h: diver or submarine below 40 m, pause and speed, notes, pressure, sound. g: the guide is smooth, never hangs, and corals show from afar. d: warnings, guide to the bottom and back. e: gestures, leaving the page. f: fingers. m: letting go never lifts you
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs');
const S = __dirname + '/shots/',
  R = __dirname + '/../';
fs.mkdirSync(S, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', txt: 'text/plain' };
let bad = 0;
const ok = (n, v, x = '') => {
  if (!v) bad++;
  console.log(v ? 'ok  ' : 'FAIL', n, x);
};
(async () => {
  const shy = new Set(process.argv[3] == 'g' ? ['/assets/fish/tang.webp', '/assets/models/coral.json', '/assets/corals/maze.webp'] : []);
  const srv = http
    .createServer((q, r) => {
      if (shy.delete(q.url)) {
        r.statusCode = 503;
        return r.end();
      } // part g: a server that refuses three files the first time
      const f = R + (q.url == '/' ? 'index.html' : q.url.slice(1).split('?')[0]);
      fs.existsSync(f)
        ? (r.setHeader('content-type', T[f.split('.').pop()] || ''), r.end(fs.readFileSync(f)))
        : ((r.statusCode = 404), r.end());
    })
    .listen(0);
  const [mode, part] = process.argv.slice(2),
    ph = mode == 'phone';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(
    ph
      ? { viewport: { width: 360, height: 700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }
      : { viewport: { width: 1100, height: 620 } }
  );
  p.on('pageerror', e => {
    ok('no page error', 0, e.message);
  });
  // the frame loop is ours to drive: each stepFrames() is one frame
  await p.addInitScript(() => {
    let q = null,
      n = 0;
    const r = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = f => {
      q = f;
      if (!n++) r(f);
      return 1;
    };
    window.stepFrames = (k = 1, ms = 50) => {
      for (let i = 0; i < k; i++) {
        window.__t = (window.__t || performance.now()) + ms;
        const f = q;
        f(window.__t);
      }
    };
  });
  await p.goto('http://localhost:' + srv.address().port);
  await p.waitForFunction(() => window.Dive && !document.querySelector('#enter').disabled, null, { timeout: 50000, polling: 200 });
  if (part == 'd') await p.screenshot({ path: S + 'n-' + mode[0] + 'e1.png' });
  await p.evaluate(() => {
    const g = Dive.gl,
      r = g.render.bind(g);
    g.render = (...a) => {
      if (window.draw) r(...a);
    };
  });
  if (part == 'e') {
    await p.waitForTimeout(500);
    await p.screenshot({ path: S + 'n-' + mode[0] + 'e1.png' });
    await p.click('#guided');
    await p.waitForTimeout(2100);
    ok('start screen leads to the plan', await p.evaluate(() => Dive.me.in && document.querySelector('#plan').classList.contains('on')));
  } else await p.evaluate(() => document.querySelector('#enter').click());
  await p.waitForTimeout(1500);
  const E = (f, a) => p.evaluate(f, a),
    shot = async n => {
      await p.evaluate(() => {
        window.draw = 1;
        stepFrames(1, 1);
        const c = document.querySelector('#sea');
        c.style.backgroundImage = 'none';
        const i = new Image();
        i.src = c.toDataURL();
        document.querySelectorAll('.bk').forEach(e => e.remove());
        i.className = 'bk';
        i.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
        c.after(i);
        window.draw = 0;
      });
      await p.waitForTimeout(350);
      await p.screenshot({ path: S + 'n-' + n + '.png' });
    },
    box = s => p.locator(s).boundingBox();
  const over = (a, b) => a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  if (part == 'a') {
    await E(() => {
      Dive.away();
      Dive.me.p.set(0, -8, 6);
      Dive.meet(
        'clown',
        Dive.agents.find(a => a.id == 'clown')
      );
    });
    await shot(mode[0] + '1');
    ok(
      'note shows a name',
      (await p.textContent('#slipText')) == 'Clown anemonefish' || (await p.textContent('#slipText')).length > 3,
      await p.textContent('#slipText')
    );
    await E(() => {
      Dive.away();
      Dive.meet(
        'clown',
        Dive.agents.find(a => a.id == 'clown')
      );
    });
    await p.waitForTimeout(500);
    const h0 = (await box('#slip')).height;
    await p.click('#slipGo');
    await p.waitForTimeout(400);
    const h1 = (await box('#slip')).height;
    ok('tap opens it', h1 > h0 + 60, h0 + ' > ' + h1);
    await shot(mode[0] + '2');
    ok('link shown', await p.isVisible('#slipLink'), await p.getAttribute('#slipLink', 'href'));
    await p.click('#mix');
    await p.waitForTimeout(400);
    ok('tray does not cover note', !over(await box('#swaps'), await box('#slip')));
    ok('tray fits', (await box('#swaps')).x >= 0, (await box('#swaps')).x);
    await shot(mode[0] + '3');
    ok('starts on natural tide', (await p.textContent('#flowName')) == 'Natural');
    for (const n of ['Still', 'Drift', 'Strong', 'Surge', 'Down', 'Natural']) {
      await p.click('#flow');
      ok('current ' + n, (await p.textContent('#flowName')) == n, await p.textContent('#slipText'));
      if (n == 'Drift') {
        const d = await E(() => {
          const m = Dive.me;
          m.p.set(8, -7, 24);
          m.v.set(0, 0, 0);
          const a = m.p.clone();
          for (let i = 0; i < 240; i++) Dive.step(0.05);
          return m.p.distanceTo(a);
        });
        ok('drift carries you', d > 1.5, d.toFixed(1) + ' m in 10 s');
      }
      if (n == 'Down') {
        const d = await E(() => {
          const m = Dive.me;
          m.p.set(0, -22, 49);
          m.v.set(0, 0, 0);
          for (let i = 0; i < 200; i++) Dive.step(0.05);
          return m.p.y;
        });
        ok('down-current pulls', d < -23, d.toFixed(1));
      }
    }
    await E(() => {
      Dive.away();
      Dive.meet(
        'clown',
        Dive.agents.find(a => a.id == 'clown')
      );
    });
    await p.waitForTimeout(500);
    ok(
      'note sits low, clear of controls',
      (await box('#slip')).y > (ph ? 700 : 620) * 0.6 &&
        !over(await box('#slip'), await box('#kit')) &&
        !over(await box('#slip'), await box('#lift')),
      JSON.stringify(await box('#slip'))
    );
    const r = await box('#slipGo');
    await p.mouse.move(r.x + r.width / 2, r.y + 16);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width / 2, r.y + 36, { steps: 3 });
    const mid = (await box('#slipGo')).y;
    ok('note follows the finger', Math.abs(mid - (r.y + 20)) < 4, mid - r.y);
    await p.mouse.move(r.x + r.width / 2, r.y + 90, { steps: 3 });
    await p.mouse.up();
    await p.waitForTimeout(450);
    ok('push down puts it away', !(await p.isVisible('#slip')));
    await E(() => {
      Dive.meet(
        'clown',
        Dive.agents.find(a => a.id == 'clown')
      );
    });
    await p.keyboard.press('m');
    await p.waitForTimeout(300);
    ok('M opens', await E(() => document.querySelector('#slip').classList.contains('open')));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(350);
    ok('Escape closes', !(await p.isVisible('#slip')));
    await E(() => {
      Dive.meet('hammer', {
        p: {
          clone() {
            return this;
          },
          x: 0,
          y: -7,
          z: 0,
          distanceTo() {
            return 5;
          }
        }
      });
    }).catch(e => ok('coral opens a note', 0, e.message));
    ok('coral has a note', (await p.textContent('#slipText')).length > 3, await p.textContent('#slipText'));
  } else if (part == 'b') {
    // swimming level over the reef follows its shape; holding down finds the way deeper
    const run = await E(() => {
      const m = Dive.me,
        K = Dive.keys;
      m.p.set(24, -12.2, 2);
      m.v.set(0, 0, 0);
      m.yaw = 3.14;
      m.pitch = 0;
      const out = [];
      K.f = 1;
      for (let i = 0; i < 700; i++) {
        m.yaw = Math.atan2(-(canyonX(m.p.z + 3) - m.p.x), -3);
        Dive.step(0.05);
        if (i % 100 == 0) out.push([m.p.z.toFixed(0), m.p.y.toFixed(1), Dive.floorAt(m.p.x, m.p.z).toFixed(1)].join('/'));
      }
      K.f = 0;
      return out;
    });
    ok('swimming the canyon takes you down', +run.at(-1).split('/')[1] < -19, run.join('  '));
    const sink = await E(() =>
      [
        [0, 2],
        [-9, 12],
        [14, 9],
        [22, 30],
        [-20, 20],
        [5, 35]
      ].map(([x, z]) => {
        const m = Dive.me,
          K = Dive.keys;
        m.p.set(x, Dive.floorAt(x, z) + 2, z);
        m.v.set(0, 0, 0);
        K.n = 1;
        let t = 0;
        while (t < 120 && m.p.y > -36.5) {
          Dive.step(0.05);
          t += 0.05;
        }
        K.n = 0;
        return [x, z, Math.round(t) + 's', m.p.y.toFixed(1)].join(',');
      })
    );
    ok(
      'holding down always leads deeper',
      sink.every(s => +s.split(',')[3] < -36),
      sink.join('  ')
    );
    await E(() => {
      const m = Dive.me;
      m.p.set(0, -39.6, 56);
      m.v.set(0, -0.8, 0);
      Dive.away();
      Dive.keys.n = 1;
      stepFrames(16);
    });
    const a = await E(() => [!!Dive.ask, Dive.sureness, Dive.me.p.y]);
    ok('the gate holds you', a[0], a.map(v => (typeof v == 'number' ? v.toFixed(2) : v)).join(' '));
    await shot(mode[0] + '4');
    await p.waitForTimeout(450);
    ok('gate clear of the note', !(await p.isVisible('#slip')));
    ok('gate clear of the kit', !over(await box('#ask'), await box('#kit')), JSON.stringify(await box('#ask')));
    await E(() => stepFrames(50));
    await p.waitForTimeout(1300);
    const c = await E(() => {
      stepFrames(2);
      Dive.keys.n = 0;
      return [!!Dive.ask, Dive.sub, Dive.tech, Sound.where];
    });
    ok('keep sinking and you go on as a diver', !c[0] && c[1] && c[2] && c[3] == 'loop', c.join(' '));
    await E(() => {
      Dive.setDeep(41);
      Dive.keys.u = 1;
      stepFrames(8);
    });
    await p.waitForTimeout(1300);
    await E(() => {
      Dive.keys.u = 0;
      stepFrames(2);
    });
    ok('up again puts you back on the reef', !(await E(() => Dive.sub)), await E(() => Dive.me.p.y));
    await E(() => {
      Dive.keys.n = 0;
      const m = Dive.me;
      m.p.set(0, -39.6, 56);
      m.v.set(0, -0.8, 0);
      Dive.keys.n = 1;
      stepFrames(16);
      Dive.keys.n = 0;
      Dive.keys.u = 1;
      stepFrames(60);
      Dive.keys.u = 0;
    });
    ok('swim up to stay', await E(() => !Dive.ask && Dive.me.p.y > -39.5), await E(() => Dive.me.p.y));
    // the visitor
    const v = await E(() => {
      Dive.still(0, -8, 6, 0, 0, 0, 0.1);
      const m = Dive.me;
      m.p.set(0, -8, 6);
      m.v.set(0, 0, 0);
      m.yaw = 0;
      m.pitch = 0;
      const n = [];
      for (const id of ['whaleshark', 'oceanmanta', 'dolphin', 'orca', 'tiger']) n.push(id + ':' + Dive.invite(id));
      Dive.invite('whaleshark');
      const g = Dive.guest;
      Dive.away();
      const before = document.querySelector('#slipText').textContent;
      let close = 99;
      for (let i = 0; i < 900 && Dive.guest; i++) {
        Dive.visit(0.05, (Dive.U.uT.value += 0.05));
        close = Math.min(close, g.list[0].p.distanceTo(m.p));
      }
      return [n.join(' '), close, g.met, document.querySelector('#slipText').textContent == before, Dive.trip.missed.length];
    });
    ok('a visitor you never saw goes in the log, and nothing pops up', v[1] < 9 && !v[2] && v[3] && v[4], JSON.stringify(v));
    const w = await E(() => {
      Dive.away();
      const m = Dive.me;
      m.yaw = 3.14;
      Dive.still(0, -8, 6, 0, 0, 0, 0.1);
      Dive.invite('whaleshark');
      const g = Dive.guest;
      Dive.still(0, -8, 6, 3.14, 0.05, 0, 14);
      return [g.met, document.querySelector('#slipText').textContent];
    });
    ok('turn round and you meet it', w[0] && w[1] == 'Whale shark', JSON.stringify(w));
    const o = await E(() => {
      const q = Dive.octo[0],
        s = q.p.clone();
      q.state = 0;
      q.wait = 0;
      Dive.still(s.x + 0.5, s.y + 0.8, s.z + 0.5, 0.78, -0.8, 0, 3);
      return [q.state, q.p.distanceTo(s), q.o.map(v => +v.toFixed(2))];
    });
    ok('octopus flees when you crowd it', o[0] == 2 || o[1] > 0.3, JSON.stringify(o));
    const sit = await E(() => {
      // small flat animals against the rock as it is drawn next to you
      const ray = new THREE.Raycaster(),
        off = [];
      for (const q of grounds.filter(q => q.little.length > 2).slice(0, 4)) {
        const job = q.coarse.finer(small ? 2 : 3, q.little);
        let r;
        do r = job.next();
        while (!r.done);
        const rock = new THREE.Mesh(r.value, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
        for (const o of q.little) {
          ray.set(o.p.clone().setY(o.p.y + 1), new THREE.Vector3(0, -1, 0));
          const h = ray.intersectObject(rock)[0];
          if (h) off.push(Math.abs(h.distance - 1) / o.s);
        }
      }
      return [off.length, Math.max(...off)];
    });
    ok('starfish and slugs sit on the rock, not in it', sit[0] > 8 && sit[1] < 0.35, JSON.stringify(sit));
    const breathAt = await E(() => {
      const was = [Dive.me.yaw, Dive.me.pitch];
      Dive.me.pitch = -1.2;
      Dive.step(0.05);
      let low = 0;
      for (let i = 0; i < 60; i++) {
        puff();
        low = Math.max(low, eye.y - bub[nb].p.y);
      }
      [Dive.me.yaw, Dive.me.pitch] = was;
      return low;
    });
    ok('looking down, your breath leaves at your mouth and not from the reef', breathAt < 0.15, breathAt.toFixed(2) + ' m below the eyes');
    const named = await E(() => {
      const el = document.querySelector('#name'),
        o = { p: Dive.me.p.clone(), s: 0.2 },
        has = () => el.classList.contains('on');
      cam.getWorldDirection(w1);
      const ahead = w1.clone();
      o.p.copy(cam.position).addScaledVector(ahead, 2);
      meet('clown', o);
      label(performance.now());
      const seen = has();
      o.p.copy(cam.position).addScaledVector(ahead, -2);
      label(performance.now());
      return [seen, has()];
    });
    ok('a name stays with its animal and goes when it leaves your view', named[0] && !named[1], JSON.stringify(named));
    await E(() => {
      Dive.diveSub();
    });
    await p.waitForTimeout(1500);
    ok('submarine', await E(() => Dive.sub));
    await E(() => {
      Dive.setDeep(700);
      stepFrames(3);
    });
    await shot(mode[0] + '5');
  }
  if (part == 'c') {
    // a whole dive from the real start, every rule on
    const d = await E(() => {
      const m = Dive.me,
        K = Dive.keys;
      K.n = 1;
      let t = 0,
        p12 = 0;
      for (; t < 100 && m.p.y > -31; t += 0.05) {
        stepFrames(1);
        if (Dive.ask) p12 = m.p.y;
      }
      K.n = 0;
      return [t | 0, m.p.y, p12, Dive.trip.path.length];
    });
    ok('Down from the start passes 30 m, nothing stops it', d[1] < -30 && !d[2], JSON.stringify(d));
    const f = await E(() => {
      const m = Dive.me;
      m.p.set(2, -6, 16);
      m.v.set(0, 0, 0);
      const A = m.p.clone();
      let far = 0;
      const a = [];
      const kinds = [];
      for (let i = 0; i < 6800; i++) {
        Dive.step(0.05);
        far = Math.max(far, m.p.distanceTo(A));
        if (i % 3400 == 1600) kinds.push('tide ' + Dive.tideNow);
        if (i % 400 == 0) a.push([m.p.x.toFixed(0), m.p.z.toFixed(0), Dive.trip.far.toFixed(0)].join(','));
      }
      return [far, kinds.join(' ') + ' ' + a.join(' ')];
    });
    ok('natural tide comes, carries, goes', f[0] > 1, f.join(' | '));
    const seen = await E(() => {
      const m = Dive.me;
      m.p.set(4, -11, 24);
      m.v.set(0, 0, 0);
      const S = new Set();
      for (let i = 0; i < 3200; i++) {
        Dive.moments(0.05, (Dive.U.uT.value += 0.05));
        Dive.visit(0.05, Dive.U.uT.value);
        m.yaw += 0.004;
        if (i % 900 == 0) Dive.still(4, -11, 24, m.yaw, -0.2, 0, 0.05);
        if (Dive.busy > 0) S.add(Math.round(Dive.busy * 10) / 10 > 0 ? 1 : 0);
      }
      return Dive.last;
    });
    ok('moments run', !!seen, seen);
    await E(() => {
      const m = Dive.me;
      m.p.set(4, -11, 24);
      Dive.still(4, -11, 24, 0, -0.3, 0, 0.05);
      let n = 0;
      for (const a of Dive.agents) {
        const l = a.p.distanceTo(m.p);
        if (l < 9 && n < 5 && !Dive.trip.met.has(a.id)) {
          n++;
          Dive.meet(a.id, a);
        }
      }
      for (const s of Dive.plants)
        for (const o of s.list) {
          const l = o.p.distanceTo(m.p);
          if (n < 9 && l < 6 && l > 2 && o.s > 0.3 && !Dive.trip.met.has(s.id)) {
            n++;
            Dive.meet(s.id, o);
          }
        }
      window.draw = 1;
      m.yaw = 0;
      m.pitch = -0.3;
      window.draw = 0;
      for (let i = 0; i < 10; i++) {
        {
          const q = (Dive.shots[0] || {}).o;
          if (q) {
            m.yaw = Math.atan2(m.p.x - q.p.x, m.p.z - q.p.z);
            m.pitch = Math.atan2(q.p.y - m.p.y, Math.hypot(q.p.x - m.p.x, q.p.z - m.p.z));
          }
        }
        window.draw = 1;
        stepFrames(1, 16);
        window.draw = 0;
      }
      window.draw = 0;
      Dive.away();
    });
    const pics = await E(() => [...Dive.trip.met.values()].filter(m => m.pic).length);
    ok('snapshots taken', pics > 0, pics + ' of ' + (await E(() => Dive.trip.met.size)));
    await p.click('#log');
    await p.waitForTimeout(1900);
    ok('log opens', await E(() => document.querySelector('#book').open));
    ok('log counts species', /of \d+/.test(await E(() => document.querySelector('#tally').textContent)));
    console.log('   ', await p.textContent('#bookName'), '|', await p.textContent('#story'));
    ok('mid-dive log goes back to the reef', await p.isVisible('#stay'));
    await p.screenshot({ path: S + 'n-' + mode[0] + '6.png' });
    const z = await E(() => Dive.U.uT.value);
    await E(() => stepFrames(5));
    ok('clock stops while it is open', z == (await E(() => Dive.U.uT.value)));
    ok(
      'no sideways scroll',
      await E(() => {
        const b = document.querySelector('#book');
        return b.scrollWidth <= b.clientWidth + 1;
      })
    );
    await p.click('#stay');
    await p.waitForTimeout(350);
    ok('closes', !(await E(() => document.querySelector('#book').open)));
    await E(() => {
      Dive.told.boat = 0;
      const m = Dive.me;
      m.p.set(0, -1.3, 14);
      m.v.set(0, 0, 0);
      stepFrames(2);
    });
    await shot(mode[0] + '7');
    ok(
      'told how to climb out',
      /surface/.test(await p.textContent('#slipText')),
      (await p.textContent('#slipText')) +
        ' ' +
        (await E(() => [Dive.warned, Dive.stop, Dive.tideNow, Dive.me.p.y, Dive.trip.max].join(' ')))
    );
    await E(() => {
      Dive.keys.u = 1;
      stepFrames(60);
      Dive.keys.u = 0;
    });
    ok('keep going up and the dive ends', await E(() => document.querySelector('#book').open));
    ok('ended log offers only a new dive', !(await p.isVisible('#stay')) && (await p.isVisible('#again')));
    const n = await E(() => Dive.trip.n);
    await p.click('#again');
    await p.waitForTimeout(300);
    ok(
      'dives again, once, from the top',
      await E(
        n =>
          Dive.trip.n == n + 1 && Dive.trip.t < 1 && Dive.trip.met.size == 0 && !document.querySelector('#book').open && Dive.me.p.y > -3,
        n
      ),
      await E(() => [Dive.trip.n, Dive.trip.t, Dive.me.p.y])
    );
  }
  if (part == 'd') {
    const T = s => p.textContent(s),
      on = s => E(s => document.querySelector(s).classList.contains('on'), s);
    // warnings
    await E(() => {
      Dive.told.ears = 0;
      Dive.me.p.set(0, -2.6, 16);
      stepFrames(4);
    });
    ok('ears is a warning', (await on('#warn')) && /ears/.test(await T('#warnText')));
    await shot(mode[0] + 'w1');
    const wb = await box('#warn'),
      fs = await E(() => parseFloat(getComputedStyle(document.querySelector('#warnText')).fontSize));
    ok('warning is big', fs >= 24 && wb.width > 300, fs + 'px ' + JSON.stringify(wb));
    ok('warning clear of guide and tray', !over(wb, await box('#lead')) && !over(wb, await box('#mix')) && wb.x >= 0);
    await p.click('#warn');
    await p.waitForTimeout(300);
    ok('tap puts it away', !(await on('#warn')));
    await E(() => {
      Dive.told.ears = 1;
      Dive.me.p.set(0, -5.2, 16);
      Dive.me.v.set(0, 0, 0);
      stepFrames(1);
      Dive.deepest = 20;
      stepFrames(20);
    });
    ok('safety stop stays and counts', (await on('#warn')) && /2:5/.test(await T('#clock')), await T('#clock'));
    await shot(mode[0] + 'w2');
    await p.click('#warn');
    ok('a stop cannot be waved away', await on('#warn'));
    await E(() => {
      Dive.me.p.y = -9;
      stepFrames(3);
    });
    ok('too deep says so', /up to 5/.test(await T('#warnMore')));
    await E(() => {
      Dive.me.p.y = -5;
      stepFrames(380);
    });
    ok('stop ends', /Done/.test(await T('#warnText')) && !(await E(() => Dive.stop)), await T('#warnText'));
    await E(() => {
      Dive.me.p.set(0, -5, 16);
      stepFrames(1);
      Dive.deepest = 20;
      stepFrames(3);
      Dive.keys.u = 1;
      stepFrames(90);
      Dive.keys.u = 0;
    });
    ok('missing it is told', /missed/.test(await T('#warnText')), await T('#warnText'));
    const rise = await E(() => {
      const m = Dive.me;
      m.p.set(0, -20, 50);
      m.v.set(0, 0, 0);
      Dive.away();
      let y = m.p.y,
        v = 0;
      Dive.keys.u = 1;
      for (let i = 0; i < 60; i++) {
        stepFrames(1);
        v = Math.max(v, (m.p.y - y) / 0.05);
        y = m.p.y;
      }
      Dive.keys.u = 0;
      return v;
    });
    ok('Up never races', rise < 1.25, rise.toFixed(2));
    await E(() => {
      const m = Dive.me;
      document.querySelector('#warn').click();
      m.p.set(0, -30, 51);
      m.yaw = 0;
      m.pitch = 1.4;
      m.v.set(0, 0, 0);
      Dive.keys.f = 1;
      stepFrames(80);
      Dive.keys.f = 0;
    });
    ok('swimming straight up too fast warns', /Slow/.test(await T('#warnText')) && (await on('#warn')), await T('#warnText'));
    // about this depth
    await E(() => {
      const m = Dive.me;
      document.querySelector('#warn').click();
      m.p.set(0, -14, 24);
      m.v.set(0, 0, 0);
      m.pitch = 0;
      stepFrames(3);
      Dive.away();
    });
    await p.waitForTimeout(300);
    await p.click('#gauge');
    await p.waitForTimeout(400);
    ok('tap the depth for what it is like', /Below 12/.test(await T('#slipText')) && /Lives here/.test(await T('#slipFacts')));
    await shot(mode[0] + 'l1');
    await p.click(ph ? '#slipShut' : '#gauge');
    await p.waitForTimeout(300);
    ok('tap again closes', !(await on('#slip')));
    // guide
    await p.click('#lead');
    await p.waitForTimeout(300);
    ok('plan opens', await on('#plan'));
    const pb = await box('#plan');
    await E(() => Dive.alarm && ((Dive.told.narc = 0), Dive.alarm('narc')));
    await p.waitForTimeout(300);
    if (await p.isVisible('#warn')) ok('warning beside the plan, not on it', !over(await box('#warn'), pb));
    ok('plan fits', pb.x >= 0 && pb.x + pb.width <= (ph ? 360 : 1100) && pb.y + pb.height <= (ph ? 700 : 620), JSON.stringify(pb));
    await shot(mode[0] + 'p1');
    for (const s of ['#take', '#planShut', '#dial', '#lead', '#gauge']) {
      const b = await box(s);
      ok('big enough ' + s, b.height >= 44, b.height);
    }
    const db = await box('#dial');
    await p.mouse.move(db.x + db.width / 2, db.y + 24);
    await p.mouse.down();
    await p.mouse.move(db.x + db.width - 15, db.y + 24, { steps: 6 });
    await p.mouse.up();
    ok('dial drags to the deepest point', (await T('#planTo')) == '10,935 m', (await T('#planTo')) + ' | ' + (await T('#planName')));
    await p.keyboard.press('ArrowLeft');
    ok('arrows move it', (await T('#planTo')) != '10,935 m', await T('#planTo'));
    await p.keyboard.press('End');
    await shot(mode[0] + 'p2');
    await p.click('#plan label:nth-of-type(3)');
    await p.click('#take');
    await p.waitForTimeout(250);
    ok('off we go', /10,935/.test(await T('#leadText')) && !(await on('#plan')), await T('#leadText'));
    await shot(mode[0] + 'g0');
    await p.click('#halt');
    const y0 = await E(() => {
      stepFrames(30);
      const y = Dive.me.p.y;
      stepFrames(100);
      return Dive.me.p.y - y;
    });
    ok('pause holds still', Math.abs(y0) < 0.3, y0);
    await p.click('#halt');
    const seen = new Set();
    let n = 0;
    for (; n < 150 && !(await E(() => Dive.auto.there)); n++) {
      await E(() => stepFrames(40));
      if (n % 2 == 0) await p.waitForTimeout((await E(() => document.body.classList.contains('foam'))) ? 1000 : 10);
      seen.add(await T('#slipText'));
    }
    ok('guided to the bottom of the sea', (await T('#depth')) == '10,935 m', n * 2 + ' s, ' + (await T('#depth')));
    console.log(
      '   ',
      [...seen].join(' | '),
      await E(() => JSON.stringify([Dive.me.p, Dive.auto, document.querySelector('#slip').className, Dive.warned]))
    );
    await p.waitForTimeout(300);
    await shot(mode[0] + 'g1');
    ok('told about the place', /deepest place/.test(await T('#slipText')));
    await p.waitForTimeout(300);
    ok(
      'at the very bottom only the way up is offered',
      (await on('#next')) && !(await p.isVisible('#deeper')) && (await p.isVisible('#rise'))
    );
    await E(() => {
      Dive.auto.s = 2;
      Dive.lead(true, 2);
    });
    let stopped = 0,
      fast = 0;
    for (n = 0; n < 260 && !(await E(() => Dive.auto.there)); n++) {
      await E(() => stepFrames(40));
      if (await E(() => document.body.classList.contains('foam'))) await p.waitForTimeout(1000);
      if (await E(() => Dive.stop > 0)) stopped = 1;
      if ((await E(() => Dive.warned)) == 'fast') fast = 1;
    }
    ok(
      'guided back up, with a safety stop',
      stopped && !fast && !(await E(() => Dive.sub)),
      n * 2 + ' s, ' + (await T('#depth')) + ' stop ' + stopped + ' fast ' + fast
    );
    await E(() => {
      Dive.lead(true, 18);
      stepFrames(40);
      Dive.keys.f = 1;
      stepFrames(2);
      Dive.keys.f = 0;
      stepFrames(1);
    });
    ok('swim and the guide waits for you, and says so', (await T('#leadText')) == 'Paused' && (await p.getByText('Carry on').isVisible()));
    await p.click('#halt');
    ok('and carries on when asked', (await T('#leadText')) == 'To 18 m', await T('#leadText'));
  }
  if (part == 'g') {
    const T = s => p.textContent(s);
    ok('a server hiccup does not stop the dive', !shy.size && !(await p.isVisible('.nogl')));
    // the guide never stands still, never shakes, and on arrival says what you can do next
    const J = await E(() => {
      const m = Dive.me,
        e = Dive.U.uEye.value,
        out = [];
      for (const s of [0, 1, 2]) {
        Dive.away();
        Dive.lead(false);
        m.p.set(-9, -1.5, 17);
        m.v.set(0, 0, 0);
        m.yaw = -0.75;
        m.pitch = -0.2;
        stepFrames(1);
        Dive.tide = 0;
        Dive.auto.s = s;
        Dive.lead(true, 14);
        const P = [];
        let t = 0;
        for (let i = 0; i < 60 * 70; i++) {
          Dive.step(1 / 60);
          P.push([e.x, e.y, e.z, m.yaw, m.pitch]);
          if (!t && Dive.auto.there) t = i / 60;
        }
        const w = [0, 1, 2, 3, 4].map(k => {
          let b = 0;
          for (let i = 30; i < P.length; i++) b = Math.max(b, Math.abs(P[i][k] - 2 * P[i - 1][k] + P[i - 2][k]) * 1000);
          return +b.toFixed(2);
        });
        let still = 0,
          run = 0;
        for (let i = 60; i < P.length; i++) {
          const q = Math.hypot(P[i][0] - P[i - 60][0], P[i][1] - P[i - 60][1], P[i][2] - P[i - 60][2]);
          run = q < 0.08 ? run + 1 / 60 : 0;
          still = Math.max(still, run);
        }
        out.push({ t, w, still });
      }
      return out;
    });
    for (const [i, j] of J.entries()) {
      const n = ['slow', 'steady', 'fast'][i];
      ok(n + ' guide arrives', j.t > 5 && j.t < 60, j.t.toFixed(0) + ' s');
      ok(n + ' guide is smooth', Math.max(...j.w) < 2.5, 'worst jolt in a frame, mm and mrad: ' + j.w.join(' '));
      ok(n + ' guide never hangs', j.still < 4, 'longest stillness ' + j.still.toFixed(1) + ' s');
    }
    const op = await E(() => {
      Dive.away();
      Dive.lead(false);
      const m = Dive.me;
      m.p.set(-9, -3, 17);
      m.v.set(0, 0, 0);
      Dive.told.ears = 1;
      stepFrames(1);
      Dive.auto.s = 1;
      Dive.lead(true, 14);
      stepFrames(20);
      Dive.about && Dive.slip(Dive.about(5), 1);
      document.querySelector('#slipGo').click();
      const y = m.p.y;
      stepFrames(100);
      return [y - m.p.y, document.querySelector('#slip').classList.contains('open')];
    });
    ok('an open note slows the guide, it does not stop it', op[0] > 0.5 && op[1], op.join(' '));
    let n = 0;
    while (
      n++ < 120 &&
      !(await E(() => {
        stepFrames(10);
        return Dive.auto.there;
      }))
    );
    ok('a note left open does not stop you arriving', n < 120, n / 2 + ' s');
    await E(() => document.querySelector('#warn').click());
    await p.waitForTimeout(300);
    for (const s of ['#deeper', '#rise', '#own']) {
      const b = await box(s);
      ok('offered on arrival ' + s, (await p.isVisible(s)) && b.height >= 44 && b.x + b.width <= (ph ? 360 : 1100), JSON.stringify(b));
    }
    ok('choices clear of the note', !over(await box('#own'), await box('#slip')));
    await p.click('#deeper');
    ok('deeper goes to the next level', (await T('#leadText')) == 'To 18 m', await T('#leadText'));
    await p.waitForTimeout(300);
    ok('choices gone while swimming', !(await p.isVisible('#deeper')));
    await p.click('#halt');
    ok('a pause shows how to carry on', await p.getByText('Carry on').isVisible());
    await p.click('#halt');
    await E(() => {
      Dive.lead(true, Math.round(-Dive.me.p.y));
      stepFrames(4);
    });
    await p.waitForTimeout(300);
    await p.click('#own');
    ok('swim on my own lets go', (await T('#leadText')) == 'Guide me');
    // you can see the reef before you reach it, and nothing blinks on
    const far = await E(() => {
      const e = Dive.U.uEye.value;
      Dive.still(2, -7, 18, 0, -0.2, 0, 0.2);
      let best = 0,
        n = 0;
      for (const q of Dive.plants)
        for (const k of ['near', 'mid', 'far', 'dot'])
          for (let i = 0; i < q[k].count; i++) {
            const a = q[k].instanceMatrix.array,
              d = Math.hypot(a[i * 16 + 12] - e.x, a[i * 16 + 13] - e.y, a[i * 16 + 14] - e.z);
            best = Math.max(best, d);
            if (d > 20) n++;
          }
      return [best, n];
    });
    ok('corals show from far off', far[0] > (ph ? 28 : 40) && far[1] > 300, far[0].toFixed(0) + ' m, ' + far[1] + ' beyond 20 m');
  }
  if (part == 'h') {
    // below 40 m, the guide's controls, notes that fit what you see, pressure, and what you hear
    const T = s => p.textContent(s),
      foam = () => p.waitForTimeout(1300),
      put = y =>
        E(y => {
          const m = Dive.me;
          m.p.set(0, y, 24);
          m.v.set(0, 0, 0);
          m.pitch = 0;
          Dive.away();
          stepFrames(1);
        }, y);
    await put(-8);
    await E(() => {
      Dive.told.ears = 1;
      Dive.told.narc = 1;
      Dive.told.strong = 1;
      Dive.auto.s = 0;
      Dive.lead(true, 14);
      stepFrames(20);
    });
    await p.waitForTimeout(300);
    for (const s of ['#slower', '#faster', '#halt']) {
      const b = await box(s);
      ok('always there while guided ' + s, (await p.isVisible(s)) && b.height >= 44 && b.x + b.width <= (ph ? 360 : 1100));
    }
    ok('slowest is the end of the line', await p.isDisabled('#slower'));
    await p.click('#faster');
    ok('faster', (await E(() => Dive.auto.s)) == 1);
    await shot(mode[0] + 'h1');
    const cx = ph ? 200 : 700,
      cy = ph ? 420 : 330;
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.waitForTimeout(700);
    await E(() => stepFrames(10));
    await p.mouse.move(cx + 50, cy, { steps: 3 });
    await E(() => stepFrames(5));
    await p.mouse.up();
    ok('a finger on the water looks round, the guide goes on', (await T('#leadText')) == 'To 14 m', await T('#leadText'));
    await p.keyboard.press('p');
    ok('P pauses, and says so', (await T('#leadText')) == 'Paused');
    await p.keyboard.press('p');
    // the choice at 40 m, reached with the guide
    await E(() => {
      const m = Dive.me;
      m.p.set(0, -38.5, 56);
      m.v.set(0, 0, 0);
      Dive.lead(true, 200);
    });
    let n = 0;
    while (
      n++ < 60 &&
      !(await E(() => {
        stepFrames(5);
        return !!Dive.ask;
      }))
    );
    ok(
      'the guide asks at 40 m, and says it waits',
      (await T('#leadText')) == 'Your choice' && (await p.isVisible('#goTech')) && (await p.isVisible('#yes')),
      await T('#leadText')
    );
    await shot(mode[0] + 'h2');
    await E(() => stepFrames(400));
    ok('and waits as long as you like', await E(() => !!Dive.ask));
    await p.click('#goTech');
    await foam();
    const y0 = await E(() => {
      stepFrames(20);
      return Dive.tech && Sound.where;
    });
    ok('a technical diver breathes from a loop', y0 == 'loop');
    n = 0;
    while (
      n++ < 90 &&
      !(await E(() => {
        stepFrames(20);
        return Dive.auto.there;
      }))
    );
    ok('the guide goes on to 200 m', (await T('#depth')) == '200 m', await T('#depth'));
    ok('pressure is on the gauge', (await T('#bar')) == '21 bar', await T('#bar'));
    await shot(mode[0] + 'h3');
    await E(() => {
      Dive.lead(false);
      Dive.setDeep(299.3);
      Dive.keys.n = 1;
      stepFrames(12);
    });
    const g = await E(() => {
      Dive.keys.n = 0;
      return [!!Dive.ask, document.querySelector('#depth').textContent];
    });
    ok('at 300 m only the submarine goes on', g[0] && !(await p.isVisible('#goTech')) && (await p.isVisible('#yes')), g.join(' '));
    await p.waitForTimeout(300);
    await shot(mode[0] + 'h4');
    await p.click('#yes');
    await foam();
    const cab = await E(() => {
      stepFrames(3);
      return [Dive.sub, Dive.tech, Sound.where, Sound.self.gain.value];
    });
    await p.waitForTimeout(1200);
    ok(
      'aboard: no breathing, no bubbles',
      cab[0] && !cab[1] && cab[2] == 'cabin' && (await E(() => Sound.self.gain.value)) < 0.02,
      cab.join(' ')
    );
    const pop = await E(() => {
      for (let i = 0; i < 200; i++) stepFrames(1);
      return Dive.breath();
    });
    ok('no bubbles rise past the window', pop == 0, pop);
    await E(() => {
      Dive.setDeep(41);
      Dive.keys.u = 1;
      stepFrames(8);
      Dive.keys.u = 0;
    });
    await foam();
    ok(
      'back on the reef on open circuit',
      await E(() => {
        stepFrames(2);
        return !Dive.sub && !Dive.tech && Sound.where == 'reef';
      })
    );
    // notes
    const st = await E(() => {
      const m = Dive.me;
      Dive.away();
      m.p.set(0, -10, 24);
      m.v.set(0, 0, 0);
      m.yaw = 0;
      m.pitch = 0;
      stepFrames(2);
      const f = { p: m.p.clone() };
      f.p.z -= 4;
      Dive.meet('clown', f, true);
      const up = !!Dive.up1;
      const far = performance.now() + 9e3;
      Dive.stale(far);
      const stays = !!Dive.up1;
      f.p.z += 9;
      Dive.stale(far);
      return [up, stays, !!Dive.up1];
    });
    ok('a note leaves with the animal it is about', st[0] && st[1] && !st[2], st.join(' '));
    const q = await E(() => {
      Dive.away();
      Dive.told.breath = 0;
      Dive.say('breath');
      const first = Dive.told.breath;
      return first;
    });
    ok('a note right after another is left unsaid, not saved for later', !q);
    // pressure in every level, against the UNESCO figure of 1,000 bar at 9,713 m
    const pr = await E(() => [
      Dive.bars(0),
      Dive.bars(10),
      Dive.bars(40),
      Dive.bars(9713),
      [2, 12, 18, 30, 40, 100, 200, 1000, 4000, 6000, 10935]
        .map(d => {
          const a = Dive.about(d);
          return /bar of pressure/.test(a.s) && a.facts[0][0] == 'Pressure' && !/undefined/.test(a.facts[0][1]);
        })
        .every(Boolean)
    ]);
    ok(
      'pressure at every level',
      pr[0] == '1.0 bar' && pr[1] == '2.0 bar' && pr[2] == '5.0 bar' && /^1,0[01]0 bar$/.test(pr[3]) && pr[4],
      pr.join(' | ')
    );
  }
  if (part == 'e') {
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
    ok('Escape closes the plan', !(await E(() => document.querySelector('#plan').classList.contains('on'))));
    for (let i = 0; i < 7; i++) await p.click('#lead', { delay: 0 });
    await p.waitForTimeout(350);
    ok(
      'seven quick taps end open',
      await E(
        () => document.querySelector('#plan').classList.contains('on') && +getComputedStyle(document.querySelector('#plan')).opacity == 1
      )
    );
    const cx = ph ? 200 : 550,
      cy = ph ? 460 : 330;
    await E(() => {
      Dive.me.p.set(0, -14, 24);
      Dive.me.v.set(0, 0, 0);
      stepFrames(1);
    });
    await p.mouse.click(cx, cy);
    await p.waitForTimeout(300);
    ok('touching the water closes it', !(await E(() => document.querySelector('#plan').classList.contains('on'))));
    const go = async () =>
      E(() => {
        const a = Dive.me.p.clone();
        stepFrames(30);
        return a.distanceTo(Dive.me.p);
      });
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + 60, cy + 30, { steps: 4 });
    await E(() => stepFrames(1));
    await p.waitForTimeout(700);
    const a = await go();
    const y0 = await E(() => Dive.me.yaw);
    await p.mouse.move(cx - 40, cy + 30, { steps: 4 });
    const b = await go(),
      y1 = await E(() => Dive.me.yaw);
    await p.mouse.up();
    ok('look, then rest your finger, and you swim', a > 0.8, a.toFixed(1));
    ok('and steer while swimming', b > 0.8 && Math.abs(y1 - y0) > 0.1, b.toFixed(1));
    await E(() => stepFrames(80));
    const h = await E(() => {
      const y = Dive.me.p.y;
      stepFrames(600);
      return Dive.me.p.y - y;
    });
    ok('let go and you stay', Math.abs(h) < 0.6, h.toFixed(2));
    for (const k of ['f', 'n'])
      for (const t of [2, 4]) {
        const v = await E(
          ([k, t]) => {
            const m = Dive.me;
            m.p.set(-34, -30, 35);
            m.v.set(0, 0, 0);
            Dive.keys[k] = 1;
            stepFrames(60);
            Dive.keys[k] = 0;
            Dive.tide = t;
            stepFrames(30);
            const y = m.p.y;
            let up = 0;
            for (let i = 0; i < 400; i++) {
              Dive.tide = t;
              stepFrames(1);
              up = Math.max(up, m.p.y - y);
            }
            Dive.tide = 0;
            return up;
          },
          [k, t]
        );
        ok('blue hole, current ' + t + ', let go', v < 1, v.toFixed(2));
      }
    await E(() => {
      const m = Dive.me;
      m.p.set(0, -10, 24);
      stepFrames(1);
    });
    await p.focus('#sea');
    await p.keyboard.press('g');
    await p.waitForTimeout(250);
    ok('G opens the guide with the dial in hand', await E(() => document.activeElement.id == 'dial'));
    await p.keyboard.press('Home');
    ok('Home goes to the top', (await p.textContent('#planTo')) == '2 m');
    await p.keyboard.press('Escape');
    await p.keyboard.press('i');
    await p.waitForTimeout(300);
    ok('I tells about this depth', await E(() => document.querySelector('#slip').classList.contains('open')));
  }
  if (part == 'f') {
    // fingers: real touches, so capture, cancel and timing are the browser's own
    const c = await p.context().newCDPSession(p),
      cx = ph ? 195 : 550,
      cy = ph ? 330 : 300,
      T = async (type, ...at) => {
        await c.send('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y, id]) => ({ x, y, id })) });
        if (type == 'touchMove') await p.waitForTimeout(40); // moves arrive with the next frame
      },
      F = n => E(n => stepFrames(n), n),
      near = (a, b, e) => Math.abs(a - b) < e;
    await E(() => {
      Dive.away();
      lead(false);
      Dive.me.p.set(0, -14, 24);
      Dive.me.v.set(0, 0, 0);
      window.named = 0;
      window.touch = () => named++;
      stepFrames(2);
    });
    // two fingers
    await T('touchStart', [cx - 40, cy, 0]);
    await T('touchStart', [cx - 40, cy, 0], [cx + 40, cy, 1]);
    await T('touchMove', [cx - 56, cy, 0], [cx + 56, cy, 1]);
    await F(1);
    const z = await E(() => zoom);
    ok('the view keeps up with a pinch', near(z, 1.4, 0.02), z.toFixed(2));
    await T('touchStart', [cx - 56, cy, 0], [cx + 56, cy, 1], [cx, cy + 90, 2]);
    await T('touchEnd', [cx - 56, cy, 0]); // the ones listed here are the ones that lift
    await T('touchMove', [cx + 57, cy, 1], [cx, cy + 90, 2]);
    await F(1);
    const z2 = await E(() => zoom);
    ok('swapping fingers does not make it jump', near(z2, z, 0.06), z2.toFixed(2));
    await E(() => (follow = null));
    await T('touchMove', [cx + 170, cy - 190, 1], [cx - 170, cy + 290, 2]);
    await F(1);
    const [z3, top] = await E(() => [zoom, most()]);
    ok('past the closest it gives a little', z3 > top * 1.02 && z3 < top * 1.5, z3.toFixed(2) + ' of ' + top.toFixed(2));
    await T('touchEnd', [cx - 170, cy + 290, 2]);
    const y0 = await E(() => {
      follow = null;
      return Dive.me.yaw;
    });
    await T('touchMove', [cx + 110, cy - 190, 1]);
    const y1 = await E(() => Dive.me.yaw);
    ok('the finger left on the glass still looks round', Math.abs(y1 - y0) > 0.02, (y1 - y0).toFixed(3));
    await p.waitForTimeout(700);
    await F(20);
    ok('and does not set you swimming', await E(() => !press.swim));
    await T('touchEnd');
    await F(60);
    ok('let go and it settles inside the limit', await E(() => zoom <= most() * 1.01));
    ok('none of that named an animal', (await E(() => named)) == 0);
    await E(() => {
      want = zoom = 1;
      lens();
    });
    // one finger
    await T('touchStart', [cx, cy, 0]);
    await p.waitForTimeout(340);
    await F(1);
    await T('touchEnd');
    ok('a slow tap still names what you touch', (await E(() => named)) == 1);
    await E(() => (me.vy = 2));
    await T('touchStart', [cx, cy, 0]);
    await T('touchEnd');
    ok('a touch that stops a glide only stops it', (await E(() => named)) == 1 && (await E(() => me.vy)) == 0);
    await T('touchStart', [cx, cy, 0]);
    for (let i = 1; i < 4; i++) await T('touchMove', [cx + i * 50, cy, 0]);
    await T('touchEnd');
    const v = await E(() => me.vy);
    ok('a flick glides, and never spins you', v > 0.1 && v <= 6, v.toFixed(1) + ' rad/s');
    for (const [n, f] of [
      ['look away from the window', () => dispatchEvent(new Event('blur'))],
      ['open the log', () => Dive.openLog()]
    ]) {
      await E(() => (me.vy = 0));
      await T('touchStart', [cx, cy, 0]);
      await p.waitForTimeout(320);
      await F(2);
      const s0 = await E(() => press.swim);
      await E(f);
      await F(2);
      ok(n + ' and you stop swimming', s0 && (await E(() => !press.swim && press.id == null)));
      await T('touchEnd');
    }
    await E(() => document.querySelector('#book').close());
    await p.waitForTimeout(400);
    // the note
    const note = () =>
        E(() => {
          slip({ t: 'A note', m: 'More.' }, 1);
        }),
      top0 = async () => (await box('#slipGo')).y;
    await note();
    await p.waitForTimeout(600);
    const b = await box('#slipGo'),
      bx = b.x + b.width / 2,
      by = b.y + 14;
    await T('touchStart', [bx, by, 0]);
    await T('touchMove', [bx, by + 6, 0]);
    const d1 = (await top0()) - b.y;
    ok('the note moves with the finger from the first pixel', near(d1, 6, 1.5), d1.toFixed(1));
    await T('touchMove', [bx, by + 34, 0]);
    await p.waitForTimeout(150);
    await T('touchEnd');
    await p.waitForTimeout(500);
    ok('push, stop, let go: it comes back', (await p.isVisible('#slip')) && near(await top0(), b.y, 1));
    await T('touchStart', [bx, by, 0]);
    await T('touchMove', [bx, by + 20, 0]);
    await p.waitForTimeout(5600);
    ok('it never leaves while you hold it', await E(() => !!up1));
    await T('touchMove', [bx, by + 60, 0]);
    const d2 = await top0();
    await T('touchEnd');
    await p.waitForTimeout(90);
    const d3 = await top0();
    ok('pushed away, it goes on down', d3 > d2, (d3 - d2).toFixed(1));
    await p.waitForTimeout(400);
    ok('and is gone', !(await p.isVisible('#slip')));
    await note();
    const d4 = (await top0()) - b.y;
    ok('the next one rises from its own place', near(d4, 18, 6), d4.toFixed(1));
    await p.waitForTimeout(600);
    await p.mouse.move(bx, by);
    await p.mouse.down();
    await p.mouse.move(bx, by - 200);
    await p.mouse.up();
    await p.mouse.move(bx, by);
    await p.mouse.move(bx, by + 30);
    await p.waitForTimeout(500);
    const d5 = (await top0()) - b.y;
    ok('a mouse let go elsewhere has let go', near(d5, 0, 1), d5.toFixed(1));
  }
  if (part == 'm') {
    const r = await E(() =>
      (() => {
        const m = Dive.me,
          K = Dive.keys;
        m.in = true;
        const out = { n: 0, rise: [], vmax: 0, bad: [] };
        let s = 7;
        const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 140; i++) {
          let x, z, f;
          do {
            x = (R() - 0.5) * 96;
            z = 10 + (R() - 0.5) * 96;
            f = Dive.floorAt(x, z);
          } while (Math.hypot(x, z - 10) > 48 || f > -8);
          const tide = (i % 6) - 1,
            y = -Math.min(39, 3 + R() * Math.max(1, -f - 4));
          m.p.set(x, Math.max(y, f + 0.8), z);
          m.v.set(0, 0, 0);
          m.yaw = R() * 6.28;
          m.pitch = -0.3;
          Dive.tide = Math.max(tide, 0);
          if (tide >= 0);
          K.f = 1;
          for (let q = 0; q < 80; q++) {
            Dive.step(0.05);
            if (Dive.ask) Dive.answer(false);
            if (tide >= 0) Dive.tide = tide;
          }
          K.f = 0;
          for (let q = 0; q < 20; q++) Dive.step(0.05);
          const y0 = m.p.y,
            h = [y0];
          let v = 0,
            top = y0;
          for (let q = 0; q < 900; q++) {
            if (tide >= 0) Dive.tide = tide;
            const a = m.p.y;
            Dive.step(0.05);
            if (Dive.ask) Dive.answer(false);
            h.push(m.p.y);
            top = Math.max(top, m.p.y);
            if (h.length > 20) v = Math.max(v, m.p.y - h[h.length - 21]);
          }
          const r = top - y0;
          out.n++;
          out.rise.push(+r.toFixed(1));
          out.vmax = Math.max(out.vmax, v);
          if (r > 1.5 || v > 0.6) out.bad.push([tide, x | 0, z | 0, y0.toFixed(0), '>', top.toFixed(0), v.toFixed(1) + 'm/s'].join(' '));
        }
        out.rise.sort((a, b) => b - a);
        out.rise = out.rise.slice(0, 8);
        out.count = out.bad.length;
        out.bad = out.bad.slice(0, 14);
        return out;
      })()
    );
    ok('let go anywhere, in any current, and you stay down', r.n == 140 && !r.count, 'worst rise ' + r.rise[0] + ' m ' + r.bad);
  }
  if (part == 'e') {
    const hide = v =>
      E(v => {
        Object.defineProperty(document, 'hidden', { value: v, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      }, v);
    await E(() => {
      Dive.meet(
        'clown',
        Dive.agents.find(a => a.id == 'clown')
      );
    });
    await hide(true);
    await p.waitForTimeout(300);
    ok('leave the tab and it is quiet', await E(() => Sound.ac.state == 'suspended'));
    ok('and what you met is kept', /clown/.test(await E(() => localStorage.getItem('reef-log'))));
    await hide(false);
    await p.waitForTimeout(300);
    ok('come back and it plays', await E(() => Sound.ac.state == 'running'));
    const n = await E(() => {
      Dive.diveSub();
      return Dive.trip.n;
    });
    await p.waitForTimeout(1300);
    await E(() => {
      Dive.openLog();
      document.querySelector('#again').click();
      document.querySelector('#again').click();
    });
    await p.waitForTimeout(1500);
    ok('Dive again, tapped twice, is one dive', (await E(() => Dive.trip.n)) == n + 1);
  }
  console.log(bad ? bad + ' FAILED' : 'all passed');
  await b.close();
  srv.close();
  process.exitCode = bad ? 1 : 0;
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
