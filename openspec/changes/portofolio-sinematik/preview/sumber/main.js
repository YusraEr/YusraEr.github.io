import * as THREE from 'three/webgpu';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {PhysicalCamera,ShapedAreaLight} from 'three-gpu-pathtracer';import {WebGPUPathTracer} from 'three-gpu-pathtracer/webgpu';
const q=new URLSearchParams(location.search);const W=innerWidth,H=innerHeight;
const r=new THREE.WebGPURenderer({antialias:false});await r.init();window.BK=r.backend.isWebGPUBackend;r.setSize(W,H);document.body.append(r.domElement);
r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1;
const scene=new THREE.Scene();
const env=await new HDRLoader().loadAsync('assets/env.hdr');env.mapping=THREE.EquirectangularReflectionMapping;
scene.environment=env;scene.environmentIntensity=.28;scene.background=new THREE.Color(0x0c0704);
const tl=new THREE.TextureLoader();const tex=async(u,srgb,n)=>{const t=await tl.loadAsync(u);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n,n);if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
const oak={map:await tex('assets/oak_diff.jpg',1,2.5),roughnessMap:await tex('assets/oak_rough.jpg',0,2.5),normalMap:await tex('assets/oak_nor.jpg',0,2.5)};const wood=async n=>({map:await tex('assets/wood_diff.jpg',1,n),roughnessMap:await tex('assets/wood_rough.jpg',0,n),normalMap:await tex('assets/wood_nor.jpg',0,n)});
const desk=new THREE.Mesh(new THREE.PlaneGeometry(24,24),new THREE.MeshPhysicalMaterial(oak));desk.rotation.x=-Math.PI/2;scene.add(desk);
let gl;if(!/^S/.test(q.get('k')||'')&&q.get('o')!='sempoa'){
// kertas
const c=document.createElement('canvas');c.width=2400;c.height=3200;const g=c.getContext('2d');
g.fillStyle='#efe9dc';g.fillRect(0,0,2400,3200);g.fillStyle='#1d1a17';
g.font='800 330px "Helvetica Neue"';['Yusra','Erlangga','Putra'].forEach((t,i)=>g.fillText(t,150,470+i*310));
const rows=[['Stroke Risk Prediction','2024'],['Depressive Disorder Prediction','2025'],['EventHub','2025'],['BuangKit','2024'],['Unit Testing','Blog'],['Overfitting & Underfitting','Blog'],['Pengantar Apache Spark','Blog'],['Data Storytelling Lanjutan','Blog'],['Evaluasi Regresi','Blog'],['Etika Data Science','Blog'],['Strategi Testing','Blog'],['Cypress','Blog']];
rows.forEach(([a,b],i)=>{const y=1400+i*140;g.fillRect(150,y-98,2100,3);g.font='500 72px "Helvetica Neue"';g.fillText(a,150,y);g.textAlign='right';g.fillText(b,2250,y);g.textAlign='left'});
const pt=new THREE.CanvasTexture(c);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=16;
const paper=new THREE.Mesh(new THREE.PlaneGeometry(6,8).rotateX(-Math.PI/2),new THREE.MeshPhysicalMaterial({map:pt,roughness:.85}));
paper.position.y=.015;paper.rotation.y=.12;scene.add(paper);window.paper=paper;
// lup
gl=(await new GLTFLoader().loadAsync('assets/lup.glb')).scene;
const hw=await wood(1);
gl.traverse(o=>{if(!o.isMesh)return;{const a=o.geometry.attributes;console.warn(o.name,o.material.name,Object.keys(a).map(k=>k+':'+a[k].array.constructor.name+a[k].normalized).join(),'n0',[a.normal.getX(0),a.normal.getY(0),a.normal.getZ(0)].map(v=>v.toFixed(2)).join());}
const n=(o.name+' '+(o.parent?.name||'')+' '+o.material.name).toLowerCase();
 if(n.includes('glass')||n.includes('lens'))o.material=new THREE.MeshPhysicalMaterial({color:0xffffff,transmission:1,roughness:0,ior:+(q.get('ior')??1.52),thickness:+(q.get('t')??1),side:q.get('s')?THREE.DoubleSide:THREE.FrontSide,...(q.get('a')?{attenuationDistance:1e6}:{})});
 else if(n.includes('wood')||n.includes('handle')){o.geometry=o.geometry.toNonIndexed();const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getZ(i)*.16;uv[2*i+1]=Math.abs(Math.atan2(p.getY(i),p.getX(i)))*.07}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshPhysicalMaterial({map:hw.map,color:0xffffff,roughness:.35,clearcoat:.8,clearcoatRoughness:.12})}
 else o.material=new THREE.MeshPhysicalMaterial({color:0xc98d3f,metalness:1,roughness:.2});});
if(q.get('lens')=='lathe'){let old;gl.traverse(o=>{if(o.isMesh&&o.material.transmission)old=o});
 const R=3.2,A=.95,e=.018,pr=[];const sg=r=>e+Math.sqrt(R*R-r*r)-Math.sqrt(R*R-A*A);for(let i=0;i<=24;i++){const r=A*i/24;pr.push([r,sg(r)])}
 const mk=sgn=>{const g=new THREE.CircleGeometry(A,128);const P=[],N=[],I=[];const n=128;for(let i=0;i<=24;i++)for(let j=0;j<=n;j++){const r=A*i/24,t=j/n*6.28318530718;P.push(r*Math.cos(t),sgn*sg(r),r*Math.sin(t));const ny=Math.sqrt(1-(r/R)**2);N.push(r/R*Math.cos(t),sgn*ny,r/R*Math.sin(t))}
 for(let i=0;i<24;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+1,c=a+n+1,d=c+1;sgn>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);return new THREE.Mesh(G,old.material)};
 old.parent.add(mk(1),mk(-1));old.removeFromParent()}
gl.position.set(+(q.get('x')??-.75),+(q.get('y')??.95),+(q.get('z')??-1.85));gl.rotation.set(.1,.62,.04);scene.add(gl);
}else{
const g=(await new GLTFLoader().loadAsync('assets/sempoa.glb')).scene;const ms={};
 window.__=0;const fr=new THREE.MeshPhysicalMaterial({map:(await wood(1)).map,color:0xffffff,roughness:.38,clearcoat:.5,clearcoatRoughness:.2});
 const tones=[0xa8541f,0xb56226,0x9a4819,0xc0702f].map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.32,clearcoat:.9,clearcoatRoughness:.1}));
 const br=new THREE.MeshPhysicalMaterial({color:0xc98d3f,metalness:1,roughness:.22});let k=0;const L=[];g.updateMatrixWorld(true);g.traverse(o=>o.isMesh&&L.push(o));
 for(const o of L){const n=o.material.name;if(n=='bead')o.material=tones[(k++*7)%4];else if(n=='brass')o.material=br;else{
  const geo=o.geometry=o.geometry.clone(),p=geo.attributes.position,lx=/rail|beam/.test(o.name+o.parent.name),uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);uv[2*i]=(lx?x:z)*.12;uv[2*i+1]=((lx?z:x)+y)*.12+(lx?0:.4)}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=fr}}
 g.rotation.y=.1;g.scale.setScalar(1.1);scene.add(g)}
// sore dari jendela kiri
if(q.get('d'))scene.environmentIntensity=+q.get('d');
const L=new ShapedAreaLight(new THREE.Color(0xffb070),55,1.6,2.4);L.position.set(-7,5.5,-4.5);L.lookAt(0,0,0);scene.add(L);
const cam=new PhysicalCamera(32,W/H,.1,100);if(q.get('o')=='sempoa'){if(q.get('v')=='2'){cam.position.set(-3.6,1.9,3.6);cam.lookAt(-.6,.2,0)}else{cam.position.set(.6,8,4.2);cam.lookAt(0,0,.1)}}else if(q.get('v')=='2'){cam.position.set(-2.6,2.5,2.9);cam.lookAt(-.55,.35,-1.9)}else{cam.position.set(.9,6.6,3.6);cam.lookAt(.2,0,-1.25)}cam.fStop=5;cam.focusDistance=cam.position.distanceTo(q.get('o')=='sempoa'?new THREE.Vector3(-1.2,.3,.6):new THREE.Vector3(-.7,.5,-1.8));cam.updateMatrixWorld();
const K=q.get('k');
const C={L1:{p:[.5,6.6,2.1],t:[.35,0,-1.5],f:[-.6,.5,-1.6],g:[-.5,.85,-1.95],r:[.05,.72,.02],e:.3,l:55,fs:5},
 L2:{p:[-.35,4.3,-.35],t:[-.12,.9,-1.75],f:[0,0,-1.9],g:[0,1.15,-1.9],r:[.05,.95,.03],e:.1,l:30,fs:5},
 S1:{p:[0,9.6,4.6],t:[0,0,-.95],f:[0,.4,.3],e:.45,l:95,fs:5},
 S2:{p:[-3.3,1.45,2.3],t:[-.9,.25,-.05],f:[-1.75,.35,.65],e:.16,l:60,fs:2}}[K];
if(C){cam.position.set(...C.p);cam.lookAt(...C.t);cam.fStop=C.fs;cam.focusDistance=cam.position.distanceTo(new THREE.Vector3(...C.f));cam.updateMatrixWorld();scene.environmentIntensity=C.e;L.intensity=C.l;
 if(C.g){gl.position.set(...C.g);gl.rotation.set(...C.r)}
 if(K=='L2'){const im=await tl.loadAsync('assets/cover.png');im.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.8).rotateX(-Math.PI/2),new THREE.MeshPhysicalMaterial({map:im,roughness:.45}));m.position.set(.05,.03,-1.9);m.rotation.y=.05;scene.add(m)}}
scene.updateMatrixWorld(true);
const P=new WebGPUPathTracer(r);window.P=P;try{P.bounces=8;P.transmissiveBounces=8}catch(e){console.log(e)}P.setScene(scene,cam);P.dynamicLowRes=false;P.fadeDuration=0;P.renderDelay=0;P.filterGlossyFactor=.3;const t0=performance.now(),SEC=+(q.get('sec')||8);(function f(){P.renderSample();if((performance.now()-t0)/1000>SEC&&!P.compiling){if(!window.DONE)P.getSampleCountsAsync().then(c=>{window.S=c.avg;window.DONE=1});return}requestAnimationFrame(f)})();
