import * as THREE from 'three/webgpu';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {PhysicalCamera,ShapedAreaLight} from 'three-gpu-pathtracer';
import {initUNetFromURL} from 'oidn-webgpu';import {WebGPUPathTracer,OIDNDenoiser} from 'three-gpu-pathtracer/webgpu';
const q=new URLSearchParams(location.search),K=q.get('k')||'L1',ROOM=K[1]=='2',LUP=K[0]=='L',V3=THREE.Vector3;
const r=new THREE.WebGPURenderer({antialias:false});await r.init();r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);
r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=+(q.get('exp')||1.05);
const scene=new THREE.Scene(),GL=new GLTFLoader(),TL=new THREE.TextureLoader();
const M=o=>new THREE.MeshPhysicalMaterial(o);
const tx=async(u,srgb,a=1,b=a)=>{const t=await TL.loadAsync(u);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(a,b);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const pbr=async(n,a,b)=>({map:await tx(`assets/ph/${n}_diff.jpg`,1,a,b),roughnessMap:await tx(`assets/ph/${n}_rough.jpg`,0,a,b),normalMap:await tx(`assets/ph/${n}_nor.jpg`,0,a,b)});
const add=(m,p,ry=0)=>{m.position.set(...p);m.rotation.y=ry;scene.add(m);return m};
// --- perabot CC0 (meter -> 1 unit = 5 cm)
const cache={};
async function prop(a,names,{p,r:rot=[0,0,0],s=1,base=true}){const src=(cache[a]??=await GL.loadAsync(`assets/ph/${a}/m.gltf`)).scene;src.updateMatrixWorld(true);
 const g=new THREE.Group();src.traverse(o=>{if(names.some(n=>o.name==n||o.parent?.name==n&&o.isMesh)&&o.isMesh){const c=new THREE.Mesh(o.geometry,o.material);c.applyMatrix4(o.matrixWorld);g.add(c)}});
 if(!g.children.length)console.error('kosong',a,names.join());
 const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new V3());g.children.forEach(m=>{m.position.x-=c.x;m.position.z-=c.z;m.position.y-=base?b.min.y:c.y});
 const w=new THREE.Group();w.add(g);w.scale.setScalar(20*s);w.position.set(...p);w.rotation.set(...rot);scene.add(w);return w}
const tea='tea_set_01_',st='stationery_supplies_';
// --- kertas dengan lengkung halus
function sheet(w,h,mat,p,ry,curl=.1){const G=new THREE.PlaneGeometry(w,h,40,40).rotateX(-Math.PI/2),P=G.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/w*2,v=P.getZ(i)/h*2;P.setY(i,curl*(Math.max(0,u*.7+v*.5-.62)**2*1.6+Math.max(0,-u*.6-v*.6-.7)**2)+.006*Math.sin(u*3+v*2))}G.computeVertexNormals();mat.side=THREE.DoubleSide;return add(new THREE.Mesh(G,mat),p,ry)}
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const H='"Helvetica Neue"';const TXT=K=='L1'?[420,250]:[150,270];
const tName=cv(3000,2110,(g,w,h)=>{g.fillStyle='#ece5d6';g.fillRect(0,0,w,h);g.fillStyle='#16191f';g.font=`800 590px ${H}`;g.letterSpacing='-26px';['Yusra','Erlangga','Putra'].forEach((t,i)=>g.fillText(t,110,560+i*520));g.letterSpacing='0px';g.font=`500 50px ${H}`;g.fillRect(120,1740,w-240,5);
 [['Data','Desain grafis','Tulisan'],['Universitas Hasanuddin','Makassar']].forEach((c,i)=>c.forEach((t,j)=>g.fillText(t,120+i*1250,1830+j*82)))});
const OUT=[1165,760];
const tCurve=cv(3000,4200,(g)=>{g.scale(2,2);const w=1500,h=2100;g.fillStyle='#e9e4d8';g.fillRect(0,0,w,h);for(const[n,ver]of[[w,1],[h,0]])for(let i=0;i<=n;i+=30){g.strokeStyle=i%150?'#9db8c855':'#7fa5bcaa';g.lineWidth=i%150?1.6:2.6;g.beginPath();ver?(g.moveTo(i,0),g.lineTo(i,h)):(g.moveTo(0,i),g.lineTo(w,i));g.stroke()}
 g.lineCap='round';g.strokeStyle='#20242c';g.lineWidth=6;g.beginPath();g.moveTo(150,1640);g.lineTo(1370,1636);g.stroke();
 g.strokeStyle='#c8431b';g.lineWidth=11;g.beginPath();for(let x=-3.4;x<=3.4;x+=.02){const X=700+x*165,Y=1636-820*Math.exp(-x*x/2)+5*Math.sin(x*9);x==-3.4?g.moveTo(X,Y):g.lineTo(X,Y)}g.stroke();
 g.fillStyle='#1c2c48';g.font='118px "Bradley Hand"';g.fillText('normal itu',TXT[0],TXT[1]);g.fillText('membosankan',TXT[0],TXT[1]+128);g.font='66px "Bradley Hand"';g.fillText('\u03bc',685,1730);g.fillText('\u03c3',860,1730);
 // titik-titik biasa di bawah kurva, satu pencilan di luar
 let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;g.fillStyle='#1c2c48';for(let k=0;k<70;k++){const x=(rn()+rn()+rn()+rn()-2)*1.9,y=rn()*.86*Math.exp(-x*x/2);g.beginPath();g.arc(700+x*165,1612-y*790,7,0,7);g.fill()}
 const[a,b]=OUT;g.fillStyle='#c8431b';g.beginPath();g.arc(a,b,15,0,7);g.fill();g.strokeStyle='#1c2c48';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(a-52,b+78);g.bezierCurveTo(a-88,b+50,a-80,b+4,a-28,b+1);g.moveTo(a-48,b-15);g.lineTo(a-27,b+1);g.lineTo(a-45,b+19);g.stroke();
 g.fillStyle='#1c2c48';g.font='46px "Bradley Hand"';g.fillText('nah, ini',a-70,b+112);g.fillText('menarik',a-66,b+156)});
const photo=async(u,b=90)=>{const im=await new Promise((a,e)=>{const i=new Image();i.onload=()=>a(i);i.onerror=e;i.src=u});return cv(im.width+2*b,im.height+2*b,(g,w,h)=>{g.fillStyle='#f1ece1';g.fillRect(0,0,w,h);g.drawImage(im,b,b)})};
// --- meja, alas linen
const wal=await pbr('american_walnut_veneer',1.6,1.6);
const desk=new THREE.Mesh(new THREE.BoxGeometry(60,1.2,24),M({...wal,color:0xe0a46c,roughness:.8}));add(desk,[0,-.6,ROOM?3:0]);
{const G=desk.geometry,u=G.attributes.uv,p=G.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/16,(p.getZ(i)+p.getY(i))/16)}
const lin=await pbr('rough_linen',1,1);const pad=new THREE.Shape(),pw=ROOM?9.5:10.6,ph=ROOM?5:6.9,R=.35;pad.moveTo(-pw/2+R,-ph/2);pad.lineTo(pw/2-R,-ph/2);pad.absarc(pw/2-R,-ph/2+R,R,-Math.PI/2,0);pad.lineTo(pw/2,ph/2-R);pad.absarc(pw/2-R,ph/2-R,R,0,Math.PI/2);pad.lineTo(-pw/2+R,ph/2);pad.absarc(-pw/2+R,ph/2-R,R,Math.PI/2,Math.PI);pad.lineTo(-pw/2,-ph/2+R);pad.absarc(-pw/2+R,-ph/2+R,R,Math.PI,Math.PI*1.5);
{const G=new THREE.ExtrudeGeometry(pad,{depth:.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.02,bevelSegments:3}).rotateX(-Math.PI/2);const u=G.attributes.uv,p=G.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/3.2,p.getZ(i)/3.2);add(new THREE.Mesh(G,M({...lin,color:0x6680b0})),ROOM?[1.0,.02,1.9]:[1.9,.02,-.75],ROOM?.03:.07)}
const Y=.11;
// --- objek utama (Sculta)
const dark={map:await tx('assets/wood_diff.jpg',1),roughness:.34,clearcoat:.7,clearcoatRoughness:.16};
const brass=M({color:0xc4924a,metalness:1,roughness:.24});
async function lup(p,rot,s=1){console.log('lup',p);const g=(await GL.loadAsync('assets/lup.glb')).scene;g.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(n=='glass')o.material=M({color:0xffffff,transmission:1,roughness:0,ior:1.52,thickness:1});else if(n=='wood'){const G=o.geometry,a=G.attributes.position,uv=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){uv[2*i]=a.getZ(i)*.16;uv[2*i+1]=Math.abs(Math.atan2(a.getY(i),a.getX(i)))*.07}G.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=M({...dark,color:0xffffff})}else o.material=brass});g.position.set(...p);g.rotation.set(...rot);g.scale.setScalar(s);scene.add(g)}
async function sempoa(p,rot,s=1){const g=(await GL.loadAsync('assets/sempoa.glb')).scene;const tones=[0x9c4a1c,0xa9561f,0x8c3f17,0xb5672b].map(c=>M({color:c,roughness:.36,clearcoat:.6,clearcoatRoughness:.18}));const L=[];g.updateMatrixWorld(true);g.traverse(o=>o.isMesh&&L.push(o));let k=0;const fr=M({...dark,color:0xffffff});
 for(const o of L){const n=o.material.name;if(n=='bead')o.material=tones[(k++*7)%4];else if(n=='brass')o.material=brass;else{const G=o.geometry=o.geometry.clone(),a=G.attributes.position,lx=/rail|beam/.test(o.name+o.parent.name),uv=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);uv[2*i]=(lx?x:z)*.12;uv[2*i+1]=((lx?z:x)+y)*.12+(lx?0:.4)}G.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=fr}}
 g.position.set(...p);g.rotation.set(...rot);g.scale.setScalar(s);scene.add(g)}
async function kipas(p,ry){const g=(await GL.loadAsync('assets/kipas.glb')).scene;g.traverse(o=>{if(o.isMesh)o.material=o.material.name=='brass'?brass:M({color:o.material.color,roughness:.5,clearcoat:.25,clearcoatRoughness:.3})});g.position.set(...p);g.rotation.y=ry;scene.add(g)}
async function teh(p,ry){await prop('tea_set_01',[tea+'saucer_circular_03'],{p});await prop('tea_set_01',[tea+'cup_small_01'],{p:[p[0],p[1]+.12,p[2]],r:[0,ry,0]});
 const t=new THREE.Mesh(new THREE.CircleGeometry(.86,64).rotateX(-Math.PI/2),M({color:0x6b2408,roughness:.03,ior:1.33}));window.TEH=t;return t}
const cam=new PhysicalCamera(ROOM?31:32,innerWidth/innerHeight,.1,200);let F,sun,leaf;
if(!ROOM){
 cam.position.set(.2,13.2,3.9);cam.lookAt(.2,0,.15);cam.fStop=5.6;
 await kipas([-5.9,.03,4.6],.5);
 if(K!='L3'){if(K!='L1'){sheet(4.5,2.66,M({map:await photo('assets/cover.png'),roughness:.55}),[5.0,Y,-2.75],-.17,.16);await prop('round_spectacles',['round_spectacles'],{p:[5.5,Y+.05,-1.55],r:[0,2.55,0]})}await teh([5.9,Y,2.9],.7)}
 await prop('stationery_supplies',[st+'pencil_old'],{p:[-5.3,0,-1.2],r:[0,1.15,0]});
 await prop('stationery_supplies',[st+'pencil_new_b'],{p:[1.6,0,3.55],r:[0,.12,0]});
 if(K=='L1'){sheet(4.1,5.74,M({map:tCurve,roughness:.8}),[5.0,Y,-1.35],-.11,.12);sheet(8.1,5.7,M({map:tName,roughness:.8}),[-.35,Y+.02,.2],.075,.14);await lup([.15,1.07,-.05],[.05,.78,.03],1.28);F=new V3(0,.5,0);await prop('stationery_supplies',[st+'pen_fancy'],{p:[5.3,Y+.05,.55],r:[0,.35,0]})}
 else if(K=='L3'){const ry=.09,c=[.3,Y+.02,.1];sheet(8.1,5.7,M({map:tName,roughness:.8}),[-6.3,Y-.03,-1.1],.2,0);sheet(4.5,2.66,M({map:await photo('assets/cover.png'),roughness:.55}),[4.5,Y,1.9],-.2,.14);sheet(6.15,8.61,M({map:tCurve,roughness:.8}),c,ry,.12);
  cam.position.set(.5,9.2,2.9);cam.lookAt(.35,0,-.75);cam.fStop=4;const x=(OUT[0]/1500-.5)*6.15,z=((OUT[1]+48)/2100-.5)*8.61,p=new V3(c[0]+x*Math.cos(ry)+z*Math.sin(ry),Y,c[2]-x*Math.sin(ry)+z*Math.cos(ry));const h=1.25,l=p.clone().addScaledVector(cam.position.clone().sub(p),h/(cam.position.y-Y));await lup([l.x,l.y,l.z],[.06,.95,.03],1.3);F=new V3(p.x,.5,p.z);await prop('stationery_supplies',[st+'pen_fancy'],{p:[-2.0,Y+.1,2.3],r:[0,1.15,0]})}
 else{sheet(4.1,5.74,M({map:tCurve,roughness:.8}),[-1.9,Y+.01,.3],.2,.16);await sempoa([1.15,Y+.02,1.25],[0,.09,0],1.0);F=new V3(1,.3,1);await prop('stationery_supplies',[st+'pen_fancy'],{p:[-3.35,Y+.05,2.2],r:[0,1.2,0]})}
}else{
 cam.position.set(-2.6,3.9,12.3);cam.lookAt(-2.3,3.0,0);cam.fStop=1.5;
 const W=new THREE.Mesh(new THREE.PlaneGeometry(60,36),M({...await pbr('plastered_wall_04',5,3),color:0xcbbfa9}));add(W,[0,12,-8.5]);
 const B='book_encyclopedia_set_01_book';for(const[i,n]of['03','04','05','06','07','08','09','10','11'].entries())await prop('book_encyclopedia_set_01',[B+n],{p:[-1.1+i*.47,0,-2.6],r:[0,0,0]});
 await prop('book_encyclopedia_set_01',[B+'14'],{p:[4.9,.36,-1.9],r:[0,1.3,Math.PI/2],base:false});await prop('book_encyclopedia_set_01',[B+'12'],{p:[4.8,.95,-1.9],r:[0,1.45,Math.PI/2],base:false});
 await prop('Camera_01',['Camera_01'],{p:[4.8,1.2,-1.7],r:[0,-.35,0]});
 await prop('potted_plant_02',['potted_plant_02_pot','potted_plant_02_leaves','potted_plant_02_dirt'],{p:[-9.3,0,-4.2],r:[0,.6,0],s:.44});
 const lamp=new ShapedAreaLight(new THREE.Color(0xffa95c),70,.9,.9);lamp.position.set(5.6,7.4,-3.2);lamp.lookAt(2.2,1,-1.2);scene.add(lamp);
 const fr=async(u,x,y,w,h)=>{const g=new THREE.Group();const b=M({map:dark.map,roughness:.5,color:0xffffff});for(const[a,c,d,e]of[[0,h/2,w+.3,.16],[0,-h/2,w+.3,.16],[-w/2-.07,0,.16,h],[w/2+.07,0,.16,h]]){const m=new THREE.Mesh(new THREE.BoxGeometry(d,e,.3),b);m.position.set(a,c,0);g.add(m)}const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M({map:await photo(u,160),roughness:.35}));g.add(m);g.position.set(x,y,-8.3);scene.add(g)};
 await fr('assets/cover.png',5.3,7.3,5.4,3.3);
 await kipas([-5.2,.03,2.2],-.5);await teh([3.7,Y,2.6],-.5);await prop('stationery_supplies',[st+'pencil_new_b'],{p:[-1.2,Y,3.3],r:[0,.3,0]});
 const bf=-.95;await prop('desk_lamp_arm_01',['desk_lamp_arm_01'],{p:[7.6,0,-4.8],r:[0,2.5,0],s:.46});
 if(LUP){await lup([.15,3.62,bf+.62],[1.17,0,.3],1.02);F=new V3(.6,3.5,bf+.6)}else{await sempoa([.7,1.92,bf+.62],[1.25,0,0],1);F=new V3(.7,2,bf+1)}
}
if(window.TEH){const c=ROOM?[3.7,2.6]:[5.9,2.7];TEH.position.set(c[0],Y+1.12,c[1]);TEH.scale.setScalar(.8);scene.add(TEH)}
// --- matahari sore menembus jendela dan daun
const T=ROOM?new V3(0,1.5,-2.5):new V3(0,0,0),dir=(ROOM?new V3(-.74,.42,.5):new V3(-.8,.5,-.34)).normalize();
sun=new ShapedAreaLight(new THREE.Color(ROOM?0xffa75f:0xffb878),+(q.get('sun')||(ROOM?8500:7000)),1.0,1.0);sun.position.copy(T).addScaledVector(dir,34);sun.lookAt(T);scene.add(sun);
const win=new THREE.Group(),wm=M({color:0x30261d,roughness:.9});const bar=(x,y,w,h)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.25),wm);m.position.set(x,y,0);win.add(m)};
const a=ROOM?6.5:5.6;bar(0,0,.5,40);bar(0,1.2,40,.5);bar(-a-10,0,20,40);bar(a+10,0,20,40);bar(0,a+10.5,40,20);bar(0,-a-10.5,40,20);const WT=T.clone().add(ROOM?new V3(+(q.get('wx')||3.6),.6,0):new V3(.6,0,.9));win.position.copy(WT).addScaledVector(dir,17);win.lookAt(WT);win.rotateZ(.12);scene.add(win);
await prop('potted_plant_02',['potted_plant_02_leaves'],{p:T.clone().addScaledVector(dir,11).add(ROOM?new V3(-6.5,2.2,-3):new V3(-1.0,1.6,-4.4)).toArray(),r:[.3,1.1,.5],s:.62,base:false});
const env=await new HDRLoader().loadAsync('assets/ph/lythwood_room.hdr');env.mapping=THREE.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=+(q.get('env')||(ROOM?.3:.34));scene.background=new THREE.Color(0x0c0906);
cam.updateMatrixWorld();cam.focusDistance=F.clone().sub(cam.position).dot(cam.getWorldDirection(new V3()));scene.updateMatrixWorld(true);
const P=new WebGPUPathTracer(r);window.P=P;P.setScene(scene,cam);P.dynamicLowRes=false;P.fadeDuration=0;P.renderDelay=0;P.filterGlossyFactor=.4;P.clampIndirect=3;
const D=new OIDNDenoiser({initUNetFromURL,auxWeightsUrl:'assets/aux.tza'});D.addEventListener('error',e=>console.error('OIDN',e.error.message));P.setDenoiser(D);P.maxSamples=+(q.get('n')||40);
let e=0;const t0=performance.now();(function f(){P.renderSample();if(P.complete&&e++>4){window.S=P.maxSamples;window.DONE=(performance.now()-t0)/1000;return}requestAnimationFrame(f)})();
