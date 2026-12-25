// Synthesised underwater sound. Nothing plays until the diver starts the dive.
const Sound = {
  ac:null, depth:2,
  noise(sec){const b=this.ac.createBuffer(1,this.ac.sampleRate*sec,this.ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b},
  layer(type,freq,q,gain){const a=this.ac,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.long;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=gain;s.connect(f).connect(g).connect(this.out);s.start(0,Math.random()*3);return{f,g}},
  start(){
    const a=this.ac=new (window.AudioContext||window.webkitAudioContext)();
    this.out=a.createGain();this.out.gain.setValueAtTime(0,a.currentTime);this.out.gain.linearRampToValueAtTime(.8,a.currentTime+1.2);
    const lim=a.createDynamicsCompressor();this.out.connect(lim).connect(a.destination);
    this.long=this.noise(4);this.snap=this.noise(.012);
    this.deep=this.layer("lowpass",130,.4,.35);      // the low hush of water
    this.waves=this.layer("lowpass",480,.3,0);        // surface wash, fades with depth
    this.reg=this.layer("bandpass",1900,1.1,0);       // regulator hiss
    this.rumble=this.layer("lowpass",320,1,0);        // exhaled bubbles
    this.rain=this.layer("bandpass",5200,.4,0);       // rain on the surface
    this.hum=this.layer("lowpass",92,3,0);            // the submarine's motor
    this.crackle();
    if(this.inSub)this.sub(true);
    if(a.resume)a.resume();
  },
  stop(){clearTimeout(this.t);clearTimeout(this.p);const a=this.ac;this.ac=null;if(a){this.out.gain.linearRampToValueAtTime(0,a.currentTime+.25);setTimeout(()=>a.close(),350)}},
  env(node,peak,len){const t=this.ac.currentTime,g=node.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(0.0001,t);g.linearRampToValueAtTime(peak,t+len*.25);g.setValueAtTime(peak*.85,t+len*.65);g.linearRampToValueAtTime(0.0001,t+len)},
  inhale(len){if(this.ac)this.env(this.reg,.11,len)},
  exhale(len){
    if(!this.ac)return;this.env(this.rumble,.42,len);
    const a=this.ac;
    for(let i=0;i<46;i++){
      const t=a.currentTime+.05+Math.random()*len*.95,o=a.createOscillator(),g=a.createGain(),f=170+Math.random()*Math.random()*950,l=.03+Math.random()*.07;
      o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.5,t+l);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.03+Math.random()*.06,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+l);
      o.connect(g).connect(this.out);o.start(t);o.stop(t+l+.02);
    }
  },
  crackle(){
    if(!this.ac)return;if(this.depth>70){this.t=setTimeout(()=>this.crackle(),900);return}const a=this.ac,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;
    s.buffer=this.snap;s.playbackRate.value=.7+Math.random()*1.1;f.type="highpass";f.frequency.value=2200+Math.random()*2500;
    const t=a.currentTime;g.gain.setValueAtTime(.02+Math.pow(Math.random(),4)*.28,t);g.gain.exponentialRampToValueAtTime(.0001,t+.01);
    s.connect(f).connect(g);if(p){p.pan.value=Math.random()*1.8-.9;g.connect(p).connect(this.out)}else g.connect(this.out);s.start();
    this.t=setTimeout(()=>this.crackle(),12+Math.random()*110);
  },
  setDepth(d,rain=0){this.depth=d;if(this.ac){const t=this.ac.currentTime;this.waves.g.gain.setTargetAtTime(.3*Math.exp(-d*.3),t,.3);this.rain.g.gain.setTargetAtTime(rain*.42*Math.exp(-d*.07),t,.4);this.deep.f.frequency.setTargetAtTime(d>22?95:130,t,.5)}},
  tone(f0,f1,len,peak,late=0){if(!this.ac)return;const a=this.ac,t=a.currentTime+late,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+Math.min(.012,len*.2));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(this.out);o.start(t);o.stop(t+len+.02)},
  pop(){this.tone(380,1500,.07,.3);this.tone(700,2100,.05,.12,.05)},
  // the double beep of a dive computer
  alert(){for(const t of[0,.22])this.tone(1320,1320,.15,.22,t)},
  rise(){for(let i=0;i<5;i++)this.tone(240+i*70,420+i*110,.09,.10,i*.07)},
  thunder(){if(!this.ac)return;const l=this.layer("lowpass",110,.7,0),t=this.ac.currentTime;l.g.gain.linearRampToValueAtTime(.9,t+.25);l.g.gain.exponentialRampToValueAtTime(.001,t+3.5)},
  // something large moving water close by: a slow push of low sound that travels round your head
  pass(pan,v){if(!this.ac)return;const a=this.ac,t=a.currentTime;if(this.pw?.ac!=a){const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():a.createGain();s.buffer=this.long;s.loop=true;f.type="lowpass";f.frequency.value=210;f.Q.value=1.6;g.gain.value=0;s.connect(f).connect(g).connect(p).connect(this.out);s.start();this.pw={ac:a,g,p}}
    this.pw.g.gain.setTargetAtTime(v,t,.35);if(this.pw.p.pan)this.pw.p.pan.setTargetAtTime(pan,t,.12)},
  // what they say
  call(id,pan=0){if(!this.ac)return;const out=this.out;if(this.ac.createStereoPanner){this.out=this.ac.createStereoPanner();this.out.pan.value=pan;this.out.connect(out)}
    if(id=='humpback'){this.tone(110,340,1.9,.16);this.tone(300,150,2.2,.13,2.3);this.tone(90,75,1.6,.2,4.9)}
    if(id=='dolphin'){for(let i=0;i<26;i++)this.tone(2600,2400,.012,.05,i*.045);this.tone(5200,9400,.5,.03,1.3);this.tone(9000,5600,.4,.025,1.85)}
    if(id=='orca'){this.tone(900,1700,.5,.07);this.tone(1700,1050,.45,.06,.5);this.tone(950,1900,.6,.05,1.6)}
    if(id=='dugong'){this.tone(3100,4200,.16,.03);this.tone(3600,4400,.2,.03,.3)}
    this.out=out},
  crunch(v){if(!this.ac)return;const a=this.ac;for(let i=0;i<3;i++){const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.snap;s.playbackRate.value=.16+Math.random()*.1;f.type="bandpass";f.frequency.value=1100+i*350;g.gain.value=v;s.connect(f).connect(g).connect(this.out);s.start(a.currentTime+i*.075+Math.random()*.02)}},
  flow(v){if(this.ac)this.deep.g.gain.setTargetAtTime(.35+v*.4,this.ac.currentTime,.8)},
  sub(v){this.inSub=v;clearTimeout(this.p);if(!this.ac)return;this.hum.g.gain.setTargetAtTime(v?.5:0,this.ac.currentTime,.6);const ping=()=>{this.tone(1150,1110,1.6,.05);this.p=setTimeout(ping,9000)};if(v)this.p=setTimeout(ping,2500)}
};
