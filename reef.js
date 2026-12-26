// The place: one generic Indo-Pacific reef, 130 m across, built the same way every visit.
const WORLD = 130;
const rnd = (s => () => {s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(20);
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(h2(i,j),h2(i+1,j),f),mix(h2(i,j+1),h2(i+1,j+1),f),g)};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+5,y*2.1)*.27+vn(x*4.3,y*4.3+9)*.15+vn(x*8.7,y*8.7)*.08;

// Coral heads standing on the sand: x, z, radius, height
const HEADS=[[-7,3,3.4,5.2],[8.5,1,2.6,3.8],[2,11,4,5.6],[-16,12,4.6,7],[17,13,4.2,6.5],[-4,22,3.2,4.6],[11,24,4.4,6.8],[-24,24,5,7.5],[27,25,4.6,7],[-12,33,4.4,6.5],[4,36,4.8,7],[22,38,4,5.5],[-32,8,3.6,5],[33,8,3.8,5.5],[-1,-1.5,1.3,1.5],[5,5.5,1.2,1.4],[-11,16.5,1.4,1.7],[13,8,1.1,1.2],[-20,3,1.5,2]];
// Pinnacles: towers of rock rising out of deeper water to the west
const TOWERS=[[-38,-3,4.6,19],[-44,13,5,24],[-33,17,3.6,13],[-49,1,4,20],[-41,24,3.4,15]];

// Two ways down besides the drop-off: a canyon that cuts through the coral heads, and a blue hole in the sand
const HOLE=[-34,35,7.6,-44], canyonX=z=>z<14?24:z<26?mix(24,19,smooth(14,26,z)):mix(19,13,smooth(26,44,z));

const MOUNDS=HEADS.concat(TOWERS);

// Height of the bottom, and how much of it is rock (1) or sand (0)
function bed(x,z){
  // spurs of reef with sand grooves running up between them
  const spur=Math.sin(x*.27+Math.sin(x*.09)*2+vn(x*.1,z*.05)*2);
  const front=-9+spur*4.2+(fbm(x*.08+3,z*.08)-.5)*7;
  const t=smooth(front+7,front-17,z);
  let y=-13.6-smooth(0,34,z)*6.5-smooth(34,62,z)*12-smooth(44,59,z)*44+(vn(x*.06,z*.06)-.5)*1.6+(vn(x*.22,z*.22)-.5)*.35;
  // the reef is an island: the sand falls away on every side but the shallow one, and each side is its own dive
  const bend=(vn(z*.13,4)-.5)*7,off=smooth(-20,2,z),W=-x+bend,E=x+bend;
  const west=smooth(19,42,W)*(1-.85*smooth(24,31,z)*smooth(-46,-41,x))*off, e1=smooth(27.5,31,E)*smooth(4,12,Math.abs(x-canyonX(z))), e2=smooth(36,39.5,E), e3=smooth(44,49,E);
  y-=west*17+smooth(47,58,W)*30*off;y-=(e1*6.5+e2*8+e3*13+smooth(51,60,E)*30)*off;
  const step=4*Math.max(e1*(1-e1),e2*(1-e2),e3*(1-e3))*off, knoll=smooth(27,31,E)*off*smooth(.5,.62,fbm(x*.17+20,z*.17));y+=knoll*2.4*(.5+vn(x*.5,z*.5))+4*step*(fbm(x*.35,z*.35)-.45);
  const top=-2.7+(fbm(x*.13,z*.13)-.5)*2.6;
  y=mix(y,top,Math.pow(t,.8));let rock=smooth(.02,.09,t);
  const groove=smooth(-.45,-.9,spur)*smooth(-40,-22,z);y-=groove*t*3.2;rock*=1-groove*.95;rock=Math.max(rock,smooth(.08,.25,step),smooth(.1,.45,knoll),smooth(49,53,W)*off,smooth(52,55,E)*off);
  for(const[a,b,r,h]of MOUNDS){const D=Math.hypot(x-a,z-b);if(D>r*2.2)continue;const X=(x-a)/(D+.3),Z=(z-b)/(D+.3),wob=1+(vn(X*1.3+a+9,Z*1.3+b)-.5)*.8+(vn(X*3.1+a,Z*3.1+b+9)-.5)*.35,d=D/(r*wob);if(d<1.5){const q=d/1.25,s=q<1?Math.pow(1-Math.pow(q,2.6),1.15):0;y+=s*h*(.70+.55*vn(x*.55+b,z*.55+a));rock=Math.max(rock,smooth(1.42,1.2,d))}}
  const cut=smooth(3.9+vn(z*.35,3)*1.6,1.9,Math.abs(x-canyonX(z)-(vn(z*.2,8)-.5)*3))*smooth(1,16,z)*smooth(52,45,z);
  if(cut>0){y-=cut*(8+smooth(10,40,z)*7);if(cut>.04&&cut<.93)rock=1}
  const hd=Math.hypot(x-HOLE[0],z-HOLE[1])*(1+(vn(x*.4,z*.4)-.5)*.22);
  if(hd<HOLE[2]+1.6){const q=smooth(HOLE[2],HOLE[2]-2.2,hd);y=mix(y,HOLE[3]+(vn(x*.5,z*.5)-.5)*1.2,q);if(q<.95)rock=1}
  const wall=smooth(43,47,z);rock=Math.max(rock,wall);y+=wall*(fbm(x*.3,z*.3)-.5)*5;                       // the reef ends at a drop-off
  y+=rock*((fbm(x*.6,z*.6)-.5)*1.5+(fbm(x*1.7+8,z*1.7)-.5)*.75);
  return[Math.min(y,-1.5),rock];
}
const ground=(x,z)=>bed(x,z)[0];
function slope(x,z,e=.35){const a=ground(x-e,z)-ground(x+e,z),b=ground(x,z-e)-ground(x,z+e);return new THREE.Vector3(a,2*e,b).normalize()}

// What grows where: depth range, how many tries, size in metres, how flat the ground must be, what it sits on
const GROWS={
  table:    {d:[2,22],  n:330,s:[.9,2.3], up:.6, flat:.55,c:['#7d6340/#d8c79a','#5f7350/#c4d8a4','#7a5a66/#d9bccb','#86684e/#c9b6e6']},
  staghorn: {d:[2,24],  n:760,s:[.6,1.3], up:.7, flat:.45,c:['#a8742f/#f2dcae','#74748a/#e2e6ff','#7c5636/#ecd6b4','#806478/#e6d6ea']},
  acropora: {d:[2,14],  n:420,s:[.45,1],  up:.6, flat:.35,c:['#84707f/#e6dcee','#6d8a54/#e4f2b4','#a8625e/#f7d0d4','#927648/#f0e2b4']},
  millepora:{d:[2,12],  n:420,s:[.35,.8], up:.4, flat:.3, c:['#b4553c/#ffc39c','#6e8c4a/#ffb4c4','#7c5a78/#dcc0dc','#a8505f/#ffc6b6']},
  cauliflower:{d:[2,18],n:520,s:[.25,.55],up:.3, flat:.2, c:['#b8647a/#ffc4cf','#8a6440/#e6cc9c','#7d8240/#e4e2a0','#a05c86/#f0bce0']},
  finger:   {d:[2,16],  n:380,s:[.35,.9], up:.5, flat:.25,c:['#94703f/#b6b4ec','#8a5a62/#f4c6d0','#6b7a56/#dce8b4','#7e6888/#dccfee']},
  nest:     {d:[4,18],  n:180,s:[.3,.55], up:.5, flat:.2, c:['#c06a80/#ffd0d8','#b89440/#fbecb0','#9c5f94/#f2c4ee']},
  honeycomb:{d:[3,32],  n:420,s:[.3,1.1], up:.15,flat:.1, c:['#86592f/#6fb06a','#8c7438/#c9d67a','#7a4a52/#7cc0a4']},
  maze:     {d:[3,32],  n:520,s:[.4,1.6], up:.2, flat:.15,c:['#9a6f38/#5f9a62','#8a5f56/#a4c8b8','#77703c/#b4ac68']},
  crust:    {d:[3,34],  n:520,s:[.5,1.5], up:0,  flat:0,  c:['#8c6672/#cfb0b8','#a85c3c/#f0a878','#5f7a52/#b4d09c','#9c5068/#eca4b4']},
  leather:  {d:[4,30],  n:300,s:[.35,.9], up:.6, flat:.25,c:['#e6dcc4','#c8bc8c','#d8c8c0']},
  whorl:    {d:[7,32],  n:360,s:[.5,1.4], up:.4, flat:.2, c:['#8a5836/#f0d4b0','#74604c/#dccab0','#5f7c50/#d4e8b0']},
  scroll:   {d:[5,34],  n:380,s:[.5,1.5], up:.4, flat:.2, c:['#a8604c/#f8c8b0','#6a8c58/#d8f0b8','#a07c34/#f4e09c']},
  mushroom: {d:[4,20],  n:160,s:[.14,.25],up:.2, flat:.7, c:['#c8b490','#a8b088']},
  clam:     {d:[2,12],  n:90, s:[.16,.32],up:.2, flat:.5, c:['#ffffff','#90e0d0']},
  fan:      {d:[9,44],  n:420,s:[.6,1.7], up:.9, flat:0,  c:['#c8604a','#a05a86','#d09040']},
  barrel:   {d:[8,44],  n:150,s:[.45,1.1],up:.9, flat:.3, c:['#c8a090','#a87c6c']},
  rock:     {d:[2,32],  n:260,s:[.4,1.7], up:.2, flat:0,  c:['#c8a898','#a89a80','#b090a0']},
  ledge:    {d:[4,32],  n:110,s:[1.2,3.4],up:.3, flat:0,  c:['#b89a88','#a0907a']},
  urchin:   {d:[2,16],  n:140,s:[.28,.45],up:0,  flat:0,  c:['#8a8090']},
  star:     {d:[2,26],  n:70, s:[.14,.24],up:0,  flat:.3, c:['#ffffff','#ffb090']},
  rubble:   {d:[2,30],  n:620,s:[.18,.55],up:0,  flat:.55,sand:1,c:['#d8cdb8','#b8a898','#c0a8a8']},
  cucumber: {d:[6,26],  n:26, s:[.35,.55],up:0,  flat:.8, sand:2,c:['#ffffff']},
  bubble:   {d:[6,24],  n:60, s:[.18,.4], up:.3, flat:.2, c:['#ffffff','#d8f0d0']},
  flowerpot:{d:[4,20],  n:70, s:[.25,.6], up:.3, flat:.3, c:['#ffffff','#b8c890','#c8b0a0']},
  hammer:   {d:[6,24],  n:60, s:[.25,.55],up:.3, flat:.2, c:['#ffffff','#d0c890']},
  xenia:    {d:[3,18],  n:80, s:[.25,.5], up:.3, flat:.35,c:['#ffffff','#e0d0c0']},
  suncoral: {d:[7,44],  n:200,s:[.16,.38],up:.1, flat:0,  wall:.55,c:['#ffffff']},      // lives off food, not light, so it can hang in the shade
  pencil:   {d:[2,12],  n:26, s:[.16,.24],up:0,  flat:0,  c:['#ffffff','#e0b0a0']}
};
const COL={};const col=h=>COL[h]||(COL[h]=new THREE.Color(h).convertSRGBToLinear());
// a scanned coral wears two colours, flesh/tips (flesh/mouths on the domes); the second travels to the shader inside one number
const packed=c=>{const h=c.clone().convertLinearToSRGB(),b=x=>Math.round(clamp(x,0,1)*255);return b(h.r)*65536+b(h.g)*256+b(h.b)};

const GRID=few=>few?.5:.34;
// height of the bottom as it is drawn, for things too small to forgive a few centimetres
function onBed(x,z,t){const u=(x+WORLD/2)/t,v=(z+WORLD/2)/t,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,at=(i,j)=>ground(i*t-WORLD/2,j*t-WORLD/2),b=at(i+1,j),c=at(i,j+1);
  if(f+g<1){const a=at(i,j);return a+(b-a)*f+(c-a)*g}const d=at(i+1,j+1);return d+(c-d)*(1-f)+(b-d)*(1-g)}

const LEDGY=['whorl','scroll','maze','honeycomb','staghorn','finger','leather'],PLATES=['table','staghorn','acropora','whorl','scroll','millepora'],SOFT=['fan','leather','xenia','suncoral','barrel'];
function plantReef(few){
  const all={},feet=[],up=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),yaw=new THREE.Quaternion(),M=new THREE.Matrix4();
  let roll=rnd;const add=(id,x,z,s,sink=.06)=>{const rnd=roll;
    const g=GROWS[id],e=Math.max(.3,s*.3),n=slope(x,z,Math.max(.25,s*.35)),y0=Math.min(ground(x,z),(ground(x+e,z)+ground(x-e,z)+ground(x,z+e)+ground(x,z-e))/4+.05),y=s<.09?onBed(x,z,GRID(few)):y0;   // sits into a peak, never above it
    q.setFromUnitVectors(up,n.clone().lerp(up,g.up).normalize());
    yaw.setFromAxisAngle(up,id=='fan'?.35+(rnd()-.5)*.7:rnd()*6.283);q.multiply(yaw);
    const k=[1,.85+rnd()*.35,1],p=new THREE.Vector3(x,y-s*sink,z);
    const [t,tip]=g.c[rnd()*g.c.length|0].split('/').map(col),b=.8+rnd()*.4;
    const own=new Float32Array([t.r*b,t.g*b,t.b*b,tip?packed(tip):rnd()*6.28]);if(tip)rnd();
    (all[id]=all[id]||[]).push({p,s,own,m:new THREE.Matrix4().compose(p,q.clone(),new THREE.Vector3(s*k[0],s*k[1],s*k[2])),r:s*.75});
    feet.push([x,z,s*(id=='table'?.62:id=='fan'?.22:.52),id=='rubble'||id=='star'?.45:.85,tip?t.clone().lerp(tip,.3):null]);
  };
  const deepWall=()=>{const k=rnd(),a=rnd()*6.283;if(k<.2){const r=HOLE[2]-2.4+rnd()*3;return[HOLE[0]+Math.cos(a)*r,HOLE[1]+Math.sin(a)*r]}   // round the blue hole
    if(k<.42){const z=4+rnd()*40;return[canyonX(z)+(rnd()<.5?-1:1)*(1.6+rnd()*3),z]}if(k<.62)return[(rnd()<.35?29.5:rnd()<.55?38:46.5)+(rnd()-.5)*6,-6+rnd()*48];if(k<.8){const t=TOWERS[rnd()*TOWERS.length|0],r=t[2]*(.5+rnd()*1.3);return[t[0]+Math.cos(a)*r,t[1]+Math.sin(a)*r]}return[(rnd()-.5)*80,44+rnd()*13]};
  // colonies of one kind settle near each other
  for(const id in GROWS){const g=GROWS[id];let made=0,cx=0,cz=0;
    for(let i=0;i<g.n*16&&made<g.n*1.7;i++){
      if(i%5==0||!cx){cx=(rnd()-.5)*104;cz=rnd()<.62?-30+rnd()*32:rnd()*48;if(rnd()<.5){const h=MOUNDS[rnd()*MOUNDS.length|0];cx=h[0]+(rnd()-.5)*h[2]*2;cz=h[1]+(rnd()-.5)*h[2]*2}if(g.d[1]>29&&rnd()<.4)[cx,cz]=deepWall();if(LEDGY.includes(id)&&rnd()<.45){cx=(rnd()<.4?30:rnd()<.6?38:46)+(rnd()-.5)*4;cz=-4+rnd()*46}}
      const x=cx+(rnd()+rnd()-1)*3,z=cz+(rnd()+rnd()-1)*3,[y,rock]=bed(x,z),d=-y;
      if(d<g.d[0]||d>g.d[1])continue;
      if(g.sand?(rock>(g.sand==1?.5:.05)||(g.sand==1&&bed(x+.9,z+.6)[1]<.03&&bed(x-.9,z-.7)[1]<.03&&rnd()<.88)):rock<.55)continue;
      if(x<-25&&PLATES.includes(id)&&rnd()<.75||x>27&&SOFT.includes(id)&&rnd()<.75)continue;       // soft corals and fans own the pinnacles, plates and branches the terraces
      const st=slope(x,z).y;if(st<g.flat||st>(g.wall||1))continue;
      const s=mix(g.s[0],g.s[1],Math.pow(rnd(),1.7));add(id,x,z,s,id=='rock'?.3:id=='ledge'?.22:id=='crust'?.03:id=='rubble'?.05:id=='star'||id=='urchin'?-.02:.07);made++;
    }}
  // carpet of small growth between the big colonies
  const tiny=['cauliflower','finger','crust','leather','honeycomb','millepora','acropora','nest','maze'];
  for(let i=0;i<(few?11000:19000);i++){let x=(rnd()-.5)*100,z=-28+rnd()*30;if(i%5>2){x=(rnd()<.4?30:rnd()<.6?38:46)+(rnd()-.5)*8;z=-4+rnd()*46}if(i%5<2){const h=HEADS[rnd()*HEADS.length|0];x=h[0]+(rnd()-.5)*h[2]*2.4;z=h[1]+(rnd()-.5)*h[2]*2.4}
    const[y,rock]=bed(x,z);if(rock<.6||-y>(x>27?40:25))continue;
    const n=slope(x,z).y,k=Math.min(5,1/n);                                                    // walls have more surface than a map shows
    for(let j=0;j<k;j++){const e=j?.5:0,X=x+(rnd()-.5)*e,Z=z+(rnd()-.5)*e;add(tiny[rnd()*tiny.length|0],X,Z,.11+Math.pow(rnd(),2)*(n<.6?.5:.3),.1)}}
  for(let i=0;i<(few?4200:8600);i++){const[x,z]=deepWall();if(-ground(x,z)<46)add(['crust','cauliflower','leather','finger','suncoral','maze'][rnd()*6|0],x,z,.16+Math.pow(rnd(),2)*.75,.1)}   // life on the drop-off
  // anemones the clownfish live in
  const bare=[];                        // room kept free around the animals that sit still
  const host=(id,spots,s)=>{const out=[];for(const[hx,hz]of spots){let best=null;for(let i=0;i<60;i++){const x=hx+(rnd()-.5)*4,z=hz+(rnd()-.5)*4,n=slope(x,z).y,y=ground(x,z);const v=n*3+y*.25;if(bed(x,z)[1]>.8&&(!best||v>best[2]))best=[x,z,v]}
    if(best){GROWS[id]=GROWS[id]||{up:.5,c:['#ffffff']};add(id,best[0],best[1],s,.08);bare.push([best[0],best[1],s*.6]);out.push(new THREE.Vector3(best[0],ground(best[0],best[1]),best[1]))}}return out};
  const nemo=host('anemone',[[-7,3],[8.5,1],[2,11]],.62), nemo2=host('bubbletip',[[-11,16.5],[17,13],[-1,-1.5]],.42), nemo3=host('anemone',[[-16,12],[11,24]],.6), nemo4=host('bubbletip',[[-4,22],[-24,24]],.45);
  // holes in the rock for moray eels, each with a cleaner shrimp at the door
  const dens=[];GROWS.shrimp={up:0,c:['#ffffff']};
  for(const[hx,hz]of[[-7,3],[2,11],[-16,12],[11,24],[17,13],[-24,24],[27,25],[22,38]]){let best=null;for(let i=0;i<160;i++){const x=hx+(rnd()-.5)*10,z=hz+(rnd()-.5)*10,n=slope(x,z,.5);if(bed(x,z)[1]<.95)continue;const v=-Math.abs(n.y-.45);if(!best||v>best.v)best={x,z,n,v}}
    if(best){const{x,z,n}=best,h=Math.hypot(n.x,n.z)||1;bare.push([x+n.x/h*.15,z+n.z/h*.15,.3]);dens.push({p:new THREE.Vector3(x,onBed(x,z,GRID(few))+.04,z),f:new THREE.Vector3(n.x/h,.16,n.z/h).normalize()});add('shrimp',x+n.z/h*.2+n.x*.1,z-n.x/h*.2+n.z*.1,.07,0)}}
  GROWS.slug={up:0,c:['#ffffff']};for(let i=0,k=0;i<4000&&k<26;i++){const h=HEADS[i%HEADS.length],x=h[0]+(rnd()-.5)*h[2]*2.2,z=h[1]+(rnd()-.5)*h[2]*2.2;if(bed(x,z)[1]>.9&&slope(x,z).y>.35){add('slug',x,z,.03+rnd()*.01,0);bare.push([x,z,.05]);k++}}
  // a level patch of deeper sand where a pufferfish draws his circle
  let circle=null;for(let i=0;i<2600;i++){const x=(rnd()-.5)*60,z=16+rnd()*24,y=ground(x,z);if(y>-17||y<-25)continue;let m=0;for(let a=0;a<8;a++)m=Math.max(m,bed(x+Math.cos(a*.785)*2,z+Math.sin(a*.785)*2)[1],Math.abs(ground(x+Math.cos(a*.785)*1.2,z+Math.sin(a*.785)*1.2)-y));if(!circle||m<circle.m)circle={x,z,m}}
  bare.push([circle.x,circle.z,1.5]);
  // thickets: on a healthy reef top there is hardly any bare rock. One kind to a patch, patches side by side. (Its own dice, so nothing else moves.)
  {let n=0;roll=()=>h2(++n,7717);const kinds=['staghorn','millepora','cauliflower','acropora','table','finger','millepora','staghorn','honeycomb','nest','crust','maze'];
  for(let i=0,made=0;i<9000&&made<(few?420:640);i++){const h=HEADS[roll()*HEADS.length|0],top=roll()<.55,cx=top?h[0]+(roll()-.5)*h[2]*2:(roll()-.5)*80,cz=top?h[1]+(roll()-.5)*h[2]*2:-28+roll()*30,id=kinds[roll()*kinds.length|0],g=GROWS[id],d=-ground(cx,cz);if(d>15||bed(cx,cz)[1]<.8)continue;made++;
    for(let k=0,m=4+roll()*6;k<m;k++){const a=roll()*6.283,q=Math.sqrt(roll())*1.15,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q,s=mix(g.s[0]*.55,g.s[1]*.8,Math.pow(roll(),1.6));if(bed(x,z)[1]>.7&&slope(x,z).y>.3)add(id,x,z,s,.08)}}roll=rnd}
  for(const id in all)if(!['anemone','bubbletip','shrimp','slug'].includes(id))all[id]=all[id].filter(o=>bare.every(([x,z,r])=>Math.hypot(o.p.x-x,o.p.z-z)>r+o.s*.45));
  // a patch of open sand for the garden eels
  let sand=null;for(let i=0;i<900;i++){const x=(rnd()-.5)*50,z=6+rnd()*26,y=ground(x,z);if(y>-14.5||y<-21)continue;let m=0;for(let a=0;a<8;a++)m=Math.max(m,bed(x+Math.cos(a*.785)*2.6,z+Math.sin(a*.785)*2.6)[1]);const v=-m*20-Math.hypot(x-4,z-17)*.1;if(!sand||v>sand.v)sand={x,z,v}}
  return{all,feet,nemo,nemo2,nemo3,nemo4,dens,sand,circle};
}

function buildBed(step){
  const N=Math.round(WORLD/step),C=10,P=(N+1)*(N+1),H=new Float32Array(P),K=new Float32Array(P),out=[];
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const[y,k]=bed(i*step-WORLD/2,j*step-WORLD/2);H[i+j*(N+1)]=y;K[i+j*(N+1)]=k}
  const at=(i,j)=>H[clamp(i,0,N)+clamp(j,0,N)*(N+1)],n=N/C;
  for(let cz=0;cz<C;cz++)for(let cx=0;cx<C;cx++){
    const i0=Math.round(cx*n),i1=Math.round((cx+1)*n),j0=Math.round(cz*n),j1=Math.round((cz+1)*n),w=i1-i0+1,pos=[],nor=[],kind=[],idx=[];
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const y=at(i,j);pos.push(i*step-WORLD/2,y,j*step-WORLD/2);const a=at(i-1,j)-at(i+1,j),b=at(i,j-1)-at(i,j+1),l=Math.hypot(a,2*step,b);nor.push(a/l,2*step/l,b/l);
      let o=0;for(const r of[2,5])o+=Math.max(0,(at(i-r,j)+at(i+r,j)+at(i,j-r)+at(i,j+r))/4-y)/(r*step);   // hollows get less light
      kind.push(K[i+j*(N+1)],clamp(1-o*.75,.25,1));
      if(i<i1&&j<j1){const v=(i-i0)+(j-j0)*w;idx.push(v,v+w,v+1,v+1,v+w,v+w+1)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(kind,2));g.setIndex(idx);out.push(g)}
  return out;
}
// Soft contact shade under everything that sits on the bottom
function footprints(feet,size){
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),k=size/WORLD;x.fillStyle='#000';x.fillRect(0,0,size,size);
  for(const[a,b,r,s]of feet){const X=(a+WORLD/2)*k,Y=(b+WORLD/2)*k,R=Math.max(r*k*1.35,1.5),g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(255,255,255,${s})`);g.addColorStop(.55,`rgba(255,255,255,${s*.6})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,2*R,2*R)}
  const t=new THREE.CanvasTexture(c);t.flipY=false;return t;
}
// The same reef from far off: every coral's colour laid on the ground, for eyes too distant to see its shape
function farColours(feet,size){
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),k=size/WORLD;x.fillStyle='rgba(120,100,80,0.004)';x.fillRect(0,0,size,size);
  for(const[a,b,r,,t]of feet)if(t){const h=t.clone().convertLinearToSRGB();x.fillStyle=`rgba(${h.r*255|0},${h.g*255|0},${h.b*255|0},.85)`;x.beginPath();x.arc((a+WORLD/2)*k,(b+WORLD/2)*k,Math.max(r*k*1.15,1),0,7);x.fill()}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.premultiplyAlpha=true;return t;
}
