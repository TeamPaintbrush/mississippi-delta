// Swamp Crossing on Delta Row: the eight finished mission places, set down off the roads, and an ordinary town round them.
//   const town = await swampCrossing({ better, data, scene, renderer, layout, say })
// The mission places are the same builders the mission-buildings pages use (../mission-buildings/swamp-crossing), not copies.
// Homes, shops and yards come from swamp-lots.js and are laid along the roads here. Metres: x east, z south.
import * as T from 'three'
import {at,side,path,roadKit} from '../mission-buildings/roads/road.js'
import {rnd,reseed} from '../mission-buildings/shared/textures.js'
import {props} from '../mission-buildings/shared/props.js'
import {recorder,join,boxes,stamps} from './town-builder.js'
import {lots} from './swamp-lots.js'
import {options as gas} from '../mission-buildings/swamp-crossing/gas-station/build.js'
import {options as tire} from '../mission-buildings/swamp-crossing/tire-and-junk-row/build.js'
import {options as main} from '../mission-buildings/swamp-crossing/old-main-street/build.js'
import {options as sunken} from '../mission-buildings/swamp-crossing/sunken-quarter/build.js'
import {options as lodge} from '../mission-buildings/swamp-crossing/hunting-lodge/build.js'
import {options as ghost} from '../mission-buildings/swamp-crossing/ghost-hamlet/build.js'
import {options as bayou} from '../mission-buildings/swamp-crossing/bayou-point/build.js'
import {options as sub} from '../mission-buildings/swamp-crossing/sheriffs-sub-station/build.js'

// Where each place stands. x, z: its middle. keep: the piece of its own ground that is used, in its own space.
// links: its tracks carried on to the nearest road, [kind, from, to] in its own space. Order follows plots.json.
export const PLACES=[
  {name:'Gas station',o:gas,x:1209,z:-767,keep:[-102,-40,103,39.6],links:[['gravel',[102,14],[107,14]],['gravel',[-101,14],[-213,15]]]},
  {name:'Tire and junk row',o:tire,x:837,z:-974,keep:[-99,-58,99,42.6],links:[['gravel',[-98,26],[-102,26]],['gravel',[98,26],[102,26]]]},
  {name:'Old main street',o:main,x:1067,z:-607,keep:[-49,-103,48,81],links:[['street',[0,80],[0,83]]]},
  {name:'Sunken quarter',o:sunken,x:1391,z:-585,keep:[-66,-84,72,82],links:[['dirt',[-65,66],[-69.5,66]]]},
  {name:'Hunting lodge',o:lodge,x:1342,z:-1162.5,keep:[-137,-113,137,109.5],links:[['dirt',[8.6,108.5],[8.6,116.6]]]},
  {name:'Ghost hamlet',o:ghost,x:1100,z:-1385,keep:[-96,-62,96,40],links:[['dirt',[95,12],[147,11]]]},
  {name:'Bayou Point',o:bayou,x:1168,z:-346,keep:[-136,-81,116,80],links:[['gravel',[-135,-20],[-156.5,-20]]]},
  {name:"Sheriff's sub station",o:sub,x:650,z:-545,keep:[-30.5,-30,30.5,20],links:[]},
]
const FAR=430,CLOSE=90,CELL=110

/** Distance from a point to a set of polylines, minus their half width. */
function lines(list,cell=40){const G=new Map(),key=(i,j)=>i*100003+j
  for(const {pts,r} of list)for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];for(let i=Math.floor((Math.min(a[0],b[0])-r-20)/cell);i<=Math.floor((Math.max(a[0],b[0])+r+20)/cell);i++)for(let j=Math.floor((Math.min(a[1],b[1])-r-20)/cell);j<=Math.floor((Math.max(a[1],b[1])+r+20)/cell);j++){const q=key(i,j);(G.get(q)||G.set(q,[]).get(q)).push([a,b,r])}}
  return(x,z)=>{let d=20;for(const [a,b,r] of G.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-r)}return d}}
const inPoly=(x,z,p)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)k=!k}return k}
/** A turned rectangle: middle, axes and half sizes. */
const rect=(x,z,a,hw,hd,back)=>{const c=Math.cos(a),s=Math.sin(a);return{x:x-s*back,z:z-c*back,ux:c,uz:-s,vx:s,vz:c,hw,hd}}
const apart=(p,q)=>{for(const [ax,az] of [[p.ux,p.uz],[p.vx,p.vz],[q.ux,q.uz],[q.vx,q.vz]]){const r=o=>o.hw*Math.abs(o.ux*ax+o.uz*az)+o.hd*Math.abs(o.vx*ax+o.vz*az);if(Math.abs((p.x-q.x)*ax+(p.z-q.z)*az)>=r(p)+r(q))return true}return false}

export async function swampCrossing({better,data,scene,renderer,layout,groundMat,groundColour,say=()=>{}}){
  const wait=t=>{say(t);return new Promise(r=>setTimeout(r,16))},t0=performance.now()
  const zone=layout.shape.swamp.map(p=>[layout.pos.swamp[0]+p[0],layout.pos.swamp[1]+p[1]]),solid=boxes(),meshes=[],lights=[],glows=[],ponds=[],taken=[],lake=[],tracks=[]
  // a soft sky for still water and puddles to mirror
  const pm=new T.PMREMGenerator(renderer),sky=new T.Scene();sky.add(new T.Mesh(new T.SphereGeometry(10,24,12),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float h=clamp(normalize(d).y,0.,1.);gl_FragColor=vec4(mix(vec3(.62,.5,.36),vec3(.3,.36,.4),pow(h,.5)),1.);}'})));const env=pm.fromScene(sky,.02,.1,100).texture
  let pond=null;const shiny=new Map()
  const swap=m=>{if(m.normalMap&&m.transparent){if(!pond){pond=m.clone();pond.color.setHex(0x3f4a34);pond.metalness=.1;pond.roughness=.16;pond.envMap=env;pond.envMapIntensity=.9;pond.opacity=.92}return pond}
    if(m.isMeshStandardMaterial&&!m.map&&m.roughness<.08){if(!shiny.has(m)){const q=m.clone();q.envMap=env;q.envMapIntensity=.9;shiny.set(m,q)}return shiny.get(m)}}
  const show=(parts,batches,g)=>{for(const p of parts){const m=new T.Mesh(p.geo,p.mat);m.castShadow=p.cast;m.receiveShadow=true;m.userData.fine=p.fine;if(p.mat===pond)m.renderOrder=2;g.add(m)}for(const b of batches){b.userData.fine=0;g.add(b)}
    g.updateMatrixWorld(true);for(const m of g.children){const s=(m.isInstancedMesh?m.boundingSphere:m.geometry.boundingSphere).clone().applyMatrix4(m.matrixWorld);m.matrixAutoUpdate=false;meshes.push({m,x:s.center.x,z:s.center.z,r:s.radius,far:m.material===groundMat||m.material===pond?1e9:[FAR,CLOSE,CLOSE*2][m.userData.fine]})}}

  // ---- the eight mission places
  for(const p of PLACES){await wait(`Building Swamp Crossing: ${p.name}…`)
    const k=p.keep,c=recorder({x0:k[0],z0:k[1],x1:k[2],z1:k[3]},{lakeClip:[k[0]+3.5,k[1]+3.5,k[2]-3.5,k[3]-3.5]});p.t=performance.now()
    await p.o.build(c);for(const f of c.ticks.splice(0))try{f(0,0)}catch{}
    // its tracks, carried out to the road
    for(const [,a,b] of p.links)tracks.push({pts:[[p.x+a[0],p.z+a[1]],[p.x+b[0],p.z+b[1]]],r:4.4})
    const g=new T.Group();g.position.set(p.x,0,p.z);scene.add(g)
    const J=join(c.root,{keep:k,cell:CELL,glows:c.glows,swap,ground:{cell:24,ox:-p.x,oz:-p.z,mat:groundMat,paint:q=>groundColour(q,p.x,p.z)}});show(J.parts,J.batches,g)
    if(p.links.length){const c2=recorder(),Q=roadKit(c2,props(c2));for(const [type,a,b] of p.links){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);Q.road(path([['line',L]],{x:a[0],z:a[1],h:Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI}),type==='street'?{lanes:[1,1],lane:3.4,park:2.4,surface:'asphaltOld',centre:'none'}:type)}const j=join(c2.root,{swap});show(j.parts,[],g)}
    solid.put(c.colliders,c.floors,p.x,p.z,0,k);glows.push(...c.glows);for(const s of c.specs)if(s.x>k[0]&&s.x<k[2]&&s.z>k[1]&&s.z<k[3])lights.push({x:p.x+s.x,y:s.y,z:p.z+s.z,col:s.color,n:s.night,d:s.dist})
    for(const l of c.lakes)lake.push({x0:p.x+k[0],z0:p.z+k[1],x1:p.x+k[2],z1:p.z+k[3],y:l.y,wet:(x,z)=>l.inside(x-p.x,z-p.z)})
    taken.push(rect(p.x+(k[0]+k[2])/2,p.z+(k[1]+k[3])/2,0,(k[2]-k[0])/2,(k[3]-k[1])/2,0));p.t=Math.round(performance.now()-p.t)
  }
  for(const t of tracks){const [a,b]=t.pts;taken.push(rect((a[0]+b[0])/2,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1])/2,5,0))}

  // ---- draw every ordinary lot once
  await wait('Building Swamp Crossing: homes and shops…')
  const c=recorder(),kit=lots(c),S=stamps(scene,FAR,CLOSE),kinds={};let n=0
  reseed(20260)
  for(const l of kit.list){if(n++%6===5)await wait(`Building Swamp Crossing: homes and shops ${n} of ${kit.list.length}…`)
    const a=c.colliders.length,b=c.floors.length,s=c.specs.length,keep=new Set(c.root.children);kit.reset();const layers=c.root.children.filter(o=>o.userData.layer),had=layers.map(o=>new Set(o.children));l.fn();kit.finish()
    const g=new T.Group();for(const o of [...c.root.children])if(!keep.has(o))g.add(o);layers.forEach((o,i)=>{for(const k of [...o.children])if(!had[i].has(k))g.add(k)})
    const j=join(g,{expand:true,glows:c.glows,swap});S.kind(l.name,j.parts,Math.hypot(l.w/2,l.d));kinds[l.name]={...l,cols:c.colliders.slice(a),floors:c.floors.slice(b),specs:c.specs.slice(s),tris:Math.round(j.parts.reduce((q,p)=>q+p.geo.index.count/3,0)),draws:j.parts.length}}
  glows.push(...c.glows)

  // ---- lay the lots along the roads
  reseed(77123);const roads=better.roads.filter(R=>['street','county','frontage'].includes(R.e.type)),I=better.net.interstate.pts
  const every=lines([...better.clear,...tracks]),water=lines(data.waterways.map(pts=>({pts,r:10})))
  const inZone=(x,z)=>inPoly(x,z,zone),midI=x=>{let b=I[0];for(const p of I)if(Math.abs(p[0]-x)<Math.abs(b[0]-x))b=p;return b[1]}
  const pads=[],placed=[],MID=[930,-560]
  const fits=r=>{for(const q of [...taken,...pads])if(!apart(r,q))return false
    for(let i=0;i<=Math.ceil(r.hw/2);i++)for(let j=0;j<=Math.ceil(r.hd/2);j++){const u=-r.hw+2*r.hw*i/Math.ceil(r.hw/2),v=-r.hd+2*r.hd*j/Math.ceil(r.hd/2),x=r.x+r.ux*u+r.vx*v,z=r.z+r.uz*u+r.vz*v;if(every(x,z)<.3||water(x,z)<2||!inZone(x,z))return false}return true}
  const spot=(R,s,sd,l,gap=1)=>{const p=at(R.P,s),off=R.W+.55,[x,z]=side(p,sd*off),nx=-Math.sin(p.h)*sd,nz=Math.cos(p.h)*sd;if(R.e.type==='frontage'&&(z-midI(x))*nz<0)return null
    const a=Math.atan2(-nx,-nz),r=rect(x,z,a,l.w/2+gap/2,l.d/2,l.d/2);if(Math.abs(at(R.P,Math.max(0,s-l.w/2)).h-at(R.P,Math.min(R.P.total,s+l.w/2)).h)>.22)return null;return fits(r)?{x,z,a,r}:null}
  const put=(l,q)=>{pads.push(q.r);placed.push({name:l.name,x:q.x,z:q.z,a:q.a,as:l.as});S.put(l.name,q.x,0,q.z,q.a);solid.put(l.cols,l.floors,q.x,q.z,q.a);const ca=Math.cos(q.a),sa=Math.sin(q.a);for(const s of l.specs)lights.push({x:q.x+s.x*ca+s.z*sa,y:s.y,z:q.z-s.x*sa+s.z*ca,col:s.color,n:s.night,d:s.dist})}
  const all=Object.values(kinds),missed=[]
  for(const l of all.filter(l=>l.at)){let best=null,score=1e9;for(const R of roads)for(const sd of [-1,1])for(let s=l.w/2+2;s<R.P.total-l.w/2-2;s+=3){const p=at(R.P,s),d=Math.hypot(p.x-l.at[0],p.z-l.at[1]);if(d>score||d>330)continue;const q=spot(R,s,sd,l,3);if(q){score=d;best=q}}if(best)put(l,best);else missed.push(l.name)}
  const homes=all.filter(l=>l.as==='home'),used={},last=[]
  for(const R of [...roads].sort((a,b)=>Math.hypot(at(a.P,a.P.total/2).x-MID[0],at(a.P,a.P.total/2).z-MID[1])-Math.hypot(at(b.P,b.P.total/2).x-MID[0],at(b.P,b.P.total/2).z-MID[1])))for(const sd of [-1,1]){let s=6
    if(!inZone(at(R.P,0).x,at(R.P,0).z)&&!inZone(at(R.P,R.P.total).x,at(R.P,R.P.total).z)&&!inZone(at(R.P,R.P.total/2).x,at(R.P,R.P.total/2).z))continue
    while(s<R.P.total-5){const p=at(R.P,s),out=Math.hypot(p.x-MID[0],p.z-MID[1]),edge=Math.max(0,Math.min(1,(out-260)/420)),wet=water(p.x,p.z)<19,north=p.z<-930
      let pool=all.filter(l=>(l.as==='home'&&(l.near||1)>0||l.as==='creek'&&wet||l.as==='farm'&&edge>.3&&!wet||l.as==='row'&&R.t.walk&&out<330||l.as==='fill')&&!((used[l.name]||0)>=(l.max||(l.as==='farm'?5:99)))&&!last.includes(l.name))
      const w=l=>l.as==='creek'?6:l.as==='farm'?3:l.as==='row'?9:l.as==='fill'?.35:(l.near||1)*(/left|ruin|hearth/.test(l.name)?1+edge:1)
      let done=false;for(let t=0;t<9&&pool.length;t++){let r=rnd(pool.reduce((q,l)=>q+w(l),0)),l=pool[pool.length-1];for(const q of pool)if((r-=w(q))<0){l=q;break}
        const q=s+l.w<R.P.total-3&&spot(R,s+l.w/2,sd,l,1);if(q){put(l,q);used[l.name]=(used[l.name]||0)+1;last.push(l.name);if(last.length>3)last.shift();s+=l.w+1+rnd(1,4)+(rnd()<edge*(north?.62:.5)?rnd(14,46):0);done=true;break}pool=pool.filter(k=>k!==l)}
      if(!done)s+=4}}

  // ---- the land behind the lots: woods, crops and hay, laid from the biggest down
  {const X=zone.map(p=>p[0]),Zs=zone.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Zs),z1=Math.max(...Zs)
    for(const l of all.filter(l=>l.as==='land'))for(let i=0,n=0;i<l.tries&&n<l.max;i++){const x=rnd(x0,x1),z=rnd(z0,z1),a=(rnd(4)|0)*Math.PI/2+rnd(-.12,.12);if(!inZone(x,z)||every(x,z)<4)continue;const q={x:x+Math.sin(a)*l.d/2,z:z+Math.cos(a)*l.d/2,a,r:rect(x,z,a,l.w/2,l.d/2,0)};if(fits(q.r)){put(l,q);n++}}}

  // ---- power lines, benches, hydrants, billboards and docks
  const wires=[],free=(x,z,r=.6)=>every(x,z)>.15&&!pads.some(q=>!apart(rect(x,z,0,r,r,0),{...q,hd:q.hd-1.4,x:q.x-q.vx*1.5,z:q.z-q.vz*1.5}))&&!taken.some(q=>!apart(rect(x,z,0,r,r,0),q)),thing=(name,x,z,a)=>{const l=kinds[name];S.put(name,x,0,z,a);solid.put(l.cols,l.floors,x,z,a);const ca=Math.cos(a),sa=Math.sin(a);for(const s of l.specs)lights.push({x:x+s.x*ca+s.z*sa,y:s.y,z:z-s.x*sa+s.z*ca,col:s.color,n:s.night,d:s.dist})}
  for(const R of roads){if(R.e.type==='frontage'||R.P.total<40)continue;const sd=R.i%2?1:-1;let was=null;for(let s=8;s<R.P.total;s+=38){let ok=null;for(const o of [0,3,-3,6,-6]){const p=at(R.P,s+o),[x,z]=side(p,sd*(R.W+(R.t.walk?-.35:.75)));if(!inZone(x,z)||water(x,z)<1)continue;if(R.t.walk?better.onRoad(x,z)<-2.6:!free(x,z,.25))continue;ok=[x,z,-p.h+Math.PI/2];break}
      if(ok){thing(rnd()<.16?'poleT':'pole',...ok);if(was&&Math.hypot(was[0]-ok[0],was[1]-ok[1])<56)for(const k of [-1,-.45,.45,1]){const A=[was[0]+Math.cos(was[2])*k,was[1]-Math.sin(was[2])*k],B=[ok[0]+Math.cos(ok[2])*k,ok[1]-Math.sin(ok[2])*k];let q=null;for(let i=0;i<=8;i++){const t=i/8,v=[A[0]+(B[0]-A[0])*t,8-Math.sin(t*Math.PI)*.95,A[1]+(B[1]-A[1])*t];if(q)wires.push(...q,...v);q=v}}}was=ok}
    if(R.t.walk)for(let s=20;s<R.P.total-14;s+=31){const w=rnd()<.5?1:-1,p=at(R.P,s),[x,z]=side(p,w*(R.W-.55));if(better.onRoad(x,z)<-1.3||!inZone(x,z))continue;thing(['hydrant','bench','phone','bench'][(s/31|0)%4],x,z,Math.atan2(Math.sin(p.h)*w,-Math.cos(p.h)*w))}}
  {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(wires,3));const w=new T.LineBasicMaterial({color:0x1d1c1b,transparent:true,opacity:.8});w.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('void main() {','varying float vFar;\nvoid main() {').replace('#include <fog_vertex>','#include <fog_vertex>\nvFar=length(mvPosition.xyz);');q.fragmentShader=q.fragmentShader.replace('void main() {','varying float vFar;\nvoid main() {').replace('#include <opaque_fragment>','diffuseColor.a*=clamp(55./vFar,0.,1.);\n#include <opaque_fragment>')};   // a line is never thinner than a pixel, so let it fade instead
   scene.add(new T.LineSegments(g,w))}
  for(const R of roads.filter(R=>R.e.type==='frontage'))for(let s=60,k=0;s<R.P.total;s+=170){const p=at(R.P,s);for(const sd of [-1,1]){const [x,z]=side(p,sd*(R.W+4.5));if((z-midI(x))*Math.cos(p.h)*sd<0||!inZone(x,z)||!free(x,z,4.6))continue;thing(k++%2?'board':'board2',x,z,p.z>midI(x)?Math.PI*.82:-.55)}}
  const creek=[];for(const w of data.waterways){let run=0;for(let i=0;i<w.length-1;i++){const a=w[i],b=w[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<L;d+=4,run+=4){if(run<46)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,x=a[0]+ux*d,z=a[1]+uz*d;if(x<470||x>1470||z<-420||z>40)continue;for(const sd of [1,-1]){const bx=x-uz*sd*9.5,bz=z+ux*sd*9.5,k=creek.length;if(every(bx,bz)<9||pads.some(q=>!apart(rect(bx,bz,0,7,7,0),q))||taken.some(q=>!apart(rect(bx,bz,0,7,7,0),q)))continue;creek.push([bx,bz]);thing(['dockA','swamp','dockB','shack','swamp'][k%5],bx,bz,Math.atan2(uz*sd,-ux*sd));run=0;break}}}}
  for(const [x,z,a] of [[1309,-835,Math.PI],[583,-838,Math.PI]])if(free(x,z,1))thing('welcome',x,z,a)
  S.finish()

  // ---- lamps: every light is written down, the few nearest the car are real
  const pool=Array.from({length:7},()=>{const l=new T.PointLight(0xffb35c,0,18,1.6);scene.add(l);return l}),lampAt=lights.filter(l=>l.n>4)
  let night=-1,f=0,seen=[];
  const count=q=>placed.filter(q).length
  await wait('Building Swamp Crossing: finishing…')
  const clearOf=[...taken,...pads]
  const cells=new Map(),ck=(i,j)=>i*100003+j;for(const q of clearOf){const r=Math.hypot(q.hw,q.hd)+8;for(let i=Math.floor((q.x-r)/40);i<=Math.floor((q.x+r)/40);i++)for(let j=Math.floor((q.z-r)/40);j<=Math.floor((q.z+r)/40);j++){const k=ck(i,j);(cells.get(k)||cells.set(k,[]).get(k)).push(q)}}
  const near=(x,z,m=0)=>{for(const q of cells.get(ck(Math.floor(x/40),Math.floor(z/40)))||[]){const dx=x-q.x,dz=z-q.z;if(Math.abs(dx*q.ux+dz*q.uz)<q.hw+m&&Math.abs(dx*q.vx+dz*q.vz)<q.hd+m)return true}return creek.some(q=>Math.hypot(q[0]-x,q[1]-z)<8)}
  return{placed,kinds,missed,taken,pads,creek,solid,inside:near,lake,places:PLACES,
    holes:lake.map(l=>[l.x0,l.z0,l.x1,l.z1]),
    stats:{lots:placed.length,homes:count(p=>p.as==='home'||p.as==='creek'||p.as==='farm'),shops:count(p=>p.as==='shop'||p.as==='row'),solids:solid.count,seconds:Math.round((performance.now()-t0)/100)/10,places:PLACES.map(p=>p.name+' '+p.t)},
    wet:(x,z)=>lake.find(l=>x>l.x0&&x<l.x1&&z>l.z0&&z<l.z1&&l.wet(x,z)),
    floor:(x,z,y)=>solid.floor(x,z,y),
    tick(t,cam,st,k){const see=Math.min(FAR,1.9/(scene.fog?.density||.004));S.tick(cam,see);   // no need to draw what the haze already hides
      if(pond){pond.normalMap.offset.set(t*.008,t*.013)}
      if(k!==night){night=k;for(const g of glows)g.m.emissiveIntensity=g.day*(1-k)*.6+g.night*k}
      if(f++%10===0){const e=cam.position;for(const o of meshes){const d=Math.hypot(o.x-e.x,o.z-e.z)-o.r;o.m.visible=d<(o.far>1e8?o.far:Math.min(o.far,see))}
        seen=k?lampAt.map(l=>[((l.x-st.x)**2+(l.z-st.z)**2)/(l.n+6),l]).filter(q=>q[0]<700).sort((a,b)=>a[0]-b[0]).slice(0,pool.length).map(q=>q[1]):[]
        for(const p of pool)if(!seen.includes(p.spec)){p.spec=null;p.intensity=0}for(const l of seen)if(!pool.some(p=>p.spec===l)){const p=pool.find(p=>!p.spec);p.spec=l;p.color.copy(l.col);p.position.set(l.x,l.y,l.z);p.distance=l.d}}
      for(const p of pool)if(p.spec)p.intensity+=(p.spec.n*k*1.2-p.intensity)*.15}}
}
