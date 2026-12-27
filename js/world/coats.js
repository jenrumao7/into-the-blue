// Skins drawn by the graphics card instead of painted on, so a spot stays a spot however close you look.
// Each coat is GLSL that sets `base` (colour in linear light) from vL, the place on the body: x to the head, y up, z to the side; one body is 1 long.
// n.y = how much this bit of skin faces up. aa = how wide one pixel is here, for clean edges at any distance.
const COAT_KIT = `
vec3 h3v(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// nearest seed, second nearest, and a number of its own for each cell
vec3 cells(vec3 p){vec3 i=floor(p),f=fract(p);vec3 o=vec3(8.,8.,0.);
  for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(float(x),float(y),float(z)),h=h3v(i+g),d=g+.15+h*.7-f;float l=dot(d,d);if(l<o.x)o=vec3(l,o.x,h.x);else if(l<o.y)o.y=l;}
  return vec3(sqrt(o.xy),o.z);}
vec3 cells(vec2 p){vec2 i=floor(p),f=fract(p);vec3 o=vec3(8.,8.,0.);
  for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(float(x),float(y));vec3 h=h3v(vec3(i+g,7.));vec2 d=g+.15+h.xy*.7-f;float l=dot(d,d);if(l<o.x)o=vec3(l,o.x,h.z);else if(l<o.y)o.y=l;}
  return vec3(sqrt(o.xy),o.z);}
float ink(float edge,float d){float a=max(fwidth(d),1e-5);return smoothstep(edge+a,edge-a,d);}   // 1 inside the edge
vec3 bump(vec3 p,vec3 n,float h,float k){vec3 px=dFdx(p),py=dFdy(p),a=cross(py,n),b=cross(n,px);float d=dot(px,a);return normalize(abs(d)*n-sign(d)*k*(dFdx(h)*a+dFdy(h)*b));}
float oval(vec2 p,vec2 c,vec2 r,float turn){p-=c;p=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*p;return length(p/r);}
vec3 eyeOf(vec3 c,vec3 p,vec4 e,vec3 iris,float pupil){float d=distance(p,e.xyz)/e.w;vec2 q=(p.xy-e.xy)/e.w;float l=length(q);
  return mix(c,mix(iris*(.7+.6*vnoise(vec2(atan(q.y,q.x)*5.,l*3.))),vec3(.004),max(ink(pupil,l),ink(-.86,-l)*.8)),ink(1.35,d));}
`;
const one = s => s.replace(/\s*\n\s*/g, ' '); // it travels as a #define, which has to be one line
const COATS = {
  // flame hawkfish: signal red, a black band under the back fin, dark goggles
  flamehawk: `vec3 k=cells(vec3(vL.x*46.,vL.y*58.,0.));float skin=step(.012,abs(vL.z)),ray=.5+.5*sin((vL.x*.8+vL.y*sign(vL.y))*330.);
    base=mix(vec3(.80,.030,.020),vec3(.95,.13,.05),smoothstep(.10,-.12,vL.y))*mix(.72+.42*ray,.80+.36*smoothstep(.62,.20,k.x),skin);
    float back=.105-.55*max(vL.x-.16,0.)*max(vL.x-.16,0.)-.10*max(-.05-vL.x,0.);base=mix(base,vec3(.016,.008,.010),ink(.022*smoothstep(.31,.12,vL.x),abs(vL.y-back)+.004*fbm(vL.xy*40.))*step(-.34,vL.x)*step(vL.x,.31));
    base=mix(base,vec3(.030,.010,.010),ink(1.,oval(vL.xy,vec2(.354,.059),vec2(.048,.048),0.))*.85);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.354,.061,.088,.029),vec3(.70,.09,.04),.48);`,
  // yellow watchman goby: lemon yellow, a scatter of pale blue freckles on head and fins, faint slanting bars
  watchman: `vec3 k=cells(vec3(vL.x*70.,vL.y*80.,0.)),f=cells(vec3(vL.x*30.,vL.y*32.,sign(vL.z)*3.));float skin=step(.010,abs(vL.z)),ray=.5+.5*sin((vL.x+vL.y*.3)*360.);
    base=mix(vec3(.80,.50,.030),vec3(.90,.70,.16),smoothstep(.02,-.10,vL.y))*mix(.76+.34*ray,.84+.28*smoothstep(.62,.20,k.x),skin);
    base*=1.-.34*smoothstep(.55,.95,sin((vL.x+vL.y*.35)*34.))*skin*step(vL.x,.25);base=mix(base,vec3(.30,.55,.80),ink(.06+.10*f.z,f.x)*max(smoothstep(.05,.20,vL.x),1.-skin)*.85);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.402,.046,.080,.030),vec3(.72,.52,.10),.5);`,
  // ribbon eel: electric blue, a yellow back fin with a white edge, yellow lips and chin
  ribbon: `float fin=ink(-.017-.03*smoothstep(.22,.40,vL.x),-vL.y)*step(vL.x,.4);base=mix(vec3(.010,.085,.62),vec3(.012,.20,.85),smoothstep(-.02,.02,vL.y)*.7+.3*vnoise(vL.xy*vec2(120.,160.)));
    base=mix(base,vec3(.92,.66,.02)*(.75+.35*sin(vL.x*620.)),fin);base=mix(base,vec3(.85,.88,.86),fin*ink(-.0305,-vL.y));base=mix(base,vec3(.95,.70,.03),smoothstep(.425,.445,vL.x));`,
  // painted spiny lobster: sea green banded with black and white, blue-green legs with a pale line, white feelers
  lobster: `float z=abs(vL.z),body=smoothstep(.115,.10,z)*step(.045,vL.y),f=fbm(vL.xz*24.);vec3 shell=mix(vec3(.030,.120,.090),vec3(.012,.040,.044),smoothstep(.35,.65,f));
    float tail=smoothstep(.02,-.02,vL.x),seg=fract((vL.x+.5)*11.5);vec3 ab=mix(vec3(.040,.165,.105),vec3(.010,.022,.022),smoothstep(.62,.72,seg));ab=mix(ab,vec3(.82,.84,.76),ink(.055,abs(seg-.82)));
    vec3 cara=mix(shell,vec3(.80,.80,.70),ink(.10,abs(f-.5+.25*sin(vL.x*40.+z*30.)))*.9*smoothstep(.02,.05,vL.x));vec3 legs=mix(vec3(.020,.075,.16),vec3(.70,.78,.78),ink(.18,abs(fract(vL.y*9.+z*7.)-.5)));
    base=mix(legs,mix(cara,ab,tail),body);base=mix(base,vec3(.86,.80,.78),smoothstep(.27,.33,vL.x));base*=.8+.4*vnoise(vL.xz*170.);`,
  // banded coral shrimp: the painted red and white, with the edge between them made sharp
  boxer: `float w=smoothstep(.10,.16,base.g+.05*(vnoise(vL.xy*90.)-.5));base=mix(vec3(.62,.020,.018)*(.8+.4*vnoise(vL.xy*150.)),vec3(.86,.85,.80),w);base=mix(base,vec3(.012),step(dot(vC.rgb,vec3(1.)),.42));`,
  // leather coral: a close pile of tiny polyps, each a pale star when it is out
  leather: `float grain=max(length(dFdx(vL)),length(dFdy(vL)))*115.,on=smoothstep(.55,.15,grain)*step(.02,vC.a-.2);vec3 k=cells(vL*115.);
    float dot0=smoothstep(.62,.20,k.x);base*=mix(1.,.62+.66*dot0+.10*(k.z-.5),on);n=bump(vL,n,dot0,on*.0018);base*=.84+.32*vnoise(vL.xz*8.);`,
  // giant clam: every one wears its own pattern, electric blue, brown and gold, or grey-green, with a bright hem and two dark openings
  clam: `if(vC.b<.02){float a=vC.r,kind=clamp((vOwn.r-.8)/.4,0.,.999);vec3 k=cells(vL.xz*vec2(34.,27.)+1.1*vec2(vnoise(vL.xz*34.),vnoise(vL.xz*34.+7.))),d=cells(vL.xz*95.);
    vec3 field=kind<.5?mix(vec3(.004,.030,.42),vec3(.010,.16,.66),a):kind<.78?mix(vec3(.17,.125,.060),vec3(.40,.17,.030),a):mix(vec3(.16,.17,.11),vec3(.10,.15,.09),a);
    vec3 spot=kind<.5?vec3(.003,.006,.020):kind<.78?vec3(.020,.026,.012):vec3(.012,.014,.012),hem=kind<.5?vec3(.03,.50,.50):kind<.78?vec3(.42,.44,.06):vec3(.40,.38,.20);
    base=mix(field,spot,ink(.16+.34*k.z,k.x+.18*(vnoise(vL.xz*120.)-.5))*smoothstep(.22,.45,a)*.92);base=mix(base,hem,ink(.13,d.x)*smoothstep(.45,.80,a)*.7);base=mix(base,spot,ink(.045,abs(a-.90)));base=mix(base,hem,smoothstep(.945,.965,a));
    float hole=oval(vL.xz,vec2(.130,.036),vec2(.019,.013),-.4),slit=oval(vL.xz,vec2(-.165,-.050),vec2(.060,.0055),-.45);base=mix(base,field*1.5+.03,smoothstep(2.1,1.1,hole)*.8+smoothstep(3.4,1.1,slit)*.6);base=mix(base,vec3(.002),max(ink(1.,hole),ink(1.,slit)));
    base*=.86+.28*vnoise(vL.xz*70.);n=bump(vP,n,vnoise(vL.xz*46.),.0012);}
    else{float f=fbm(vL.xy*34.+vL.z*20.);base*=.70+.60*f;base=mix(base,vec3(.30,.10,.13),smoothstep(.52,.72,vnoise(vL.xy*13.+vL.z*9.))*.55);n=bump(vP,n,f+.5*sin(vL.x*210.),.0016);}`,
  // sea fan: a skin of tiny polyps over the horny branches
  fan: `if(r<2.2){vec3 k=cells(vL*105.);float on=smoothstep(2.2,.7,r),h=smoothstep(.6,.15,k.x);n=bump(vP,n,h,.0011*on);base*=mix(1.,.72+.62*h,on);}`,
  // giant barrel sponge: ribs broken into rough knobs, mauve-brown with paler crests, pocked all over
  barrel: `vec3 k=cells(vL*62.);float a=atan(vL.z,vL.x),h=.6*smoothstep(.62,.08,k.x)+.6*fbm(vec2(a*24.,vL.y*40.));n=bump(vP,n,h,.0075*smoothstep(7.,1.,r));
    float g=dot(base,vec3(.4,.4,.2));base=mix(vec3(.150,.066,.056),vec3(.56,.35,.295),smoothstep(.04,.42,g))*(.72+.5*h);base=mix(base,vec3(.10,.085,.040),smoothstep(.55,.75,fbm(vec2(a*3.,vL.y*5.)))*.35);`,
  // blue-spotted ribbontail ray: olive disc, electric blue ovals that shrink to the rim, two blue lines down the tail
  ray: `vec2 q=vL.xz;float rim=length((q-vec2(.2,0.))/vec2(.31,.29));
    vec3 c=cells(q*mix(19.,25.,rim)+.6*vec2(vnoise(q*40.),vnoise(q*40.+9.)));float size=mix(.31,.14,rim*rim)*(.55+.7*c.z);
    vec3 top=mix(vec3(.215,.150,.055),vec3(.120,.090,.036),fbm(q*11.))*(.82+.36*vnoise(q*110.));
    top=mix(top,vec3(.015,.05,.17),ink(size+.07,c.x)*.6);top=mix(top,vec3(.006,.085,.70),ink(size,c.x)*step(-.1,vL.x));
    top=mix(top,vec3(.006,.085,.70),ink(.0035,abs(abs(vL.z)-.0085))*step(vL.x,-.08));
    base=mix(vec3(.60,.57,.50),top,smoothstep(-.35,-.02,n.y+.6*step(vL.x,-.08)+smoothstep(.028,.040,vL.y)));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.357,.060,.080,.019),vec3(.75,.42,.06),.5);`,
  // ocellated eagle ray: slate back thick with white spots, clean white belly
  eagle: `vec2 q=vL.xz;vec3 c=cells(q*33.);float size=(.13+.20*c.z)*smoothstep(.36,.20,vL.x);
    vec3 top=mix(vec3(.050,.056,.062),vec3(.026,.030,.036),fbm(q*8.));top=mix(top,vec3(.74,.76,.74),ink(size,c.x)*step(-.02,vL.x));
    base=mix(vec3(.70,.70,.66),top,smoothstep(-.30,-.02,n.y+.9*smoothstep(.30,.36,vL.x)*step(-.004,vL.y)));base=mix(base,vec3(.012),step(vL.x,-.05));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.423,.010,.047,.010),vec3(.30,.24,.10),.55);`,
  // reef manta: black above with pale shoulders, white below with its own pattern of dark spots
  manta: `vec2 q=vec2(vL.x,abs(vL.z));vec2 a=vec2(.27,.10),b=vec2(.13,.36),d=b-a;float t=clamp(dot(q-a,d)/dot(d,d),0.,1.);float sh=distance(q,a+d*t);
    vec3 top=mix(vec3(.020,.022,.026),vec3(.30,.32,.33),smoothstep(.085,.015,sh+.03*vnoise(q*22.)));top=mix(top,vec3(.28),smoothstep(.55,.64,q.y)*.5);
    vec3 c=cells(vL.xz*15.);vec3 low=mix(vec3(.66,.67,.66),vec3(.045,.05,.055),ink(.15+.22*c.z,c.x)*smoothstep(.17,.07,abs(vL.x-.06))*smoothstep(.36,.26,q.y)*step(.35,c.z));
    low=mix(low,vec3(.16,.17,.18),smoothstep(.09,-.06,vL.x-q.y*.12)*smoothstep(.16,.42,q.y));low*=1.-.75*ink(.004,abs(fract((vL.x-.10)*28.)-.5)/28.)*step(.12,vL.x)*step(vL.x,.27)*ink(.05,abs(q.y-.10));
    base=mix(low,top,smoothstep(-.22,-.02,n.y));base=mix(base,vec3(.015),step(vL.x,-.09));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.385,-.002,.109,.012),vec3(.10,.09,.07),.6);`,
  // zebra shark: a grown one is sandy yellow with small dark spots
  zebra: `vec3 c=cells(vL*vec3(39.,44.,44.)+.5*vnoise(vL.xy*70.));float up=smoothstep(-.075,-.045,vL.y+.008*vnoise(vL.xz*30.));up=max(up,smoothstep(.1,.13,abs(vL.z))*smoothstep(-.3,.1,n.y));
    base=mix(vec3(.62,.58,.47),mix(vec3(.46,.33,.155),vec3(.34,.235,.10),fbm(vL.xy*14.)),up);base=mix(base,vec3(.045,.026,.012),ink(.20+.20*c.z,c.x)*up);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.435,-.005,.064,.0075),vec3(.22,.16,.06),.6);`,
  // blacktip reef shark: bronze-grey, a white wedge along the flank, and ink-dipped fins
  blacktip: `float f=smoothstep(.075,.09,abs(vL.z));float up=smoothstep(-.010,.010,vL.y+.050+.010*sin(vL.x*13.+1.)-.028*smoothstep(-.02,-.16,vL.x)*smoothstep(-.34,-.2,vL.x)+.004*vnoise(vL.xy*60.));up=mix(up,smoothstep(-.2,.15,n.y),f);
    base=mix(vec3(.62,.60,.56),mix(vec3(.235,.195,.145),vec3(.165,.140,.110),smoothstep(-.03,.03,vL.y))*(.9+.2*vnoise(vL.xz*70.)),up);
    float tip=max(max(ink(-.098,-vL.y)*step(-.05,vL.x),ink(-.198,-abs(vL.z))),max(ink(-.112,vL.y)*step(vL.x,-.18)*step(-.30,vL.x),max(ink(-.115,vL.y)*step(vL.x,-.30),ink(-.055,-vL.y)*step(vL.x,-.38))));tip=max(tip,ink(-.026,-vL.y)*step(vL.x,-.2)*step(-.27,vL.x));
    float pale=ink(-.078,-vL.y)*step(-.05,vL.x)*step(vL.x,.2);base=mix(base,vec3(.60,.58,.53),pale*.8);base=mix(base,vec3(.010),tip);
    base*=1.-.6*ink(.0016,abs(fract((vL.x-.232)*62.)-.5)/62.)*step(.232,vL.x)*step(vL.x,.313)*ink(.022,abs(vL.y+.045));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.404,-.029,.058,.0095),vec3(.42,.40,.30),.42);`,
  tiger: `float f=smoothstep(.095,.11,abs(vL.z));float up=smoothstep(-.02,.02,vL.y+.045+.012*vnoise(vL.xy*24.));up=mix(up,smoothstep(-.2,.15,n.y),f);
    base=mix(vec3(.60,.60,.56),vec3(.150,.165,.160)*(.85+.3*vnoise(vL.xz*50.)),up);
    base*=1.-.62*smoothstep(-.055,.005,vL.y)*smoothstep(.30,.12,vL.x)*(1.-f)*smoothstep(.10,.45,sin(vL.x*78.+vnoise(vL.xy*vec2(20.,26.))*2.3));
    base*=1.-.6*ink(.0016,abs(fract((vL.x-.222)*56.)-.5)/56.)*step(.222,vL.x)*step(vL.x,.312)*ink(.026,abs(vL.y+.050));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.426,-.023,.080,.009),vec3(.06,.06,.055),.7);`,
  hammerhead: `float f=smoothstep(.085,.10,abs(vL.z))*step(vL.x,.36);float up=smoothstep(-.016,.016,vL.y+.085+.008*vnoise(vL.xy*30.));up=mix(up,smoothstep(-.2,.15,n.y),max(f,smoothstep(.38,.42,vL.x)));
    base=mix(vec3(.60,.58,.53),vec3(.200,.180,.145)*(.88+.24*vnoise(vL.xz*46.)),up);
    base*=1.-.6*ink(.0016,abs(fract((vL.x-.235)*58.)-.5)/58.)*step(.235,vL.x)*step(vL.x,.322)*ink(.02,abs(vL.y+.080));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.464,-.071,.155,.0095),vec3(.10,.09,.07),.6);`,
  // whale shark: rows of pale spots with thin bars between, fading to a white belly
  whaleshark: `vec2 q=vec2(vL.x*40.,atan(vL.z,vL.y+.06)*6.2);q.x+=.5*step(1.,mod(q.y,2.));vec2 g=fract(q)-.5+(vec2(hash(floor(q)),hash(floor(q)+9.))-.5)*.22;float back=mix(smoothstep(-.085,-.03,vL.y+.012*sin(vL.x*20.)),smoothstep(-.1,.15,n.y),smoothstep(.0,.012,abs(vL.z)-.122*(1.+1.6*smoothstep(.12,.5,vL.x)*smoothstep(.12,.5,vL.x)))*step(vL.x,.3)),head=smoothstep(.12,.34,vL.x);
    float dots=smoothstep(.27,.17,length(g*vec2(1.,1.15))*(1.+head*.35)),bar=smoothstep(.07,.03,abs(fract(q.x*.5)-.5))*(1.-head)*.55;
    base=mix(vec3(.62,.66,.66),vec3(.055,.085,.11)*(.8+.4*fbm(vL.xz*20.)),back);base=mix(base,vec3(.55,.60,.60),max(dots,bar)*back*.85);base*=1.-.8*smoothstep(.485,.497,vL.x)*smoothstep(.022,.008,abs(vL.y+.012));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.4337,-.0248,.250,.0085),vec3(.05,.05,.045),.6);`,
  // orca: hard edges between black and white, a grey saddle behind the fin
  orca: `float body=smoothstep(.115,.10,abs(vL.z));float w=ink(1.,oval(vL.xy,vec2(.318,-.043),vec2(.050,.0185),-.16))*body;
    float low=vL.y+mix(.152,.118,smoothstep(.16,.42,vL.x))+.004*sin(vL.x*30.);w=max(w,ink(0.,low)*body*step(-.12,vL.x));w=max(w,ink(1.,oval(vL.xy,vec2(-.13,-.095),vec2(.105,.021),.34))*body);
    base=mix(vec3(.010,.011,.013),vec3(.72,.72,.68),w);base=mix(base,vec3(.15,.16,.17),smoothstep(1.,.75,oval(vL.xy,vec2(-.085,.002),vec2(.075,.030),-.25)+.25*vnoise(vL.xy*40.))*(1.-w)*.85);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.354,-.076,.086,.006),vec3(.03,.02,.015),.5);`,
  dolphin: `float y=vL.y+.040+.010*sin(vL.x*11.)+.006*vnoise(vL.xy*20.);float f=smoothstep(.085,.10,abs(vL.z));
    base=mix(vec3(.56,.55,.52),vec3(.225,.245,.260),smoothstep(-.058,-.030,y));base=mix(base,vec3(.085,.098,.110),smoothstep(.000,.040,y));base=mix(base,vec3(.095,.105,.115),f);
    base=mix(base,vec3(.12,.13,.14),ink(.010,abs(vL.y+.047+.35*(vL.x-.33)*step(vL.x,.33)))*step(.16,vL.x)*step(vL.x,.33)*.35);base*=.92+.16*fbm(vL.xy*12.);
    base*=1.-.7*ink(.0018,abs(vL.y+.052-.10*max(vL.x-.40,0.)))*step(.345,vL.x);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.332,-.047,.071,.0085),vec3(.05,.035,.02),.6);`,
  dugong: `base=mix(vec3(.215,.180,.140),vec3(.115,.096,.076),smoothstep(-.08,.06,vL.y))*(.72+.56*fbm(vL.xy*vec2(16.,11.)));
    float w=vnoise(vec2(vL.x*150.+vnoise(vL.xy*14.)*9.,vL.y*26.));base*=1.-.22*smoothstep(.62,.8,w);base=mix(base,vec3(.42,.36,.29),ink(.0011,abs(vL.y-.045-.4*(vL.x-.05)))*step(-.02,vL.x)*step(vL.x,.11)*.6);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.383,.049,.073,.0062),vec3(.02,.015,.012),.6);`,
  // humpback: near black, throat pleats, long white flippers
  humpback: `float f=smoothstep(.115,.135,abs(vL.z))*step(-.2,vL.x);float a=atan(abs(vL.z),-(vL.y-.045));base=vec3(.034,.037,.042)*(.7+.6*fbm(vL.xy*18.));
    float throat=step(.05,vL.x)*smoothstep(1.62,1.45,a)*(1.-f);base=mix(base,mix(vec3(.16,.16,.16),vec3(.52,.51,.48),smoothstep(.45,.62,fbm(vL.xz*13.+5.))),throat*smoothstep(1.4,.5,a));base*=1.-.72*throat*ink(.17,abs(fract(a*7.6)-.5)/1.);
    base=mix(base,mix(vec3(.62,.62,.60),vec3(.05,.055,.06),smoothstep(.0,.35,n.y)*smoothstep(.62,.40,fbm(vL.xz*15.))),f);`,
  sperm: `float w=vnoise(vec2(vL.x*46.+vnoise(vL.xy*9.)*4.,atan(vL.z,vL.y)*3.));base=vec3(.078,.074,.072)*(.72+.5*fbm(vL.xy*15.));base*=1.-.40*smoothstep(.45,.75,w)*smoothstep(.20,.10,vL.x);
    base=mix(base,vec3(.40,.39,.36),ink(.0045,abs(vL.y+.074))*step(.21,vL.x)*step(vL.x,.47)*.8);base=mix(base,vec3(.30),ink(.0009,abs(fract(vL.x*7.+vL.y*19.)-.5)/19.)*step(.28,vL.x)*step(.6,vnoise(vL.xy*13.))*.5);`,
  // giant moray: brown, freckled dark, the freckles bigger along the body
  moray: `float k=smoothstep(.22,.42,vL.x);vec3 c=cells(vL*mix(33.,58.,k)+.7*vnoise(vL.xy*60.));base=mix(vec3(.215,.130,.055),vec3(.120,.070,.030),fbm(vL.xy*20.));base*=mix(1.,.72,smoothstep(.02,.055,vL.y));
    base=mix(base,vec3(.022,.013,.008),ink(.24+.24*c.z,c.x)*mix(.72,.9,k));if(vL.x>.472&&abs(vL.y+.004)<.010)base=vec3(.30,.16,.13);if(vC.r>.72&&vC.b>.7)base=vec3(.70,.68,.58);base=mix(base,vec3(.012,.008,.006),smoothstep(.014,.007,distance(vL.xy,vec2(.345,-.005))));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.450,.010,.028,.0068),vec3(.55,.40,.16),.42);`,
  honeymoray: `vec3 c=cells(vL*mix(31.,46.,smoothstep(.25,.48,vL.x)));base=mix(vec3(.70,.64,.40),vec3(.016,.012,.013),ink(-.105,-(c.y-c.x)));if(vL.x>.478&&abs(vL.y)<.008)base=vec3(.33,.20,.18);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.456,.009,.022,.0068),vec3(.62,.52,.36),.45);`,
  // snowflake moray: cream, black starbursts in rows, yellow flecks inside them
  snowflake: `float a=atan(vL.z,vL.y);vec2 q=vec2(vL.x*21.,abs(a)*1.35);float b=.62*vnoise(q)+.26*vnoise(vec2(vL.x*78.,abs(a)*5.))+.12*vnoise(vec2(vL.x*190.,abs(a)*12.));float s=ink(-.50,-b)*smoothstep(.495,.43,vL.x);
    base=mix(vec3(.66,.63,.52),vec3(.018,.016,.016),s);vec3 c=cells(vL*52.);base=mix(base,vec3(.72,.44,.02),ink(.17+.12*c.z,c.x)*s*step(.35,c.z));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.456,.009,.027,.0068),vec3(.80,.52,.03),.42);`,
  cuttle: `vec3 c=cells(vL*74.);float bars=smoothstep(.35,.65,vnoise(vec2(vL.x*24.+vnoise(vL.xz*9.)*3.,vL.z*7.)))*smoothstep(.02,.10,vL.y)*step(vL.x,.14);
    base=mix(vec3(.46,.33,.20),vec3(.20,.105,.050),.35*fbm(vL.xz*14.)+.65*bars);base=mix(base,vec3(.62,.56,.46),smoothstep(-.02,-.07,vL.y));base=mix(base,vec3(.085,.034,.016),ink(.20+.16*c.z,c.x)*.62);base=mix(base,vec3(.70,.66,.56),ink(.0055,abs(abs(vL.z)-.205))*step(vL.x,.05)*.7);
    {vec3 e=vec3(vL.xy,abs(vL.z))-vec3(.194,.117,.143);float d=length(e)/.029;vec2 q=e.xy/.029;vec3 i=mix(vec3(.16,.125,.050),vec3(.060,.075,.050),q.y*.5+.5);i=mix(i,vec3(.55,.50,.38),ink(.055,abs(q.y+.10+.22*cos(q.x*6.6)-.17)));i=mix(i,vec3(.003),ink(.13,abs(q.y+.10+.22*cos(q.x*6.6)))*ink(.74,abs(q.x)));base=mix(base,i,ink(.99,d));base*=1.-.5*ink(.10,abs(d-1.05));}`,
  squid: `vec3 c=cells(vL*82.);float back=smoothstep(-.02,.05,vL.y);base=mix(vec3(.52,.50,.47),vec3(.40,.33,.27),back);base=mix(base,vec3(.16,.34,.36),.35*smoothstep(.45,.7,vnoise(vL.xz*13.)));base=mix(base,vec3(.115,.045,.026),ink(.13+.25*c.z,c.x)*mix(.35,.85,back));
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.167,.018,.074,.036),vec3(.42,.55,.50),.46);`,
  nautilus: `vec2 q=vL.xy-vec2(-.165,.0);float l=length(q),a=atan(q.y,q.x);if(vL.x<.135-.30*max(-vL.y,0.)&&l<.37){float w=sin(a*17.+l*16.+2.6*vnoise(vec2(a*3.4,l*17.)));float on=smoothstep(-.12,.35,q.y+.55*max(-q.x,0.)+.10*vnoise(vL.xy*9.));
    base=mix(vec3(.74,.70,.60),vec3(.33,.085,.020),ink(-mix(.98,.12,on),-w)*step(.02,on));base=mix(base,vec3(.05,.03,.02),smoothstep(.055,.03,l));base*=.94+.12*sin(a*150.+l*60.)*.4;}
    else if(vL.y<.055){base=mix(base,vec3(.72,.67,.57),.75*ink(-.05,-distance(vec3(vL.xy,abs(vL.z)),vec3(.170,.004,.169))));}else{vec3 c=cells(vL*30.);base=mix(vec3(.30,.105,.032),vec3(.66,.58,.46),ink(.20+.14*c.z,c.x));}`,
  sunfish: `float m=fbm(vL.xy*11.+3.*vnoise(vL.xy*5.));base=mix(vec3(.155,.165,.170),vec3(.31,.32,.31),smoothstep(.25,.80,m));base=mix(base,vec3(.50,.50,.47),smoothstep(-.12,-.26,vL.y)*.6);base*=.86+.28*vnoise(vL.xy*95.);if(vC.r<.24&&vC.b<.24)base=vec3(.012);
    base=eyeOf(base,vec3(vL.xy,abs(vL.z)),vec4(.428,.021,.075,.021),vec3(.24,.22,.17),.55);`,
  // moon jelly: clear as glass, with four milky horseshoes and fine canals running to the rim
  moon: `float l=length(vL.xz),a=atan(vL.z,vL.x);vec2 h=abs(vL.xz);h=h.x>h.y?h:h.yx;float bell=smoothstep(.02,.09,vL.y);float ring=distance(h,vec2(.165,0.));
    float gonad=smoothstep(.024,.008,abs(ring-.078))*smoothstep(-.085,-.045,.165-h.x+.02)*bell;float canal=smoothstep(.10,.02,abs(fract(a*7.64+.5*vnoise(vec2(a*4.,l*9.)))-.5))*smoothstep(.2,.3,l)*bell;float rim=pow(1.-abs(dot(n,v)),2.);
    base=mix(vec3(.62,.74,.86),vec3(.86,.62,.74),gonad);alpha=clamp(.07+.60*rim*bell+.62*gonad+.16*canal+.30*smoothstep(.455,.49,l)*bell+(1.-bell)*(.10+.30*rim),0.,.92);`
};
