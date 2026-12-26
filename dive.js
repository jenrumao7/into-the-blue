// The diver: what they see, how they move, and what the animals do about it.
(async()=>{
const $=id=>document.getElementById(id), V=(x,y,z)=>new THREE.Vector3(x,y,z);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, small=innerWidth<600||matchMedia('(pointer:coarse)').matches;
const sea=$('sea'), fail=t=>{const p=document.createElement('p');p.className='nogl';p.setAttribute('role','alert');p.textContent=t;document.body.append(p)};
let gl;try{gl=new THREE.WebGLRenderer({canvas:sea,antialias:!small,powerPreference:'high-performance'})}catch(e){return fail('This dive needs WebGL. Try a current browser with graphics turned on.')}
gl.autoClear=true;gl.setClearColor(0x0b5d78,1);
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(62,1,.06,140);cam.rotation.order='YXZ';

// ---------- loading
// a busy server may refuse a file for a moment: ask again, a little later each time, before giving up
const again=async(f,k=0)=>{try{return await f()}catch(e){if(k>3)throw e;await new Promise(r=>setTimeout(r,500*2**k));return again(f,k+1)}};
let life;try{
  let n=0;const get=async f=>{const r=await fetch(f);if(!r.ok)throw 0;const rd=r.body.getReader(),bits=[];let mine=0;
    for(;;){const{done,value}=await rd.read().catch(e=>{n-=mine;throw e});if(done)break;bits.push(value);n+=value.length;mine+=value.length;$('fill').style.strokeDashoffset=100-Math.min(80,n/134e5*80)}return JSON.parse(await new Blob(bits).text())};
  life=(await Promise.all(['life.json','more.json','coral.json'].map(f=>again(()=>get(f))))).flat();
}catch(e){return fail('The reef did not load. Check your connection and reload the page.')}
const loader=new THREE.TextureLoader(), pic=(f,rep=true)=>again(()=>new Promise((ok,no)=>loader.load(f,t=>{t.flipY=false;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=small?4:8;ok(t)},0,no)));
const scans=life.filter(r=>r.scan).map(r=>r.id);
const files=['caustics.webp','sand.webp','sand-n.webp','rock.webp','rock-n.webp',...scans.map(i=>'c-'+i+'.webp')];let tex;
try{tex=await Promise.all(files.map(f=>pic(f)))}catch(e){return fail('The reef did not load. Check your connection and reload the page.')}
$('fill').style.strokeDashoffset=8;await new Promise(r=>setTimeout(r,30));

// ---------- shared light
const sunDir=V(.34,1,.36).normalize(), SH=small?1024:2048;
const U={uT:{value:0},uDepth:{value:3},uTorch:{value:V(0,0,0)},uLamp:{value:V(0,0,0)},uAim:{value:V(0,0,-1)},uZoom:{value:1},uShadowOn:{value:0},uSun:{value:sunDir},uGain:{value:V(1,1,1)},uEye:{value:V(0,0,0)},uCaus:{value:tex[0]},uShadow:{value:null},uShadowM:{value:new THREE.Matrix4()},uDeep:{value:0},uDay:{value:1},uRain:{value:0},uMurk:{value:0},uFluo:{value:0},uFlow:{value:V(0,0,0)},KV:{value:V(...KV)}};
const defs={SHADOW:SH.toFixed(1),TAPS:small?5:10,HAZE:small?4:8,SHAFTS:small?6:14,WORLD:WORLD.toFixed(1)};
const mat=(v,f,d={},u={},o={})=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:WATER+f,defines:{...defs,...d},extensions:{derivatives:true},uniforms:{...U,...u},...o});

// ---------- bottom
const {all,feet,nemo,nemo2,nemo3,nemo4,dens,sand,circle}=plantReef(small);
const bedMat=mat(BED_V,ROCK+BED_F,{},{uSand:{value:tex[1]},uSandN:{value:tex[2]},uRock:{value:tex[3]},uRockN:{value:tex[4]},uFoot:{value:footprints(feet,small?1024:2048)},uFar:{value:farColours(feet,small?1024:2048)}});
const beds=buildBed(GRID(small)).map(g=>{const m=new THREE.Mesh(g,bedMat);scene.add(m);return m});
// a quick copy of the ground for swimming over
const FN=260,FS=WORLD/FN,FH=new Float32Array((FN+1)**2);for(let j=0;j<=FN;j++)for(let i=0;i<=FN;i++)FH[i+j*(FN+1)]=ground(i*FS-WORLD/2,j*FS-WORLD/2);
const floorAt=(x,z)=>{x=clamp((x+WORLD/2)/FS,0,FN-.01);z=clamp((z+WORLD/2)/FS,0,FN-.01);const i=x|0,j=z|0,f=x-i,g=z-j,k=i+j*(FN+1);return mix(mix(FH[k],FH[k+1],f),mix(FH[k+FN+1],FH[k+FN+2],f),g)};

// which way leads deeper, from anywhere: walk back from the deep edge, counting climbs as hard work
const WN=52,WS=2,wy=new Float32Array(WN*WN),wd=new Float32Array(WN*WN).fill(1e9),wx=i=>(i%WN-WN/2)*WS,wz=i=>((i/WN|0)-WN/2)*WS+10;
for(let i=0;i<WN*WN;i++){wy[i]=floorAt(wx(i),wz(i));if(Math.hypot(wx(i),wz(i)-10)>49)wy[i]=99;else if(wy[i]<-41.5)wd[i]=0}
for(let on=1,n=0;on&&n<90;n++){on=0;for(let q=0;q<WN*WN;q++){const i=n%2?WN*WN-1-q:q,x=i%WN,z=i/WN|0;if(wy[i]>9||!wd[i]||x<1||z<1||x>WN-2||z>WN-2)continue;for(const j of[i-1,i+1,i-WN,i+WN,i-WN-1,i-WN+1,i+WN-1,i+WN+1]){const c=wd[j]+(Math.abs(i-j)%WN==1&&Math.abs(i-j)<2||Math.abs(i-j)==WN?WS:WS*1.41)+Math.max(0,wy[j]-wy[i])*5;if(c<wd[i]-.01){wd[i]=c;on=1}}}}
const deeper=(x,z,out)=>{let i=clamp(Math.round(x/WS+WN/2),1,WN-2)+clamp(Math.round((z-10)/WS+WN/2),1,WN-2)*WN;if(wd[i]>1e8){out.set(-x,0,10-z).normalize();return true}if(!wd[i]){if(floorAt(x,z)<-42)return false;out.copy(slope(x,z,1.5)).setY(0);return out.lengthSq()>.01&&!!out.normalize()}for(let n=0;n<3;n++){let b=i;for(const j of[i-1,i+1,i-WN,i+WN,i-WN-1,i-WN+1,i+WN-1,i+WN+1])if(wd[j]<wd[b])b=j;i=b}out.set(wx(i)-x,0,wz(i)-z);return out.lengthSq()>.01&&!!out.normalize()};

// ---------- open water all around
const sky=new THREE.Mesh(new THREE.IcosahedronGeometry(1,4),mat(SKY_V,SKY_F,{},{},{side:THREE.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=9;scene.add(sky);

// ---------- models
const raw=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const shape={};for(const r of life){
  const q=raw(r.p,Int16Array),p=new Float32Array(q.length);for(let i=0;i<q.length;i++)p[i]=q[i]/32767*r.size;
  const A={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(raw(r.n,Int8Array),3,true),tint:new THREE.BufferAttribute(raw(r.c,Uint8Array),4,true)};
  if(r.uv)A.uv=new THREE.BufferAttribute(raw(r.uv,Uint16Array),2,true);
  const make=ix=>{const h=new THREE.BufferGeometry();for(const k in A)h.setAttribute(k,A[k]);h.setIndex(new THREE.BufferAttribute(raw(ix,Uint16Array),1));return h};
  shape[r.id]={near:make(r.near),mid:r.mid&&make(r.mid),far:make(r.far),dot:r.dot&&make(r.dot),h:r.h,tex:r.tex,kind:r.kind};
}
life=null;
const skins={};try{await Promise.all(Object.keys(shape).filter(id=>shape[id].tex&&shape[id].kind=='swim').map(async id=>{skins[id]=await pic(shape[id].tex,false)}))}catch(e){return fail('The reef did not load. Check your connection and reload the page.')}
function crowd(geo,m,n){const g=geo.clone();const own=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);own.setUsage(THREE.DynamicDrawUsage);g.setAttribute('own',own);const x=new THREE.InstancedMesh(g,m,n);x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);x.frustumCulled=false;x.count=0;x.own=own;scene.add(x);return x}
const put=(x,m,o)=>{const i=x.count++;m.toArray(x.instanceMatrix.array,i*16);x.own.array.set(o,i*4)};
const done=x=>{x.visible=x.count>0;if(!x.count)return;x.instanceMatrix.updateRange.count=x.count*16;x.own.updateRange.count=x.count*4;x.instanceMatrix.needsUpdate=x.own.needsUpdate=true};      // send the graphics card only what is in view

// ---------- everything that grows
const plants=[];const POL={maze:0,mushroom:0,rock:0,ledge:0,fan:0,barrel:0,clam:0,urchin:0,cucumber:0,star:26,rubble:0,leather:34,honeycomb:0,bubble:0,flowerpot:0,hammer:0,xenia:0,suncoral:0,bubbletip:0,pencil:0,slug:0,shrimp:0};
for(const id in all){const sway={fan:.10,anemone:.12,leather:.035,bubbletip:.10,xenia:.07,hammer:.05,flowerpot:.05}[id],pol=POL[id]??30;
  const stone=id=='rock'||id=='ledge',d={...(stone?{ROCKY:1}:{}),WRAP:id=='anemone'||id=='leather'?'.35':'.12',...(sway&&!calm?{SWAY:sway.toFixed(3)}:{}),...(pol?{POLYPS:pol.toFixed(1)}:{}),...(!stone&&!['urchin','pencil','star','cucumber','rubble','slug','shrimp','clam','barrel'].includes(id)?{CORAL:1}:{})};
  const n=all[id].length,g=shape[id],scan=scans.indexOf(id);let m,fine,away;
  if(scan>=0){const S={SCAN:1,CORAL:1,WRAP:'.18',...(['honeycomb','maze'].includes(id)?{DOME:1}:{})},t=tex[5+scan];t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;m=mat(LIFE_V,LIFE_F,S,{},{side:THREE.DoubleSide});away=mat(LIFE_V,LIFE_F,{...S,AWAY:1},{},{side:THREE.DoubleSide});fine=mat(LIFE_V,LIFE_F,{...S,FINE:1},{uMap:{value:t}},{side:THREE.DoubleSide})}
  else m=fine=away=mat(LIFE_V,(stone?ROCK:'')+LIFE_F,d,stone?{uRock:{value:tex[3]},uRockN:{value:tex[4]}}:{},{side:THREE.DoubleSide});
  // the list is kept in 5 m squares, so a whole square behind you costs one question
  const squares=new Map();for(const o of all[id]){const k=(Math.floor(o.p.x/5)+99)*400+Math.floor(o.p.z/5)+99;let q=squares.get(k);if(!q)squares.set(k,q={p:V(0,0,0),r:0,s:0,list:[]});q.list.push(o);q.p.add(o.p);q.s=Math.max(q.s,o.s)}
  for(const q of squares.values()){q.p.multiplyScalar(1/q.list.length);for(const o of q.list)q.r=Math.max(q.r,o.p.distanceTo(q.p)+o.r)}
  plants.push({id,dome:['honeycomb','maze'].includes(id),list:all[id],squares:[...squares.values()],near:crowd(g.near,fine,Math.min(n,small?12:20)),mid:crowd(g.mid||g.far,['honeycomb','maze'].includes(id)?away:m,Math.min(n,small?160:320)),far:crowd(g.far,away,n),dot:crowd(g.dot,away,n)});
}
// what grows near a point, without asking all of it
const BUSH=3,bush=new Map(),bushKey=(x,z)=>(Math.floor(x/BUSH)+99)*400+Math.floor(z/BUSH)+99;
for(const s of plants)if(!['crust','rubble','mushroom','star','urchin','slug','shrimp','cucumber','pencil'].includes(s.id))for(const o of s.list){const k=bushKey(o.p.x,o.p.z);bush.has(k)||bush.set(k,[]);bush.get(k).push({p:o.p,s:o.s,id:s.id,o,y:o.p.y+o.s*shape[s.id].h*.45,r:o.s*.42})}
const around=(x,z,fn)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=bush.get(bushKey(x+i*BUSH,z+j*BUSH));if(l)l.forEach(fn)}};
const FAR=small?34:46, look=V(0,0,-1), eye=U.uEye.value, d3=V(0,0,0), w0=V(0,0,0), sM=new THREE.Matrix4(), fine=[];
const reachOf=s=>Math.min(FAR,(5+s*(small?80:110))*zoom);                                  // how far off a coral of this size is still drawn
// four shapes: a full scan at arm's length, a lighter one across the room, then two silhouettes. cone = how wide you look; -1 = everything, for shadows
function sow(cone){fine.length=0;for(const s of plants){s.near.count=s.mid.count=s.far.count=s.dot.count=0;const roomy=s.mid.instanceMatrix.count;
  for(const q of s.squares){d3.subVectors(q.p,eye);const R=d3.length();if(R-q.r>reachOf(q.s)||cone>-1&&R>q.r*1.5+2&&d3.dot(look)/R<cone-q.r/R)continue;
    for(const o of q.list){d3.subVectors(o.p,eye);const r=d3.length(),lim=reachOf(o.s);if(r>lim)continue;if(cone<0){if(o.s>.25&&r<24)put(s.far,o.m,o.own);continue}if(r>2.5+o.r&&d3.dot(look)/r<cone-o.r/r)continue;
      const e=(r-o.r*.6)/zoom;if(e<.5+o.s*(s.dome?5.5:3.2)*reach)fine.push([e/(o.s+.15),o,s]);else if(e<o.s*9*reach&&s.mid.count<roomy)put(s.mid,o.m,o.own);
      else if(r>lim*.7){const g=smooth(lim,lim*.7,r);put(s.dot,sM.copy(o.m).scale(w0.set(g,g,g)),o.own)}else put(e<o.s*24*reach?s.far:s.dot,o.m,o.own)}}}      // small things grow out of the distance, they never blink on
  fine.sort((a,b)=>a[0]-b[0]);let left=small?14:32;for(const[,o,s]of fine)if(left>0&&s.near.count<s.near.instanceMatrix.count){left--;put(s.near,o.m,o.own)}else put(s.mid.count<s.mid.instanceMatrix.count?s.mid:s.far,o.m,o.own);   // whatever fills your view gets the full scan
  for(const s of plants){done(s.near);done(s.mid);done(s.far);done(s.dot)}}

// ---------- shadows of the reef on itself, redrawn as you travel
const shT=new THREE.WebGLRenderTarget(SH,SH,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});U.uShadow.value=shT.texture;
const shC=new THREE.OrthographicCamera(-21,21,21,-21,1,90),shM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}),shAt=V(1e3,0,0);
function castShadows(){
  shAt.copy(eye);const c=V(eye.x,floorAt(eye.x,eye.z),eye.z),grain=42/SH;for(const i of[0,1]){const ax=V(0,0,0).setFromMatrixColumn(shC.matrixWorld,i),a=c.dot(ax);c.addScaledVector(ax,Math.round(a/grain)*grain-a)}   // whole texels only, or every edge would crawl
  shC.position.copy(c).addScaledVector(sunDir,45);shC.lookAt(c);shC.updateMatrixWorld();
  U.uShadowM.value.multiplyMatrices(shC.projectionMatrix,shC.matrixWorldInverse);
  const hide=[sky,snow,air,sparks,soft,eggs,...(guest?[guest.mesh]:[]),...shoals.flatMap(f=>[f.near,f.far]),...fishes.flatMap(f=>[f.near,f.far])],was=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);
  sow(-1);scene.overrideMaterial=shM;gl.setClearColor(0xffffff,1);gl.setRenderTarget(shT);gl.clear();gl.render(scene,shC);gl.setRenderTarget(null);gl.setClearColor(0x0b5d78,1);scene.overrideMaterial=null;
  hide.forEach((o,i)=>o.visible=was[i]);U.uShadowOn.value=1;sown=0;
}

// ---------- animals
// len = metres, v = usual speed, way = how they live
const KINDS={
  chromis:{n:90,len:.10,v:.25,way:'hover',homes:5,r:1.1},anthias:{n:110,len:.11,v:.3,way:'hover',homes:5,r:1.3},clown:{n:7,len:.11,v:.18,way:'hover',homes:0,r:.3},
  snapper:{n:46,len:.27,v:.35,way:'school',r:1.8,up:1.3},redtooth:{n:40,len:.27,v:.4,way:'school',r:3.2,up:4.5},trevally:{n:11,len:.85,v:1,way:'school',r:2.6,up:5},
  butterfly:{n:8,len:.19,v:.3,way:'pair'},idol:{n:7,len:.21,v:.4,way:'pair'},tang:{n:10,len:.25,v:.45,way:'pair'},emperor:{n:4,len:.36,v:.35,way:'pair'},trigger:{n:3,len:.36,v:.35,way:'pair'},cleaner:{n:6,len:.10,v:.3,way:'pair'},
  napoleon:{n:1,len:1.4,v:.5,way:'pair',up:2},lionfish:{n:3,len:.32,v:.04,way:'pair',up:.25},
  blacktip:{n:3,len:1.45,v:.85,way:'cruise',up:1.6},turtle:{n:2,len:1.05,v:.42,way:'cruise',up:2.6},manta:{n:1,len:2.4,v:.95,way:'cruise',up:6.5},ray:{n:3,len:.75,v:.3,way:'cruise',up:.12},
  damsel:{n:34,len:.06,v:.25,way:'hover',homes:1,r:.8},humbug:{n:26,len:.07,v:.2,way:'hover',homes:1,r:.5},firefish:{n:6,len:.07,v:.12,way:'hover',homes:1,r:.35},clark:{n:5,len:.11,v:.2,way:'hover',homes:0,r:.4},
  convict:{n:26,len:.17,v:.35,way:'school',r:1.5,up:.7},batfish:{n:6,len:.42,v:.35,way:'school',r:1.3,up:3.2},squid:{n:7,len:.32,v:.3,way:'school',r:1.2,up:2.2},
  threadfin:{n:6,len:.18,v:.3,way:'pair'},raccoon:{n:4,len:.17,v:.3,way:'pair'},regal:{n:3,len:.2,v:.3,way:'pair'},bicolor:{n:6,len:.13,v:.3,way:'pair'},boxfish:{n:2,len:.24,v:.2,way:'pair'},puffer:{n:2,len:.38,v:.22,way:'pair'},grouper:{n:3,len:.28,v:.12,way:'pair',up:.12},
  barracuda:{n:1,len:1.25,v:.6,way:'cruise',up:4.6},eagle:{n:1,len:2.6,v:.8,way:'cruise',up:3.4},zebra:{n:1,len:2,v:.5,way:'cruise',up:.4},
  moray:{n:4,len:1.6,v:0,way:'den'},garden:{n:small?34:56,len:.42,v:0,way:'garden'},
  // d = the depths it keeps to, on = the coral it lives in, as = whose shape it borrows
  picasso:{n:3,len:.22,v:.35,way:'pair',d:[2,7]},lemonpeel:{n:5,len:.12,v:.3,way:'pair',d:[3,20]},flame:{n:4,len:.1,v:.3,way:'pair',d:[6,40],up:.2},sailfin:{n:4,len:.3,v:.35,way:'pair',d:[2,34]},foxface:{n:4,len:.2,v:.3,way:'pair',d:[3,25]},
  sixline:{n:5,len:.07,v:.25,way:'pair',d:[2,20],up:.15},melanurus:{n:6,len:.11,v:.35,way:'pair',d:[2,15]},tusk:{n:3,len:.24,v:.3,way:'pair',d:[5,28]},copperband:{n:3,len:.17,v:.28,way:'pair',d:[2,25]},klein:{n:10,len:.13,v:.3,way:'pair',d:[8,44]},saddle:{n:2,len:.2,v:.3,way:'pair',d:[2,30]},
  naso:{n:6,len:.35,v:.45,way:'pair',d:[3,42],up:.8},blueface:{n:3,len:.35,v:.32,way:'pair',d:[8,34]},cowfish:{n:2,len:.3,v:.16,way:'pair',d:[4,40],up:.25},porcupine:{n:3,len:.36,v:.22,way:'pair',d:[3,35]},mandarin:{n:3,len:.06,v:.05,way:'pair',d:[3,17],up:.04},
  parrot:{n:8,len:.4,v:.5,way:'pair',d:[2,22]},cuttle:{n:3,len:.4,v:.14,way:'pair',d:[4,26],up:.45},giantgrouper:{n:2,len:1.9,v:.3,way:'pair',d:[20,44],up:.9},moon:{n:small?9:16,len:.3,v:0,way:'drift'},
  powder:{n:22,len:.2,v:.4,way:'school',r:1.5,up:.7,d:[2,14]},catfish:{n:small?30:60,len:.15,v:.22,way:'school',r:.42,up:.22,d:[4,26]},amberjack:{n:9,len:.95,v:1.1,way:'school',r:2.6,up:2.6,d:[20,46]},
  azure:{n:32,len:.06,v:.22,way:'hover',homes:4,r:.7,d:[2,18],on:['staghorn','acropora']},lyretail:{n:small?44:80,len:.1,v:.3,way:'hover',homes:6,r:1.3,d:[5,30],on:['acropora','millepora','barrel','table']},pajama:{n:16,len:.07,v:.12,way:'hover',homes:2,r:.35,d:[2,14],on:['nest','finger','staghorn']},
  domino:{n:14,len:.1,v:.25,way:'hover',homes:-2,r:.7},skunk:{n:8,len:.09,v:.18,way:'hover',homes:-3,r:.3},tomato:{n:1,len:.12,v:.22,way:'hover',homes:-4,r:.35},maroon:{n:2,len:.13,v:.2,way:'hover',homes:-5,r:.35},
  flamehawk:{n:4,len:.08,v:0,way:'sit',on:['cauliflower'],d:[2,16]},longhawk:{n:4,len:.11,v:0,way:'sit',on:['fan'],d:[10,44]},blenny:{n:5,len:.08,v:0,way:'sit',on:['maze','honeycomb'],d:[2,20]},kuda:{n:2,len:.10,v:0,way:'sit',on:['fan'],d:[9,24]},pygmy:{n:6,len:.010,v:0,way:'sit',on:['fan'],d:[16,40]},
  boxer:{n:4,len:.09,v:0,way:'sit',on:['ledge','barrel'],d:[4,40]},lobster:{n:4,len:.34,v:0,way:'sit',on:['ledge'],d:[4,32]},watchman:{n:4,len:.09,v:0,way:'sit',on:['rubble'],d:[3,18]},
  honeymoray:{n:2,len:1.5,v:0,way:'den',from:4},snowflake:{n:2,len:.7,v:0,way:'den',from:6},ribbon:{n:3,len:1,v:0,way:'garden',by:[3.4,.6]},octopus:{n:4,len:.62,v:0,way:'octopus'},
  rover:{as:'moray',n:1,len:1.4,v:.42,way:'cruise',up:.16},partner:{as:'grouper',n:1,len:.5,v:.6,way:'pair',up:.5},sandpuffer:{as:'puffer',n:1,len:.12,v:.16,way:'cruise',up:.08}
};
const kin=id=>LIFE[id]?id:KINDS[id].as;                                    // the name it goes by
const NIGHT={lionfish:7,blacktip:1.5,moray:1,squid:1.2,snapper:1.2,porcupine:2,raccoon:1,giantgrouper:1,cuttle:.6,rover:1.4,partner:1,puffer:1,parrot:.05,sandpuffer:0};      // who is busier after dark; the other small fish tuck into the coral
const LOOPS={blacktip:[[4,24,20,15],[-14,24,15,10],[12,10,17,9]],turtle:[[-3,8.5,9,6],[16,20,12,9]],manta:[[2,20,24,17]],ray:[[-9,11,4,3],[12,18,5,4],[3,29,6,4]],barracuda:[[7,13,13,9]],eagle:[[-4,26,20,12]],zebra:[[5,29,9,6]],rover:[[1,12,6.5,5.5]],sandpuffer:[[circle.x,circle.z,.8,.8]]};
const near4=(ids,x,z)=>ids.flatMap(i=>all[i]||[]).filter(o=>o.s>(ids[0]=='rubble'?.3:.6)).sort((a,b)=>Math.hypot(a.p.x-x,a.p.z-z)-Math.hypot(b.p.x-x,b.p.z-z))[0];
// how each body moves: sideways like a fish, up and down like a whale, or on wings
const GAIT={turtle:{WINGS:'.55',WINGLAG:'1.6'},manta:{WINGS:'.42',WINGLAG:'2.6'},oceanmanta:{WINGS:'.40',WINGLAG:'2.6'},ray:{WINGS:'.16',WINGLAG:'9.0'},eagle:{WINGS:'.55',WINGLAG:'2.2'},garden:{EEL:1},ribbon:{EEL:1},moon:{PULSE:1},octopus:{CREEP:1,CAMO:1},cuttle:{FISH:'.014',BANDS:1},whaleshark:{FISH:'.05',SPOTS:1},tiger:{FISH:'.065',TIGER:1}};
// a whale shark's head is broad and flat, with the mouth right at the front
{const p=shape.whaleshark.near.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),t=smooth(.12,.5,x);p.setXYZ(i,x>.4?.4+(x-.4)*.62:x,p.getY(i)*(1+t*.25),p.getZ(i)*(1+t*t*1.5))}}
for(const id of['humpback','orca','dolphin','dugong','sperm'])GAIT[id]={FISH:'.05',FLUKE:1};
const WAG={blacktip:'.075',zebra:'.10',lionfish:'.03',boxfish:'.02',cowfish:'.02',puffer:'.025',porcupine:'.025',squid:'.012',moray:'.05',rover:'.11',whaleshark:'.05',hammerhead:'.075',tiger:'.065',sunfish:'.03',sailfish:'.05',oarfish:'.05',frilled:'.09',nautilus:'.004',lobster:'.0',boxer:'.0',pygmy:'.01',kuda:'.015',flamehawk:'.01',longhawk:'.01',blenny:'.015',watchman:'.015',snowflake:'.05',honeymoray:'.05'};
function hide(as,id=as,more={}){const mv=GAIT[id]||GAIT[as]||{FISH:WAG[id]||WAG[as]||'.062'},map=skins[as];
  return mat(LIFE_V,(mv.CAMO?ROCK:'')+LIFE_F,{WRAP:'.3',SHINE:['turtle','ray','octopus'].includes(as)?'.10':'.32',...mv,...(map?{MAP:1,...(as=='turtle'||as=='garden'?{}:{CUT:1})}:{}),...more},{uMap:{value:map||null},...(mv.CAMO?{uRock:{value:tex[3]},uRockN:{value:tex[4]}}:{})},{side:THREE.DoubleSide})}
const fishes=[],agents=[];
// a place on the reef at the right depth: half on the coral heads, the rest anywhere, the drop-off, the canyon and the blue hole included
const edgeSpot=()=>{const q=rnd();if(q<.25){const a=rnd()*6.283,u=HOLE[2]-1.8+rnd()*2;return[HOLE[0]+Math.cos(a)*u,HOLE[1]+Math.sin(a)*u]}if(q<.42){const z=8+rnd()*36;return[canyonX(z)+(rnd()-.5)*6,z]}if(q<.58)return[(rnd()<.4?30:rnd()<.6?38:46)+(rnd()-.5)*5,-4+rnd()*44];if(q<.72){const t=TOWERS[rnd()*TOWERS.length|0],a=rnd()*6.283,u=t[2]*(.6+rnd());return[t[0]+Math.cos(a)*u,t[1]+Math.sin(a)*u]}return[(rnd()-.5)*70,44+rnd()*9]};
const spot=(d=[1,24])=>{for(let i=0;i<90;i++){let x,z;if(d[1]>24&&rnd()<.6)[x,z]=edgeSpot();else{const h=HEADS[rnd()*HEADS.length|0],w=rnd()<.7;x=w?h[0]+(rnd()-.5)*h[2]*2.6:(rnd()-.5)*70;z=w?h[1]+(rnd()-.5)*h[2]*2.6:-24+rnd()*24}const y=floorAt(x,z);if(-y>=d[0]&&-y<=d[1])return V(x,y,z)}return V(0,floorAt(0,8),8)};
// an open bit of rock with nothing growing on it
const bareRock=(d,near)=>{let best=null;for(let i=0;i<260;i++){const p=near?V(near.x+(rnd()-.5)*12,0,near.z+(rnd()-.5)*12):spot(d);p.y=floorAt(p.x,p.z);if(-p.y<d[0]||-p.y>d[1]||bed(p.x,p.z)[1]<.9)continue;const n=slope(p.x,p.z,.3);if(n.y<.45)continue;let c=1.2;around(p.x,p.z,o=>{const q=Math.hypot(o.p.x-p.x,o.p.z-p.z)-o.s*.5;if(q<c)c=q});const v=c+n.y*.3;if(!best||v>best.v)best={p,n,v}}return best};
for(const id in KINDS){const k=KINDS[id],s=shape[k.as||id],m=hide(k.as||id,id);
  const f={id,k,near:crowd(s.near,m,k.n),far:crowd(s.far,m,k.n),list:[]};fishes.push(f);
  let homes=[];if(k.homes<-1)homes=k.homes==-2?nemo2:k.homes==-3?nemo3:[nemo4[k.homes+5]];else if(k.on&&k.way=='hover'){const c=k.on.flatMap(i=>all[i]||[]).filter(o=>o.s>(id=='pajama'?.3:.45)&&-o.p.y>k.d[0]&&-o.p.y<k.d[1]);for(let i=0;i<k.homes;i++){const o=c[rnd()*c.length|0];homes.push(o.p.clone().add(V(0,o.s*.45,0)))}}
  else if(id=='clown')homes=nemo;else if(id=='clark')homes=nemo2;else if(id=='firefish')homes=[[-6,9],[6,8],[-1,16]].map(([x,z])=>near4(['rubble'],x,z).p.clone().add(V(0,.25,0)));
  else if(id=='damsel'||id=='humbug')homes=(id=='damsel'?[[-9,1],[-4,-4],[9,4],[3,9]]:[[-5,6],[4,13],[-14,10],[10,1]]).map(([x,z])=>{const o=near4(['staghorn','acropora','millepora'],x,z);return o.p.clone().add(V(0,o.s*.4,0))});
  else if(k.way=='hover')homes=[[ -6,5],[1,12],[8,2.5],[-15,13],[0,-1],[15,14],[-4,21],[-9,-9],[7,-8],[11,23]].slice(id=='anthias'?0:3).concat(id=='anthias'?[]:[[2,10],[-7,4]]).filter((_,i)=>i%2==(id=='anthias'?0:1)||i>6).map(([x,z])=>{const o=near4(['acropora','staghorn','table','cauliflower','millepora'],x,z);return o.p.clone().add(V(0,o.s*.45,0))});
  const lead={t:V(0,0,0),p:spot(k.d),next:0};if(id=='snapper')lead.p=V(-3.5,-9,8);if(id=='trevally')lead.p=V(6,-6,18);if(id=='redtooth')lead.p=V(-10,-6,14);if(id=='convict')lead.p=V(-5,-7,2);if(id=='batfish')lead.p=V(3,-7,12);if(id=='squid')lead.p=V(-12,-5,10);if(k.d)lead.p.y+=k.up;lead.t.copy(lead.p);
  for(let i=0;i<k.n;i++){
    const h=homes.length?homes[i%homes.length]:null,a={id:kin(id),kind:id,k,h,lead,i,p:V(0,0,0),v:V(rnd()-.5,0,rnd()-.5).normalize().multiplyScalar(.2),t:V(0,0,0),next:0,s:k.len*(.72+rnd()*.42),ph:rnd()*9,off:V(rnd()-.5,(rnd()-.5)*.6,rnd()-.5).multiplyScalar(2*(k.r||1)),sp:.8+rnd()*.4,fl:-20,u:rnd()*6.28,M:new THREE.Matrix4(),f:V(1,0,0)};
    if(h)a.p.copy(h).addScaledVector(a.off,.7).add(V(0,k.r*.5,0));else if(k.way=='school')a.p.copy(lead.p).add(a.off);
    else if(k.way=='den'){const d=dens[(i+(k.from||0))%dens.length];a.den=d;a.f.copy(d.f);a.p.copy(d.p);a.out=1}
    else if(k.way=='garden'){const q=Math.sqrt((i+.5)/k.n)*2.3,w=i*2.4;a.p.set(sand.x+Math.cos(w)*q+(rnd()-.5)*.2+(k.by?k.by[0]:0),0,sand.z+Math.sin(w)*q+(rnd()-.5)*.2+(k.by?k.by[1]:0));a.out=1}
    else if(k.way=='sit'){             // it lives on one coral: a point on that coral, facing out
      const c=k.on.flatMap(q=>all[q]||[]).filter(o=>o.s>(k.on[0]=='rubble'?.3:.4)&&-o.p.y>k.d[0]&&-o.p.y<k.d[1]);if(id=='pygmy'&&f.fan)c.length=0;const o=f.fan||c[rnd()*c.length|0],fan=o.k=='fan'||k.on[0]=='fan';if(id=='pygmy')f.fan=o;
      const g=shape[k.on.find(q=>all[q]&&all[q].includes(o))];w0.set(fan?(rnd()-.5)*.35:0,fan?(.45+rnd()*.35)*g.h:g.h*.97,fan?.035:0).applyMatrix4(o.m);a.p.copy(w0);const u=rnd()*6.28;
      if(k.on[0]=='ledge'||k.on[0]=='rubble'){a.p.set(o.p.x+Math.cos(u)*o.s*.55,0,o.p.z+Math.sin(u)*o.s*.55);a.p.y=onBed(a.p.x,a.p.z,GRID(small))}
      if(fan){w0.set(1,0,0).transformDirection(o.m);a.f.copy(w0).multiplyScalar(rnd()<.5?1:-1)}else a.f.set(Math.cos(u),0,Math.sin(u));a.p.y+=a.s*s.h*.46}
    else if(k.way=='octopus')a.o=[1,0,0,a.ph];
    else if(k.way=='drift')a.p.set((rnd()-.5)*50,-3-rnd()*16,rnd()*46);
    else if(k.way=='cruise'){a.loop=LOOPS[id][i%LOOPS[id].length];a.dir=i%2?-1:1;a.u=[2.2,4,1][i%3];a.p.set(a.loop[0]+Math.cos(a.u)*a.loop[2],-8,a.loop[1]+Math.sin(a.u)*a.loop[3])}
    else{a.p.copy(i<2&&id!='napoleon'?k.d?spot([k.d[0],Math.min(k.d[1],k.d[0]+9)]):V([-5,3,7,-8][(i*2+id.length)%4],0,[7,14,5,6][(i+id.length)%4]):spot(k.d))}
    a.fl=floorAt(a.p.x,a.p.z);if(!h&&k.way!='school'&&k.v)a.p.y=Math.min(a.fl+(k.up||.4),-1.2);if(k.v)a.p.y=Math.max(a.p.y,a.fl+.3);a.t.copy(a.p);f.list.push(a);agents.push(a);
  }}
const kindOf=id=>fishes.find(f=>f.id==id).list;
const w1=V(0,0,0),w2=V(0,0,0),X=V(0,0,0),Y=V(0,0,0),Z=V(0,0,0),UP=V(0,1,0);
// two octopuses live alone. Two more sit an arm's length apart, for a reason
const octo=kindOf('octopus'),homesO=[bareRock([5,14],V(-7,0,3)),bareRock([6,18],V(2,0,11))];
{const c=homesO[1]||homesO[0];let g=bareRock([5,20],V(-16,0,12))||c;octo.forEach((o,i)=>{const h=i<2?homesO[i]:g;o.home=h;o.n=h.n.clone();o.p.copy(h.p);o.t.copy(h.p);o.state=0;o.wait=0;if(i==3){w0.set(h.n.y,0,-h.n.x).setLength(.95);let b=null;for(let k=0;k<8;k++){const a=k*.785,x=h.p.x+Math.cos(a)*.95,z=h.p.z+Math.sin(a)*.95,e=Math.abs(floorAt(x,z)-h.p.y);if(!b||e<b.e)b={x,z,e}}o.p.set(b.x,floorAt(b.x,b.z),b.z);o.t.copy(o.p);o.n=slope(b.x,b.z,.3)}o.s=i==3?.5:i==2?.66:o.s})}
// his arm, reaching across to her
;(()=>{const a=octo[3],b=octo[2],q=[0,.25,.5,.75,1].map(t=>a.p.clone().lerp(b.p,mix(.02,.95,t)).add(V(Math.sin(t*5)*.03,.05+Math.sin(t*3.14)*.17,Math.cos(t*4)*.03))),g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),30,.022,8),n=g.attributes.position.count,c=new Float32Array(n*4),uv=g.attributes.uv,p=g.attributes.position;
  for(let i=0;i<n;i++){c.set([.78,.52,.42,1],i*4);const t=uv.getX(i),o=new THREE.CatmullRomCurve3(q).getPointAt(clamp(t,0,1)),k=1.25-.95*t;p.setXYZ(i,o.x+(p.getX(i)-o.x)*k,o.y+(p.getY(i)-o.y)*k,o.z+(p.getZ(i)-o.z)*k)}
  g.setAttribute('tint',new THREE.BufferAttribute(c,4));const m=crowd(g,octo.length&&fishes.find(f=>f.id=='octopus').near.material,1);put(m,new THREE.Matrix4(),[.35,0,0,1]);done(m);return m})();
function octopus(a,dt,T,away){const o=a.o,pair=a.i>1;o[3]=a.ph;
  if(a.state==0){a.wait-=dt;const spook=pair?1.1:2.3;o[0]=mix(o[0],pair?.25:1,1-Math.exp(-dt*2.2));o[1]=mix(o[1],0,1-Math.exp(-dt*2));o[2]=mix(o[2],a.i==3?.9:0,1-Math.exp(-dt*3));
    if(away<spook&&!pair&&a.wait<0){a.state=1;a.wait=.55;say('camo')}else if(pair&&away<spook)o[1]=mix(o[1],.6,1-Math.exp(-dt*5))}
  else if(a.state==1){o[0]=mix(o[0],0,1-Math.exp(-dt*12));o[1]=mix(o[1],1,1-Math.exp(-dt*12));if((a.wait-=dt)<0){let b=null;for(let i=0;i<4;i++){const q=bareRock([4,20],a.home.p);if(q&&(!b||q.p.distanceTo(eye)>b.p.distanceTo(eye)))b=q}a.state=2;if(b){a.t.copy(b.p);a.n2=b.n}smoke(a.p,small?16:34,.16,[.012,.010,.014],.5,5);Sound.tone(190,70,.35,.2)}}
  else if(a.state==3){a.wait-=dt;const t=14-a.wait;                          // it was the rock: colour floods in, it walks a little, and it is gone again
    if(away<1.3){a.state=1;a.wait=.4;return}
    const own=smooth(1.2,3,t)*smooth(13.5,11.5,t);o[0]=1-own*(.82+.18*Math.sin(T*2.6));o[1]=.10*own*Math.max(0,Math.sin(T*1.7));o[2]=0;
    if(t>2.8&&t<11){w2.subVectors(a.t,a.p);const l=w2.length();if(l>.05){a.p.addScaledVector(w2,Math.min(1,dt*.22*(1+.8*Math.sin(T*3.2))/l));a.p.y=floorAt(a.p.x,a.p.z);a.n.lerp(a.n2,Math.min(1,dt*.6)).normalize();a.u+=Math.sin(T*1.1)*dt*.5}}
    if(t>2&&!a.told&&inView(a.p,9)){a.told=1;say('reveal')}
    if(a.wait<0){a.state=0;a.wait=3}}
  else{w2.subVectors(a.t,a.p);const l=w2.length();a.p.addScaledVector(w2,Math.min(1,dt*2.1/Math.max(l,.01)*(1+.5*Math.sin(T*7))));a.p.y=Math.max(a.p.y,floorAt(a.p.x,a.p.z)+Math.min(.5,l*.4));o[1]=mix(o[1],.25,dt);if(l<.12){a.state=0;a.wait=6;a.n.copy(a.n2||a.n)}}
  const fly=a.state==2;Y.copy(fly?w1.copy(w2).normalize().multiplyScalar(-1).add(w0.set(0,.6,0)).normalize():a.n);X.set(Math.cos(a.u),0,Math.sin(a.u));Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z);const e=fly?.62:1;
  a.M.makeBasis(X,Y,Z).scale(w1.set(a.s*e,a.s*(fly?1.5:1),a.s*e)).setPosition(a.p.x+a.n.x*a.s*.15,a.p.y+a.s*shape.octopus.h*(fly?0:.40),a.p.z+a.n.z*a.s*.15)}
// the cleaning station: the big wrasse comes, holds still, and lets the little ones work
const big=kindOf('napoleon')[0],desk=(()=>{const o=near4(['maze','honeycomb','table'],-4,22);return V(o.p.x,floorAt(o.p.x,o.p.z)+1.7,o.p.z)})(),docked=T=>env.night<.4&&(T+20)%95<48;
const rover=kindOf('rover')[0],partner=kindOf('partner')[0];
function live(dt,T){let k=0;const dark=env.night,flowing=U.uFlow.value.length();
  for(const a of agents){const K=a.k;k++;const away=a.p.distanceTo(eye);let push=1;
    if(!K.v){const s=a.s;a.ph+=dt*(K.way=='den'?.9:1);
      if(K.way=='octopus'){octopus(a,dt,T,away);continue}
      if(K.way=='sit'){if(a.dance){waltz(a,dt,T);continue}const near=smooth(1.1,.5,away)*(K.on[0]=='maze'||K.on[0]=='rubble'?1:0);X.copy(a.f);if(K.on[0]!='fan')X.applyAxisAngle(UP,Math.sin(T*.23+a.i*2)*.5*smooth(.2,.8,Math.sin(T*.37+a.ph*.1)));Z.crossVectors(X,UP).normalize();Y.crossVectors(Z,X);a.M.makeBasis(X,Y,Z).scale(w1.set(s,s,s)).setPosition(a.p.x,a.p.y-near*s*1.2,a.p.z);a.ph+=dt*3;continue}   // blennies and gobies duck into a hole
      if(K.way=='drift'){a.ph+=dt*2.2;a.p.addScaledVector(U.uFlow.value,dt*.9);a.p.y+=(Math.sin(a.ph*.5)*.10+Math.sin(T*.05+a.i)*.03)*dt;a.p.x+=dt*.03;for(const q of['x','z']){const e=a.p[q]-eye[q];if(e>22)a.p[q]-=44;else if(e<-22)a.p[q]+=44}const f=floorAt(a.p.x,a.p.z)+1;if(a.p.y<f)a.p.y=f;a.p.y=Math.min(a.p.y,-1);
        X.set(Math.cos(a.u),0,Math.sin(a.u));Y.set(Math.sin(T*.11+a.i)*.25,1,Math.cos(T*.13+a.i)*.25).normalize();Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z);a.M.makeBasis(X,Y,Z).scale(w1.set(s,s,s)).setPosition(a.p);continue}
      if(K.way=='garden'){   // garden eels stand in their burrows and sink away when a diver comes near
        a.out=mix(a.out,smooth(1.7,3.6,away),1-Math.exp(-dt*(away<3?3.5:.5)));X.set(Math.sin(T*.7+a.ph*.3)*.10+.06,1,Math.sin(T*.5+a.i)*.08).normalize();Y.set(-1,0,Math.sin(a.i*7)*.35);Z.crossVectors(X,Y).normalize();Y.crossVectors(Z,X);a.p.y=a.fl+(a.out*(.5+.2*Math.sin(a.i*5))-.52)*s}
      else{                  // a moray watches from its hole, and draws back a little
        a.out=mix(a.out,smooth(.7,1.8,away),1-Math.exp(-dt*1.5));X.copy(a.f);a.reach=.12+dark*.22;X.x+=Math.sin(T*.35+a.i*2)*.12;X.y+=Math.sin(T*.5+a.i)*.05;X.normalize();Z.crossVectors(X,UP).normalize();Y.crossVectors(Z,X);a.p.copy(a.den.p).addScaledVector(X,(-.30+a.reach*a.out)*s)}
      a.M.makeBasis(X,Y,Z).scale(w1.set(s,s,s)).setPosition(a.p);continue}
    if(((k+tick)%6)==0)a.fl=floorAt(a.p.x,a.p.z);
    if(K.way=='hover'){
      // little fish keep to their coral, and dive into it when a diver comes too close
      const scare=clamp(1.6-away/1.5,0,1);
      if(T>a.next){a.next=T+.6+rnd()*2.6;a.t.copy(a.h).add(w1.set(rnd()-.5,rnd()*.9+.1,rnd()-.5).multiplyScalar(K.r*2*(rnd()*.5+.5)))}
      w1.copy(a.t);if(dark>.3)w1.lerp(a.h,dark*.85);if((a.kind=='clown'||a.kind=='tomato')&&away<2.6&&dark<.4&&a.i<2){const q=.5+.5*Math.sin(T*2.4+a.i*3);w1.lerpVectors(a.h,eye,.25+.45*q);w1.y=mix(a.h.y,eye.y-.12,.3+.4*q);push=7;if(away<2&&inView(a.p,4))say('guard')}else if(scare>0){w1.lerp(a.h,scare);push+=scare*5}
      for(const f of fright){const l=a.p.distanceTo(f);if(l<2.4){w1.copy(a.h).addScaledVector(w2.subVectors(a.p,f).normalize(),.6);push=7}}
    }else if(K.way=='school'){
      const L=a.lead;if(a.i==0){if(T>L.next||L.p.distanceTo(L.t)<1.5){L.next=T+14+rnd()*14;if(K.d)L.t.copy(spot(K.d)).setY(0);else{const h=HEADS[rnd()*8|0];L.t.set(h[0]+(rnd()-.5)*9,0,h[1]+(rnd()-.5)*9)}}w2.subVectors(L.t,L.p).setY(0);const l=w2.length()||1;L.p.addScaledVector(w2,dt*K.v*Math.min(1,l*.4)/l);L.p.y=mix(L.p.y,Math.min(floorAt(L.p.x,L.p.z)+K.up,-1.5),dt*.5)}
      w1.copy(L.p).add(a.off);if(a.kind=='catfish')w1.y+=Math.sin(T*1.3+a.ph)*.14+.12;w1.x+=Math.sin(T*.25+a.ph)*.5;w1.y+=Math.sin(T*.4+a.ph*2)*.2;w1.z+=Math.cos(T*.22+a.ph)*.5;
      w2.subVectors(w1,a.p);if(w2.length()<.5)w1.copy(a.p).addScaledVector(w3.subVectors(L.t,L.p).setY(0).normalize(),1);push=clamp(w2.length()*.9,.35,2.4);
      if(away<2.2){w1.addScaledVector(w2.subVectors(a.p,eye).normalize(),(2.2-away)*2.5);push+=2}
    }else if(K.way=='pair'){
      if((T>a.next||a.p.distanceTo(a.t)<.3)&&a.kind=='parrot'&&away<11&&dark<.4&&a.fl>-30&&a.p.y-a.fl<1){Sound.crunch(.16*smooth(11,1,away));smoke(w0.copy(a.p).setY(a.p.y-.1),5,.05,[.62,.56,.46],.12,3.5);if(away<6)say('parrot')}
      if(T>a.next||a.p.distanceTo(a.t)<.3){a.next=T+3+rnd()*7;const lone=a.i%2==0||a.id=='napoleon',mate=lone?null:agents[k-2];
        if(mate&&mate.id==a.id)a.t.copy(mate.t).add(w1.set(rnd()-.5,0,rnd()-.5));else{const r=a.id=='lionfish'||K.v<.17?1:4.5;a.t.set(a.p.x+(rnd()-.5)*r*2,0,a.p.z+(rnd()-.5)*r*2);const f=floorAt(a.t.x,a.t.z);if(-f>(K.d?K.d[1]:24)||(K.d&&-f<K.d[0])||Math.abs(a.t.x)>50||a.t.z>(K.d&&K.d[1]>30?54:44)||a.t.z<-32||bed(a.t.x,a.t.z)[1]<.3){const n=spot(K.d);if(a.p.distanceTo(n)<16||away>FAR)a.t.copy(n);else a.t.copy(a.p)}}
        a.t.y=floorAt(a.t.x,a.t.z)+(K.up||.35)+rnd()*.5}
      w1.copy(a.t);if(dark>.3)push=mix(1,NIGHT[a.kind]||.12,dark);
      if(a==big&&docked(T)){w1.copy(desk);if(a.p.distanceTo(desk)>4)push=1.6}
      if(a.kind=='cleaner'&&a.i<4&&docked(T)){w1.copy(big.p.distanceTo(desk)<1.6?big.p:desk).add(w0.set(Math.sin(T*.7+a.i*1.7)*.62,Math.sin(T*.9+a.i*2.3)*.30,Math.cos(T*.6+a.i*2.1)*.30));push=1.3}
      if(a==partner){w1.copy(rover.p).addScaledVector(rover.f,-.5);w1.x+=Math.sin(T*.3)*.5;w1.y+=.45;push=clamp(a.p.distanceTo(w1),.5,2.2)}
if(away<1.3){w1.copy(a.p).addScaledVector(w2.subVectors(a.p,eye).setY(.05).normalize(),2);push=3.2}
    }else{
      const[cx,cz,rx,rz]=a.loop;a.u+=a.dir*dt*K.v/((rx+rz)/2);const wob=1+.18*Math.sin(a.u*3+a.i);w1.set(cx+Math.cos(a.u)*rx*wob,0,cz+Math.sin(a.u)*rz*wob);
      if(a.kind=='rover'&&away<3)push=.5;const ahead=floorAt(w1.x,w1.z);w1.y=Math.min(Math.max(ahead,a.fl)+K.up+(K.up>1?Math.sin(T*.1+a.i*2)*.7:0),-1.2);push=clamp(a.p.distanceTo(w1)*.7,.7,1.8)*(dark>.3?NIGHT[a.id]||1:1);
      if(a.id=='turtle'&&(a.air=(T+a.i*55)%110<17)){w1.y=-.62;push=1.5;if(away<15&&inView(a.p))say('breath')}                           // up for a breath of air
      if(away<2.4&&a.kind!='sandpuffer'){w1.addScaledVector(w2.subVectors(a.p,eye).setY(0).normalize(),(2.4-away)*2)}
    }
    if(a.go){a.go.t-=dt;w1.copy(a.go.p);push=a.go.v/(K.v*a.sp);if(a.p.distanceTo(w1)<a.go.r||a.go.t<0){const f=a.go.then;a.go=null;if(f)f()}}
    // steer smoothly towards the wish, never through the ground
    w2.subVectors(w1,a.p);const l=w2.length()||1,want=K.v*a.sp*push*Math.min(1,l*2.5+.12);w2.multiplyScalar(want/l);w2.y*=.75;if(a.kind=='cuttle')a.o=[1,1,1+smooth(5.5,3,away),a.ph];
    const low=a.fl+a.s*.35+(K.way=='cruise'&&K.up>1?.7:.04);if(a.p.y<low){w2.y+=.7;a.p.y+=(low-a.p.y)*Math.min(1,dt*3)}
    a.v.lerp(w2,1-Math.exp(-dt*(a.go?2.6:K.len>.6?.9:push>2?7:2.4)));a.p.addScaledVector(a.v,dt);
    const sp=a.v.length();if(sp>.015){w2.copy(a.v).multiplyScalar(1/sp);w2.y=clamp(w2.y,-.42,.42);if(flowing>.15&&K.way!='cruise')w2.addScaledVector(U.uFlow.value,-Math.min(1.6,1.1*flowing/(sp+.25))/flowing).normalize();a.f.lerp(w2,1-Math.exp(-dt*(a.go?3.5:K.len>.6?1.3:4.5))).normalize()}
    a.ph+=dt*(K.len>.6?(a.id=='turtle'?1.55:a.id=='manta'?1.35:a.id=='eagle'?1.9:a.id=='ray'?5:2.1+sp*1.4):4+Math.min(sp/a.s*2.6,14)+flowing*5);
    X.copy(a.f);Z.crossVectors(X,UP).normalize();Y.crossVectors(Z,X);a.M.makeBasis(X,Y,Z);const e=a.M.elements,s=a.s;for(let i=0;i<11;i++)if(i%4<3)e[i]*=s;e[12]=a.p.x;e[13]=a.p.y;e[14]=a.p.z;
  }
  shoalsLive(dt,T);
  for(const f of fishes){f.near.count=f.far.count=0;for(const a of f.list){d3.subVectors(a.p,eye);const r=d3.length();if(r>FAR||r>a.s*230*zoom)continue;if(r>2+a.s&&d3.dot(look)/r<edge-a.s/r)continue;put(r<a.s*(small?14:24)*zoom?f.near:f.far,a.M,f.id=='turtle'?[.5,.88,.95,a.ph]:a.o||[1,1,1,a.ph])}done(f.near);done(f.far)}
}
const w3=V(0,0,0),fright=[];                                       // where something with teeth is, this instant

// ---------- great schools: each fish has a place in a moving shape, and the shape opens around a diver
const shoals=[];{const N=small?.6:1;
  // a tornado of trevally at the edge of the drop-off, and a river of snapper that winds between the coral heads
  const way=[];for(let i=0;i<240;i++){const a=i/240*6.283,x=-2+Math.cos(a)*(15+2.5*Math.sin(a*3)),z=17+Math.sin(a)*(11+2*Math.cos(a*2));way.push(V(x,floorAt(x,z)+1.7,z))}
  for(let k=0;k<3;k++){const y=way.map(p=>p.y);way.forEach((p,i)=>{let m=-99,s=0;for(let j=-9;j<=9;j++){const q=y[(i+j+240)%240];m=Math.max(m,q);s+=q}p.y=k?s/19:m})}
  const add=(id,n,len,at,own)=>{const f=fishes.find(f=>f.id==id),m=f?f.near.material:hide(id);n=Math.round(n);shoals.push({id,at,near:crowd(shape[id].near,m,30),far:crowd(shape[id].far,m,n),list:Array.from({length:n},(_,i)=>({id,p:V(0,-20,0),s:len*(.85+rnd()*.3),u:(i+rnd())/n,a:rnd()*6.283,b:Math.sqrt(rnd()),c:rnd(),...(own?own(i):{})}))})};
  add('trevally',Math.round(600*N),.58,(o,T,p,f)=>{const h=o.c*8.5,R=2.2+h*.24+o.b*1.5,w=o.a+T*(.62/R)*2.2,sway=Math.sin(T*.11)*2;p.set(-4+Math.cos(w)*R+sway+Math.sin(h*.5+T*.2)*.6,-18.5+h*1.2,43.5+Math.sin(w)*R);f.set(-Math.sin(w),.05*Math.sin(o.a*3),Math.cos(w))});
  add('snapper',Math.round(330*N),.25,(o,T,p,f)=>{const u=((o.u*.34+T*.0042)%1)*240,i=u|0,g=u-i,A=way[i],B=way[(i+1)%240];f.subVectors(B,A).normalize();const r=(.25+.75*o.b)*1.15*(.65+.35*Math.sin(o.u*23)),w=o.a+Math.sin(T*.3+o.c*9)*.4;p.lerpVectors(A,B,g).add(w0.set(-f.z*Math.cos(w)*r,Math.sin(w)*r*.7,f.x*Math.cos(w)*r))});
  // clouds that hang off the drop-off, down the canyon and round the blue hole, all the way to 42 m
  // each kind keeps to a handful of favourite corners, so you meet clouds of them and not a thin sprinkle
  const ledge=(lo,hi,many,R)=>{const at=[];for(let i=0;i<4000&&at.length<many;i++){const[x,z]=edgeSpot(),y=floorAt(x,z);if(-y>lo&&-y<hi&&at.every(q=>Math.hypot(q[0]-x,q[1]-z)>8))at.push([x,z])}
    return i=>{const q=at[i%at.length]||[0,46],a=rnd()*6.28,r=Math.sqrt(rnd())*R,x=q[0]+Math.cos(a)*r,z=q[1]+Math.sin(a)*r,y=floorAt(x,z),n=slope(x,z,.8);return{h:V(x,y,z).addScaledVector(n,.3+rnd()*1.1).add(V(0,rnd()*.7,0)),n}}};
  const hang=(R,V0)=>(o,T,p,f)=>{const w=T*V0+o.a*3;p.copy(o.h).addScaledVector(o.n,R*o.c);p.x+=Math.sin(w)*.35;p.y+=Math.sin(w*1.7+o.a)*.18;p.z+=Math.cos(w*.8)*.3;f.set(Math.cos(w),0,-Math.sin(w*.8)*.8);const q=U.uFlow.value;if(q.lengthSq()>.02)f.addScaledVector(q,-2)};
  add('lyretail',1000*N,.135,hang(.6,.5),ledge(11,42,18,2.4));add('redtooth',640*N,.24,hang(4,.3),ledge(15,42,10,5));add('klein',90*N,.13,hang(1.2,.25),ledge(14,42,11,2.5));add('naso',80*N,.34,hang(2.4,.2),ledge(10,40,7,4));
  // the canyon is a street: fish all the way down both walls, busiest where the current is
  add('lyretail',650*N,.135,hang(.7,.5),()=>{const z=6+rnd()*42,x=canyonX(z)+(rnd()<.5?-1:1)*(1.2+rnd()*4.5),y=floorAt(x,z),n=slope(x,z,.8);return{h:V(x,y,z).addScaledVector(n,.25+rnd()*.9).add(V(0,rnd()*.5,0)),n}});
  add('chromis',420*N,.11,hang(1.1,.45),()=>{const z=42+rnd()*10,x=(rnd()-.5)*60,y=floorAt(x,z),n=slope(x,z,.8);return{h:V(x,y,z).addScaledVector(n,.3+rnd()*1.3),n}});
  // jacks turning slowly in the blue hole
  add('trevally',230*N,.55,(o,T,p,f)=>{const w=o.a+T*.17,R=1.6+o.b*3.6;p.set(HOLE[0]+Math.cos(w)*R,-20-o.c*15+Math.sin(T*.2+o.a*2)*.4,HOLE[1]+Math.sin(w)*R);f.set(-Math.sin(w),.03,Math.cos(w))});
  // barracuda stacked in the blue off the edge, all facing the same way
  add('kamasu',190*N,.72,(o,T,p,f)=>{const w=o.a+T*.10,R=2+o.b*3.4;p.set(19+Math.cos(w)*R,-30+(o.c-.5)*8+Math.sin(T*.3+o.a)*.3,50+Math.sin(w)*R*.8);f.set(-Math.sin(w),.02,Math.cos(w))});
  // the bait ball, and the jacks that want it
  add('bait',1400*N,.15,(o,T,p,f)=>{const w=o.a+T*(.55+.25*(1-o.b)),h=(o.c-.5)*2,q=Math.sqrt(1-h*h*.9)*o.b,s=1+.22*Math.sin(T*.35);const j=1+.26*Math.sin(w*2+h*3-T*.7)+.14*Math.sin(w*5+h*4+o.a*2);p.set(ball.x+Math.cos(w)*q*1.9*s*j,ball.y+h*1.3/s+Math.sin(w*2+T*.6)*.18,ball.z+Math.sin(w)*q*1.8*s*j);f.set(-Math.sin(w),.12*Math.cos(w*2),Math.cos(w))});
  add('trevally',6,.8,(o,T,p,f)=>{const i=shoals[shoals.length-1].list.indexOf(o),w=chase+i*1.05,g=1-raid*.65,c=1.2+i*.05;for(let q=1;q>=0;q--){const u=w+q*.05,R=7.5-raid*1.2;X.set(Math.sin(u*c)*R,Math.sin(u*.7+i)*(1.2-.6*raid),(g*Math.cos(u*c)+(1-g)*Math.sin(2*u*c)*.45)*R);if(q)f.copy(X);else{f.sub(X);p.copy(ball).add(X);p.y=Math.max(p.y,floorAt(p.x,p.z)+.6)}}});
}
const ball=V(0,-7,14),ballAt=V(-1,-6.5,15),ballTo=ballAt.clone();let raidT=0,chase=0,raid=0;
function shoalsLive(dt,T){w1.subVectors(ballTo,ballAt);{const l=w1.length();if(l>.05)ballAt.addScaledVector(w1,Math.min(1,dt*1.7/l))}ball.set(ballAt.x+Math.sin(T*.045)*2,0,ballAt.z+Math.cos(T*.037)*2);ball.y=mix(ball.y,Math.max(ballAt.y,floorAt(ball.x,ball.z)+2.6),Math.min(1,dt));raidT-=dt;const on=raidT>0&&raidT<22;raid=mix(raid,+on,1-Math.exp(-dt*1.5));chase+=dt*mix(.16,.85,raid);
  const jacks=shoals[shoals.length-1].list;for(const s of shoals){s.near.count=s.far.count=0;const prey=s.id=='bait'&&raid>.05;for(const o of s.list){s.at(o,T,o.p,X);
  if(prey)for(const j of jacks){w0.subVectors(o.p,j.p);const q=w0.length();const R=.8+.8*o.c;if(q<R)o.p.addScaledVector(w0,(R-q)*.7*raid/Math.max(q,.25))}   // the ball opens around each hunter
  for(const f of fright){w0.subVectors(o.p,f);const q=w0.length();if(q<2.6&&q>.01){o.sc=Math.max(o.sc||0,1-q/2.6);(o.dir||(o.dir=V(0,0,0))).copy(w0).multiplyScalar(1/q)}}if(o.sc>.01){o.p.addScaledVector(o.dir,o.sc*1.5);X.lerp(o.dir,Math.min(1,o.sc*1.6));o.sc*=Math.exp(-dt*1.1)}   // a flinch that spreads, then closes again
  d3.subVectors(o.p,eye);let r=d3.length();if(r<2.6){o.p.addScaledVector(d3,(2.6-r)*.75/Math.max(r,.2));r=2.6}if(r>FAR||r>o.s*330*zoom||(r>3&&d3.dot(look)/r<edge-.1))continue;
  X.normalize();Z.crossVectors(X,UP).normalize();Y.crossVectors(Z,X);sM.makeBasis(X,Y,Z).scale(w0.set(o.s,o.s,o.s)).setPosition(o.p);put(r<o.s*18*zoom&&s.near.count<30?s.near:s.far,sM,[1,1,1,T*5+o.a*9])}done(s.near);done(s.far)}}

// ---------- the deep, seen from a small submarine. The sub stays put in the scene and the water moves past: deep = metres added
let sub=false,deep=0;const BOTTOM=10935,HOLD=42,depthNow=()=>deep-eye.y;
const gauss=()=>rnd()+rnd()+rnd()-1.5;const dwell=[];for(const id in DEPTHS){const k=DEPTHS[id],g=k.m?shape[k.m].near:id=='squid'?Shapes.lamps(shape.squid.near):Shapes[id]();
  const m=k.m?hide(k.m,k.m,k.lamps?{LAMPS:k.lamps.toFixed(1)}:{}):new THREE.ShaderMaterial({vertexShader:DEEP_V,fragmentShader:WATER+DEEP_F,defines:{...defs,...k.defs},uniforms:{...U,uSkin:{value:V(...k.skin)},uGlow:{value:V(...k.glow)},uClear:{value:k.clear}},side:THREE.DoubleSide,transparent:!!k.clear,depthWrite:k.clear<1});
  dwell.push({id,k,mesh:crowd(g,m,k.n),list:Array.from({length:k.n},(_,i)=>({id,p:k.shoal?V(gauss()*k.shoal,gauss()*k.shoal*.6-HOLD,gauss()*k.shoal):V((rnd()-.5)*2*k.box,(rnd()-.5)*2*k.box-HOLD,(rnd()-.5)*2*k.box),s:mix(k.s[0],k.s[1],rnd()),yaw:rnd()*6.28,w:rnd()*9,i}))})}
function deepLive(dt,T,fall){const d=depthNow();for(const g of dwell){const k=g.k,m=g.mesh,B=k.box;m.count=0;const lo=g.id=='jelly'&&env.night>.4&&!sub?4:k.d[0];if(d<lo*.8||d>k.d[1]*1.15){m.visible=false;continue}
  for(const a of g.list){a.p.y+=fall;const yaw=k.shoal?T*.05+Math.sin(a.w)*.35:a.yaw+Math.sin(T*.06+a.w)*.6;X.set(Math.cos(yaw),k.up?0:Math.sin(T*.1+a.w)*.12,Math.sin(yaw)).normalize();a.p.addScaledVector(X,k.v*dt);if(k.up)a.p.y+=Math.sin(T*.4+a.w)*.1*dt;
    // whatever drifts out of range comes back on the far side
    for(const q of['x','y','z']){const e=a.p[q]-eye[q];if(e>B)a.p[q]-=2*B;else if(e<-B)a.p[q]+=2*B}
    d3.subVectors(a.p,eye);const r=d3.length(),mine=deep-a.p.y;if(mine<lo||mine>k.d[1]||mine>BOTTOM-.8||(!sub&&(a.p.y>-1||a.p.y<floorAt(a.p.x,a.p.z)+.8)))continue;if(r<k.near*.5&&k.star)continue;if(r<.7)a.p.addScaledVector(d3,.4);
    Z.crossVectors(X,UP).normalize();Y.crossVectors(Z,X);sM.makeBasis(X,Y,Z).scale(w0.set(a.s,a.s,a.s)).setPosition(a.p);put(m,sM,[1,1,1,k.m?a.w+T*(a.s>1?1.6:6):a.w])}
  done(m)}
  abyss.visible=mud.visible=sub&&d>BOTTOM-60;if(abyss.visible){abyss.position.set(eye.x,deep-BOTTOM-1.7,eye.z);mud.position.y=abyss.position.y+.02}else mud.position.set(eye.x,0,eye.z)}
// the dark is wide and your lamp is small, so every few seconds something comes to look at the light
let nextPass=3,rate=0;const passed={};
function parade(dt,T,fall){rate=mix(rate,fall/dt,.2);if(!sub||(nextPass-=dt)>0)return;nextPass=calm?8:4.5;const d=depthNow(),drop=clamp(rate*1.4,-30,30),at=d+drop,c=dwell.filter(g=>g.k.d[0]<at-1&&g.k.d[1]>at+1&&g.k.star!=200).sort((a,b)=>(passed[a.id]||0)-(passed[b.id]||0))[0];if(!c)return;passed[c.id]=T+1;
  const k=c.k,far=[...c.list].sort((a,b)=>b.p.distanceTo(eye)-a.p.distanceTo(eye))[0],q=k.shoal?k.shoal*.9+1:k.defs&&k.defs.CHAIN?8:1+far.s*1.9,side=rnd()<.5?1:-1;w1.copy(eye).addScaledVector(w0.set(fwd.x,0,fwd.z).normalize(),q).addScaledVector(right,-side*q*.8*Math.min(1,cam.aspect));w1.y-=q*.05+drop;
  if(k.shoal){w2.set(0,0,0);c.list.forEach(a=>w2.add(a.p));w2.multiplyScalar(1/c.list.length);w2.subVectors(w1,w2);c.list.forEach(a=>a.p.add(w2));return}
  far.p.copy(w1);far.yaw=Math.atan2(right.z*side,right.x*side)-Math.sin(T*.06+far.w)*.6}
// arriving at a new depth, its best-known animal swims by
function star(at){for(const g of dwell)if(g.k.star==at){const a=g.list[0],q=g.k.near;a.yaw=Math.atan2(right.z,right.x);a.w=0;a.p.copy(eye).addScaledVector(w1.set(fwd.x,0,fwd.z).normalize(),q).addScaledVector(right,-q*.55);a.p.y-=q*.06+fall}}
const abyss=(()=>{const g=new THREE.PlaneGeometry(80,80,40,40);g.rotateX(-Math.PI/2);const n=g.attributes.position.count,k=new Float32Array(n*2);for(let i=0;i<n;i++)k[i*2+1]=1;g.setAttribute('kind',new THREE.BufferAttribute(k,2));const m=new THREE.Mesh(g,bedMat);m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
const mud=crowd(shape.cucumber.near,plants.find(p=>p.id=='cucumber').near.material,9);for(let i=0;i<9;i++){const a=i*2.4,r=1.6+i*.55;put(mud,sM.compose(V(Math.cos(a)*r,0,Math.sin(a)*r),new THREE.Quaternion().setFromAxisAngle(UP,a*3),V(.5,.5,.5)),[1.5,1.3,1.6,a])}mud.instanceMatrix.needsUpdate=mud.own.needsUpdate=true;mud.visible=false;
const reefShown=on=>{beds.forEach(b=>b.visible=on);if(!on)for(const f of[...plants,...fishes,...shoals])for(const m of[f.near,f.mid,f.far,f.dot])if(m){m.count=0;m.visible=false}};

// ---------- drifting specks and breath
const gone={value:V(0,0,0)};                                               // how far the current has carried the water
const pts=(n,v,f,o)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),k=new Float32Array(n*2);for(let i=0;i<n;i++){p.set([rnd()*7,rnd()*7,rnd()*7],i*3);k.set([rnd(),rnd()],i*2)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('k',new THREE.BufferAttribute(k,2));const m=new THREE.Points(g,mat(v,f,{},{uPx:{value:900},uGone:gone},{transparent:true,depthWrite:false,...o}));m.frustumCulled=false;m.renderOrder=10;scene.add(m);return m};
const snow=pts(small?260:520,`attribute vec2 k;uniform vec3 uEye,uGone;uniform float uT,uPx,uDeep,uMurk;varying float a;varying vec3 vP;void main(){vec3 p=position+uGone+vec3(0.,mod(uDeep,7.),0.)+vec3(sin(uT*.13+k.x*9.)*.5+uT*.03,-uT*.012,cos(uT*.11+k.y*9.)*.4);p=mod(p-uEye+3.5,7.)-3.5;float r=length(p);a=smoothstep(3.5,2.2,r)*smoothstep(.25,.8,r)*(.12+.38*k.x*k.x)*(1.+1.4*uMurk);vP=p+uEye;gl_Position=projectionMatrix*viewMatrix*vec4(p+uEye,1.);gl_PointSize=clamp(uPx*(.0011+.0022*k.y*k.y)/r,1.,5.);}`,
  `varying float a;varying vec3 vP;void main(){float d=length(gl_PointCoord-.5);vec3 l=uLamp-vP;float q=length(l);vec3 c=exp(-KD*uDepth)*vec3(1.3,1.4,1.35)*uDay+beam(l/q,q)*.22;gl_FragColor=vec4(tone(c),a*smoothstep(.5,.1,d)*mix(1.,clamp(dot(c,uGain),0.,1.),step(uDay,.5)));}`);
// plankton that flash when something stirs them: only the dark lets you see it
const stir={value:0},sparks=pts(small?500:1100,`attribute vec2 k;uniform vec3 uEye,uGone;uniform float uT,uPx,uDeep,uStir;varying float a;void main(){vec3 p=mod(position*1.3+uGone+vec3(sin(uT*.2+k.y*9.)*.4,mod(uDeep,9.1),0.)-uEye+4.55,9.1)-4.55;float r=length(p),f=uT*(.5+k.y)+k.x*40.,n=floor(f);a=step(1.-uStir,fract(sin(n*12.9+k.x*78.)*43758.5))*pow(1.-fract(f),3.)*smoothstep(4.5,2.5,r)*smoothstep(.2,.7,r);gl_Position=projectionMatrix*viewMatrix*vec4(p+uEye,1.);gl_PointSize=a*clamp(uPx*(.006+.008*k.y)/r,2.,14.);}`,
  `varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.25,.85,1.)*a*(exp(-d*d*5.)+.8*exp(-d*d*40.))*(1.-smoothstep(.8,1.,d)),1.);}`,{blending:THREE.AdditiveBlending});sparks.material.uniforms.uStir=stir;
// breath. Most bubbles are a few millimetres across; the odd big one flattens into a wobbling cap
const NB=small?380:900,air=pts(NB,`attribute vec2 k;uniform float uPx;varying float a,vK,vBig;varying vec3 vP;void main(){vP=position;vK=k.y;vBig=smoothstep(.007,.026,k.x);a=step(.0001,k.x);vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=uPx*k.x*(1.+vBig*.5)/max(-p.z,.12);a*=min(1.,s*.6);gl_PointSize=step(.0001,k.x)*clamp(s,1.6,70.);}`,
  `varying float a,vK,vBig;varying vec3 vP;void main(){vec2 q=gl_PointCoord*2.-1.;q.x+=.05*vBig*sin(uT*11.+vK*40.);q.y=q.y*(1.+vBig*1.5)+vBig*(.55*q.x*q.x-.12+.10*sin(q.x*6.+uT*13.+vK*30.));float r=length(q);if(r>1.)discard;
    float rim=smoothstep(.55,.95,r),top=smoothstep(.2,-.8,q.y);vec3 v=normalize(vP-uEye);
    vec3 sky=veil(normalize(vec3(v.x,.85,v.z)),uDepth),sea=veil(v,uDepth),day=exp(-KD*uDepth)*uDay+uTorch*.03;
    vec3 c=mix(sea*1.05,sky*1.5,rim*.55+top*.45)+day*(.9*smoothstep(.30,.0,length(q-vec2(-.28,-.45)))+.35*rim*top);
    gl_FragColor=vec4(tone(c),a*(.13+.62*rim+.25*top)*smoothstep(1.,.90,r));}`);
{const p=air.geometry.attributes.k.array;for(let i=0;i<NB;i++)p[i*2]=0}
const bub=Array.from({length:NB},()=>({p:V(0,0,0),v:0,r:0,w:rnd()*9}));let nb=0;
function puff(big){const b=bub[nb=(nb+1)%NB],side=rnd()<.5?-1:1,wide=Math.min(1,cam.aspect*.75);
  b.r=.0007+Math.pow(rnd(),3)*.0045+(rnd()<.05?.004+rnd()*.007:0);
  if(big){b.p.copy(eye).addScaledVector(right,(rnd()-.5)*1.9*wide).addScaledVector(fwd,.5+rnd()*1.6).add(w1.set(0,-.3-rnd()*1.2,0));b.v=.15+rnd()*.2;return}
  b.p.copy(eye).addScaledVector(right,side*(.15+Math.pow(rnd(),1.5)*.22)*wide).addScaledVector(fwd,.30+rnd()*.22).add(w1.set(0,-.30-rnd()*.10,0));b.v=.1}
const burst=n=>{for(let i=0;i<(calm?n/4:n);i++)puff(1)};
function rise(dt,T){const p=air.geometry.attributes.position,k=air.geometry.attributes.k;bub.forEach((b,i)=>{if(b.r>0){b.v=Math.min(b.v+dt*1.6,.17+Math.min(b.r*55,.2));b.p.y+=b.v*dt;const z=.06+b.r*9;b.p.x+=(Math.sin(T*7+b.w)*z+me.v.x*.35+U.uFlow.value.x)*dt;b.p.z+=(Math.cos(T*6+b.w*2)*z+me.v.z*.35+U.uFlow.value.z)*dt;if(b.p.y>-.03||b.p.distanceTo(eye)>14)b.r=0}
  p.array[i*3]=b.p.x;p.array[i*3+1]=b.p.y;p.array[i*3+2]=b.p.z;k.array[i*2]=b.r*2});p.needsUpdate=k.needsUpdate=true}

// ink, and sand kicked up by a beak: soft puffs that spread and fade
const NS=small?90:200,soft=pts(NS,`attribute vec2 k;attribute vec3 c;uniform float uPx;varying float a;varying vec3 vP,vC;void main(){vP=position;vC=c;a=k.y;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=k.y>0.?clamp(uPx*k.x/max(-p.z,.2),1.,180.):0.;}`,
  `varying float a;varying vec3 vP,vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(seen(vC*(exp(-KD*uDepth)*uDay+uTorch*.05),vP),a*smoothstep(1.,.0,d));}`),bits=Array.from({length:NS},()=>({p:V(0,-99,0),v:V(0,0,0),t:0,l:1,r:0,a:0}));let ns=0;soft.geometry.setAttribute('c',new THREE.BufferAttribute(new Float32Array(NS*3),3));soft.geometry.attributes.k.array.fill(0);
function smoke(at,n,r,c,al,life){for(let i=0;i<n;i++){const j=ns=(ns+1)%NS,b=bits[j];b.p.copy(at);b.v.set(rnd()-.5,rnd()*.7-.25,rnd()-.5).multiplyScalar(r*5);b.t=b.l=life*(.6+rnd()*.4);b.r=r*(.8+rnd());b.a=al;soft.geometry.attributes.c.array.set(c,j*3)}soft.geometry.attributes.c.needsUpdate=true}
function settle(dt){const p=soft.geometry.attributes.position,k=soft.geometry.attributes.k;let any=0;bits.forEach((b,i)=>{if(b.t>0){any=1;b.t-=dt;b.v.multiplyScalar(Math.exp(-dt*2.4));b.p.addScaledVector(b.v,dt).addScaledVector(U.uFlow.value,dt*.7)}const q=1-b.t/b.l;p.array.set([b.p.x,b.p.y,b.p.z],i*3);k.array[i*2]=b.r*(1+q*3.2);k.array[i*2+1]=b.t>0?b.a*(1-q)*smooth(0,.08,q):0});soft.visible=!!any;p.needsUpdate=k.needsUpdate=true}
// a few minutes into the night the corals let go of their eggs, and it snows upward
const lay={value:0},eggs=pts(small?300:700,`attribute vec2 k;uniform vec3 uEye,uGone;uniform float uT,uPx,uLay;varying float a;varying vec3 vP;void main(){vec3 p=mod(position*1.4+uGone+vec3(sin(uT*.3+k.x*9.)*.3,uT*(.05+.05*k.y),cos(uT*.25+k.y*9.)*.3)-uEye+4.9,9.8)-4.9;float r=length(p);a=step(k.x,uLay)*smoothstep(4.9,3.2,r)*smoothstep(.2,.5,r);vP=p+uEye;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);gl_PointSize=a*clamp(uPx*(.0035+.002*k.y)/r,1.5,14.);}`,
  `varying float a;varying vec3 vP;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;vec3 n=vec3(q.x,-q.y,sqrt(max(1.-d*d,0.)));vec3 l=normalize(uLamp-vP);vec3 e=lightAt(vP,vec3(0.,1.,0.),1.,.6);gl_FragColor=vec4(seen(vec3(.92,.62,.50)*(e+uGain.g*.0+beam(l,length(uLamp-vP))*.5)*(.6+.4*n.z),vP),a*smoothstep(1.,.8,d));}`);eggs.material.uniforms.uLay=lay;

// a pufferfish's circle, ploughed into the sand
{const N=112,M=34,g=new THREE.BufferGeometry(),p=[],q=[],ix=[];const lift=(r,a)=>r>1.14?-.05:.012+(r>.34?.10*smooth(.34,.5,r)*smooth(1.1,.98,r)*(.5+.5*Math.cos(a*26+Math.sin(r*9)*.15)):.012*Math.sin(a*7+r*30)*Math.sin(r*40))+.07*Math.exp(-Math.pow((r-1.03)/.05,2));
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const r=j/M*1.18,a=i/N*6.283,x=circle.x+Math.cos(a)*r,z=circle.z+Math.sin(a)*r;p.push(x,onBed(x,z,GRID(small))+lift(r,a),z);q.push(0,1);if(i<N&&j<M){const v=i+j*(N+1);ix.push(v,v+1,v+N+1,v+1,v+N+2,v+N+1)}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(q,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(200)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals()}const m=new THREE.Mesh(g,bedMat);scene.add(m);beds.push(m)}

// ---------- the ones you only see if you turn round
// d = how deep you must be, n = how many come, v = metres a second, night = more likely after dark
const RARE=[{id:'whaleshark',len:9,d:[5,46],n:1,v:1.5},{id:'oceanmanta',len:4.6,d:[6,46],n:2,v:1.6},{id:'hammerhead',len:3.6,d:[14,46],n:3,v:1.7,night:2},{id:'tiger',len:3.8,d:[6,46],n:1,v:1.5,night:3},{id:'dolphin',len:2.5,d:[1,24],n:6,v:3},{id:'sailfish',len:2.5,d:[1,20],n:2,v:3.4},{id:'dugong',len:2.6,d:[2,18],n:1,v:1.1},{id:'sunfish',len:2,d:[14,46],n:1,v:.9},{id:'humpback',len:12.5,d:[9,46],n:1,v:2},{id:'orca',len:6,d:[4,40],n:3,v:2.8}];
let guest=null,nextGuest=20,lastGuest='';
const inView=(p,r=30)=>{w3.subVectors(p,eye);const l=w3.length();return l<r&&w3.dot(look)/l>edge+.05};
function invite(id){const d=depthNow(),c=id?RARE.filter(r=>r.id==id):RARE.filter(r=>d>=r.d[0]&&d<=r.d[1]&&r.id!=lastGuest).flatMap(r=>Array(r.night&&env.night>.5?r.night:1).fill(r)),r=c[rnd()*c.length|0];if(!r)return false;
  // it crosses behind your back, from one side to the other, as close as its size allows
  const back=V(-fwd.x,0,-fwd.z).normalize(),dir=V(right.x,0,right.z).multiplyScalar(rnd()<.5?1:-1);
  for(const gap of[1,1.5,2.1]){const mid=V(eye.x,0,eye.z).addScaledVector(back,clamp(r.len*.42+1.6,2.6,7)*gap);let y=eye.y+.3;for(let q=-9;q<=9;q++){const x=mid.x+dir.x*q*1.5,z=mid.z+dir.z*q*1.5;y=Math.max(y,floorAt(x,z)+r.len*.2+.8)}
    if(y>-r.len*.12-.5||y>eye.y+4.5||Math.hypot(mid.x,mid.z)>58)continue;
    guest={r,dir,mid,y,s:-19,seen:0,mesh:r.mesh||(r.mesh=crowd(shape[r.id].near,hide(r.id),r.n)),list:Array.from({length:r.n},(_,i)=>({id:r.id,s:r.len*(1-i*.07),p:V(0,-99,0),f:V(0,0,0),off:V(-i*r.len*.62,(i%2-.3)*r.len*.22*Math.min(i,1),(i%2?1:-1)*Math.ceil(i/2)*r.len*.42),ph:i*1.7}))};
    lastGuest=r.id;Sound.call(r.id,-Math.sign(dir.dot(right)));return true}return false}

// ---------- moments. Every minute or so the reef does something, close to where you are. Never two at once, never the same twice running
let nextMoment=28,lastMoment='',busy=0;
const ahead=(q,side=0)=>V(eye.x-Math.sin(me.yaw+side)*q,0,eye.z-Math.cos(me.yaw+side)*q), wideOf=()=>Math.acos(clamp(edge,-1,1));
// nothing between you and it
const clear=p=>{for(let t=.12;t<.93;t+=.09){const x=mix(eye.x,p.x,t),y=mix(eye.y,p.y+.12,t),z=mix(eye.z,p.z,t);if(floorAt(x,z)>y-.05)return false;let hit=0;if(t<.85)around(x,z,o=>{if(Math.hypot(o.p.x-x,o.y-y,o.p.z-z)<o.r*.85)hit=1});if(hit)return false}return true};
const kuda=kindOf('kuda');
const MOMENTS={
  // an octopus you have already looked straight at
  reveal(){const a=octo.find((o,i)=>i<2&&o.state==0&&!inView(o.p,14));if(!a)return 0;for(let i=0;i<160;i++){const p=ahead(2+rnd()*6,(rnd()-.5)*1.1);p.y=floorAt(p.x,p.z);const n=slope(p.x,p.z,.3);if(n.y<.34||bed(p.x,p.z)[1]<.7||eye.y-p.y>6.5||p.y>-3)continue;let c=9;around(p.x,p.z,o=>{if(o.s>.36)c=Math.min(c,Math.hypot(o.p.x-p.x,o.p.z-p.z)-o.s*.5)});if(c<.05||!clear(p))continue;
    a.p.copy(p);a.n.copy(n);a.t.set(p.x+(rnd()-.5)*1.4,0,p.z+(rnd()-.5)*1.4);a.t.y=floorAt(a.t.x,a.t.z);a.n2=slope(a.t.x,a.t.z,.3);a.home={p:p.clone(),n:n.clone()};a.o=[1,0,0,a.ph];a.told=0;a.state=3;a.wait=14;return 16}return 0},
  // a shark comes in from the side, twice through the thickest of the fish, and leaves
  shark(){const c=[];for(const s of shoals)if(s.id!='bait'&&s.id!='trevally'&&s.id!='kamasu')for(let i=0;i<s.list.length;i+=3){const o=s.list[i],l=o.p.distanceTo(eye);if(l>3.5&&l<17&&inView(o.p,17)&&o.p.y>floorAt(o.p.x,o.p.z)+.4)c.push(o)}for(const a of agents)if((a.k.way=='hover'||a.k.way=='school')&&a.k.v&&a.s<.35&&a.p.distanceTo(eye)>3.5&&inView(a.p,14))c.push(a);if(c.length<3)return 0;
    c.sort((a,b)=>a.p.distanceTo(eye)-b.p.distanceTo(eye));const o=c[Math.min(c.length-1,rnd()*4|0)],pack=env.night>.5?3:1,side=rnd()<.5?1:-1;kindOf('blacktip').filter(a=>!a.go&&!inView(a.p,FAR)).slice(0,pack).forEach((a,i)=>{const from=ahead(8+i,side*(wideOf()+.35));from.y=Math.max(o.p.y+1+i*.5,floorAt(from.x,from.z)+1);a.p.copy(from);a.fl=floorAt(from.x,from.z);a.v.set(0,0,0);a.f.subVectors(o.p,from).normalize();a.bite=1;
      const hit=o.p.clone(),past=hit.clone().addScaledVector(w1.subVectors(hit,from).setY(0).normalize(),4.5),back=hit.clone().add(V((rnd()-.5)*2,.4,(rnd()-.5)*2));for(const p of[hit,past,back])p.y=Math.max(p.y,floorAt(p.x,p.z)+.8);
      const strike=()=>{if(inView(a.p,16)){smoke(w0.copy(a.p).addScaledVector(a.f,.6),small?6:14,.03,[1.5,1.6,1.7],.5,2.6);say('shark')}};
      a.go={p:hit,v:4.2,r:.9,t:9,then:()=>{strike();a.go={p:past,v:4.4,r:1,t:5,then:()=>{a.go={p:back,v:4.6,r:.9,t:6,then:()=>{strike();a.go={p:from,v:2.6,r:2,t:12,then:()=>{a.bite=0}}}}}}}}});return 24},
  // the ball of baitfish drifts in, and the jacks find it
  hunt(){const d=-eye.y;if(d<4||d>24||inView(ball,FAR+4)||env.night>.6)return 0;const q=ahead(11),f=ahead(33);if(Math.hypot(q.x,q.z-10)>46)return 0;q.y=clamp(eye.y+.6,-20,-5);f.y=q.y;ballAt.copy(f);ball.copy(f);ballTo.copy(q);raidT=38;return 40},
  // two seahorses meet beside a coral and dance
  dance(){const d=-eye.y;if(d<5||d>34||kuda.some(a=>a.p.distanceTo(eye)<9))return 0;let b=null;for(let i=0;i<14;i++){const p=ahead(3.5+rnd()*5,(rnd()-.5)*.8);around(p.x,p.z,o=>{if(['fan','leather','xenia','finger','staghorn','scroll'].includes(o.id)&&o.s>.35&&eye.y-o.p.y<4&&eye.y-o.p.y>-1.5){const l=Math.abs(o.p.distanceTo(eye)-4.5);if((!b||l<b.l)&&o.p.distanceTo(eye)>2.8){const at=o.p.clone().addScaledVector(w1.subVectors(eye,o.p).setY(0).normalize(),o.s*.55+.18);at.y=Math.max(o.y,floorAt(at.x,at.z)+.22);if(clear(at))b={at,l}}}})}if(!b)return 0;const at=b.at;kuda.forEach((a,i)=>{a.dance={at,t:0,i};a.p.copy(at)});return 45},
  // a cuttlefish walks on, wearing its moving stripes
  cuttle(){const a=kindOf('cuttle').find(a=>!inView(a.p,FAR)&&!a.go);if(!a)return 0;const f=ahead(6,(rnd()<.5?1:-1)*(wideOf()+.25)),q=ahead(3.6,(rnd()-.5)*.4);for(const p of[f,q])p.y=floorAt(p.x,p.z)+.5;if(eye.y-q.y>4||q.y>eye.y+.4||f.y>eye.y+1||-q.y>28||!clear(q))return 0;a.p.copy(f);a.fl=floorAt(f.x,f.z);a.v.set(0,0,0);a.go={p:q,v:.7,r:.4,t:16,then:()=>{a.t.copy(a.p);a.next=1e9;setTimeout(()=>a.next=0,2e4)}};return 24}
};
function waltz(a,dt,T){const d=a.dance;d.t+=dt;const w=T*.55+d.i*3.14159,R=.085+.05*Math.sin(T*.21),s=a.s;a.p.set(d.at.x+Math.cos(w)*R,d.at.y+Math.sin(T*.7+d.i*1.2)*.045,d.at.z+Math.sin(w)*R);X.set(-Math.cos(w),0,-Math.sin(w));Z.crossVectors(X,UP).normalize();const lean=Math.sin(T*.9+d.i)*.14;Y.copy(UP).addScaledVector(X,lean).normalize();Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z);
  a.M.makeBasis(X,Y,Z).scale(w0.set(s,s,s)).setPosition(a.p);const b=.5+.5*Math.sin(T*.8);a.o=[1+.55*b,1+.35*b,1-.1*b,a.ph+=dt*3]}
function moments(dt,T){fright.length=0;for(const a of kindOf('blacktip'))if(a.bite&&a.go)fright.push(a.p);if(sub||!me.in||ask)return;busy-=dt;
  if(guest||busy>0||(nextMoment-=dt)>0)return;const c=Object.keys(MOMENTS).filter(k=>k!=lastMoment).sort(()=>rnd()-.5);if(!told.reveal)c.sort((a,b)=>(b=='reveal')-(a=='reveal'));for(const k of c){const t=MOMENTS[k]();if(t){lastMoment=k;busy=t;nextMoment=25+rnd()*45;return}}nextMoment=3}
function visit(dt,T){if(!guest){if(me.in&&!sub&&!ask&&(nextGuest-=dt)<0)nextGuest=busy<=0&&invite()?55+rnd()*60:4;return}
  const g=guest,{r}=g;g.s+=r.v*dt;g.mesh.count=0;let close=99,head=g.list[0];
  for(const a of g.list){a.p.copy(g.mid).addScaledVector(g.dir,g.s+a.off.x);a.p.x-=g.dir.z*a.off.z;a.p.z+=g.dir.x*a.off.z;const need=floorAt(a.p.x+g.dir.x*3,a.p.z+g.dir.z*3)+a.s*.2+.6;a.y=a.y==null?Math.max(g.y+a.off.y,need):mix(a.y,Math.min(Math.max(g.y+a.off.y,need),-a.s*.1-.3),1-Math.exp(-dt*1.2));a.p.y=a.y+Math.sin(T*.5+a.ph)*.15;
    const l=a.p.distanceTo(eye);close=Math.min(close,l);X.copy(g.dir);X.y=clamp((need-a.p.y)*.05,-.12,.2);X.normalize();a.f.copy(X);Z.crossVectors(X,UP).normalize();Y.crossVectors(Z,X);a.ph+=dt*(r.len>5?1.1:r.id=='oceanmanta'?1.3:r.v>2.5?6:2.2);if(l<FAR+8)put(g.mesh,sM.makeBasis(X,Y,Z).scale(w0.set(a.s,a.s,a.s)).setPosition(a.p),[1,1,1,a.ph]);if(inView(a.p,20))g.seen+=dt}
  done(g.mesh);w1.subVectors(head.p,eye);Sound.pass(clamp(w1.dot(right)/Math.max(w1.length(),1),-1,1),smooth(20,3,close)*Math.min(1,.25+r.len*.08));
  if(g.seen>.7&&!g.met){g.met=1;meet(r.id,head)}
  if(g.s>32){Sound.pass(0,0);g.mesh.count=0;g.mesh.visible=false;if(!g.met){trip.missed.push([r.id,depthNow(),r.n]);told.missed=0;say('missed')}guest=null}}

// ---------- moving water
// Natural: the tide does what it likes. Mostly slack, then a current builds, carries you off along the edge, and dies away
const FLOWS=[['Natural',-1],['Still',0],['Drift',1],['Strong',2],['Surge',3],['Down',4]];let fi=0,tide=0,pull=1,nature=0,turn=0;const run=V(0,0,0);
function tides(dt){if(FLOWS[fi][1]>=0||!me.in||sub)return;nature+=dt;const t=nature-turn*170;if(t>170){turn++;return}
  if(t<40){tide=0;pull=0}else{if(!tide){const q=rnd();tide=q<.62?1:q<.85?2:3;told[['','drift','strong','surge'][tide]]||setTimeout(()=>{if(tide<1||fi)return;if(tide==2)alarm('strong');else say(['','drift','','surge'][tide])},9e3)}pull=smooth(40,62,t)*smooth(168,142,t)}}
function flowAt(p,T,out){out.set(0,0,0);if(!tide||sub)return out;const f0=floorAt(p.x,p.z),h=clamp(p.y-f0,0,9),low=mix(.3,1,smooth(.4,3,h))*(.85+.15*Math.sin(T*.41+p.x*.1));                    // slower close to the reef: that is where divers shelter
  // one wide slow turn round the island. From the middle it takes you out to the edge, then along the wall, the pinnacles or the terraces
  const x=p.x/1.25,z=p.z-14,r=Math.hypot(x,z)||1,ring=V0=>out.set(z/r,0,-x/r).multiplyScalar(V0*low*smooth(0,6,r)).addScaledVector(w0.set(x/r,0,z/r),clamp((29-r)/10,-1,.7)*V0*.6*low);
  if(tide==1)ring(.45);else if(tide==2)ring(1.3);else if(tide==3)out.set(.35,0,1).multiplyScalar(Math.sin(T*.8)*1.0*Math.exp(p.y*.07)*(calm?.3:1));
  else{ring(.3);const g=slope(p.x,p.z,1.5);out.y=-.7*Math.max(smooth(40,46,p.z),smooth(.9,.6,g.y),smooth(9,5,Math.hypot(p.x-HOLE[0],p.z-HOLE[1])))*smooth(.8,3,h)*smooth(46,30,-p.y)}
  return out.multiplyScalar(pull)}

// ---------- you
const me={p:V(-9,-3.2,17),v:V(0,0,0),yaw:-.75,pitch:-.2,vy:0,vp:0,in:false}, fwd=V(0,0,-1), right=V(1,0,0);
// what the visitor can switch, and where each one is on its way to
const on={night:0,rain:0,murk:0,glow:0},env={night:0,rain:0,murk:0,glow:0};let flash=0,bolt=20;
const COLD=22;                                                    // the thermocline: warm water lies on cold
// this dive, for the log. Kept in this browser only; without storage it simply starts at one again
const trip={n:1,far:0,t:0,max:0,path:[],every:1,met:new Map(),saw:new Set(),missed:[]},store=(()=>{try{return JSON.parse(localStorage.getItem('reef-log'))||{}}catch(_){return{}}})();trip.n=(store.n|0)+1;
let ask=null,later=0,deepest=0,stop=0,fall=0;const told={};
const press={id:null,x:0,y:0,sx:0,sy:0,t:0,moved:false,swim:0,lt:0}, keys={};
const RAD=()=>cam.fov*Math.PI/180/innerHeight;
const learn={look:0,swim:0};
// looking closer: the view narrows onto the thing you chose and keeps it in sight as it moves
const ZOOM=9;let zoom=1,want=1,follow=null,pinch=null;const fingers=new Map();
// close enough to fill about half your view with an animal, and never so close to a coral that it turns to mush
const most=()=>{if(!follow)return 2.4;const t=Math.tan((innerWidth>innerHeight?62:74)*Math.PI/360)*Math.min(1,cam.aspect);return clamp(1.05*t*follow.p.distanceTo(eye)/follow.s,1.3,ZOOM)};
const closer=(f,x=innerWidth/2,y=innerHeight/2)=>{if(f>1&&(!follow||want<1.15))follow=pick(x,y,1,1);want=clamp(want*f,1,most())};
const spread=()=>{const[a,b]=[...fingers.values()];return{d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
sea.addEventListener('pointerdown',e=>{sea.focus({preventScroll:true});fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{sea.setPointerCapture(e.pointerId)}catch(_){}me.vy=me.vp=0;
  if(fingers.size>1){press.id=null;press.swim=0;if(fingers.size==2){pinch={...spread(),z:want};if(!follow||want<1.15)follow=pick(pinch.x,pinch.y,1,1)}return}
  press.id=e.pointerId;Object.assign(press,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,at:performance.now(),t:performance.now(),lt:e.timeStamp,moved:false,swim:0});sea.classList.add('look')});
sea.addEventListener('pointermove',e=>{const g=fingers.get(e.pointerId);if(g){g.x=e.clientX;g.y=e.clientY}if(pinch){want=clamp(pinch.z*spread().d/pinch.d,1,most());return}
  if(e.pointerId!==press.id)return;const dx=e.clientX-press.x,dy=e.clientY-press.y,dt=Math.max(e.timeStamp-press.lt,1)/1000,k=RAD();press.x=e.clientX;press.y=e.clientY;press.lt=e.timeStamp;press.at=performance.now();auto.eyes=5;
  if(Math.hypot(e.clientX-press.sx,e.clientY-press.sy)>9){press.moved=true;follow=null}
  me.yaw+=dx*k;me.pitch=clamp(me.pitch+dy*k,-1.5,1.5);me.vy=mix(me.vy,dx*k/dt,.4);me.vp=mix(me.vp,dy*k/dt,.4);learn.look+=Math.abs(dx)});
const lift=e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;if(!fingers.size)sea.classList.remove('look');if(e.pointerId!==press.id)return;press.id=null;if(e.timeStamp-press.lt>90||calm)me.vy=me.vp=0;if(e.type=='pointerup'&&!press.moved&&!press.swim&&performance.now()-press.t<320)touch(e.clientX,e.clientY);press.swim=0};
sea.addEventListener('pointerup',lift);sea.addEventListener('pointercancel',lift);sea.addEventListener('contextmenu',e=>e.preventDefault());
sea.addEventListener('wheel',e=>{e.preventDefault();if(me.in)closer(Math.exp(clamp(-(e.deltaMode?e.deltaY*30:e.deltaY)*(e.ctrlKey?.01:.0011),-.16,.16)),e.clientX,e.clientY)},{passive:false});
const MOVE={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',ArrowRight:'r',KeyA:'a',KeyD:'d',Space:'u',KeyE:'u',KeyC:'n',KeyQ:'n',PageUp:'pu',PageDown:'pd'}, SIGN={'+':'zi','=':'zi','-':'zo','_':'zo'};   // signs move between keyboards, so they go by what is printed on them
// buttons that act for as long as they are held; a tap, or a click from a keyboard or screen reader, gives one nudge
const hold=(id,k,nudge)=>{const b=$(id),off=()=>{keys[k]=0};b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(_){}keys[k]=1;nudge()});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,off);b.addEventListener('click',e=>{if(!e.detail)nudge()});b.addEventListener('contextmenu',e=>e.preventDefault())};
hold('up','u',()=>me.v.y+=.4);hold('down','n',()=>me.v.y-=.4);hold('closer','zi',()=>closer(1.35));hold('wider','zo',()=>closer(1/1.35));
addEventListener('keydown',e=>{if(!me.in||$('book').open||e.target.tagName=='BUTTON'&&e.code=='Space'||e.ctrlKey||e.metaKey||e.altKey)return;if(ask&&(e.code=='KeyY'||e.code=='KeyN'))return answer(e.code=='KeyY');if(e.target.tagName=='INPUT'&&e.code!='Escape')return;if(e.code=='KeyM'&&up1)return showMore(!box.classList.contains('open'));if(e.code=='Escape'&&$('plan').classList.contains('on'))return planned(false);if(e.code=='Escape'&&warned&&!stop&&!box.classList.contains('open'))return hush1();if(e.code=='Escape'&&up1)return away();if(e.code=='KeyI')return $('gauge').click();if(e.code=='KeyG')return planned(!$('plan').classList.contains('on'));if(e.code=='KeyF')return $('torch').click();if(e.code=='Enter'&&e.target==sea)return touch(innerWidth/2,innerHeight/2,1);if(e.key=='0'||e.key=='Escape')want=1;const m=MOVE[e.code]||SIGN[e.key];if(m){if(m=='zi'&&!keys.zi)closer(1.12);keys[m]=1;e.preventDefault()}});
addEventListener('keyup',e=>{const m=MOVE[e.code]||SIGN[e.key];if(m)keys[m]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

// you are not a ghost: corals and boulders ease you round them, so your face never ends up inside one
const was=V(0,0,0);                                                 // where you were about a second ago: jitter against a coral is not progress
let moved=0,wedged=0;                                                          // caught between two of them: let go, and slip past
function bump(dt){if(sub)return;const hold=1-smooth(.5,1.4,wedged);around(me.p.x,me.p.z,o=>{const x=me.p.x-o.p.x,y=me.p.y-o.y,z=me.p.z-o.p.z,l=Math.hypot(x,y,z)||1,q=o.r+.55-l;if(q>0&&o.s>.25){const k=Math.min(q*hold*dt*6,2.5*dt)/l;me.p.x+=x*k;me.p.y+=Math.max(y,l*.35)*k;me.p.z+=z*k;const into=(me.v.x*x+me.v.y*y+me.v.z*z)/l;if(into<0&&hold>.5){me.v.x-=x/l*into*.6;me.v.y-=y/l*into*.6;me.v.z-=z/l*into*.6}}})}
let clamber=0;
// whatever turns your head for you does it like a neck: it speeds up, slows down and never snaps. Your own hand on the view is always direct
const neck={y:0,p:0,ty:0,tp:0},face=(w,k)=>{const a=Math.atan2(-w.x,-w.z)-me.yaw;neck.ty+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,k)};
function turnHead(dt){const k=1-Math.exp(-dt*2.5);neck.y=mix(neck.y,clamp(neck.ty/dt,-.5,.5),k);neck.p=mix(neck.p,clamp(neck.tp/dt,-.3,.3),k);if(press.id!=null)neck.y=neck.p=0;me.yaw+=neck.y*dt;me.pitch=clamp(me.pitch+neck.p*dt,-1.5,1.5);neck.ty=neck.tp=0}
// your eyes float a moment behind your body, so a nudge from a coral or the sand reaches you as a glide
const head=V(0,0,0),lag=V(0,0,0);function float(dt){if(head.distanceTo(me.p)>1.5||sub){head.copy(me.p);lag.copy(me.p)}else{const k=1-Math.exp(-dt*13);lag.lerp(me.p,k);head.lerp(lag,k);head.y=Math.max(head.y,floorAt(head.x,head.z)+.3)}}
// the way deeper sometimes crosses a sill: see it coming and rise over it
const onward=out=>{if(!deeper(me.p.x,me.p.z,out))return false;for(const q of[.8,1.8])if(floorAt(me.p.x+out.x*q,me.p.z+out.z*q)>me.p.y-.7){clamber=Math.max(clamber,1);break}if(clamber>0&&me.v.y<.2)me.v.y=.2;return true};
// only your own fins change your depth. A wall turns you aside; it never carries you up it
                                                      // caught behind a ridge while trying to get somewhere: go over it, unhurried
function footing(dt,x0,y0,z0,rise){const p=me.p;let left=2.5*dt;clamber=rise<1?0:wedged>.5&&p.y-floorAt(p.x,p.z)<1.6?2.6:Math.max(0,clamber-dt);p.y=Math.min(p.y,y0+rise*dt);
  for(let i=0;i<3;i++){const ax=p.x+fwd.x*.5,az=p.z+fwd.z*.5,a=floorAt(ax,az)>floorAt(p.x,p.z),x=a?ax:p.x,z=a?az:p.z,up=floorAt(x,z)+.75-p.y;if(up<=0)break;
    const n=slope(x,z,.6),h=Math.hypot(n.x,n.z),grade=h/n.y;
    if(grade>.6&&clamber<=0){const push=Math.min(up/grade+.01,left),k=push/h,into=(me.v.x*n.x+me.v.z*n.z)/h/h;left-=push;p.x+=n.x*k;p.z+=n.z*k;if(into<0){me.v.x-=n.x*into;me.v.z-=n.z*into}}
    else{p.y+=Math.min(up,Math.max(rise>8?1.6:rise,.4)*dt);if(me.v.y<0)me.v.y*=.5;break}}
  if(clamber>0&&p.y<floorAt(p.x,p.z)+1.6)p.y=Math.max(p.y,Math.min(y0+.9*dt,floorAt(p.x,p.z)+1.6));
  if(p.y<floorAt(p.x,p.z)+.3&&y0>=floorAt(x0,z0)+.29){p.x=x0;p.z=z0;p.y=Math.max(p.y,floorAt(x0,z0)+.3)}}
let stroke=0;const breath={len:6.6,t:0,phase:0};
function swim(dt,T){
  if(press.id!=null&&!press.swim&&performance.now()-press.at>(press.moved?550:260))press.swim=1;            // look round, then rest your finger where you want to go
  if(press.id==null&&!calm){me.yaw+=me.vy*dt;me.pitch=clamp(me.pitch+me.vp*dt,-1.5,1.5);const f=Math.exp(-dt*4.2);me.vy*=f;me.vp*=f}
  me.yaw+=((keys.l||0)-(keys.r||0))*dt*1.15;me.pitch=clamp(me.pitch+((keys.pu||0)-(keys.pd||0))*dt*.8,-1.5,1.5);
  if(keys.zi||keys.zo)want=want*Math.exp(((keys.zi||0)-(keys.zo||0))*dt*1.1);want=clamp(want,1,most());
  const z0=zoom;zoom*=Math.pow(want/zoom,calm?1:1-Math.exp(-dt*(pinch?22:4.5)));if(Math.abs(zoom-z0)>1e-4)lens();if(want<1.02&&zoom<1.1)follow=null;
  if(follow){w1.subVectors(follow.p,eye);const r=w1.length(),k=(1-Math.exp(-dt*5))*smooth(1,1.6,zoom),a=Math.atan2(-w1.x,-w1.z)-me.yaw;if(r>FAR)follow=null;else{me.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*k;me.pitch+=(clamp(Math.asin(w1.y/r),-1.5,1.5)-me.pitch)*k;me.vy=me.vp=0}}
  fwd.set(-Math.sin(me.yaw)*Math.cos(me.pitch),Math.sin(me.pitch),-Math.cos(me.yaw)*Math.cos(me.pitch));right.set(Math.cos(me.yaw),0,-Math.sin(me.yaw));
  const go=me.in?(press.swim||0)+(keys.f||0)-(keys.b||0):0,side=(keys.d||0)-(keys.a||0),up=(keys.u||0)-(keys.n||0),sx=me.p.x,sy=me.p.y,sz=me.p.z;if(keys.l||keys.r||keys.pu||keys.pd)auto.eyes=5;
  // kick, then glide: one push of the fins every two seconds or so, and the water slows you in between
  stroke+=go?dt:-stroke;const kick=calm?1:.82+.42*Math.pow(Math.max(Math.sin(stroke*2.7+.5),0),1.4);me.v.addScaledVector(fwd,clamp(go,-1,1)*(go<0?1:2.35)*kick*dt).addScaledVector(right,side*1.1*dt);me.v.y+=up*(up<0?2.7:1.05)*dt;if(go)learn.swim+=dt;if(go&&!pinch)want=mix(want,1,1-Math.exp(-dt*1.6));        // swim off and your eyes open wide again

  me.v.multiplyScalar(Math.exp(-dt*1.05));if(!up&&!go)me.v.y*=Math.exp(-dt*(sub?4:1.6));                        // let go and you hang where you are
  if(go||side||up)lead(false);const led=guide(dt);
  const r=Math.hypot(me.p.x,me.p.z-10);if(r>50&&!sub){const f=(r-47)*.16*dt;me.v.x-=me.p.x/r*f*3;me.v.z-=(me.p.z-10)/r*f*3}          // a gentle current brings you back
  me.p.addScaledVector(me.v,dt);tides(dt);fall=0;flowAt(me.p,T,run);U.uFlow.value.lerp(run,1-Math.exp(-dt*.8));if(me.in&&!sub){w2.copy(U.uFlow.value).multiplyScalar(auto.on?.3:1);if(me.p.y-floorAt(me.p.x,me.p.z)<2.4){const n=slope(me.p.x,me.p.z,1),q=n.x*n.x+n.z*n.z,k=w2.x*n.x+w2.z*n.z;if(k<0&&q>.004){w2.x-=n.x*k/q;w2.z-=n.z*k/q}}me.p.addScaledVector(w2,dt);if(tide!=3)trip.far+=Math.min(U.uFlow.value.length(),moved)*dt;gone.value.addScaledVector(U.uFlow.value,dt)}
  // close to the reef a diver keeps to its shape: swim level and the slope takes you down, or up and over
  if(go>0&&!sub){const h=me.p.y-floorAt(me.p.x,me.p.z),sp=Math.hypot(me.v.x,me.v.z),n=1.8/Math.max(sp,.05),t=clamp((floorAt(me.p.x+me.v.x*n,me.p.z+me.v.z*n)-floorAt(me.p.x,me.p.z))/1.8,-1.1,1.1);me.p.y+=t*sp*dt*smooth(4.6,1.6,h)*(t<0?smooth(.35,.05,fwd.y):smooth(-.25,-.05,fwd.y))}
  if(sub){const was=deep,d=deep+HOLD,rate=Math.max(1.6,d*(me.v.y>0?.3:.16));me.p.y=-HOLD;deep=Math.min(deep-me.v.y*rate*dt,limit()-HOLD);if(me.v.y<-.03&&deep-was<-me.v.y*rate*dt-1e-4){fall=deep-was;me.v.y=0}if(deep<0&&!swapping)surfaceSub();deep=Math.max(deep,-2);fall=deep-was}
  else if(me.in&&me.p.y<-limit()){me.p.y+=(-limit()-me.p.y)*Math.min(1,dt*6);if(me.v.y<-.03)offer();me.v.y=Math.max(me.v.y,0)}
  moved=was.distanceTo(me.p);if(moved>3)was.copy(me.p);const pushed=go>0||keys.n||led?.45:U.uFlow.value.length()*.35;wedged=clamp(wedged+(pushed>.05&&!ask&&moved<pushed?dt:-dt*.8),0,2.2);was.lerp(me.p,1-Math.exp(-dt));
  // going down when you are already on the bottom: the reef leads you to where it falls away
  if(!sub&&me.in&&!ask&&(keys.n||go>0&&fwd.y<-.3)&&me.p.y<floorAt(me.p.x,me.p.z)+(clamber>0?3.75:.95)&&onward(w3)){me.v.addScaledVector(w3,dt*(keys.n?3.2:2.4));if(!follow&&(keys.n?press.id==null:1))face(w3,dt*(keys.n?.9:.5))}
  turnHead(dt);bump(dt);if(!sub)footing(dt,sx,sy,sz,up>0||go>0&&fwd.y>.1?9:go>0||keys.n||led?1:Math.max(me.v.y,0)+.05);
  if(me.p.y>-.9){me.p.y+=(-.9-me.p.y)*Math.min(1,dt*4);if(me.v.y>0)me.v.y*=.6}
  // breathing lifts and lowers you
  const ph0=breath.phase;breath.t+=dt;breath.phase=(breath.t/breath.len)%1;const b=breath.phase;
  if(!sub){if(ph0>b)Sound.inhale(breath.len*.33);if(ph0<.44&&b>=.44)Sound.exhale(breath.len*.44);
    if(me.in&&b>.44&&b<.88)for(let n=dt*(small?170:380)*Math.sin((b-.44)/.44*3.14)*(.35+.65*Math.max(0,Math.sin(T*9)));n>0;n--)if(rnd()<n)puff()}
  const bob=calm?0:(b<.42?smooth(0,.42,b):1-smooth(.46,1,b))*.05,surge=calm||sub?0:Math.exp(me.p.y*.09)*.45;float(dt);
  eye.set(head.x+Math.sin(T*.62)*.10*surge,head.y+bob,head.z+Math.sin(T*.55+1)*.13*surge);
  cam.position.copy(eye);const rock=calm||sub?0:Math.min(.45,U.uFlow.value.length()*.5);cam.rotation.set(me.pitch+(calm?0:Math.sin(T*.47)*.006+bob*.05+Math.sin(T*1.13)*.007*rock)/zoom,me.yaw+(calm?0:Math.sin(T*.31)*.008)/zoom,calm?0:Math.sin(T*.39)*.009-clamp(me.vy,-1,1)*.02+Math.sin(T*.83+1)*.02*rock+(go>0?Math.sin(stroke*2.7)*.004:0));
  cam.updateMatrixWorld();cam.getWorldDirection(look);
}
// eyes adjust to the dark, and part-way to the blue: divers judge colours better than the light alone would allow, but not perfectly (Emmerson)
const CONES=[[.3139,.6395,.0465],[.1554,.7579,.0867],[.0178,.1094,.8726]], ADAPT=.8;
const LAMP=6;let glow=0;const gain=V(1,1,1);function see(dt,now){const d=Math.max(depthNow(),.3);U.uDepth.value=d;U.uDeep.value=deep;
  for(const k in env)env[k]=now?+on[k]:env[k]+(on[k]-env[k])*(1-Math.exp(-dt*2.2));
  if(env.rain>.6&&env.night>.6&&!sub&&!calm&&(bolt-=dt)<0){bolt=18+rnd()*25;flash=.16;setTimeout(()=>Sound.thunder(),900+rnd()*1500)}flash*=Math.exp(-dt*3.2);
  const day=U.uDay.value=mix(1,.011,env.night)+flash;U.uRain.value=env.rain;U.uMurk.value=env.murk;const dim=1+2.6*env.murk;U.KV.value.set(KV[0]*dim,KV[1]*dim,KV[2]*dim*1.25);
  // eyes can only open so far: past the last daylight, and at night, it stays dark
  const lum=d=>.22*Math.exp(-KD[0]*d)+.68*Math.exp(-KD[1]*d)+.1*Math.exp(-KD[2]*d),dd=Math.min(d,45),w=KD.map(k=>Math.exp(-k*dd)),l=lum(dd),e=1.18*Math.pow(Math.max(lum(d)*day*(1-.3*env.rain),.10),-.80)*(1-.5*smooth(.2,.95,look.y)*day),adapt=ADAPT*(1-.8*Math.max(env.night,smooth(45,120,d)));
  w1.set(...CONES.map(c=>e*Math.pow(l/(c[0]*w[0]+c[1]*w[1]+c[2]*w[2]),adapt)));gain.lerp(w1,now?1:1-Math.exp(-dt*1.4));U.uGain.value.copy(gain);
  // the torch is in your right hand: it points where you look, a moment later
  let far=follow?follow.p.distanceTo(eye):9;for(let q=.4;q<far;q+=.4)if(eye.y+look.y*q<floorAt(eye.x+look.x*q,eye.z+look.z*q)){far=q;break}
  glow+=((torch?(sub?1.5:1)*LAMP/Math.pow(e,.8)*clamp(.1+far*far*.045,.13,1.6):0)-glow)*(now?1:Math.min(1,dt*(torch?6:14)));const g=env.glow;U.uFluo.value=g;U.uTorch.value.set(mix(1,.02,g),mix(.98,.06,g),mix(.93,.9,g)).multiplyScalar(glow);
  stir.value=Math.max(env.night*.9,smooth(150,500,d))*clamp(.05+Math.min(me.v.length()+Math.abs(me.vy)*.3,1.6)*.38,0,.6);
  U.uLamp.value.copy(eye).addScaledVector(right,.24);U.uLamp.value.y-=.22;w2.copy(eye).addScaledVector(look,follow?Math.max(1,follow.p.distanceTo(eye)):4).sub(U.uLamp.value).normalize();U.uAim.value.lerp(w2,now?1:1-Math.exp(-dt*9)).normalize()}

// ---------- touching things
const met=new Map(Array.isArray(store.met)?store.met.filter(m=>Array.isArray(m)&&LIFE[m[0]]):[]),name=$('name');let held=null,heldT=0;
function pick(x,y,wide,alive){
  const ray=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(eye).normalize();let best=null,score=1e9;
  const tryIt=(id,p,s,o,w)=>{if(!LIFE[id])return;w2.subVectors(p,eye);const r=w2.length();if(r>Math.min(FAR,16*zoom))return;const off=Math.acos(clamp(w2.dot(ray)/r,-1,1)),can=Math.max(s*.55/r,w/zoom)*(wide?1.8:1);if(off<can){const q=r*(.5+off/can)*(w>.03?.55:1);if(q<score){score=q;best={id,p,o,s}}}};
  for(const g of dwell)if(g.mesh.visible)for(const a of g.list)tryIt(a.id,a.p,a.s,a,.05);if(sub)return best;
  if(guest)for(const a of guest.list)tryIt(a.id,a.p,a.s,a,.05);for(const a of agents)tryIt(a.id,a.p,a.s,a,.045);for(const s of shoals)for(const o of s.list)tryIt(s.id,o.p,o.s,o,.03);if(!alive)for(const s of plants)if(LIFE[s.id])for(const o of s.list)if(o.s>.13||s.id=='slug'||s.id=='shrimp'){w3.copy(o.p);w3.y+=o.s*shape[s.id].h*.5;tryIt(s.id,w3.clone(),o.s,o,.012)}
  return best}
// meeting an animal: its name floats beside it, and a slip of paper offers the rest
function meet(id,o){held=o;heldT=performance.now();name.textContent=LIFE[id][0];name.classList.add('on');const first=!met.has(id);if(first)met.set(id,Math.max(1,Math.round(depthNow())));if(!trip.met.has(id)){trip.met.set(id,{t:trip.t,d:depthNow(),pic:''});shots.push({id,o,tries:0})}
  const[co,how,d,fact]=HOW[id];slip({id,t:LIFE[id][0],s:how==co?co:co+'. '+how+'.',m:fact,facts:[['Lives',d.replace('-',' to ')+' m'],['Latin',LIFE[id][1]]],u:LIFE[id][2]},1)}
function touch(x,y,wide){const best=pick(x,y,wide);if(!best)return;if(want>1.15&&!best.o.m)follow=best;meet(best.id,best)}
function label(now){if(!held)return;if(now-heldT>2600){name.classList.remove('on');if(now-heldT>3400){held=null;return}}
  w1.copy(held.p);w1.y+=held.s*.35;w1.project(cam);if(w1.z>1){name.classList.remove('on');return}
  const hw=name.offsetWidth/2,x=clamp((w1.x+1)/2*innerWidth,hw+12,innerWidth-hw-12),y=clamp((1-w1.y)/2*innerHeight-34,14,innerHeight-90);name.style.transform=`translate(${(x-hw).toFixed(1)}px,${y.toFixed(1)}px)`}

// ---------- the log
// a picture of what you met, cut out of what you were seeing at that moment
const shots=[],print=document.createElement('canvas');print.width=320;print.height=240;
function snapshot(){const s=shots.shift();if(!s||++s.tries>700)return;const p=s.o.p,l=p.distanceTo(eye),big=(s.o.s||.4)/l;w1.copy(p).project(cam);
  if(w1.z>1||Math.abs(w1.x)>.86||Math.abs(w1.y)>.86||l>18||big*zoom<.055||me.v.length()>2.5||!clear(w0.copy(p))){shots.push(s);return}
  const W=sea.width,H=sea.height,h=clamp(big/(2*Math.tan(cam.fov*Math.PI/360))*H*1.7,H*.2,H*.95),w=Math.min(h*4/3,W),k=w*.75,x=clamp((w1.x+1)/2*W-w/2,0,W-w),y=clamp((1-w1.y)/2*H-k/2,0,H-k);try{print.getContext('2d').drawImage(sea,x,y,w,k,0,0,320,240);const m=trip.met.get(s.id);if(m)m.pic=print.toDataURL('image/jpeg',.82)}catch(_){}}
const metres=v=>Math.round(v).toLocaleString('en')+' m', long=t=>t<90?Math.round(t)+' seconds':Math.round(t/60)+' minutes', andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const SAW={reveal:'a rock turn into an octopus',camo:'an octopus vanish in its own ink',shark:'a shark hunt',hunt:'jacks tear into a ball of baitfish',dance:'two seahorses dance',guard:'a clownfish try to chase you off',mating:'two octopuses mating',team:'a grouper and a moray hunt side by side',cuttle:'stripes roll down a cuttlefish',clean:'a big wrasse having its teeth cleaned',circle:'the circle a pufferfish drew in the sand',spawn:'the coral spawn',breath:'a turtle go up for air',pygmy:'a seahorse smaller than a fingernail'};
function tale(){const out=['You were down for '+long(trip.t)+' and went to '+metres(trip.max)+'.'],m=trip.missed.at(-1),many=k=>RARE.find(r=>r.id==k).n>1;
  const big=RARE.find(r=>trip.met.has(r.id));if(big)out.push('You turned round and there was '+an(big.id)+'.');
  if(m)out.push((big?'But at ':'At ')+metres(m[1])+', '+an(m[0])+' passed right behind you. You never looked.');
  const s=[...trip.saw].filter(k=>SAW[k]).slice(0,3).map(k=>SAW[k]);if(s.length)out.push('You saw '+andList(s)+'.');
  if(trip.far>25)out.push('The current carried you '+metres(trip.far)+'.');
  if(trip.met.size)out.push(trip.met.size==1?'One new face.':'You met '+trip.met.size+' kinds of animal and coral.');else out.push('Next time, touch something to find out what it is.');return out.join(' ')}
const an=id=>{const n=LIFE[id][0].toLowerCase();return(/^[aeiou]/.test(n)?'an ':'a ')+n};
const NS2='http://www.w3.org/2000/svg',svg=(t,a,s)=>{const e=document.createElementNS(NS2,t);for(const k in a)e.setAttribute(k,a[k]);if(s)e.textContent=s;return e};
function chart(){const c=$('chart'),W=Math.max(c.clientWidth,280),H=c.clientHeight||200,P=trip.path.length>1?trip.path:[0,trip.max||1],top=34,deepOne=trip.max>60,f=v=>deepOne?Math.sqrt(v):v,full=f(Math.max(trip.max*1.2,8)),X=i=>18+i/(P.length-1)*(W-36),Y=v=>top+f(Math.max(v,0))/full*(H-top-14);
  c.setAttribute('viewBox',`0 0 ${W} ${H}`);const g=svg('linearGradient',{id:'sea-wash',x1:0,y1:0,x2:0,y2:1}),D=Math.max(trip.max*1.2,8);for(const[o,d]of[[0,0],[.12,5],[.3,12],[.6,25],[1,45]]){const q=clamp(d/D,0,1);if(!deepOne&&d>D*1.6)continue;g.append(svg('stop',{offset:deepOne?o:q,'stop-color':['#58b9c4','#2f9db6','#15729c','#0c4a78','#062a48'][[0,5,12,25,45].indexOf(d)]}))}
  const kids=[g,svg('rect',{x:0,y:0,width:W,height:H,fill:'url(#sea-wash)'}),svg('path',{class:'track',pathLength:1,'stroke-linejoin':'round','stroke-linecap':'round',d:P.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')})];
  for(const[,m]of trip.met){const u=clamp(m.t/Math.max(trip.t,1),0,1);const e=svg('circle',{class:'mark',cx:X(u*(P.length-1)).toFixed(1),cy:Y(m.d).toFixed(1),r:4.5});e.style.setProperty('--at',u.toFixed(2));kids.push(e)}
  const mi=P.indexOf(Math.max(...P)),mx=X(mi);kids.push(svg('text',{x:clamp(mx,34,W-34),y:Math.min(Y(P[mi])+19,H-6),'text-anchor':'middle'},metres(trip.max)));
  c.replaceChildren(...kids);c.setAttribute('aria-label','Your depth over '+long(trip.t)+'. Deepest '+metres(trip.max));c.classList.remove('draw');void c.getBoundingClientRect();c.classList.add('draw')}
let over=false;function openLog(end){over=!!end;away();$('bookName').textContent='Dive '+trip.n+', '+new Date().toLocaleDateString('en',{day:'numeric',month:'long'});$('story').textContent=tale();
  $('prints').replaceChildren(...[...trip.met].filter(([,m])=>m.pic).slice(0,24).map(([id,m])=>{const i=document.createElement('img');i.src=m.pic;i.alt='What you saw of '+an(id);i.width=320;i.height=240;const li=document.createElement('li');li.append(i,el('span',LIFE[id][0]),el('small',metres(m.d)));return li}));
  $('tally').textContent=met.size+' of '+Object.keys(LIFE).length;$('met').replaceChildren(...[...met].map(([id,d])=>{const li=document.createElement('li');li.append(el('span',LIFE[id][0]),el('b',d+' m'),el('i','',LIFE[id][2]?link(LIFE[id][1],LIFE[id][2]):LIFE[id][1]));return li}));
  $('stay').hidden=over;for(const k in keys)keys[k]=0;$('book').showModal();$('book').scrollTop=0;chart();if(over)keep()}
// a dive counts once you have been below 4 metres
const keep=()=>{try{localStorage.setItem('reef-log',JSON.stringify({n:trip.n-(trip.max>4?0:1),met:[...met]}))}catch(_){}};
// leave the page and it falls quiet, and what you met is kept even if you never surfaced
document.addEventListener('visibilitychange',()=>{if(me.in&&document.hidden)keep();if(Sound.ac)document.hidden?Sound.ac.suspend():Sound.ac.resume()});
function dive(){over=false;Object.assign(trip,{n:trip.n+1,far:0,t:0,max:0,path:[],every:1,met:new Map(),saw:new Set(),missed:[]});me.p.set(-9,-1.2,17);for(const k in told)delete told[k];shots.length=0;deepest=0;stop=0;zone=0;hush1();lead(false);nextGuest=20;nextMoment=28;busy=0;Object.assign(me,{yaw:-.75,pitch:-.2,vy:0,vp:0});me.v.set(0,-.9,0);want=1;follow=null;burst(NB*.7);$('book').close()}
function onDive(dt,d){trip.t+=dt;trip.max=Math.max(trip.max,d);if(trip.t>=trip.path.length*trip.every){trip.path.push(d);if(trip.path.length>400){trip.path=trip.path.filter((_,i)=>i%2==0);trip.every*=2}}
  // back at the surface, keep going up and you are in the boat
  const upTop=!sub&&d<1.6&&trip.max>4&&!warned;if(upTop&&keys.u)climb=Math.min(1,climb+dt/1.4);else climb=Math.max(0,climb-dt*4);$('climb').style.strokeDashoffset=100-climb*100;if(upTop&&!told.boat){told.boat=1;slip(TALES.boat,1)}if(climb>=1){climb=0;openLog(1)}}
let climb=0;

// ---------- kit
let torch=false;const light=v=>{torch=v;$('torch').setAttribute('aria-pressed',v)};$('torch').onclick=()=>light(!torch);
// a line that comes and goes by itself. Tap it to read more, push it down to be rid of it
const box=$('slip'),wait=[];let slipT=0,up1=null,drag=null;
const showMore=v=>{box.classList.toggle('open',v);$('slipGo').setAttribute('aria-expanded',v);$('slipMore').inert=!v;clearTimeout(slipT);if(!v&&up1)slipT=setTimeout(away,5000)};
function slip(x,now){if(up1&&!now){if(wait.length<2)wait.push(x);return}if(now&&up1&&box.classList.contains('open')&&up1.id!=x.id)showMore(false);clearTimeout(slipT);up1=x;$('slipText').textContent=x.t;$('slipSub').textContent=x.s||'';$('slipBody').textContent=x.m;$('slipFacts').replaceChildren(...(x.facts||[]).flatMap(([a,b])=>[el('dt',a),el('dd',b)]));$('slipLink').hidden=!x.u;if(x.u){$('slipLink').href=x.u;$('slipLink').textContent=x.facts&&!x.level?'More about this species':'Where this comes from'}
  box.style.transform='';box.classList.toggle('ring',!!x.ring);showMore(false);clearTimeout(slipT);box.classList.remove('go','gone');if(!box.classList.contains('on')){void box.offsetWidth}box.inert=false;box.classList.add('on');if(x.ring){void box.offsetWidth;box.classList.add('go')}slipT=setTimeout(away,x.ring||7000);seenAt=performance.now()}
function away(){clearTimeout(slipT);if(!up1)return;up1=null;box.classList.remove('on','open','go');box.classList.add('gone');$('slipGo').setAttribute('aria-expanded',false);$('slipMore').inert=true;box.inert=true;if(document.activeElement==document.body)sea.focus({preventScroll:true});box.style.transform='';if(wait.length)slipT=setTimeout(()=>{const n=wait.shift();if(n&&!up1)slip(n)},900)}
let seenAt=0;const say=(k,ring)=>{if(told[k])return;told[k]=1;trip.saw.add(k);const x=TALES[k];slip({...x,ring},ring||k=='cold')};
$('slipGo').onclick=()=>{if(!drag){const v=!box.classList.contains('open');showMore(v);if(v&&auto.on)auto.rest=Math.max(auto.rest,14)}};$('slipShut').onclick=()=>{away();sea.focus({preventScroll:true})};
box.addEventListener('pointerdown',e=>{if(e.target.closest('a'))return;drag=null;if(e.target.closest('#slipMore')&&$('slipMore').firstElementChild.scrollHeight>$('slipMore').firstElementChild.clientHeight+2)return;box.at={x:e.clientY,id:e.pointerId,lx:e.clientY,lt:e.timeStamp,v:0}});
box.addEventListener('pointermove',e=>{const a=box.at;if(!a||a.id!=e.pointerId)return;const dx=e.clientY-a.x;if(!drag&&Math.abs(dx)<9)return;if(!drag){drag=1;box.setPointerCapture(e.pointerId);box.classList.add('held')}a.v=mix(a.v,(e.clientY-a.lx)/Math.max(e.timeStamp-a.lt,1),.5);a.lx=e.clientY;a.lt=e.timeStamp;box.style.transform=`translateY(${dx>0?dx:dx*.18}px)`;box.style.opacity=clamp(1.15-Math.max(dx,0)/110,0,1)});   // it rose from below, so you push it back down
const drop=e=>{const a=box.at;box.at=null;if(!a||!drag)return;box.classList.remove('held');box.style.opacity='';if(e.type=='pointerup'&&(e.clientY-a.x>48||a.v>.4)){away();box.classList.remove('gone')}else box.style.transform='';setTimeout(()=>drag=null,0)};box.addEventListener('pointerup',drop);box.addEventListener('pointercancel',drop);
// what is worth pointing out, and how close you must be to notice it
const WATCH=[['hunt',()=>ball,22,()=>raid>.6],['team',()=>rover.p,7,()=>partner.p.distanceTo(rover.p)<2.5],['mating',()=>octo[2].p,4.5],['clean',()=>big.p,9,()=>docked(U.uT.value)&&big.p.distanceTo(desk)<.9],['circle',()=>w1.set(circle.x,floorAt(circle.x,circle.z),circle.z),6.5],
  ...kindOf('cuttle').map(a=>['cuttle',()=>a.p,4.6]),['dance',()=>kuda[0].p,4.2,()=>!!kuda[0].dance],['towers',()=>w1.set(-40,me.p.y,8),19,()=>me.p.x<-24&&me.p.y<-14],['steps',()=>w1.set(me.p.x+5,me.p.y,me.p.z),9,()=>me.p.x>27&&me.p.y<-16],['pygmy',()=>kindOf('pygmy')[0].p,2.4],['canyon',()=>w1.set(canyonX(me.p.z+5),me.p.y,me.p.z+5),16,()=>me.p.z>6&&me.p.z<38&&Math.abs(me.p.x-canyonX(me.p.z))<3.4&&me.p.y<-15],['hole',()=>w1.set(HOLE[0],me.p.y-3,HOLE[1]),11,()=>me.p.y<-15]];
let idle=0,hush=0;function notice(dt,now){if(!me.in||ask)return;if(!sub&&(hush-=dt)<0)for(const[k,p,r,ok]of WATCH)if(!told[k]&&(!ok||ok())&&inView(p(),r)&&(k=='towers'||k=='steps'||k=='hunt'||clear(w0.copy(p())))){hush=22;return say(k)}
  if(env.night>.9&&lay.value>.5)say('spawn');
  // and now and then, the name of whatever you are quietly looking at
  if(!up1&&now-seenAt>16e3&&Math.abs(me.vy)<.2&&(idle+=dt)>1.6){idle=0;const b=pick(innerWidth/2,innerHeight/2);if(b&&!met.has(b.id)&&b.p.distanceTo(eye)<7*zoom)meet(b.id,b.o)}}
// the switches: change the water, the sky and the hour
const tray=v=>{$('tray').classList.toggle('open',v);$('swaps').inert=!v;$('mix').setAttribute('aria-expanded',v)};tray(false);$('mix').onclick=()=>tray($('mix').getAttribute('aria-expanded')!='true');
for(const b of document.querySelectorAll('[data-on]'))b.onclick=()=>{const k=b.dataset.on;on[k]=on[k]?0:1;b.setAttribute('aria-pressed',!!on[k]);if(on[k]){say(k);if(k=='night'||k=='glow')light(true)}else if(k=='night'&&!sub)light(false)};

$('flow').onclick=()=>{fi=(fi+1)%FLOWS.length;const[n,t]=FLOWS[fi];tide=Math.max(t,0);pull=1;nature=turn*170;$('flowName').textContent=n;$('flow').setAttribute('aria-label','Current: '+n);$('flow').classList.toggle('lit',fi>0);const k=['tides','still','drift','strong','surge','down'][fi];told[k]=1;wait.length=0;if(WARN[k]){away();if(!stop)warn(k,...WARN[k])}else slip(TALES[k],1)};

// ---------- how deep will you go? At each level the dive stops and asks
const limit=()=>sub?BOTTOM:GATE.d;let swapping=false;
// nothing stops you: the water just grows firm for a moment. Keep going down and you slip through; swim up and it lets you be
let sureness=0,idleAsk=0;
function offer(){if(ask||swapping||performance.now()<later)return;if(auto.on&&auto.to>GATE.d)return diveSub();
  ask=1;sureness=idleAsk=0;away();hush1();$('askText').textContent=GATE.ask;$('askSafe').textContent=GATE.safe;$('ask').inert=false;$('ask').classList.add('on');document.body.classList.add('heed');Sound.alert()}
function asking(dt){if(!ask)return;const down=keys.n||((press.swim||keys.f)&&fwd.y<-.2);sureness=clamp(sureness+(down?dt/1.6:-dt*4),0,1);idleAsk=down?0:idleAsk+dt;$('sure').style.strokeDashoffset=100-sureness*100;if(sureness>=1)answer(true);else if(idleAsk>12||me.p.y>-GATE.d+.9)answer(false)}
function answer(yes){if(!ask)return;ask=null;$('ask').classList.remove('on');document.body.classList.remove('heed');$('ask').inert=true;if(document.activeElement==$('yes'))sea.focus({preventScroll:true});later=performance.now()+(yes?0:2500);if(yes){Sound.pop();diveSub()}}
$('yes').onclick=()=>answer(true);
// swapping in and out of the submarine happens behind a wall of bubbles
function change(fn){if(swapping)return;swapping=true;wait.length=0;stop=0;hush1();burst(NB);document.body.classList.add('foam');setTimeout(()=>{fn();burst(NB);sown=0;document.body.classList.remove('foam');swapping=false},calm?250:900)}
function diveSub(){change(()=>{sub=true;deep=0;want=1;follow=null;me.p.set(0,-HOLD,110);me.v.set(0,-.4,0);me.pitch=-.1;reefShown(false);U.uShadowOn.value=0;document.body.classList.add('sub');light(true);Sound.sub(true)})}
function surfaceSub(){change(()=>{sub=false;deep=0;me.p.set(0,-35,50.5);me.v.set(0,.5,0);me.yaw=0;me.pitch=.1;reefShown(true);shAt.set(1e3,0,0);document.body.classList.remove('sub');light(!!on.night);Sound.sub(false)})}
// a warning is not a note: it is big, it comes with a sound, and it stays until you have had time to act
let warnT=0,warned=null;const hush1=()=>{clearTimeout(warnT);warned=null;$('warn').classList.remove('on');if(!ask)document.body.classList.remove('heed')};
function warn(k,t,s,secs=9){clearTimeout(warnT);const fresh=warned!=k;warned=k;if($('warnText').textContent!=t)$('warnText').textContent=t;if($('warnMore').textContent!=s)$('warnMore').textContent=s;$('warn').classList.toggle('count',k=='stop');$('warn').classList.add('on');document.body.classList.add('heed');if(fresh)Sound.alert();if(secs)warnT=setTimeout(hush1,secs*1e3)}
const alarm=k=>{if(told[k]||stop||ask)return;told[k]=1;warn(k,...WARN[k])};
$('warn').onclick=()=>{if(!stop)hush1()};
// what each depth is like, who lives there and who may go
let zone=0,wasAt=0,quickly=0,said=-1e6;const zoneAt=d=>LEVELS.findLastIndex(l=>d>=l.d);
const about=d=>{const i=zoneAt(d),L=LEVELS[i];return{id:'z'+i,level:1,t:L.t,s:L.go,m:L.m,facts:[['Lives here',L.live],['Who goes',L.who],['Pressure',d<3?'About the same as on land':'About '+Math.round(d/10+1).toLocaleString('en')+' times the air at home'],['Water',Math.round(warmth(d))+'°']],u:L.u}};
const present=(x,rest)=>{slip(x,!box.classList.contains('open')||auto.on);if(auto.on&&!auto.there&&PACE[auto.s].r){auto.rest=PACE[auto.s].r*rest;if(rest==1){clearTimeout(slipT);showMore(true)}}};
$('gauge').onclick=()=>{if(up1&&up1.level&&box.classList.contains('open'))return away();slip(about(depthNow()),1);showMore(true)};
function levels(d,dt){
  const z=zoneAt(d);if(z>zone&&!ask&&!swapping){zone=z;present(about(d),1);if(sub)star(LEVELS[z].d)}
  if(sub&&d>wasAt)for(const p of PASSED)if(wasAt<p.d&&d>=p.d&&!told['p'+p.d]){told['p'+p.d]=1;present(p,.6)}wasAt=d;
  if(sub)return;deepest=Math.max(deepest,d);
  if(d>1.6&&d<5)alarm('ears');if(d>COLD-4&&d<COLD-1.5&&me.v.y<0&&!told.cold)say('colder');if(Math.abs(d-COLD)<.7)say('cold');if(d>31.5)alarm('narc');
  // too fast: here everything runs quicker than life, so it speaks up only when you truly race
  quickly=Math.max(0,quickly+(me.v.y>1.3&&d>4?dt:-dt*.7));if(quickly>1.6&&!stop&&performance.now()-said>4e4){said=performance.now();warn('fast',...WARN.fast)}
  if(!stop&&deepest>12&&d<7&&d>3&&!ask){stop=180;if(auto.on)auto.rest=0}
  if(stop){const at=d>=3&&d<=7;if(d<2.2){stop=0;deepest=0;warn('skip',...WARN.skip)}else if(d>12){stop=0;hush1()}else{
    if(at)stop=Math.max(stop-dt*10,0);                          // shortcut: ten times real speed, so three minutes take 18 seconds; use the real time if this ever trains anyone
    $('left').style.strokeDashoffset=stop/1.8;const s=Math.ceil(stop);$('clock').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');
    if(!stop){deepest=0;Sound.pop();warn('done',...WARN.done,4)}else warn('stop',WARN.stop[0],at?WARN.stop[1]:d>7?'Come up to 5 metres.':'Go back down to 5 metres.',0)}}}
// ---------- the guide: say how deep and how fast, and it swims you there
const auto={on:false,to:18,s:1,rest:0,eyes:0,there:false,wait:false,turn:1,stuck:0,h:V(0,0,0)},PACE=[{n:'Slow',v:.6,k:.035,r:10},{n:'Steady',v:1.2,k:.06,r:7},{n:'Fast',v:2.4,k:.22,r:0}];
const DIAL=[2,12,18,30,40,200,1000,4000,6000,BOTTOM],dialled=v=>{const i=Math.min(v/10|0,DIAL.length-2);const d=mix(DIAL[i],DIAL[i+1],v/10-i);return d<100?Math.round(d):d<BOTTOM?Math.round(d/10)*10:d};
function lead(v,to){if(!v&&!auto.on)return;Object.assign(auto,{on:v,there:false,wait:false,rest:0,eyes:0,stuck:0});if(v){auto.to=to;if(ask)answer(false);later=0;want=1;follow=null}leading()}
function leading(){$('leadText').textContent=auto.on?(auto.there?'At ':'To ')+metres(auto.to):'Guide me';$('halt').hidden=!auto.on||auto.there;$('halt').setAttribute('aria-label',auto.wait?'Carry on':'Pause the guide');$('halt').classList.toggle('waiting',auto.wait);$('end').hidden=!auto.on;
  const more=auto.there&&!plan.classList.contains('on'),d=DIAL.find(v=>v>auto.to+1);$('next').inert=!more;$('next').classList.toggle('on',more);if(auto.there){$('deeper').hidden=!d;$('deeper').dataset.to=d;$('deeperTo').textContent=d&&metres(d)}}
function guide(dt){auto.eyes-=dt;if(!auto.on||!me.in||swapping)return false;if(auto.wait){me.v.multiplyScalar(Math.exp(-dt*3));return false}
  // a note is read on the way: the guide slows down for it and never stands still, then puts it away and moves on
  const reading=(auto.rest-=dt)>0;if(!reading&&box.classList.contains('open')&&!auto.there)away();
  const P0=PACE[auto.s],slower=reading&&!auto.there?.3:1,P={v:P0.v*slower,k:P0.k*slower},d=sub?depthNow():-me.p.y,ease=1-Math.exp(-dt*2),free=auto.eyes<0,tilt=p=>{if(free)neck.tp+=(p-me.pitch)*dt*.7};
  if(sub){const gap=auto.to-d;if(Math.abs(gap)<.4){me.v.y=0;return arrive()}const up=gap<0,to=auto.to<=GATE.d?99:Math.abs(gap),v=Math.min(Math.max(2*slower,d*P.k*(up?1.6:1)),to*1.4+.4);me.v.y=mix(me.v.y,(up?1:-1)*v/Math.max(1.6,d*(up?.3:.16)),ease*(auto.there?0:1));tilt(up?.12:-.12);if(free)neck.ty+=dt*.03;return true}
  let goal=Math.min(auto.to,GATE.d+.5);if(stop||deepest>12&&goal<3)goal=5;const gap=goal-d,room=-floorAt(me.p.x,me.p.z)-1.1;let vx=0,vz=0,vy=0;
  if(!auto.there&&gap>.35){vy=-P.v;if(room<goal){if(onward(w3)){vx=w3.x*P.v*1.25;vz=w3.z*P.v*1.25;vy=clamber>0?.4:vy*.7}}if(free&&(vx||vz))face(w3,dt*1.1);tilt(-.38)}
  else if(!auto.there&&gap<-.35){vy=Math.min(P.v,.95)*clamp(-gap,.25,1);tilt(.12)}
  else{if(!auto.there&&!stop)arrive();vy=clamp(-gap,-.3,.3);                                       // there: drift along the reef at this depth and look about
    const x=me.p.x/1.25,z=me.p.z-14,r=Math.hypot(x,z)||1,n=slope(me.p.x,me.p.z,2);w3.set(z/r,0,-x/r).multiplyScalar(auto.turn);const k=w3.x*n.x+w3.z*n.z,q=n.x*n.x+n.z*n.z;if(k<0&&q>.004&&room-d<2.5){w3.x-=n.x*k/q;w3.z-=n.z*k/q}w3.normalize();w3.copy(auto.h.lerp(w3,1-Math.exp(-dt*.7)));auto.stuck=!stop&&moved<.15?auto.stuck+dt:0;if(auto.stuck>2.5){auto.turn*=-1;auto.stuck=0}const c=stop?0:.6;vx=w3.x*c;vz=w3.z*c;if(free&&c)face(w3,dt*.35);tilt(-.1)}
  me.v.x=mix(me.v.x,vx,ease);me.v.z=mix(me.v.z,vz,ease);me.v.y=mix(me.v.y,vy,ease);return !auto.there}
function arrive(){if(!auto.there){auto.there=true;leading();slip(about(auto.to),1);showMore(true);clearTimeout(slipT);slipT=setTimeout(away,14e3)}return false}
const warmth=d=>d<60?mix(29-d*.05,22.5-(d-COLD)*.06,smooth(COLD-.6,COLD+.6,d)):d<1000?mix(20,4,Math.log(d/60)/Math.log(1000/60)):mix(4,2,Math.min(1,(d-1000)/3000));
const hear=on=>{try{on?Sound.start():Sound.stop();$('sound').setAttribute('aria-pressed',on)}catch(e){$('sound').setAttribute('aria-pressed',false)}};
$('sound').onclick=()=>hear(!Sound.ac);
const el=(t,s,...kids)=>{const e=document.createElement(t);e.textContent=s;e.append(...kids);return e};
const link=(t,u)=>Object.assign(el('a',t),{href:u,target:'_blank',rel:'noopener'});
$('log').onclick=()=>openLog(!sub&&depthNow()<1.6&&trip.max>4);$('shut').onclick=$('stay').onclick=()=>$('book').close();$('again').onclick=()=>{if(sub)change(()=>{sub=false;deep=0;reefShown(true);shAt.set(1e3,0,0);document.body.classList.remove('sub');light(!!on.night);Sound.sub(false);dive()});else dive()};
$('book').addEventListener('click',e=>{if(e.target==$('book'))$('book').close()});$('book').addEventListener('close',()=>{if(over&&trip.t>0){over=false;dive()}over=false;sea.focus({preventScroll:true})});
$('asked').append(...QUESTIONS.flatMap(q=>[el('dt',q.q),el('dd',q.a)]));
$('sources').append(...SOURCES.map(([t,u])=>{return el('li','',link(t,u))}));
$('enter').onclick=()=>{if(me.in)return;me.in=true;document.body.classList.add('in');$('kit').hidden=$('lift').hidden=$('zoom').hidden=$('tray').hidden=$('guide').hidden=false;hear(true);me.v.y-=.9;burst(NB*.7);breath.t=0;sea.focus({preventScroll:true});setTimeout(()=>coach(),1800)};
// the plan: one dial for how deep, three speeds
const dial=$('dial'),plan=$('plan');function planned(v){plan.classList.toggle('on',v);leading();plan.inert=!v;$('lead').setAttribute('aria-expanded',v);if(v){for(const k in keys)keys[k]=0;dialling();dial.focus({preventScroll:true})}else if(plan.contains(document.activeElement)||document.activeElement==document.body)$('lead').focus({preventScroll:true})}
function dialling(){const d=dialled(+dial.value),L=LEVELS[zoneAt(d)];$('planTo').textContent=metres(d);$('planName').textContent=L.t;$('planWho').textContent=L.go;dial.setAttribute('aria-valuetext',metres(d)+', '+L.t);dial.style.setProperty('--at',dial.value/dial.max*100+'%')}
dial.max=(DIAL.length-1)*10;dial.oninput=dialling;$('marks').append(...DIAL.map(()=>document.createElement('i')));
$('lead').onclick=()=>planned(!plan.classList.contains('on'));$('planShut').onclick=()=>planned(false);
for(const q of plan.querySelectorAll('[name=pace]'))q.onchange=()=>{auto.s=+q.value};
$('take').onclick=()=>{planned(false);away();sea.focus({preventScroll:true});lead(true,dialled(+dial.value))};$('end').onclick=()=>{planned(false);lead(false);sea.focus({preventScroll:true})};
$('halt').onclick=()=>{auto.wait=!auto.wait;auto.rest=0;leading()};$('deeper').onclick=()=>{away();lead(true,+$('deeper').dataset.to);sea.focus({preventScroll:true})};$('rise').onclick=()=>{away();lead(true,2);sea.focus({preventScroll:true})};$('own').onclick=()=>{away();lead(false);sea.focus({preventScroll:true})};
sea.addEventListener('pointerdown',()=>{if(plan.classList.contains('on'))planned(false)});
$('guided').onclick=()=>{$('enter').click();setTimeout(()=>planned(true),1500)};$('guided').disabled=$('enter').disabled;
// two gestures, shown not told
function coach(){const h=$('hint');const step=()=>{if(auto.on||plan.classList.contains('on')){h.className.baseVal='';return setTimeout(step,600)}if(learn.look<60){h.className.baseVal='on look'}else if(learn.swim<.7){h.className.baseVal='on hold'}else{h.className.baseVal='';return}setTimeout(step,300)};step()}

// ---------- each frame
let way=0,dusk=0,reach=1,ratio=Math.min(devicePixelRatio||1,1.5),edge=.4,sown=0,tick=0,last=0,late=0,beats=0,pace=.016,shown=0,bedShown=0,sownZ=1;const sownAt=V(0,0,0),sownL=V(0,0,0);
// heat-haze where warm water meets cold, and the slow swim of too much nitrogen: drawn only while there is some
let warpT=null;const warp=new THREE.ShaderMaterial({uniforms:{uPic:{value:null},uT:U.uT,uS:{value:0},uD:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,
  fragmentShader:`varying vec2 q;uniform sampler2D uPic;uniform float uT,uS,uD;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y)-.5;}
  void main(){vec2 o=uS*vec2(n(q*vec2(9.,26.)+uT*.9)+.5*n(q*vec2(24.,60.)-uT),n(q*vec2(7.,30.)-uT*.8))*.017+uD*vec2(sin(q.y*5.+uT*.8),cos(q.x*4.+uT*.6))*.011;vec2 s=(q-.5)*uD*.014,c=q+o;
    vec3 p=vec3(texture2D(uPic,c+s).r,texture2D(uPic,c).g,texture2D(uPic,c-s).b);gl_FragColor=vec4(mix(p,texture2D(uPic,c+o*1.7).rgb,uS*.35),1.);}`});
const warpScene=new THREE.Scene(),warpQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),warp);warpQuad.frustumCulled=false;warpScene.add(warpQuad);
function paint(d){const k=calm?.3:1,s=sub?0:Math.exp(-Math.pow((d-COLD)/.95,2))*k,n=sub?0:smooth(28,40,d)*k*.6;warp.uniforms.uS.value=s;warp.uniforms.uD.value=n;
  if(s+n<.01){gl.setRenderTarget(null);gl.render(scene,cam);return}
  const w=sea.width,h=sea.height;if(!warpT||warpT.width!=w||warpT.height!=h){if(warpT)warpT.dispose();warpT=gl.capabilities.isWebGL2&&!small?new THREE.WebGLMultisampleRenderTarget(w,h):new THREE.WebGLRenderTarget(w,h);warp.uniforms.uPic.value=warpT.texture}
  gl.setRenderTarget(warpT);gl.clear();gl.render(scene,cam);gl.setRenderTarget(null);gl.render(warpScene,cam)}
function size(){const w=innerWidth,h=innerHeight;gl.setPixelRatio(ratio);gl.setSize(w,h,false);cam.aspect=w/h;lens();sown=0}
function lens(){const t=Math.tan((innerWidth>innerHeight?62:74)*Math.PI/360)/zoom;U.uZoom.value=zoom;cam.fov=Math.atan(t)*360/Math.PI;cam.updateProjectionMatrix();edge=Math.cos(Math.min(Math.atan(t*Math.hypot(1,cam.aspect))+.12,3));snow.material.uniforms.uPx.value=air.material.uniforms.uPx.value=soft.material.uniforms.uPx.value=eggs.material.uniforms.uPx.value=innerHeight*ratio/(2*t);if(Math.abs(zoom/sownZ-1)>.12){sownZ=zoom;sown=0}}
addEventListener('resize',size);size();
function frame(now){
  requestAnimationFrame(frame);const real=(now-last)/1000;last=now;if($('book').open)return;const dt=pace=mix(pace,clamp(real,.001,.05),.3);tick++;const T=U.uT.value=(U.uT.value+dt)%3600;
  swim(dt,T);see(dt,tick<3);if(!sub)live(dt,T);deepLive(dt,T,fall);parade(dt,T,fall);visit(dt,T);moments(dt,T);rise(dt,T);settle(dt);asking(dt);dusk+=env.night>.9?dt:-dusk;lay.value=smooth(25,45,dusk%240)*smooth(130,100,dusk%240);eggs.visible=lay.value>.01;const d=depthNow();if(me.in){if(!swapping)levels(d,dt);onDive(dt,d)}if(tick%9==0)notice(dt*9,now);
  if(!sub&&eye.distanceTo(shAt)>5)castShadows();
  if(!sub)if(!sown||now-sown>700||sownAt.distanceTo(eye)>.35||sownL.dot(look)<.9985){sow(edge);sown=now||1;sownAt.copy(eye);sownL.copy(look)}
  paint(d);if(shots.length)snapshot();label(now);
  const dm=Math.round(d);if(me.in&&dm!==shown){shown=dm;$('depth').textContent=dm.toLocaleString('en')+' m';$('temp').textContent=Math.round(warmth(d))+'°'}
  if(me.in&&tick%8==0){const f=Math.round(sub?BOTTOM:-floorAt(me.p.x,me.p.z));if(f!=bedShown){bedShown=f;$('bed').textContent=f.toLocaleString('en')+' m';$('under').setAttribute('aria-label','Sea bed at '+f+' metres')}$('you').style.transform=`translateY(${(clamp(d/Math.max(f,1),0,1)*26).toFixed(1)}px)`;const has=!sub&&d<38&&!auto.on&&deeper(me.p.x,me.p.z,w1);$('way').classList.toggle('none',!has);if(has){const a=Math.atan2(w1.x,-w1.z)+me.yaw;way+=Math.atan2(Math.sin(a-way),Math.cos(a-way))*.25;$('way').style.transform=`rotate(${way.toFixed(2)}rad)`}}
  if(tick%12==0){Sound.setDepth(d,env.rain);Sound.flow(Math.min(1,U.uFlow.value.length()))}
  // keep it smooth: fewer pixels when a device falls behind
  if(real<.25&&tick>10){late+=real;if(++beats>=40){const t=late/beats;late=beats=0;if(t>.0235){if(ratio>.7){ratio=Math.max(.7,ratio*clamp(Math.sqrt(.0175/t),.6,.92));size()}else if(reach>.45)reach-=.15}}}      // a slow device gives up fine detail, never how far the reef can be seen; in one step to what the device can hold, most often while the start screen is still up
}
// one still from any place, for checking the light and the reef without waiting
window.Dive={me,live,inView,get last(){return lastMoment},trip,openLog,tale,shots,MOMENTS,moments,kuda,deeper,most,get busy(){return busy},set busy(v){busy=v},set nextMoment(v){nextMoment=v},set nextGuest(v){nextGuest=v},ballAt,tides,invite,get guest(){return guest},visit,octo,ball,circle,desk,big,rover,partner,get raid(){return raid},say,slip,away,told,meet,flowAt,set tide(v){tide=v},get tideNow(){return tide},set dusk(v){dusk=v},smoke,kindOf,get sureness(){return sureness},asking,scene,agents,plants,sow,castShadows,gl,U,keys,floorAt,get ratio(){return ratio},get zoom(){return zoom},get follow(){return follow},get sub(){return sub},get deep(){return deep},get ask(){return ask},get env(){return env},on,shoals,dwell,answer,star,diveSub,auto,lead,dialled,planned,get stop(){return stop},get warned(){return warned},set deepest(v){deepest=v},about,alarm,step(dt){swim(dt,U.uT.value+=dt)},setDeep(d){deep=d-HOLD},reefShown,still(x,y,z,yaw,pitch,lamp,secs=3,z1=1){zoom=want=z1;follow=null;lens();Object.assign(me,{yaw,pitch,vy:0,vp:0});me.v.set(0,0,0);torch=!!lamp;for(let i=0;i<secs*20;i++){me.p.set(x,y,z);if(sub)me.p.y=-HOLD;U.uT.value+=.05;swim(.05,U.uT.value);see(.05,true);if(!sub)live(.05,U.uT.value);moments(.05,U.uT.value);deepLive(.05,U.uT.value,0);parade(.05,U.uT.value,0);visit(.05,U.uT.value);rise(.05,U.uT.value);settle(.05)}if(!sub){castShadows();sow(edge)}paint(depthNow());return gl.info.render.triangles}};
// everything the dive will need goes to the graphics card now, while you wait anyway, not in the middle of a swim
gl.compile(scene,cam);gl.compile(warpScene,cam);for(const p of gl.info.programs)p.getUniforms();
if(small)tex.forEach(t=>gl.initTexture(t));else scene.traverse(m=>{const u=m.material&&m.material.uniforms;if(u)for(const k in u)if(u[k].value&&u[k].value.isTexture&&u[k].value.image&&!u[k].value.isRenderTargetTexture&&u[k].value!=shT.texture)gl.initTexture(u[k].value)});
swim(.001,0);for(let i=0;i<90;i++)live(.05,U.uT.value+=.05);requestAnimationFrame(t=>{last=t;frame(t);$('fill').style.strokeDashoffset=0;$('enter').disabled=$('guided').disabled=false});
})();
