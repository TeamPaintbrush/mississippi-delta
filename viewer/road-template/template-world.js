import {controller} from './controller.js'
import {vegetation} from './vegetation.js'
import {gasFight} from './gas-fight.js'
// Drivable study of a real-road template: roads, swamp, water, trees and lighting only. No buildings.
// Road shapes: road-template.json, built from OpenStreetMap data (c) OpenStreetMap contributors, ODbL.
import {onFoot} from './on-foot.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {vehicle,fleet} from '../fleet/vehicles.js'
import {betterRoads} from './better-roads.js'
import {DriveAudio} from './drive-audio.js'

// Areas with a town built on them. Add &town=0 for the bare roads.
const TOWNS={indianola:()=>Promise.all([import('./swamp-crossing.js'),fetch(new URL('./layouts/indianola.json',import.meta.url)).then(r=>r.json())]).then(([m,layout])=>o=>m.swampCrossing({...o,layout}))}

// Areas with a <area>/better-roads.json are drawn by better-roads.js. The rest use the plain drawing below. Add &roads=old to see an area the old way.
const BETTER=['indianola']

const rnd=(()=>{let s=20261221;return()=>((s=Math.imul(s^s>>>15,2246822519)+1013904223|0)>>>0)/4294967296})()
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
const smooth=t=>t*t*(3-2*t)
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy)
  const a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1)
  return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}

const CLASS={motorway:'wide',trunk:'wide',primary:'wide',secondary:'two',tertiary:'two',unclassified:'two',residential:'one',service:'plain',track:'dirt'}
const kindOf=r=>{const k=CLASS[r.kind.replace('_link','')]||'plain';return r.kind.endsWith('_link')&&k==='wide'?'one':(r.surface&&/dirt|unpaved|gravel|ground/.test(r.surface)?'dirt':k)}

function roadTexture(kind,renderer){
  const W=128,H=256,c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=kind==='dirt'?'#5b4a36':'#2b2d33';g.fillRect(0,0,W,H)
  for(let i=0;i<2600;i++){const v=Math.floor(rnd()*40);g.fillStyle=kind==='dirt'?`rgba(${70+v},${55+v},${35+v},.35)`:`rgba(${40+v},${42+v},${48+v},.4)`;g.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1+rnd()*2)}
  const line=(x,w,col,dash)=>{g.fillStyle=col;if(!dash){g.fillRect(x-w/2,0,w,H);return}for(let y=0;y<H;y+=H/2)g.fillRect(x-w/2,y,w,H/4)}
  if(kind==='dirt'){g.fillStyle='rgba(20,14,8,.35)';g.fillRect(W*.3,0,10,H);g.fillRect(W*.62,0,10,H)}
  if(kind==='wide'){line(W*.04,3,'#cfcfc4');line(W*.96,3,'#cfcfc4');line(W*.47,2.4,'#d9b53a');line(W*.53,2.4,'#d9b53a');line(W*.255,2.4,'#cfcfc4',1);line(W*.745,2.4,'#cfcfc4',1)}
  if(kind==='two'){line(W*.06,3,'#cfcfc4');line(W*.94,3,'#cfcfc4');line(W*.5,3,'#d9b53a',1)}
  if(kind==='one'){line(W*.05,2,'rgba(200,200,190,.35)');line(W*.95,2,'rgba(200,200,190,.35)')}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t
}
function smokeTexture(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32)
  r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)
}
function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')
  const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,205,120,1)');r.addColorStop(.35,'rgba(255,170,70,.35)');r.addColorStop(1,'rgba(255,150,50,0)')
  g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}

// A flat ribbon along a polyline. Returns position, uv, index arrays appended to out.
function ribbon(out,pts,width,y,tile){
  let len=0
  for(let i=0;i<pts.length-1;i++){
    const [ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<.01)continue
    const nx=-dz/l*width/2,nz=dx/l*width/2,i0=out.p.length/3
    out.p.push(ax+nx,y,az+nz, ax-nx,y,az-nz, bx-nx,y,bz-nz, bx+nx,y,bz+nz)
    out.u.push(0,len/tile, 1,len/tile, 1,(len+l)/tile, 0,(len+l)/tile)
    out.i.push(i0,i0+2,i0+1,i0,i0+3,i0+2);len+=l
    if(i>0){ // round join
      const j0=out.p.length/3;out.p.push(ax,y,az);out.u.push(.3,0)
      for(let k=0;k<=12;k++){const a=k/12*Math.PI*2;out.p.push(ax+Math.cos(a)*width/2,y,az+Math.sin(a)*width/2);out.u.push(.3,0)}
      for(let k=0;k<12;k++)out.i.push(j0,j0+k+2,j0+k+1)
    }
  }
}
const geoOf=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setIndex(o.i);g.computeVertexNormals();return g}
const bucket=()=>({p:[],u:[],i:[]})

function segHash(lines,cell=40){
  const m=new Map(),key=(i,j)=>i*100003+j
  for(const {pts,r} of lines)for(let k=0;k<pts.length-1;k++){
    const [ax,az]=pts[k],[bx,bz]=pts[k+1],pad=r
    for(let i=Math.floor((Math.min(ax,bx)-pad)/cell);i<=Math.floor((Math.max(ax,bx)+pad)/cell);i++)
      for(let j=Math.floor((Math.min(az,bz)-pad)/cell);j<=Math.floor((Math.max(az,bz)+pad)/cell);j++){
        const kk=key(i,j);if(!m.has(kk))m.set(kk,[]);m.get(kk).push([ax,az,bx,bz,r])}}
  // signed gap to nearest line edge: negative when inside
  return (x,z,max=60)=>{let best=1e9,i0=Math.floor(x/cell),j0=Math.floor(z/cell),n=Math.ceil(max/cell)
    for(let i=i0-n;i<=i0+n;i++)for(let j=j0-n;j<=j0+n;j++){const a=m.get(key(i,j));if(!a)continue
      for(const [ax,az,bx,bz,r] of a){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2))
        const d=Math.hypot(x-ax-dx*t,z-az-dz*t)-r;if(d<best)best=d}}
    return best}
}

export async function templateWorld(canvas,hud){
  const area=new URLSearchParams(location.search).get('area')||'clarksdale'
  const data=await (await fetch(new URL('./'+area+'/road-template.json',import.meta.url))).json()
  const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.5,2600)
  // Same light rig as the district roads: warm sky-and-ground light plus one amber sun.
  const hemi=new T.HemisphereLight(0xffeed8,0x786451,1.85),sun=new T.DirectionalLight(0xffd29b,2)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06
  Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:420});sun.shadow.camera.updateProjectionMatrix()
  scene.add(hemi,sun,sun.target)

  const better=BETTER.includes(area)&&new URLSearchParams(location.search).get('roads')!=='old'?await betterRoads(new URL('./'+area+'/better-roads.json',import.meta.url),data,scene):null
  const roads=better?[]:data.roads.map(r=>({...r,k:kindOf(r),pts:r.pts}))
  // Roads that run off the edge of the template box carry on 280 m, far enough that the fog hides where they stop.
  for(const r of roads){const p=r.pts,n=p.length
    for(const end of [0,1]){const E=end?p[n-1]:p[0];if(Math.abs(E[0])<1380&&Math.abs(E[1])<1330)continue
      let P=null;for(let k=1;k<n;k++){const q=end?p[n-1-k]:p[k];P=q;if(Math.hypot(q[0]-E[0],q[1]-E[1])>8)break}
      const l=P&&Math.hypot(E[0]-P[0],E[1]-P[1]);if(!l||l<1||(E[0]-P[0])*E[0]+(E[1]-P[1])*E[1]<=0)continue
      const X=[E[0]+(E[0]-P[0])/l*280,E[1]+(E[1]-P[1])/l*280];if(end)p.push(X);else p.unshift(X)}}
  const waters=data.waterways.map(pts=>({pts,r:9}))
  const nearRoad=segHash(better?better.clear:roads.map(r=>({pts:r.pts,r:r.width/2})))
  const nearWater=segHash(waters,60)

  // ground: the game's flat olive (0x424c35), no texture
  const SIZE=3600,ground=new T.PlaneGeometry(SIZE,SIZE,better?150:1,better?150:1);ground.rotateX(-Math.PI/2)
  const groundMesh=new T.Mesh(ground,better?Object.assign(better.verge.clone(),{vertexColors:true}):new T.MeshStandardMaterial({color:0x424c35,roughness:.9}));if(better){const p=ground.attributes.position,u=ground.attributes.uv,[tu,tv]=better.verge.userData.tile;const col=new Float32Array(p.count*3);
    // broad light and dark patches, so the grass does not look tiled from above
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=.72+noise(x/210+50,z/210+50)*.34+noise(x/60,z/60)*.2,d=noise(x/130+9,z/130)*.12;col.set([k+d,k,k-d*.6],i*3);u.setXY(i,x/tu,z/tv)}ground.setAttribute('color',new T.BufferAttribute(col,3))}
  groundMesh.receiveShadow=true;groundMesh.renderOrder=-10;scene.add(groundMesh)

  // the town: buildings, yards and their own ponds. Its ground takes over from this one inside each plot that has water.
  const townOf=better&&new URLSearchParams(location.search).get('town')!=='0'&&TOWNS[area]&&await TOWNS[area]()
  const groundColour=(g,ox,oz)=>{const c=ground.attributes.color,n=151,cell=SIZE/150,p=g.attributes.position,u=g.attributes.uv,[tu,tv]=better.verge.userData.tile,a=new Float32Array(p.count*3)
    for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,z=p.getZ(i)+oz,gx=(x+SIZE/2)/cell,gz=(z+SIZE/2)/cell,ix=Math.min(n-2,Math.floor(gx)),iz=Math.min(n-2,Math.floor(gz)),fx=gx-ix,fz=gz-iz,q=[iz*n+ix,iz*n+ix+1,(iz+1)*n+ix,(iz+1)*n+ix+1],w=[(1-fx)*(1-fz),fx*(1-fz),(1-fx)*fz,fx*fz]
      for(let k=0;k<3;k++)a[i*3+k]=q.reduce((t,j,m)=>t+c.array[j*3+k]*w[m],0);u.setXY(i,x/tu,z/tv)}g.setAttribute('color',new T.BufferAttribute(a,3))}
  const place=townOf?await townOf({better,data,scene,renderer,groundMat:groundMesh.material.clone(),groundColour,say:t=>hud.loading?.(t)}):null
  // nothing of the open country is drawn inside those plots
  const cutOut=m=>{if(!place?.holes.length)return;m.onBeforeCompile=q=>{q.uniforms.holes={value:place.holes.map(h=>new T.Vector4(...h))};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vGround;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 gp=vec4(position,1.);\n#ifdef USE_INSTANCING\ngp=instanceMatrix*gp;\n#endif\nvGround=(modelMatrix*gp).xz;')
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vGround;uniform vec4 holes[${place.holes.length}];`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nfor(int i=0;i<${place.holes.length};i++)if(vGround.x>holes[i].x&&vGround.x<holes[i].z&&vGround.y>holes[i].y&&vGround.y<holes[i].w)discard;`)}}
  cutOut(groundMesh.material)

  // water: ribbons along the waterways plus irregular swamp pools
  const water=new T.MeshStandardMaterial({color:0x2f4a52,roughness:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  const mud=new T.MeshStandardMaterial({color:0x353d2a,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),wo=bucket(),mo=bucket();cutOut(water);cutOut(mud)
  for(const w of waters){ribbon(wo,w.pts,16,.08,40);ribbon(mo,w.pts,30,.04,40)}
  const mudRib=new T.Mesh(geoOf(mo),mud),waterRib=new T.Mesh(geoOf(wo),water);mudRib.renderOrder=-9;waterRib.renderOrder=-8;scene.add(mudRib,waterRib)
  // Swamp pools, cypress and reeds come from <area>-swamp.json, made by build_road_map.py, so this page and the planning map show the same ones.
  const sw=await fetch(new URL('./'+area+'/swamp.json',import.meta.url)).then(r=>r.ok?r.json():null).catch(()=>null)||{pools:[],cypress:[],reeds:[]}
  const pools=sw.pools,wet=pools.filter(p=>p[4])
  const pg=new T.CircleGeometry(1,28);pg.rotateX(-Math.PI/2)
  const poolMesh=new T.InstancedMesh(pg,water,wet.length),mudMesh=new T.InstancedMesh(pg,mud,pools.length),m4=new T.Matrix4(),noRot=new T.Quaternion()
  wet.forEach(([x,z,rx,rz],i)=>{m4.compose(new T.Vector3(x,.08,z),noRot,new T.Vector3(rx*.7/1.6,1,rz*.7/1.6));poolMesh.setMatrixAt(i,m4)})
  pools.forEach(([x,z,rx,rz],i)=>{m4.compose(new T.Vector3(x,.04,z),noRot,new T.Vector3(rx,1,rz));mudMesh.setMatrixAt(i,m4)})
  mudMesh.renderOrder=-9;poolMesh.renderOrder=-8;scene.add(mudMesh,poolMesh)

  // roads
  // Each road is its own mesh, painted small to large with no depth writes, so crossing roads never flicker against each other.
  const mats={},ROAD_Y=.14,klass=['dirt','plain','one','two','wide']
  for(const k of klass)mats[k]=new T.MeshStandardMaterial({color:k==='dirt'?0x6c6455:0x38383a,roughness:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
  const dashMat=new T.MeshStandardMaterial({color:0xb89656,roughness:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})
  const dashGeo=new T.BoxGeometry(1.3,.02,.11)
  // Junction mouths: where a road ends against the side of another one. Used for corner fillets, crosswalks, stop lines and dash trimming.
  const R_CORNER=5,mouths=[],PAVED=['one','two','wide'],trim=new Map()
  for(const r of roads){if(!PAVED.includes(r.k))continue
    for(const end of [0,1]){
      const pts=r.pts,E=end?pts[pts.length-1]:pts[0];let F=null
      for(let k=1;k<pts.length;k++){const p=end?pts[pts.length-1-k]:pts[k];F=p;if(Math.hypot(p[0]-E[0],p[1]-E[1])>14)break}
      const ul=F&&Math.hypot(F[0]-E[0],F[1]-E[1]);if(!ul||ul<12)continue
      const u=[(F[0]-E[0])/ul,(F[1]-E[1])/ul];let best=null
      for(const o of roads){if(o===r||o.k==='dirt'||o.k==='plain')continue
        for(let i=0;i<o.pts.length-1;i++){const a=o.pts[i],b=o.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=((E[0]-a[0])*dx+(E[1]-a[1])*dz)/l2
          if(t<0||t>1)continue;const d=Math.hypot(E[0]-a[0]-dx*t,E[1]-a[1]-dz*t)
          if(d<o.width/2+1.5&&(!best||d<best.d))best={d,o,md:[dx/Math.sqrt(l2),dz/Math.sqrt(l2)],at:i+t,n:o.pts.length-1}}}
      if(!best||best.at<.02||best.at>best.n-.02)continue   // not a T: the other road ends here too
      const m={E,u,w:r.width,W:best.o.width,md:best.md,r,lc:best.o.width/2+R_CORNER+2.5};mouths.push(m)
      if(!trim.has(r))trim.set(r,[]);trim.get(r).push([E[0],E[1],m.lc+6])}}
  roads.map((r,i)=>[r,i]).sort((p,q)=>klass.indexOf(p[0].k)-klass.indexOf(q[0].k)||p[1]-q[1]).forEach(([r],n)=>{
    const o=bucket();ribbon(o,r.pts,r.width,ROAD_Y,12);const m=new T.Mesh(geoOf(o),mats[r.k]);m.renderOrder=1+2*n;m.receiveShadow=true;scene.add(m)
    if(r.k==='plain'||r.k==='dirt')return
    // the game's centre dashes: 1.3 m long every 2 m
    const gapD=r.k==='one'?3:2,spots2=[];let carry=0
    for(let i=0;i<r.pts.length-1;i++){const [ax,az]=r.pts[i],[bx,bz]=r.pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<.01)continue
      for(let d=carry;d<l;d+=gapD){const px=ax+dx*d/l,pz=az+dz*d/l;if((trim.get(r)||[]).some(([ex,ez,D])=>Math.hypot(px-ex,pz-ez)<D))continue;spots2.push([px,pz,-Math.atan2(dz,dx)])};carry=(carry-l)%gapD;if(carry<0)carry+=gapD}
    if(!spots2.length)return
    const dm=new T.InstancedMesh(dashGeo,dashMat,spots2.length),mm=new T.Matrix4()
    spots2.forEach(([x,z,a],i)=>{mm.compose(new T.Vector3(x,ROAD_Y+.012,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),new T.Vector3(1,1,1));dm.setMatrixAt(i,mm)})
    dm.renderOrder=2+2*n;dm.frustumCulled=false;scene.add(dm)})
  const TOP=2*roads.length+10
  // sidewalk strip along every paved road, like the game's kerb colour. Painted before all asphalt so junction mouths stay open.
  {const sw=bucket();for(const r of roads)if(PAVED.includes(r.k))ribbon(sw,r.pts,r.width+3,ROAD_Y-.03,12)
   if(sw.p.length){const m=new T.Mesh(geoOf(sw),new T.MeshStandardMaterial({color:0x8d8977,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
   m.renderOrder=-5;m.receiveShadow=true;scene.add(m)}}
  // rounded kerb corners where a side road meets a bigger road
  {const fo={p:[],u:[],i:[]},up=ROAD_Y+.001
   const tri=(a,b,c)=>{const i0=fo.p.length/3;const cr=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);const q=cr>0?[a,b,c]:[a,c,b]
     for(const p of q){fo.p.push(p[0],up,p[1]);fo.u.push(.3,0)}fo.i.push(i0,i0+1,i0+2)}
   for(const m of mouths){const {E,u,w,W,md}=m,pu=[-u[1],u[0]],mn=[-md[1],md[0]],sg=Math.sign(u[0]*mn[0]+u[1]*mn[1])||1
     for(const k of [-1,1]){
       const un=(u[0]*mn[0]+u[1]*mn[1])*sg,pn=(pu[0]*mn[0]+pu[1]*mn[1])*sg;if(Math.abs(un)<.15)continue
       const lam=(W/2-k*w/2*pn)/un,C=[E[0]+pu[0]*k*w/2+u[0]*lam,E[1]+pu[1]*k*w/2+u[1]*lam]
       const sig=Math.sign((C[0]-E[0])*md[0]+(C[1]-E[1])*md[1])||1,v=[md[0]*sig,md[1]*sig]
       const th=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])));if(th<.35||th>2.8)continue
       const t=Math.min(R_CORNER/Math.tan(th/2),9),Rr=t*Math.tan(th/2),bx=u[0]+v[0],bz=u[1]+v[1],bl=Math.hypot(bx,bz)||1
       const O=[C[0]+bx/bl*Rr/Math.sin(th/2),C[1]+bz/bl*Rr/Math.sin(th/2)],T1=[C[0]+u[0]*t,C[1]+u[1]*t],T2=[C[0]+v[0]*t,C[1]+v[1]*t]
       const a1=Math.atan2(T1[1]-O[1],T1[0]-O[0]);let dl=Math.atan2(T2[1]-O[1],T2[0]-O[0])-a1;while(dl>Math.PI)dl-=2*Math.PI;while(dl<-Math.PI)dl+=2*Math.PI
       let prev=T1;for(let i=1;i<=10;i++){const a=a1+dl*i/10,p=[O[0]+Math.cos(a)*Rr,O[1]+Math.sin(a)*Rr];tri(C,prev,p);prev=p}}}
   if(fo.p.length){const fm=new T.Mesh(geoOf(fo),mats.one);fm.renderOrder=TOP;fm.receiveShadow=true;scene.add(fm)}}
  // Highway barriers: concrete jersey barriers along both edges of the big roads, with openings where side roads and ramps join. B toggles them.
  const sideRoad=segHash(roads.filter(r=>r.k!=='wide').map(r=>({pts:r.pts,r:r.width/2})))
  const barrierPts=[]
  for(const r of roads){if(r.k!=='wide')continue
    for(const side of [-1,1])for(let i=0;i<r.pts.length-1;i++){
      const [ax,az]=r.pts[i],[bx,bz]=r.pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<.5)continue
      const ux=dx/l,uz=dz/l,off=r.width/2+.5,ang=-Math.atan2(dz,dx)
      for(let d=1;d<l-.9;d+=2.05){const x=ax+ux*d-uz*side*off,z=az+uz*d+ux*side*off
        if(sideRoad(x,z,12)<5)continue
        barrierPts.push([x,z,ang])}}}
  const barriers=new T.InstancedMesh(new T.BoxGeometry(2.05,.85,.5).translate(0,.425,0),new T.MeshStandardMaterial({color:0xb8b29c,roughness:.95}),barrierPts.length)
  {const mm=new T.Matrix4();barrierPts.forEach(([x,z,a],i)=>{mm.compose(new T.Vector3(x,ROAD_Y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),new T.Vector3(1,1,1));barriers.setMatrixAt(i,mm)})}
  barriers.castShadow=barriers.receiveShadow=true;barriers.frustumCulled=false;if(!better)scene.add(barriers)
  const shownBarriers=better?better.barriers:barriers
  let barrierOn=true
  const deads=better?better.deads:[]
  // dead ends: a round turnaround pad with a kerb, instead of a bare cap
  {const disc=(o,x,z,rad,y)=>{const i0=o.p.length/3;o.p.push(x,y,z);o.u.push(.3,0);for(let k=0;k<=20;k++){const a=k/20*Math.PI*2;o.p.push(x+Math.cos(a)*rad,y,z+Math.sin(a)*rad);o.u.push(.3,0)}for(let k=0;k<20;k++)o.i.push(i0,i0+k+2,i0+k+1)}
   const pads=bucket(),kerbs=bucket()
   for(const r of roads){if(!PAVED.includes(r.k))continue
     for(const end of [0,1]){const E=end?r.pts[r.pts.length-1]:r.pts[0]
       if(Math.abs(E[0])>1550||Math.abs(E[1])>1500)continue
       let joined=false
       for(const o of roads){if(o===r)continue
         for(let i=0;i<o.pts.length-1&&!joined;i++){const a=o.pts[i],b=o.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((E[0]-a[0])*dx+(E[1]-a[1])*dz)/l2))
           if(Math.hypot(E[0]-a[0]-dx*t,E[1]-a[1]-dz*t)<o.width/2+3)joined=true}
         if(joined)break}
       if(joined)continue
       deads.push([E,r,end]);const rad=Math.max(r.width*.8,5.5);disc(pads,E[0],E[1],rad,ROAD_Y);disc(kerbs,E[0],E[1],rad+1.6,ROAD_Y-.03)}}
   if(pads.p.length){const km=new T.Mesh(geoOf(kerbs),new T.MeshStandardMaterial({color:0x8d8977,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));km.renderOrder=-5;scene.add(km)
     const pm2=new T.Mesh(geoOf(pads),mats.one);pm2.renderOrder=TOP-1;pm2.receiveShadow=true;scene.add(pm2)}}
  // crosswalk and stop line on each side-road arm, in the game's cream (0xe2d3b2)
  {const cw=new T.MeshStandardMaterial({color:0xe2d3b2,roughness:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})
   const stripe=new T.BoxGeometry(2.4,.02,.55),line=new T.BoxGeometry(.4,.02,1),items=[],lines=[]
   for(const m of mouths){if(m.w<4.5)continue
     const {E,u,w,lc}=m,pu=[-u[1],u[0]],ang=-Math.atan2(u[1],u[0]),n=Math.floor(w/1.15)
     for(let i=0;i<n;i++){const o=(i-(n-1)/2)*1.15;items.push([E[0]+u[0]*lc+pu[0]*o,E[1]+u[1]*lc+pu[1]*o,ang])}
     const sl=lc+1.2+1.6,rx=u[1],rz=-u[0]   // right-hand lane for traffic coming toward the junction
     lines.push([E[0]+u[0]*sl+rx*w/4,E[1]+u[1]*sl+rz*w/4,ang,w/2-.4])}
   const mk=(geo,arr,scaleZ)=>{if(!arr.length)return;const im=new T.InstancedMesh(geo,cw,arr.length),mm=new T.Matrix4()
     arr.forEach((a,i)=>{mm.compose(new T.Vector3(a[0],ROAD_Y+.014,a[1]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a[2]),new T.Vector3(1,1,scaleZ?a[3]:1));im.setMatrixAt(i,mm)})
     im.renderOrder=TOP+1;im.frustumCulled=false;scene.add(im)}
   mk(stripe,items,false);mk(line,lines,true)}

  // street lamps along the bigger roads, glow pools on the asphalt
  const lamps=better?better.lamps.filter(([x,z])=>!place?.open(x,z)&&!place?.way.ends.some(e=>Math.hypot(e.x-x,e.z-z)<16)):[]
  for(const r of roads){if(!['wide','two','one'].includes(r.k)||r.width<7)continue
    const gap=r.k==='wide'?48:r.k==='two'?64:90;let carry=gap/2
    for(let i=0;i<r.pts.length-1;i++){const [ax,az]=r.pts[i],[bx,bz]=r.pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)
      for(let d=carry;d<l;d+=gap){const t=d/l,side=lamps.length%2?1:-1,off=r.width/2+1.4
        lamps.push([ax+dx*t+(-dz/l)*off*side,az+dz*0+dz*t+(dx/l)*off*side,Math.atan2(dz,dx),side])}
      carry=(carry-l)%gap;if(carry<0)carry+=gap}}
  const pole=new T.InstancedMesh(new T.CylinderGeometry(.11,.16,7.4,6).translate(0,3.7,0),new T.MeshStandardMaterial({color:0x272625,roughness:.7}),lamps.length)
  const head=new T.InstancedMesh(new T.BoxGeometry(1.5,.16,.5).translate(-.6,7.4,0),new T.MeshBasicMaterial({color:0xffd9a0}),lamps.length)
  const pg2=new T.PlaneGeometry(26,26);pg2.rotateX(-Math.PI/2)
  const poolMat=new T.MeshBasicMaterial({map:glowTexture(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.8,...(better?{polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-28}:{})})
  const glow=new T.InstancedMesh(pg2,poolMat,lamps.length)
  lamps.forEach(([x,z,a,side,y=0],i)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(0,-a+(side>0?Math.PI:0),0))
    // lamp arm points toward the road: head local -x faces the road
    m4.compose(new T.Vector3(x,y,z),q,new T.Vector3(1,1,1));pole.setMatrixAt(i,m4);head.setMatrixAt(i,m4)
    m4.compose(new T.Vector3(x-Math.cos(-a+(side>0?Math.PI:0))*0,0.16,z),new T.Quaternion(),new T.Vector3(1,1,1))
    const dirx=-Math.sin(a)*-side,dirz=Math.cos(a)*-side
    m4.compose(new T.Vector3(x+dirx*5,y+(better?.2:.17),z+dirz*5),new T.Quaternion(),new T.Vector3(1,1,1));glow.setMatrixAt(i,m4)})
  pole.castShadow=true;scene.add(pole,head,glow)

  // trees: cypress and live oak, thicker beside water. Reeds right at the water line.
  const reedMat=new T.MeshStandardMaterial({color:0x5a592b,roughness:1,flatShading:true})
  const spots=[],reeds=place?sw.reeds.filter(([x,z])=>!place.inside(x,z,1)):sw.reeds
  for(let tries=0;tries<42000;tries++){
    const x=(rnd()-.5)*(SIZE-200),z=(rnd()-.5)*(SIZE-200)
    if(nearRoad(x,z,14)<5||place?.inside(x,z,3))continue
    const wd=nearWater(x,z,60)
    if(wd<-1)continue
    const p=wd<60?.75-wd/110:.16+noise(x/260,z/260)*.22
    if(rnd()<p&&spots.length<9000)spots.push([x,z,wd<35])
  }
  // The game's tree (drive-town.js): a 0.52 x 4 x 0.65 trunk and three icosahedron crowns.
  const trunks=new T.InstancedMesh(new T.BoxGeometry(.52,4,.65).translate(0,2,0),new T.MeshStandardMaterial({color:0x493e2d}),spots.length)
  const CROWN=[0x384026,0x5a592b,0x444d2b]
  const crowns=CROWN.map((c,n)=>new T.InstancedMesh(new T.IcosahedronGeometry(2.4+n*.35,0).translate(Math.cos(n*2),4+n,Math.sin(n*2)),new T.MeshStandardMaterial({color:c}),spots.length))
  // one reed clump = seven blades, two of them topped with a brown cattail head
  const tint=(g,hex)=>{const c=new T.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
  const bits=[];for(let i=0;i<7;i++){const h=1.7+(i*37%9)/9*1.1,tilt=.1+(i*13%5)*.05,yaw=i*.9
    const b=new T.ConeGeometry(.07,h,3).translate(0,h/2,0);b.rotateZ(tilt);b.rotateY(yaw);b.translate(Math.cos(yaw)*.12,0,Math.sin(yaw)*.12);bits.push(tint(b,[0x6b6a30,0x5a592b,0x7a7536][i%3]))
    if(i<2){const hd=new T.CylinderGeometry(.09,.09,.55,5).translate(0,h-.15,0);hd.rotateZ(tilt);hd.rotateY(yaw);hd.translate(Math.cos(yaw)*.12,0,Math.sin(yaw)*.12);bits.push(tint(hd,0x4a3a26))}}
  const reedMesh=new T.InstancedMesh(mergeGeometries(bits),new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide}),reeds.length)
  const put=(mesh,i,x,z,s,tilt=0,yaw=0)=>{m4.compose(new T.Vector3(x,0,z),new T.Quaternion().setFromEuler(new T.Euler(tilt*(rnd()-.5),yaw,tilt*(rnd()-.5))),new T.Vector3(s,s*(.9+tilt*.3),s));mesh.setMatrixAt(i,m4)}
  spots.forEach(([x,z],i)=>{const sc=.8+rnd()*.7,yaw=rnd()*6;put(trunks,i,x,z,sc,0,yaw);for(const c of crowns)put(c,i,x,z,sc,0,yaw)})
  reeds.forEach(([x,z],i)=>put(reedMesh,i,x,z,.8+rnd()*.6,.25))
  for(const m of [trunks,...crowns])m.castShadow=true
  scene.add(trunks,...crowns,reedMesh)
  // bald cypress: flared trunk, knees round the base, flat feathery crown, hanging moss. Stand in the pools and along the creeks.
  const cyps=place?sw.cypress.filter(([x,z])=>!place.inside(x,z,4)):sw.cypress
  const cyp=(geo,hex)=>new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:hex,roughness:1,flatShading:true}),cyps.length)
  const cTrunk=cyp(new T.CylinderGeometry(.7,1.7,8,7).translate(0,4,0),0x5a4a38)
  const cCrownA=cyp(new T.IcosahedronGeometry(4.4,0).scale(1,.5,1).translate(0,8.4,0),0x6d6a2f)
  const cCrownB=cyp(new T.IcosahedronGeometry(3,0).scale(1,.55,1).translate(.6,9.9,-.4),0x857a34)
  const knee=[];for(let i=0;i<5;i++){const a=i*1.3,r=1.9+(i%3)*.5,k=new T.ConeGeometry(.22,.7+(i%2)*.4,5).translate(0,.4,0);k.translate(Math.cos(a)*r,0,Math.sin(a)*r);knee.push(k)}
  const cKnees=cyp(mergeGeometries(knee),0x5a4a38)
  const moss=[];for(let i=0;i<4;i++){const a=i*1.57+.4,g=new T.ConeGeometry(.32,3+(i%2)*1.2,4).rotateX(Math.PI).translate(Math.cos(a)*3.3,6.6-(i%2)*.5,Math.sin(a)*3.3);moss.push(g)}
  const cMoss=cyp(mergeGeometries(moss),0x8d8a5e)
  cyps.forEach(([x,z],i)=>{const sc=.7+rnd()*.55,yaw=rnd()*6;for(const m of [cTrunk,cCrownA,cCrownB,cKnees,cMoss])put(m,i,x,z,sc,0,yaw)})
  for(const m of [cTrunk,cCrownA,cCrownB,cKnees,cMoss]){m.castShadow=m!==cMoss;scene.add(m)}

  const plants=[vegetation([trunks,...crowns]),vegetation([reedMesh]),vegetation([cTrunk,cCrownA,cCrownB,cKnees,cMoss])]
  const view=new T.Frustum(),projection=new T.Matrix4(),shadowCenter=new T.Vector3()
  // fireflies over the swamp
  const flies=[];for(const w of waters)for(let k=0;k<w.pts.length;k+=3)if(rnd()<.7)flies.push([w.pts[k][0]+(rnd()-.5)*40,w.pts[k][1]+(rnd()-.5)*40,rnd()*6])
  const fp=new Float32Array(flies.length*3),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3))
  const fmat=new T.PointsMaterial({color:0xcaff7a,size:.7,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.9})
  const fireflies=new T.Points(fg,fmat);fireflies.frustumCulled=false;scene.add(fireflies)

  // rain
  const RN=3200,rp=new Float32Array(RN*6),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3))
  const rainMat=new T.LineBasicMaterial({color:0xaec4dc,transparent:true,opacity:.28}),rain=new T.LineSegments(rg,rainMat);rain.frustumCulled=false;scene.add(rain)
  const drops=Array.from({length:RN},()=>[(rnd()-.5)*90,rnd()*40,(rnd()-.5)*90])

  // car
  const car=vehicle(fleet[0]),carRoot=car.root;carRoot.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(carRoot)
  const head1=new T.SpotLight(0xffe6b8,0,150,.42,.5,1.4),head2=head1.clone();for(const h of [head1,head2]){scene.add(h,h.target)}
  const main=[...roads].filter(r=>r.k==='wide'&&!r.kind.endsWith('_link')).sort((a,b)=>b.pts.length-a.pts.length)[0]||roads[0]
  const mid=main?Math.floor(main.pts.length/2):0,[sx,sz]=main?main.pts[mid]:[0,0],[ex,ez]=main?main.pts[mid+1]||main.pts[mid-1]:[1,0]
  const st={y:ROAD_Y,x:sx+3,z:sz,h:Math.atan2(-(ez-sz),ex-sx),v:0,steer:0,view:0,pitch:0,fall:0}
  if(better)Object.assign(st,place?.start||better.start)
  const q=new URLSearchParams(location.search)
  if(q.get('view'))st.view=+q.get('view')
  if(/^-?[\d.]+,-?[\d.]+$/.test(q.get('at')||'')){const p=q.get('at').split(',').map(Number);st.x=p[0];st.z=p[1]}
  if(q.get('h'))st.h=-q.get('h')*Math.PI/180                    // &h=90 faces south
  if(q.get('at')==='dead'&&deads.length){const d=deads[(+q.get('n')||0)%deads.length],p=d[1].pts,E=d[0],P=d[2]?p[p.length-2]:p[1],l=Math.hypot(P[0]-E[0],P[1]-E[1])||1;st.x=E[0]+(P[0]-E[0])/l*22;st.z=E[1]+(P[1]-E[1])/l*22;st.h=Math.atan2(-(E[1]-P[1]),E[0]-P[0])}
  if(q.get('at')==='mouth'&&mouths.length){const m=mouths[(+q.get('n')||0)%mouths.length];st.x=m.E[0]+m.u[0]*22;st.z=m.E[1]+m.u[1]*22;st.h=Math.atan2(m.u[1],-m.u[0])}
  if(q.get('at')==='water'){const w=waters[+q.get('n')||0].pts;const p=w[Math.floor(w.length/2)];st.x=p[0]+14;st.z=p[1]}
  const OB=new Map(),ocell=20,okey=(i,j)=>i*100003+j
  const addOb=(x,z,r)=>{const k=okey(Math.floor(x/ocell),Math.floor(z/ocell));(OB.get(k)||OB.set(k,[]).get(k)).push([x,z,r])}
  for(const [x,z] of spots)addOb(x,z,.9)
  for(const l of lamps)addOb(l[0],l[1],.4)
  for(const [x,z] of cyps)addOb(x,z,1.3)
  const OBY=new Map();if(better)for(const o of better.solids){const k=okey(Math.floor(o[0]/ocell),Math.floor(o[1]/ocell));(OBY.get(k)||OBY.set(k,[]).get(k)).push(o)}
  if(better)st.y=better.ground(st.x,st.z,q.get('under')?0:99)
  let cars=[]
  const three=k=>(q.get(k)||'').split(',').map(Number),fixed=q.get('cam')&&q.get('look')?[three('cam'),three('look')]:null
  if(fixed){for(const b of document.querySelectorAll('.box'))b.style.display='none';st.x=fixed[1][0];st.z=fixed[1][2]}
  const OB2=new Map();for(const [x,z] of barrierPts){const k=okey(Math.floor(x/ocell),Math.floor(z/ocell));(OB2.get(k)||OB2.set(k,[]).get(k)).push([x,z,.55])}
  // Hits. The car is three circles; the hardest contact each step decides what happens.
  function collide(dt){
    const fx=Math.cos(st.h),fz=-Math.sin(st.h);let best=null,closing=.3
    for(const o of [-1.5,0,1.5]){
      let cx=st.x+fx*o,cz=st.z+fz*o
      for(let i=Math.floor((cx-4)/ocell);i<=Math.floor((cx+4)/ocell);i++)for(let j=Math.floor((cz-4)/ocell);j<=Math.floor((cz+4)/ocell);j++)
        for(const [ox,oz,r,y0,y1,ref] of [...(OB.get(okey(i,j))||[]),...(barrierOn?OB2.get(okey(i,j))||[]:[]),...(OBY.get(okey(i,j))||[]),...(i===Math.floor(cx/ocell)&&j===Math.floor(cz/ocell)?cars:[])]){if(y1!==undefined&&(st.y>y1-.1||st.y+1.4<y0))continue;const dx=cx-ox,dz=cz-oz,d=Math.hypot(dx,dz),m=r+1.05
          if(d<m&&d>1e-4){const p=m-d,nx=dx/d,nz=dz/d;st.x+=nx*p;st.z+=nz*p;cx+=nx*p;cz+=nz*p;st.touch=0
            const c=-((fx*st.v-(ref?.vx||0))*nx+(fz*st.v-(ref?.vz||0))*nz);if(c>closing){closing=c;best={nx,nz,ref,o}}}}}
    if(place)for(const o of [-1.5,0,1.5]){const cx=st.x+fx*o,cz=st.z+fz*o;for(const b of place.solid.near(cx,cz)){if(st.y>b[7]-.15||st.y+1.35<b[6])continue;const p=place.solid.push(b,st.x+fx*o,st.z+fz*o,1.02);if(!p)continue
      const [d,nx,nz]=p;st.x+=nx*d;st.z+=nz*d;st.touch=0;const c=-(fx*st.v*nx+fz*st.v*nz);if(c>closing){closing=c;best={nx,nz,o}}}}
    if(!best)return
    const {nx,nz,ref,o}=best,face=nx*fx+nz*fz,yaw=-Math.sin(st.h)*nx-Math.cos(st.h)*nz,push=Math.max(-1.7,Math.min(1.7,Math.sign(o)*yaw*closing*.07))
    if(ref){better.crash(ref.v,nx,nz,closing,ref.o);st.v+=closing*.5*face;st.spin+=push;bump(closing)}      // another car: both take the hit
    else if(Math.abs(face)>.6){bump(closing);st.v*=closing>3?-.18:0;st.spin+=push*.6}                        // square on: bounce back
    else{if(closing>4&&st.scrape>.4)bump(closing*.6);st.scrape=0;st.v*=Math.exp(-(.5+2.5*Math.abs(face))*dt);st.h+=yaw*2.6*dt}   // glancing: rub along and straighten up
  }
  function bump(c){if(c<2)return;sound.crash(c/18);st.shake=Math.max(st.shake,Math.min(1,c/16));st.damage=Math.min(100,st.damage+Math.max(0,c-4)*1.6);hud.damage?.(Math.round(st.damage))}
  // F puts the car back on the road where it last drove cleanly. Press again within three seconds to go further back.
  const trail=[]
  function rescue(){
    if(tt-st.rescued>3)st.back=1;else st.back+=2
    const p=trail[Math.max(0,trail.length-1-st.back)]||{...home};Object.assign(st,p,{v:0,turn:0,steer:0,spin:0,fall:0,shake:0,damage:0,rescued:tt,camH:p.h,camY:better?p.y:0,snapped:0});hud.damage?.(0)
  }
  const sound=new DriveAudio();addEventListener('pointerdown',()=>sound.start())
  const signal=n=>{st.signal=n%3;hud.signal?.(['off','lights','lights + siren'][st.signal])}
  // the officer, once out of the car
  const around=(M,x,z)=>{const l=[],a=Math.floor(x/ocell),b=Math.floor(z/ocell);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)l.push(...(M.get(okey(i,j))||[]));return l}
  const foot=place&&!fixed?onFoot({scene,canvas:renderer.domElement,st,hud,sound,who:q.get('officer'),world:{place,better,water:(x,z)=>nearWater(x,z,12),cars:()=>cars,posts:(x,z)=>[...around(OB,x,z).map(o=>[o[0],o[1],o[2]*.5]),...(barrierOn?around(OB2,x,z):[]),...around(OBY,x,z)]}}):null
  const gas=foot?gasFight(scene,camera,canvas,foot,place,sound,q.get('officer')||'deputy'):null
  const lodge=foot?gasFight(scene,camera,canvas,foot,place,sound,q.get('officer')||'deputy','lodge'):null
  const tire=foot?gasFight(scene,camera,canvas,foot,place,sound,q.get('officer')||'deputy','tire'):null
  const fights=[gas,lodge,tire].filter(Boolean)
  const gamepad=controller()
  for(const event of ['keydown','pointerdown','pointermove'])addEventListener(event,gamepad.keyboard)
  let blocked=false
  function input(){
    let devices=[]
    // Embedded pages may deny gamepad access through Permissions Policy.
    if(!blocked&&document.hasFocus()){
      try{devices=navigator.getGamepads?.()||[]}catch{blocked=true}
    }
    const pad=gamepad.poll(devices)
    hud.controller?.(!!pad)
    if(!pad)return held
    const {press,down}=pad
    if(press(8)||press(9)){hud.toggleMap?.();return {}}
    if(hud.mapOpen?.()){
      if(press(12)||press(13)||press(0))hud.select?.(press(12)?-1:press(13)?1:0,press(0))
      if(press(1))hud.toggleMap?.()
      return {}
    }
    if(press(0)){foot?.act();return {}}
    if(press(11))foot?.me.on?foot.view():st.view=(st.view+1)%3
    if(!foot?.me.on){
      if(press(2))rescue()
      if(press(4))signal((st.signal||0)+1)
      return {pad,Space:down[1],shift:down[10]}
    }
    pad.aiming=fights.some(f=>f.fighting())
    return {pad,KeyV:down[1],shift:down[10],KeyQ:down[14],KeyZ:down[15]}
  }
  const held={};addEventListener('keydown',e=>{sound.start();held[e.code]=1;held.shift=e.shiftKey;if(e.code==='KeyL'&&!e.repeat)signal((st.signal||0)+1);if(e.code==='KeyN'&&!e.repeat)hud.sound?.(!sound.mute());if(e.code==='KeyM')hud.toggleMap?.();if(e.code==='KeyB'){barrierOn=!barrierOn;shownBarriers.visible=barrierOn;hud.barriers?.(barrierOn)};if(e.code==='KeyC')foot?.me.on?foot.view():st.view=(st.view+1)%3;if(e.code==='KeyE'&&!e.repeat)foot?.act();if(e.code==='KeyR')setRain(rainOn?0:1);if(e.code==='KeyT')cycleTime();if(e.code==='KeyF'&&!e.repeat&&!foot?.me.on)rescue();if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()})
  addEventListener('keyup',e=>{held[e.code]=0;held.shift=e.shiftKey})

  // time of day
  const TIMES={
    'golden hour':{sky:0x94795b,fogc:0x9e907e,fog:.007,hemi:1.85,hc:0xffeed8,hg:0x786451,sun:2,sc:0xffd29b,lamp:0,exp:1.17,night:0},
    dusk:{sky:0x5a4a52,fogc:0x6a5a5c,fog:.006,hemi:.95,hc:0xe8b898,hg:0x4a3f3a,sun:1.1,sc:0xff9a62,lamp:.6,exp:1.15,night:.45},
    night:{sky:0x070c12,fogc:0x070c12,fog:.0042,hemi:.6,hc:0x8aa0c8,hg:0x2a3a28,sun:.9,sc:0x9fb4e0,lamp:1,exp:1.25,night:1}}
  const ORDER=['golden hour','dusk','night']
  let timeName='golden hour',rainOn=0,nightK=0
  function cycleTime(){setTime(ORDER[(ORDER.indexOf(timeName)+1)%3])}
  function setTime(n){if(!TIMES[n])n='golden hour';timeName=n;const t=TIMES[n];scene.background=new T.Color(t.sky);scene.fog=new T.FogExp2(t.fogc,(t.fog+(rainOn?.0008:0))*(fixed?.2:1));st.fog=scene.fog.density
    hemi.intensity=t.hemi;hemi.color.setHex(t.hc);hemi.groundColor.setHex(t.hg);sun.intensity=t.sun;sun.color.setHex(t.sc)
    poolMat.opacity=.8*t.lamp;head.material.color.setHex(t.lamp>.3?0xffd9a0:0x8f8672)
    renderer.toneMappingExposure=t.exp;nightK=t.night;fmat.opacity=n==='golden hour'?0:.9;hud.time(n)}
  function setRain(v){rainOn=v;rain.visible=!!v;setTime(timeName);hud.rain(v)}
  setTime(({night:'night',dusk:'dusk'})[q.get('time')]||'golden hour');setRain(q.get('rain')==='1'?1:0)

  function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
  addEventListener('resize',resize);resize()
  const home={x:st.x,z:st.z,h:st.h,y:st.y}
  Object.assign(st,{spin:0,shake:0,damage:0,touch:9,scrape:9,rescued:-9,back:1,quick:0,turn:0,camH:st.h,camY:better?st.y:0,settle:0,lastView:st.view})
  addEventListener('blur',()=>{for(const k in held)held[k]=0})   // no stuck keys after switching windows
  const cam=new T.Vector3(),look=new T.Vector3(),clock=new T.Clock()
  camera.position.set(st.x-Math.cos(st.h)*13,5.5,st.z+Math.sin(st.h)*13)
  let tt=0,crumb=0;const PARKED={}
  const flash=[0xff3024,0x2f5cff].map(col=>{const l=new T.PointLight(col,0,38,1.4);scene.add(l);return l})
  // smoke from the hood once the car is badly knocked about
  const puffs=Array.from({length:12},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:smokeTexture(),color:0x55524d,transparent:true,depthWrite:false,opacity:0}));s.userData.t=i/12;s.visible=false;scene.add(s);return s})
  renderer.setAnimationLoop(()=>{
    const dt=Math.min(clock.getDelta(),.05);tt+=dt;const controls=input(),walking=!!foot?.me.on,keys=walking?PARKED:controls;if(walking)st.v=0
    // drive
    const thr=keys.pad?keys.pad.throttle:(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),str=keys.pad?-keys.pad.x:(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)
    const gap=better?better.onRoad(st.x,st.z):nearRoad(st.x,st.z,6),surf=gap<0?1:0,wd=nearWater(st.x,st.z,12),ponds=place&&!surf&&place.wet(st.x,st.z),deck=ponds?place.floor(st.x,st.z,st.y):0,inWater=(wd<0||ponds&&!deck)&&!surf
    const fast=keys.shift||keys.ShiftLeft||keys.ShiftRight,hurt=1-.3*Math.max(0,st.damage-50)/50,vmax=(surf?(fast?56:31.4):inWater?5:15)*hurt   // 70 mph on the gas alone, 125 with Shift held
    // what the tires can hold: dry road, wet road, grass
    const hold=(surf?1:.7)*(rainOn?.66:1)
    st.v+=(thr>0?(st.v<vmax?((fast?13:11)-(fast?7.5:6.5)*Math.max(0,st.v)/vmax)*(rainOn?.85:1):0):thr<0?(st.v>0?-Math.min(st.v/dt,10.5*hold):st.v>-12?-6:0):0)*dt*Math.abs(thr)
    if(keys.Space)st.v-=Math.sign(st.v)*Math.min(Math.abs(st.v),(thr<0&&st.v>0?3.5:14)*hold*dt)
    st.v*=Math.exp(-(surf?.06:inWater?1.6:.55)*dt)
    if(st.v>vmax)st.v-=(st.v-vmax)*Math.min(1,(surf?.8:2)*dt)
    // Steering: the wheel winds on while a key is held and straightens when let go. The faster you go, the less it turns,
    // so the sideways pull stays near 1 g (more with the brake held, for tight corners).
    {const to=str,step=(to===0||Math.sign(to)!==Math.sign(st.turn||to)?5:3.6)*dt;st.turn+=Math.max(-step,Math.min(step,to-st.turn))
     const grip=(keys.Space?15:10.5)*hold,most=Math.min(.58,Math.atan(2.8*grip/Math.max(1,st.v*st.v)));st.steer+=(st.turn*most*(.55+.45*Math.abs(st.turn))-st.steer)*(1-Math.exp(-14*dt))}
    st.h+=st.v/2.8*Math.tan(st.steer)*dt
    st.h+=st.spin*dt;st.spin*=Math.exp(-3*dt);st.shake*=Math.exp(-4.5*dt);st.touch+=dt;st.scrape+=dt
    // move in short steps, so nothing solid can be jumped over at speed
    for(let n=Math.max(1,Math.ceil(Math.abs(st.v)*dt/.6)),k=0;k<n;k++){st.x+=Math.cos(st.h)*st.v*dt/n;st.z-=Math.sin(st.h)*st.v*dt/n;collide(dt/n)}
    if((crumb+=dt)>.5&&surf&&st.touch>1&&Math.abs(st.v)>3&&Math.abs(st.spin)<.1){crumb=0;trail.push({x:st.x,z:st.z,h:st.h,y:st.y});if(trail.length>60)trail.shift()}
    const lim=SIZE/2-60;st.x=Math.max(-lim,Math.min(lim,st.x));st.z=Math.max(-lim,Math.min(lim,st.z))
    st.walker=walking?foot.me:null;if(better){better.tick(tt,dt,st,nightK);cars=better.moving()
      // stand on whatever is underfoot: road, bridge, bank or grass. Drop off an edge and you fall.
      const g=inWater&&!surf?(ponds?ponds.y-.25:-.05):Math.max(better.ground(st.x,st.z,st.y),place?place.floor(st.x,st.z,st.y):0);if(g<st.y-.35){st.fall+=20*dt;st.y=Math.max(g,st.y-st.fall*dt)}else{st.fall=0;st.y+=(g-st.y)*(1-Math.exp(-35*dt))}
      const cx=Math.cos(st.h)*1.5,cz=-Math.sin(st.h)*1.5,up=better.ground(st.x+cx,st.z+cz,st.y)-better.ground(st.x-cx,st.z-cz,st.y);st.pitch+=((Math.abs(up)<1.6?Math.atan2(up,3):0)-st.pitch)*(1-Math.exp(-12*dt))
      carRoot.rotation.set(0,st.h,st.pitch)}
    else{st.y+=((surf?ROAD_Y:inWater?-.05:0)-st.y)*(1-Math.exp(-14*dt));carRoot.rotation.y=st.h}
    carRoot.position.set(st.x,st.y,st.z)
    car.update(tt,st.v,dt,nightK,!!st.signal,false,{steer:-st.steer,throttle:thr,brake:keys.Space},0)
    {const pull=Math.abs(st.v*st.v/2.8*Math.tan(st.steer)),lim=10.5*hold,stop=(keys.Space||thr<0&&st.v>14)&&Math.abs(st.v)>4?(keys.Space?.8:.35):0
     sound.update(dt,{speed:st.v,throttle:thr,boost:fast,skid:Math.min(1,Math.max(stop,Math.abs(st.v)>7?(pull/lim-.86)*4.5:0,Math.abs(st.spin)>.4?.7:0)),siren:st.signal===2,rain:!!rainOn,road:!!surf,inside:walking?.35:1})}
    // red and blue thrown on the road and trees around the car
    {const on=st.signal?(6+nightK*34)*(timeName==='dusk'?1.6:1):0,ph=tt*2.4%1;flash[0].intensity=ph<.5?on:0;flash[1].intensity=ph<.5?0:on;flash.forEach((l,i)=>l.position.set(st.x+Math.sin(st.h)*(i?.7:-.7),st.y+2.3,st.z+Math.cos(st.h)*(i?.7:-.7)))}
    const fx=Math.cos(st.h),fz=-Math.sin(st.h),px=-fz,pz=fx,hon=.25+nightK*1.2+(timeName==='dusk'?.5:0)
    head1.intensity=head2.intensity=timeName==='golden hour'?0:230*hon
    const hy=better?st.y:0;head1.position.set(st.x+fx*2.2+px*.65,hy+.8,st.z+fz*2.2+pz*.65);head2.position.set(st.x+fx*2.2-px*.65,hy+.8,st.z+fz*2.2-pz*.65)
    head1.target.position.set(st.x+fx*40+px*3,hy,st.z+fz*40+pz*3);head2.target.position.set(st.x+fx*40-px*3,hy,st.z+fz*40-pz*3)
    foot?.tick(dt,tt,controls,fights.some(f=>f.slowed()));const eye=walking?foot.me:st;sun.position.set(eye.x-21*3,102,eye.z+15*3);sun.target.position.set(eye.x,0,eye.z)
    // camera: 0 chase, 1 high top-down (like the reference), 2 wide
    {let d=st.h-st.camH;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;st.camH+=d*(1-Math.exp(-5*dt));st.camY+=((better?st.y:0)-st.camY)*(1-Math.exp(-9*dt))}
    const cfx=Math.cos(st.camH),cfz=-Math.sin(st.camH),ease3=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
    const v=st.view,rush=ease3((Math.abs(st.v)-18)/36)
    st.quick+=(rush-st.quick)*(1-Math.exp(-2.5*dt))      // at speed the camera drops back, looks further ahead and the haze thins
    const K=st.quick,back=[13+3.5*K,5+4*K,34][v],up=[5.5+1.2*K,40+16*K,60][v],ahead=[8+16*K,7+20*K,4+16*K][v]
    if(!fixed)scene.fog.density=st.fog*(1-.45*K);{const f=55+9*K;if(Math.abs(camera.fov-f)>.02){camera.fov=f;camera.updateProjectionMatrix()}}
    const base=st.camY,lid=better&&!v?Math.min(better.roof(st.x,st.z,st.y),better.roof(st.x-cfx*back,st.z-cfz*back,st.y),better.roof(st.x-cfx*6,st.z-cfz*6,st.y)):1e9
    cam.set(st.x-cfx*back,Math.min(base+up,lid-.5),st.z-cfz*back);look.set(st.x+cfx*ahead,base,st.z+cfz*ahead)
    // the camera rides at a fixed distance and swings round behind the car; only its height and view changes ease in
    if(!st.snapped||v===st.lastView&&st.settle<=0){const y=camera.position.y;camera.position.copy(cam);if(st.snapped)camera.position.y=y+(cam.y-y)*(1-Math.exp(-12*dt));st.snapped=1}else{if(v!==st.lastView)st.settle=.7;st.settle-=dt;camera.position.lerp(cam,1-Math.exp(-10*dt))}
    st.lastView=v;camera.lookAt(look)
    if(st.shake>.01){const a=st.shake*st.shake,w=tt*47;camera.position.x+=Math.sin(w)*a*.45;camera.position.y+=Math.sin(w*1.3+1)*a*.35;camera.rotation.z+=Math.sin(w*.9+2)*a*.035}
    for(const s of puffs){s.visible=st.damage>55;if(!s.visible)continue;const u=s.userData;u.t+=dt*.7;if(u.t>1){u.t%=1;u.x=st.x+fx*1.7+(rnd()-.5)*.6;u.z=st.z+fz*1.7+(rnd()-.5)*.6;u.y=st.y+1}if(u.x===undefined){s.visible=false;continue}s.position.set(u.x,u.y+.4+u.t*3.6,u.z);s.scale.setScalar(1+u.t*3);s.material.opacity=(1-u.t)*Math.min(.9,(st.damage-35)/50)}
    if(fixed){camera.position.set(...fixed[0]);camera.lookAt(...fixed[1])}      // &cam=x,y,z&look=x,y,z holds the camera still, for checking a spot
    if(walking){foot.camera(camera,dt);scene.fog.density=st.fog
      // at night one headlight becomes the officer's flashlight
      if(nightK){const m=foot.me,a=Math.cos(m.h),b=-Math.sin(m.h);head2.intensity=60;head2.position.set(m.x+a*.4,m.y+1.35,m.z+b*.4);head2.target.position.set(m.x+a*9,m.y+.2,m.z+b*9)}}
    place?.tick(tt,camera,eye,nightK)
    // rain follows the camera
    if(rainOn){for(let i=0;i<RN;i++){const d=drops[i];d[1]-=38*dt;if(d[1]<0){d[1]=40;d[0]=(rnd()-.5)*90;d[2]=(rnd()-.5)*90}
      const x=camera.position.x+d[0],z=camera.position.z+d[2];rp.set([x,d[1],z,x-.12,d[1]+1.1,z-.04],i*6)}
      rg.attributes.position.needsUpdate=true}
    // fireflies drift
    for(let i=0;i<flies.length;i++){const f=flies[i];fp[i*3]=f[0]+Math.sin(tt*.5+f[2])*5;fp[i*3+1]=1.5+Math.sin(tt*.9+f[2]*2)*.9;fp[i*3+2]=f[1]+Math.cos(tt*.4+f[2])*5}
    fg.attributes.position.needsUpdate=true;fmat.size=.55+.25*Math.sin(tt*3)
    hud.pos?.(eye.x,eye.z,eye.h);hud.speed(Math.round(Math.abs(st.v)*2.23694))
    for(const f of fights)f.frame(dt,controls)
    const combat=fights.some(f=>f.rendering())
    if(foot)foot.body.visible=walking&&!combat
    canvas.style.cursor=combat?'crosshair':''
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    shadowCenter.set(eye.x,0,eye.z)
    // Beyond this distance exponential fog obscures over 99.9% of the colour.
    for(const update of plants)update(view,shadowCenter,camera,2.7/scene.fog.density)
    renderer.render(scene,camera)
  })
  // stand the car where place i meets its road, nose to the gate
  const goTo=i=>{if(foot?.me.on)foot.enter();const e=place.way.ends[i],p=place.places[i],l=p.links[0],[x,z]=l?[p.x+l[1][0],p.z+l[1][1]]:[p.x,p.z],a=Math.atan2(z-e.z,x-e.x);Object.assign(st,{x:e.x+Math.cos(a)*8.5,z:e.z+Math.sin(a)*8.5,h:-a,v:0,turn:0,steer:0,spin:0,fall:0,shake:0,damage:0,snapped:0,camH:-a});st.y=st.camY=better.ground(st.x,st.z,0);hud.damage?.(0)}
  if(foot)await foot.ready
  return {goTo,foot,gas,lodge,tire,camera,st,better,place,sound,renderer,stats:{...better?.stats,...(place?{lots:place.stats.lots}:{}),barriers:barrierPts.length,...(better?{}:{roads:roads.length}),lamps:lamps.length,trees:spots.length,cypress:cyps.length,reeds:reeds.length,pools:pools.length}}
}
