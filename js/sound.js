// Synthesised underwater sound. Nothing plays until the diver starts the dive.
// Three groups: the sea around you, your own breathing, and the submarine's cabin. Where you are decides which you hear.
const Sound = {
  ac: null,
  depth: 2,
  where: 'reef',

  noise(sec) {
    const b = this.ac.createBuffer(1, this.ac.sampleRate * sec, this.ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  },
  // endless noise through a filter: hiss, rumble, hum
  layer(to, type, freq, q, gain) {
    const a = this.ac,
      s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = this.long;
    s.loop = true;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = gain;
    s.connect(f).connect(g).connect(to);
    s.start(0, Math.random() * 3);
    return { f, g };
  },
  group(gain) {
    const g = this.ac.createGain();
    g.gain.value = gain;
    g.connect(this.out);
    return g;
  },

  start(ac = new (window.AudioContext || window.webkitAudioContext)()) {
    const a = (this.ac = ac);
    this.out = a.createGain();
    this.out.gain.setValueAtTime(0, a.currentTime);
    this.out.gain.linearRampToValueAtTime(0.8, a.currentTime + 1.2);
    this.out.connect(a.createDynamicsCompressor()).connect(a.destination);
    this.long = this.noise(4);
    this.snap = this.noise(0.012);

    this.hull = a.createBiquadFilter();
    this.hull.type = 'lowpass';
    this.hull.frequency.value = 18000;
    this.sea = this.group(1);
    this.sea.disconnect();
    this.sea.connect(this.hull).connect(this.out);
    this.self = this.group(1);
    this.cabin = this.group(0);

    this.deep = this.layer(this.sea, 'lowpass', 130, 0.4, 0.35); // the low hush of water
    this.waves = this.layer(this.sea, 'lowpass', 480, 0.3, 0); // surface wash, fades with depth
    this.rain = this.layer(this.sea, 'bandpass', 5200, 0.4, 0); // rain on the surface
    this.reg = this.layer(this.self, 'bandpass', 2300, 0.8, 0); // air hissing in through the regulator, 1.3 to 5 kHz
    this.rumble = this.layer(this.self, 'lowpass', 300, 0.8, 0); // bubbles leaving, mostly 100 to 400 Hz
    this.loop = this.layer(this.self, 'bandpass', 420, 0.7, 0); // a rebreather: only soft air in a hose
    this.layer(this.cabin, 'lowpass', 92, 3, 0.4); // motors
    this.layer(this.cabin, 'bandpass', 340, 1.4, 0.16); // the fan that cleans the air
    this.layer(this.cabin, 'highpass', 5000, 0.3, 0.006); // a trace of oxygen
    this.place(this.where);
    this.crackle();
    if (a.state == 'suspended' && a.resume) a.resume();
  },
  stop() {
    clearTimeout(this.t);
    const a = this.ac;
    this.ac = null;
    if (a) {
      this.out.gain.linearRampToValueAtTime(0, a.currentTime + 0.25);
      setTimeout(() => a.close(), 350);
    }
  },
  // 'reef' on open circuit, 'loop' on a rebreather, 'cabin' inside the submarine
  place(where) {
    this.where = where;
    if (!this.ac) return;
    const t = this.ac.currentTime,
      inside = where == 'cabin',
      to = (p, v) => p.setTargetAtTime(v, t, 0.25);
    to(this.self.gain, inside ? 0 : 1);
    to(this.cabin.gain, inside ? 1 : 0);
    to(this.sea.gain, inside ? 0.3 : 1);
    to(this.hull.frequency, inside ? 220 : 18000);
  },

  // ---------- your own breathing
  swell(node, peak, len) {
    const t = this.ac.currentTime,
      g = node.g.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(0.0001, t);
    g.linearRampToValueAtTime(peak, t + len * 0.25);
    g.setValueAtTime(peak * 0.85, t + len * 0.65);
    g.linearRampToValueAtTime(0.0001, t + len);
  },
  inhale(len) {
    if (!this.ac || this.where == 'cabin') return;
    this.where == 'loop' ? this.swell(this.loop, 0.07, len) : this.swell(this.reg, 0.09, len);
  },
  exhale(len) {
    if (!this.ac || this.where == 'cabin') return;
    if (this.where == 'loop') return this.swell(this.loop, 0.05, len);
    this.swell(this.rumble, 0.34, len);
    // each gulp of bubbles is a short burst of low noise. Pure tones here sound like a bird
    const a = this.ac;
    for (let i = 0; i < 26; i++) {
      const t = a.currentTime + 0.05 + Math.random() * len * 0.9,
        l = 0.05 + Math.random() * 0.11;
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = this.long;
      f.type = 'bandpass';
      f.frequency.value = 110 + Math.random() * Math.random() * 420;
      f.Q.value = 2.2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.25 + Math.random() * 0.4, t + l * 0.3);
      g.gain.linearRampToValueAtTime(0.0001, t + l);
      s.connect(f).connect(g).connect(this.self);
      s.start(t, Math.random() * 3.5, l + 0.02);
    }
  },

  // ---------- the sea
  // snapping shrimp: a reef sound, gone in the deep
  crackle() {
    if (!this.ac) return;
    if (this.depth > 70) {
      this.t = setTimeout(() => this.crackle(), 900);
      return;
    }
    const a = this.ac,
      t = a.currentTime,
      s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = this.snap;
    s.playbackRate.value = 0.7 + Math.random() * 1.1;
    f.type = 'highpass';
    f.frequency.value = 2200 + Math.random() * 2500;
    g.gain.setValueAtTime(0.02 + Math.pow(Math.random(), 4) * 0.28, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.01);
    s.connect(f)
      .connect(g)
      .connect(this.side(Math.random() * 1.8 - 0.9));
    s.start();
    this.t = setTimeout(() => this.crackle(), 12 + Math.random() * 110);
  },
  // somewhere to the left or right of you, in the sea
  side(pan) {
    if (!this.ac.createStereoPanner) return this.sea;
    const p = this.ac.createStereoPanner();
    p.pan.value = pan;
    p.connect(this.sea);
    return p;
  },
  setDepth(d, rain = 0) {
    this.depth = d;
    if (!this.ac) return;
    const t = this.ac.currentTime;
    this.waves.g.gain.setTargetAtTime(0.3 * Math.exp(-d * 0.3), t, 0.3);
    this.rain.g.gain.setTargetAtTime(rain * 0.42 * Math.exp(-d * 0.07), t, 0.4);
    this.deep.f.frequency.setTargetAtTime(d > 22 ? 95 : 130, t, 0.5);
  },
  flow(v) {
    if (this.ac) this.deep.g.gain.setTargetAtTime(0.35 + v * 0.4, this.ac.currentTime, 0.8);
  },
  thunder() {
    if (!this.ac) return;
    const l = this.layer(this.sea, 'lowpass', 110, 0.7, 0),
      t = this.ac.currentTime;
    l.g.gain.linearRampToValueAtTime(0.9, t + 0.25);
    l.g.gain.exponentialRampToValueAtTime(0.001, t + 3.5);
  },
  // something large moving water close by: a slow push of low sound that travels round your head
  pass(pan, v) {
    if (!this.ac) return;
    const a = this.ac,
      t = a.currentTime;
    if (this.pw?.ac != a) {
      const p = a.createStereoPanner ? a.createStereoPanner() : a.createGain();
      p.connect(this.sea);
      this.pw = { ac: a, p, g: this.layer(p, 'lowpass', 210, 1.6, 0).g };
    }
    this.pw.g.gain.setTargetAtTime(v, t, 0.35);
    if (this.pw.p.pan) this.pw.p.pan.setTargetAtTime(pan, t, 0.12);
  },
  // what they say. Dolphins only click here: their whistles sound like birds to anyone who has not heard one
  call(id, pan = 0) {
    if (!this.ac) return;
    const to = this.side(pan),
      say = (...n) => this.tone(n[0], n[1], n[2], n[3], n[4], to);
    if (id == 'humpback') {
      say(110, 340, 1.9, 0.16);
      say(300, 150, 2.2, 0.13, 2.3);
      say(90, 75, 1.6, 0.2, 4.9);
    }
    if (id == 'dolphin') for (let i = 0; i < 26; i++) say(2600, 2400, 0.012, 0.04, i * 0.045);
    if (id == 'orca') {
      say(700, 1100, 0.5, 0.04);
      say(1100, 760, 0.45, 0.035, 0.5);
    }
  },
  // a parrotfish beak on rock
  crunch(v) {
    if (!this.ac) return;
    const a = this.ac;
    for (let i = 0; i < 3; i++) {
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = this.snap;
      s.playbackRate.value = 0.16 + Math.random() * 0.1;
      f.type = 'bandpass';
      f.frequency.value = 1100 + i * 350;
      g.gain.value = v;
      s.connect(f).connect(g).connect(this.sea);
      s.start(a.currentTime + i * 0.075 + Math.random() * 0.02);
    }
  },

  // ---------- signals
  tone(f0, f1, len, peak, late = 0, to = this.out) {
    if (!this.ac) return;
    const a = this.ac,
      t = a.currentTime + late,
      o = a.createOscillator(),
      g = a.createGain();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.012, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(to);
    o.start(t);
    o.stop(t + len + 0.02);
  },
  pop() {
    this.tone(380, 1500, 0.07, 0.3);
    this.tone(700, 2100, 0.05, 0.12, 0.05);
  },
  // the double beep of a dive computer
  alert() {
    for (const t of [0, 0.22]) this.tone(1320, 1320, 0.15, 0.22, t);
  }
};
