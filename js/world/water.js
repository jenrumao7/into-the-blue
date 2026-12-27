// Light under water, shared by every surface in the scene.
// Sunlight loses red first, then green, then blue: once on the way down, and again on the way to your eye.
// shortcut: red fades about half as fast as in the sea, so the reef stays lively; go back to .25 and .21 for a strict version.
const KD = [0.115, 0.046, 0.03]; // fading of daylight per metre of depth (red, green, blue)
const KV = [0.105, 0.056, 0.04]; // fading between a thing and your eye, per metre

// The thermocline. Warm, clear, empty water lies on colder water that has come up from below. Cold does not colour water:
// it brings food for plankton, and plankton turns it green and hazy. Deeper still there is too little light for them, and it clears to blue.
const COLD = 22,
  bloom = d => {
    const s = (a, b, x) => {
      x = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };
    return s(COLD - 1.2, COLD + 1.5, d) * (1 - s(45, 120, d));
  };

const WATER = `
precision highp float; precision highp int;
uniform float uT, uDepth, uShadowOn, uZoom, uDeep, uDay, uRain, uMurk, uFluo; uniform vec3 uSun, uGain, uEye, uTorch, uLamp, uAim, KV;
uniform sampler2D uCaus, uShadow; uniform mat4 uShadowM;
const vec3 KD=vec3(${KD.map(x => x.toFixed(3))});
float bloom(float d){return smoothstep(${(COLD - 1.2).toFixed(1)},${(COLD + 1.5).toFixed(1)},d)*(1.-smoothstep(45.,120.,d));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vnoise(p)*.5+vnoise(p*2.03+7.)*.27+vnoise(p*4.1+3.)*.15+vnoise(p*8.3)*.08;}

// brightness of the light net thrown by the waves, averaging about 1
float net(vec2 q,float blur){
  float a=texture2D(uCaus,q*.21+vec2(uT*.017,uT*.011),blur).r, b=texture2D(uCaus,mat2(.82,-.57,.57,.82)*q*.17-vec2(uT*.014,-uT*.012),blur).r;
  a=a*a*5.;b=b*b*5.;return min(a,b)*1.1+sqrt(a*b)*.55;
}
float caustic(vec3 p){
  float d=max(-p.y,0.);vec2 q=p.xz+uSun.xz/uSun.y*d;
  float swell=.75+.5*vnoise(q*.13+vec2(uT*.12,0.));
  return mix(1.,net(q,clamp(d*.12,0.,3.5))*swell,.92*exp(-d*.045)*(1.-.8*uRain));
}
// colour of open water when looking along v from depth d
vec3 veil(vec3 v,float d){
  vec3 here=exp(-KD*d);
  vec3 side=vec3(.012,.205,.56)*here*.50;
  vec3 deep=vec3(.006,.10,.38)*here*exp(-KD*8.)*.55;
  vec3 up=vec3(.07,.44,.68)*exp(-KD*d*.6)*.72;
  vec3 c=v.y<0.?mix(side,deep,smoothstep(0.,-.85,v.y)):mix(side,up,smoothstep(0.,.95,v.y));
  float g=max(dot(v,uSun),0.);
  c+=here*vec3(.10,.36,.44)*(pow(g,4.)*.42+pow(g,24.)*.6)*(1.-.85*uRain);
  float at=d-v.y*5.;                                                              // a few metres along your line of sight, so the layer shows before you are in it
  c*=mix(vec3(1.),vec3(.9,1.35,.86),smoothstep(11.,1.,at));                         // turquoise over pale sand
  c*=mix(vec3(1.),vec3(.44,1.28,.52),bloom(at));                                    // green with plankton
  c=mix(c,vec3(.55,.80,.42)*dot(c,vec3(.2,.6,.3))*.95,uMurk*.8)*(1.-.35*uRain);return c*uDay;
}
float shadow(vec3 p){
  if(uShadowOn<.5)return 1.;
  vec4 s=uShadowM*vec4(p,1.);vec3 c=s.xyz*.5+.5;
  vec2 e=abs(c.xy-.5)*2.;float edge=smoothstep(.98,.8,max(e.x,e.y));if(edge<=0.||c.z>1.)return 1.;
  float r=(1.1-p.y*.13)/SHADOW, a=hash(gl_FragCoord.xy)*6.283, sum=0.;
  for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),t=a+float(i)*2.4;vec4 z=texture2D(uShadow,c.xy+vec2(cos(t),sin(t))*sqrt(f)*r*2.);
    sum+=step(c.z-.0016,dot(z,vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*255./256.));}
  return mix(1.,sum/float(TAPS),edge);
}
// a dive torch: a tight bright middle and a wide soft spill
vec3 beam(vec3 l,float r){float c=dot(-l,uAim);return uTorch*(smoothstep(.945,.985,c)+.22*smoothstep(.72,.97,c))/(1.+r*.08+r*r*.02);}
// the same beam caught by the water itself on the way to your eye
vec3 haze(vec3 v,float r){
  if(uTorch.g<.001)return vec3(0.);
  float far=min(r,8.),j=hash(gl_FragCoord.xy+fract(uT)*61.);vec3 s=vec3(0.);
  for(int i=0;i<HAZE;i++){float t=(float(i)+j)/float(HAZE);t*=t*far;vec3 l=uLamp-uEye-v*t;float d=length(l);s+=beam(l/d,d)*exp(-KV*(d+t))*(sqrt(t/far)*2.);}
  return s*far/float(HAZE)*(.0024+.006*uMurk)*(uDeep>1.?.22:1.);
}
// everything the sun, the sky, the sand and the torch give to one point
vec3 lightAt(vec3 p,vec3 n,float open,float wrap){
  float d=max(uDeep-p.y,0.);vec3 w=exp(-KD*d)*mix(vec3(1.),vec3(.92,1.,.70),bloom(d));
  float ns=max((dot(n,uSun)+wrap)/(1.+wrap),0.);
  vec3 sun=vec3(1.,.97,.9)*exp(-KD*d*1.05)*ns*shadow(p)*caustic(p)*1.75*exp(-d*.012);
  vec3 sky=w*mix(vec3(.07,.10,.12),vec3(.40,.47,.52),smoothstep(-1.,1.,n.y))*open;
  vec3 bounce=w*vec3(.16,.15,.12)*max(-n.y,0.)*open;
  vec3 e=(sun*mix(.45,1.,open)*(1.-.6*uRain)+sky+bounce)*uDay;
  if(uTorch.g>.001){vec3 l=uLamp-p;float r=length(l);l/=r;vec3 b=beam(l,r);e+=b/(1.+.42*b.g)*(.35+.65*max(dot(n,l),0.))*exp(-KV*r);}
  return e;
}
// What an eye makes of the light, not a sensor. Colour is turned into the response of the three kinds of cone
// (Hunt-Pointer-Estevez), each kind tires of the light it gets most (uGain), and the result is turned back for the screen.
const mat3 CONES=mat3(.3139,.1554,.0178, .6395,.7579,.1094, .0465,.0867,.8726), SCREEN=mat3(5.4722,-1.1252,.0298, -4.6419,2.2932,-.1932, .1696,-.1679,1.1636);
vec3 tone(vec3 c){c=max(SCREEN*(CONES*c*uGain),0.);c=max(mix(vec3(dot(c,vec3(.25,.65,.10))),c,1.22),0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
// what is left of a colour after it has crossed the water to your eye
vec3 seen(vec3 c,vec3 p){
  vec3 v=p-uEye;float r=length(v);v/=max(r,.001);vec3 t=exp(-KV*r);
  return tone(c*t+veil(v,uDepth)*(1.-t)+haze(v,r));
}
`;

const SKY_V = `varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`;
// Open water, the underside of the surface, and shafts of light
const SKY_F = `varying vec3 vDir;
vec2 slope(vec2 q){vec2 s=vec2(0.);float a=1.;
  for(int i=0;i<4;i++){float k=float(i);vec2 o=q*(.35+.33*k*k*.6+.3*k)+vec2(uT*(.32+.1*k),-uT*(.21-.13*k))+k*11.;float e=.12;
    s+=a*vec2(vnoise(o+vec2(e,0.))-vnoise(o-vec2(e,0.)),vnoise(o+vec2(0.,e))-vnoise(o-vec2(0.,e)))/e;a*=.62;}
  return s;}
// rings where raindrops land
vec2 drops(vec2 q){vec2 s=vec2(0.);for(int i=0;i<3;i++){vec2 g=q*(1.3+float(i)*.7)+float(i)*17.,c=floor(g);float t=uT*1.5+hash(c)*9.,n=floor(t);t-=n;vec2 d=g-c-.5-(vec2(hash(c+n),hash(c+n+31.))-.5)*.5;float r=length(d),e=(r-t*.45)*16.;s+=d/max(r,.02)*cos(e)*exp(-e*e*.35)*(1.-t);}return s;}
void main(){
  vec3 v=normalize(vDir);vec3 c=veil(v,uDepth);
  if(v.y>.03){
    float r=uDepth/v.y;vec2 q=uEye.xz+v.xz*r;
    vec2 s=slope(q)*.15*exp(-r*.03);if(uRain>.01)s+=drops(q)*.55*uRain*exp(-r*.06);vec3 n=normalize(vec3(s.x,-1.,s.y));
    float ci=max(dot(-v,n),.0),k=1.-1.333*1.333*(1.-ci*ci);vec3 mir=reflect(v,n);mir.y=-abs(mir.y);
    vec3 below=veil(mir,uDepth*.6)*1.15,top=below;
    if(k>0.){
      float ct=sqrt(k);vec3 o=1.333*v+(1.333*ci-ct)*n;
      float rs=(1.333*ci-ct)/(1.333*ci+ct),rp=(ci-1.333*ct)/(ci+1.333*ct),F=clamp((rs*rs+rp*rp)*.5,0.,1.);
      float h=clamp(o.y,0.,1.);vec3 air=mix(vec3(.80,.92,1.),vec3(.24,.47,.80),smoothstep(0.,.8,h))*.95;
      air+=.35*smoothstep(.45,.75,fbm(o.xz/(h+.25)*1.3))*smoothstep(.05,.4,h);          // thin cloud
      vec3 sunAir=normalize(vec3(uSun.x*1.333,.72,uSun.z*1.333));float g=max(dot(normalize(o),sunAir),0.);
      air+=vec3(1.,.95,.82)*(pow(g,900.)*60.+pow(g,70.)*2.6+pow(g,10.)*.45)*(1.-uRain);air*=uDay*(1.-.55*uRain);
      top=mix(air,below,F);
    }
    vec3 t=exp(-KV*r*.75);c=c*(1.-t)+top*t;
  }
  // shafts: light focused by the same waves, seen edge-on
  float shaft=0.;float j=hash(gl_FragCoord.xy);
  for(int i=0;i<SHAFTS;i++){float r=(float(i)+j)*15./float(SHAFTS)+.8;vec3 p=uEye+v*r;if(p.y>0.)break;
    vec2 q=p.xz-uSun.xz/uSun.y*p.y;float b=net(q*.42,3.2);shaft+=max(b-.62,0.)*exp(-r*.10)*exp(p.y*.06);}
  shaft*=uDay*exp(-uDeep*.06)*(1.-.8*uRain)/float(SHAFTS);
  c+=exp(-KD*uDepth)*vec3(.30,.70,.8)*shaft*(.16+1.0*pow(max(dot(v,uSun),0.),3.))*smoothstep(-.6,.25,v.y);
  c+=haze(v,8.);c=tone(c);c+=(j-.5)/200.;gl_FragColor=vec4(c,1.);
}`;

// Living rock: photographed stone overgrown with turf, pink coralline crust and sponge, projected from three sides
const ROCK = `
uniform sampler2D uRock,uRockN;
vec3 lin(vec3 c){return c*c;}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float two(vec3 p){return vn3(p)*.66+vn3(p*2.7+5.)*.34;}
vec3 rockSkin(vec3 q0,vec3 P,vec3 N,float r,out vec3 rn,out float pit){
  vec3 fN=normalize(cross(dFdx(P),dFdy(P)));vec3 a=pow(abs(mix(fN*sign(dot(fN,N)),N,.4)),vec3(4.));a/=a.x+a.y+a.z;vec3 q=q0*.62,z=q0*2.3+.4;
  vec3 k=lin(texture2D(uRock,q.zy).rgb)*a.x+lin(texture2D(uRock,q.xz).rgb)*a.y+lin(texture2D(uRock,q.xy).rgb)*a.z;
  vec3 k2=lin(texture2D(uRock,z.zy).rgb)*a.x+lin(texture2D(uRock,z.xz).rgb)*a.y+lin(texture2D(uRock,z.xy).rgb)*a.z;
  vec2 nx=texture2D(uRockN,q.zy).xy+texture2D(uRockN,z.zy).xy-1.,ny=texture2D(uRockN,q.xz).xy+texture2D(uRockN,z.xz).xy-1.,nz=texture2D(uRockN,q.xy).xy+texture2D(uRockN,z.xy).xy-1.;
  rn=normalize(N+(vec3(0.,nx.y,nx.x)*a.x+vec3(ny.x,0.,ny.y)*a.y+vec3(nz.x,nz.y,0.)*a.z)*2.1*smoothstep(26.,3.,r));
  if(r<6.){vec3 y=q0*7.1;vec2 fx=texture2D(uRockN,y.zy).xy-.5,fy=texture2D(uRockN,y.xz).xy-.5,fz=texture2D(uRockN,y.xy).xy-.5;float c=smoothstep(6.,1.5,r);
    rn=normalize(rn+(vec3(0.,fx.y,fx.x)*a.x+vec3(fy.x,0.,fy.y)*a.y+vec3(fz.x,fz.y,0.)*a.z)*1.7*c);
    vec3 k3=lin(texture2D(uRock,y.zy).rgb)*a.x+lin(texture2D(uRock,y.xz).rgb)*a.y+lin(texture2D(uRock,y.xy).rgb)*a.z;k2*=mix(vec3(1.),.35+k3*3.2,c);
    // nose to the rock: grit and hair-short turf
    float o=smoothstep(2.6,.7,r);if(o>.01){vec3 w=q0*23.+.37;fx=texture2D(uRockN,w.zy).xy-.5;fy=texture2D(uRockN,w.xz).xy-.5;fz=texture2D(uRockN,w.xy).xy-.5;
      rn=normalize(rn+(vec3(0.,fx.y,fx.x)*a.x+vec3(fy.x,0.,fy.y)*a.y+vec3(fz.x,fz.y,0.)*a.z)*1.5*o);
      vec3 k4=lin(texture2D(uRock,w.zy).rgb)*a.x+lin(texture2D(uRock,w.xz).rgb)*a.y+lin(texture2D(uRock,w.xy).rgb)*a.z;k2*=mix(vec3(1.),.22+k4*3.0,o);}}
  float g=dot(k,vec3(.4,.4,.2)),g2=dot(k2,vec3(.4,.4,.2));pit=smoothstep(.03,.30,g*.6+g2*.55);
  // what grows on it: short brown-green turf, broken by crusts, bare lime and the odd sponge. Every edge is ragged, down to a few centimetres
  vec3 p=P+40.;float nigh=smoothstep(4.,1.,r),ew=mix(1.,.30,nigh),m3=vn3(p*15.),m5=r<14.?vn3(p*47.):.5;if(r<4.)m5=mix(m5,m5*.55+vn3(p*131.)*.45,nigh);float m1=two(p*1.1),m4=two(p*5.+31.),rag=(m3-.5)*.55+(m4-.5)*.8+(m5-.5)*.35;
  vec3 live=mix(vec3(.235,.185,.125),vec3(.105,.098,.047),smoothstep(.38,.62,m1+rag*.6));
  live=mix(live,vec3(.19,.082,.088),smoothstep(.64-.06*ew,.64+.06*ew,two(p*2.3+11.)+rag*.42)*.75);
  live=mix(live,vec3(.30,.265,.19),smoothstep(.66-.06*ew,.66+.06*ew,two(p*3.1+3.)+rag*.40)*.7);
  live=mix(live,vec3(.36,.105,.035),smoothstep(.76-.03*ew,.76+.03*ew,two(p*4.1+70.)+rag*.25)*.38);
  live*=mix(vec3(1.),k/max(g,.02),.45)*(.70+.60*m5);                                                    // the photograph keeps its own hues
  return live*(.03+.80*g+1.0*g2)*(.45+.80*m3)*mix(.20,1.10,pit);
}
`;

// Reef animals and plants. Each copy carries its own tint, size and phase.
const LIFE_V = `
attribute vec4 tint;attribute vec4 own;
varying vec3 vP,vN,vL;varying vec4 vC;varying vec2 vUv;varying vec3 vOwn,vTip;
uniform float uT;uniform vec3 uFlow;
void main(){
  vec3 p=position,n=normal;vUv=uv;vC=tint;vOwn=own.xyz;vL=p;vTip=vec3(0.);
  #ifdef SCAN
    vTip=pow(vec3(floor(own.w/65536.),floor(mod(own.w,65536.)/256.),mod(own.w,256.))/255.,vec3(2.2));
  #endif
  #ifdef SWAY
    float h=clamp(p.y*1.6,0.,1.);float w=sin(uT*.95+own.w+p.x*2.)+.45*sin(uT*2.1+own.w*2.+p.z*4.);
    p.xz+=h*h*(uFlow*mat3(instanceMatrix)).xz/max(dot(instanceMatrix[0],instanceMatrix[0]),.01)*length(instanceMatrix[0].xyz)*.30;p.x+=h*h*w*SWAY*(1.+length(uFlow));p.z+=h*h*SWAY*.6*sin(uT*.8+own.w*1.7+p.x*5.);
  #endif
  #ifdef FISH
    float back=.5-p.x;float amp=FISH*(.12+back*back*1.15);float ph=own.w-back*4.2;
    #ifdef FLUKE
      p.y+=sin(ph)*amp;n=normalize(n+vec3(cos(ph)*amp*3.,0.,0.));     // whales and their kin beat up and down
    #else
      p.z+=sin(ph)*amp;n=normalize(n+vec3(cos(ph)*amp*3.,0.,0.));
    #endif
  #endif
  #ifdef PULSE
    float beat=sin(own.w*.5-.55*sin(own.w*.5)),low=smoothstep(.2,-.3,p.y);p.xz*=1.+beat*.14*(1.-low*.5);p.y+=beat*.03;p.xz+=low*vec2(sin(uT*.9+own.w+p.y*5.),cos(uT*.7+p.y*4.))*.05;   // the bell snaps shut and drifts open
  #endif
  #ifdef CREEP
    float arm=smoothstep(.12,.5,length(p.xz));p.y+=arm*sin(uT*1.1+own.w+p.x*9.+p.z*7.)*.018;p.xz*=1.+.02*sin(uT*1.9+own.w)*(1.-arm);   // arms feel about, the mantle breathes
  #endif
  #ifdef EEL
    float bend=smoothstep(.34,.5,p.x);p.x-=bend*bend*.05;p.y-=bend*bend*.075;n=normalize(n+vec3(bend*n.y,-bend*n.x,0.));   // garden eels crook the neck to face the current
  #endif
  #ifdef WINGS
    float a=abs(p.z);float f=smoothstep(.07,.5,a);float beat=own.w-a*WINGLAG+p.x*1.2;beat-=.28*sin(beat);   // the pull is quicker than the way back
    p.y+=f*sin(beat)*WINGS*(a+.12);p.x-=f*max(cos(beat),0.)*WINGS*.18;
  #endif
  mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
    m=m*instanceMatrix;
  #endif
  vec4 w4=m*vec4(p,1.);vP=w4.xyz;vN=normalize(mat3(m)*n);
  gl_Position=projectionMatrix*viewMatrix*w4;
}`;
const LIFE_F = `
varying vec3 vP,vN,vL;varying vec4 vC;varying vec2 vUv;varying vec3 vOwn,vTip;
uniform sampler2D uMap;
void main(){
  vec3 base=pow(vC.rgb,vec3(2.2));float open=vC.a,alpha=1.;
  vec3 n=normalize(vN),v=normalize(uEye-vP);float r=length(uEye-vP)/uZoom;   // looking closer brings out the same detail as being closer
  #ifdef MAP
    vec4 t=texture2D(uMap,vUv);
    #ifdef CUT
      if(t.a<.35+.3*hash(gl_FragCoord.xy))discard;
    #endif
    base*=pow(t.rgb,vec3(2.2));
  #endif
  #ifdef COAT
    {COAT}
  #endif
  if(dot(n,v)<0.)n=-n;
  #ifdef SCAN
    // a museum scan of a bare skeleton, dressed again in living flesh. vC: how near a tip, how pale, how open
    float pale=vC.g,cup=vC.a;
    #ifdef FINE
      {vec3 t=texture2D(uMap,vUv).rgb;pale=t.r;cup=t.g;vec3 px=dFdx(vP),py=dFdy(vP),a=cross(py,n),b=cross(n,px);float k=dot(px,a),lift=.006*smoothstep(6.,1.,r);
       n=normalize(abs(k)*n-sign(k)*lift*(dFdx(t.b)*a+dFdy(t.b)*b));}
    #ifdef CUPS
      // nose to the coral, or zoomed in: each polyp sits in its own little cup
      {float grain=max(length(dFdx(vP)),length(dFdy(vP)))*CUPS,on=smoothstep(.42,.12,grain);
       if(on>.01){vec3 q=cells(vP*CUPS);float rim=smoothstep(.62,.36,q.x)-1.2*smoothstep(.36,.08,q.x);n=bump(vP,n,rim,on*.20/CUPS);pale=mix(pale,clamp(pale+rim*.26+(q.z-.5)*.08,0.,1.),on);cup*=mix(1.,.72+.28*smoothstep(.02,.34,q.x),on);}}
    #endif
    #endif
    #ifdef AWAY
      pale=mix(pale,.55,.6);cup=mix(cup,.62,.75);          // from here a brain coral's valleys melt into one colour
    #endif
    #ifdef DOME
      base=mix(vTip*.8,vOwn,smoothstep(.35,.85,cup));open=.30+.70*cup;                              // green mouths between brown walls
    #else
      base=mix(vOwn,vTip,smoothstep(.80,1.,vC.r)*(.35+.65*pale));open=(.25+.75*cup)*mix(.30,1.,smoothstep(.1,.75,vC.r));   // branches grow at the tips, so the tips are pale
    #endif
    base*=.50+.95*pale;base*=.86+.28*vnoise(vP.xz*3.+vP.y*2.);
    base=mix(base,vec3(.10,.085,.055)*(.6+pale),smoothstep(.35,.05,vC.r)*.7);                         // old growth near the foot is dead and overgrown
  #else
  #ifdef POLYPS
    // close up, living coral is never smooth: tiny cups and bumps
    float near=smoothstep(4.5,.6,r);
    if(near>0.){vec3 a=abs(n);vec2 q=(a.y>a.x&&a.y>a.z?vL.xz:a.x>a.z?vL.zy:vL.xy)*POLYPS;
      vec2 g=fract(q+.5*vec2(step(1.,mod(q.y,2.)),0.))-.5;float cup=smoothstep(.42,.12,length(g+.18*(vnoise(q*.7)-.5)));
      base*=mix(1.,.72+.55*cup,near*smoothstep(.7,.25,length(fwidth(vL))*POLYPS));}   // gone before the cups get smaller than a pixel
    base*=.82+.36*vnoise(vL.xz*9.+vL.y*7.);
  #endif
  #endif
  #ifndef CAMO
  #ifndef BANDS
  #ifndef SCAN
  base*=vOwn;
  #endif
  #endif
  #endif
  #ifdef CORAL
    base=max(mix(vec3(dot(base,vec3(.3,.6,.1))),base,.85),0.);base*=.72+.5*vnoise(vL.xz*38.+vL.y*31.);
  #endif
  #ifdef ROCKY
    vec3 rn;float pit;base=rockSkin(vP,vP,n,r,rn,pit)*vOwn*1.2;n=rn;open*=.45+.6*pit;
  #endif
  #ifdef CAMO
    // vOwn: how much it wears the rock, how pale with alarm, how striped
    vec3 crn;float cpit;vec3 own0=pow(vC.rgb,vec3(2.2));own0=dot(own0,vec3(.3,.5,.2))*vec3(3.4,.52,.16);vec3 rk=rockSkin(vP,vP,n,r,crn,cpit)*.62;float cell=vnoise(vL.xz*70.+vL.y*50.);
    // skin of tiny colour sacs, open in dark patches and drawn in between them, with soft warts
    vec3 pw=abs(n)/dot(abs(n),vec3(1.));
    #define SKN(F,f) dot(pw,vec3(F(vL.yz*f),F(vL.zx*f),F(vL.xy*f)))
    float sac=SKN(vnoise,170.),pat=SKN(fbm,15.),wart=smoothstep(.58,.74,SKN(vnoise,46.))*smoothstep(-.2,.3,n.y);
    own0=mix(own0*vec3(.30,.20,.20),own0*vec3(.72,.95,1.25),smoothstep(.44,.56,pat+.16*(sac-.5)))*(.45+1.05*sac);own0=mix(own0,own0*1.9+.02,wart)*vec3(.62,.50,.46);
    {vec3 px=dFdx(vL),py=dFdy(vL),ca=cross(py,n),cb=cross(n,px);float d=dot(px,ca),h=wart*.6+sac*.10*smoothstep(3.,1.,r);n=normalize(abs(d)*n-sign(d)*.010*(dFdx(h)*ca+dFdy(h)*cb));}
    base=mix(own0,rk,vOwn.r);base=mix(base,vec3(.80,.80,.74),vOwn.g*(.75+.25*cell));
    base*=mix(1.,smoothstep(-.25,.25,sin(vL.x*46.+vL.z*18.))*.85+.22,vOwn.b);n=normalize(mix(n,crn,vOwn.r*.8));
    // gold eye, and a level black bar for a pupil
    {vec3 e=vec3(vL.x-.122,vL.y-.276,abs(vL.z)-.172);float l=length(e);vec2 q=e.xy;base=mix(base,vec3(.40,.28,.10)*(.6+.8*vnoise(q*320.)),smoothstep(.030,.026,l));base=mix(base,vec3(.006),smoothstep(1.08,.92,length(q/vec2(.0165,.0060)))*step(l,.04));}
  #endif
  #ifdef BANDS
    base*=mix(1.,.35+1.1*smoothstep(-.2,.35,sin(vL.x*24.-uT*7.)),vOwn.b-1.);   // dark waves roll along a hunting cuttlefish
  #endif
  vec3 e=lightAt(vP,n,mix(.12,1.,open),WRAP);
  vec3 c=base*e;
  #ifdef LAMPS
    {float row=smoothstep(.75,.95,sin(vL.x*LAMPS))*(smoothstep(.022,.004,abs(vL.y+.07*cos(vL.x*3.)))+smoothstep(.016,.004,abs(vL.y-.02))*.4);c+=vec3(.30,.85,1.)*row*1.6/uGain.g*exp(-r*.02);}
  #endif
  #ifdef CORAL
    if(uFluo>.01){vec3 l=uLamp-vP;float q=length(l);float hue=fract(vOwn.r*7.3+vOwn.b*3.1);   // some pigments soak up blue light and give back green, orange or red
      vec3 glow=hue<.45?vec3(.06,1.,.22):hue<.7?vec3(1.,.42,.04):hue<.88?vec3(1.,.06,.20):vec3(.05,.55,.75);c+=glow*beam(l/q,q).b*uFluo*(.25+.75*max(dot(n,l/q),0.))*(.25+.75*pow(vnoise(vL.xz*26.+vL.y*19.),1.5))*(.4+.6*open)*(.35+dot(base,vec3(.6)))*.62;}
  #endif
  #ifdef SHINE
    vec3 h=normalize(uSun+v);vec3 day=uDay*exp(-KD*max(uDeep-vP.y,0.));c+=day*pow(max(dot(n,h),0.),38.)*SHINE*caustic(vP);
    c+=base*day*pow(1.-abs(dot(n,v)),3.)*.25;
  #endif
  gl_FragColor=vec4(seen(c,vP),alpha);
}`;

// Sea bed: photographed coral sand with wave ripples, running into living rock
const BED_V = `attribute vec2 kind;varying vec3 vP,vN;varying vec2 vK;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vK=kind;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BED_F = `
varying vec3 vP,vN;varying vec2 vK;
uniform sampler2D uSand,uSandN,uFoot,uFar;
void main(){
  vec3 N=normalize(vN);float r=length(uEye-vP)/uZoom;vec2 p=vP.xz;
  float edge=vK.x+(fbm(p*1.7)-.5)*.55+(vnoise(p*9.)-.5)*.16;float rock=max(smoothstep(.42,.58,edge),smoothstep(.80,.66,N.y+(vnoise(p*5.)-.5)*.12));   // sand slides off anything steep
  vec3 col,n=N;float open=vK.y;
  vec4 foot=texture2D(uFoot,p/WORLD+.5);open*=1.-foot.r*.72;
  // --- sand
  vec2 u=p*2.1;float mixer=smoothstep(.35,.65,vnoise(p*.75));
  vec2 u2=mat2(.62,.78,-.78,.62)*p*1.57+.37;
  vec3 s=mix(lin(texture2D(uSand,u).rgb),lin(texture2D(uSand,u2).rgb),mixer);
  vec2 sn=mix(texture2D(uSandN,u).xy,texture2D(uSandN,u2).xy,mixer)*2.-1.;
  // ripples lie across the surge; they bend, fork and die out beside the reef
  vec2 b=vec2(vnoise(p*.21),vnoise(p*.21+31.))-.5;float w=p.x*.30+p.y+b.x*1.5+(vnoise(p*.9)-.5)*.34+(vnoise(p*2.6)-.5)*.07;
  float ph=w*31.,near=smoothstep(20.,5.,r);
  float calm=.35+.65*smoothstep(.30,.60,vnoise(p*.13+4.)),rip=calm*(1.-smoothstep(.10,.34,vK.x));
  float saw=sin(ph-.55*sin(ph)),dr=cos(ph-.55*sin(ph))*(1.-.55*cos(ph));                 // steep on one side, gentle on the other
  vec3 lump=vec3(vnoise(p*1.6)-.5,0.,vnoise(p*1.6+9.)-.5)*.30+vec3(vnoise(p*6.)-.5,0.,vnoise(p*6.+9.)-.5)*.26*near;
  vec3 sandN=normalize(N+vec3(.30,0.,1.)*-dr*.34*rip*near+vec3(sn.x,0.,sn.y)*.5*smoothstep(4.,.5,r)+lump);
  s=mix(vec3(.43,.40,.35),s*.84,smoothstep(12.,2.,r)*.65);
  s*=(.80+.36*fbm(p*.8))*(1.+saw*.13*rip*near);
  s=mix(s,s*vec3(.72,.70,.55),smoothstep(.46,.72,fbm(p*.4+20.)));                          // thin film of algae
  s*=1.-.38*smoothstep(.66,.84,vnoise(p*84.)*.75+vnoise(p*31.)*.3)*smoothstep(.45,.75,vnoise(p*1.1+30.)+vK.x-saw*.12)*smoothstep(6.,2.,r); // shell and coral crumbs gather in the troughs
  // --- rock, projected from three sides so slopes don't smear
  if(rock>.001){
    vec3 rn;float pit;vec3 rc=rockSkin(vP,vP,N,r,rn,pit);
    float dust=smoothstep(.80,.97,rn.y)*smoothstep(.58,.72,fbm(p*2.3+3.))*.35;rc=mix(rc,s*.5,dust);
    vec4 far=texture2D(uFar,p/WORLD+.5+(vec2(vnoise(p*7.),vnoise(p*7.+9.))-.5)*.004);float gone=smoothstep(9.,34.,r);rc=mix(rc,pow(far.rgb/max(far.a,.01),vec3(2.2))*(.35+.8*pit),far.a*gone*.9);   // corals too far to draw still colour the reef
    col=mix(s,rc,rock);n=normalize(mix(sandN,rn,rock));open*=mix(1.,.45+.6*pit,rock);
  }else{col=s;n=sandN;}
  open*=1.-.35*smoothstep(.25,.42,edge)*(1.-rock);
  vec3 e=lightAt(vP,n,open,.06);
  gl_FragColor=vec4(seen(col*e,vP),1.);
}`;
