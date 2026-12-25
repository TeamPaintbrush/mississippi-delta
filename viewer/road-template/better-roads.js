// The better road network for an area, laid with the road pieces from the mission buildings page (../mission-buildings/roads/road.js).
// Reads <area>/better-roads.json, made by build_better_roads.py: interstate, ramps, junctions and roads. Nothing here touches the game.
// Metres, x east, z south, y up. Everything is merged by material and by 400 m square, so a whole area stays cheap to draw.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {roadKit,TYPES,half,at,slice,side} from '../mission-buildings/roads/road.js'
import {mat} from '../mission-buildings/shared/stage.js'
import {worldMat,rnd,reseed} from '../mission-buildings/shared/textures.js'
import {signArt} from '../mission-buildings/shared/props.js'
import {vehicle,fleet,olderSedan,farmPickup,stationWagon,workVan,coupe} from '../fleet/vehicles.js'
import {townTraffic} from './town-traffic.js'

const D2R=Math.PI/180,Y0=.12        // every road sits this far above the ground, clear of the water and mud
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
const TYPE={...TYPES,
  frontage:{name:'Frontage road, one way',lanes:[1,1],lane:3.5,shoulder:1.2,soft:true,surface:'asphalt',centre:'none'},
  drive:{name:'Driveway',lanes:[1,1],lane:2.3,shoulder:.5,soft:true,surface:'gravel',centre:'none'}}
const RANK={main:3,frontage:3,street:2,county:2,drive:0,dirt:0},BEND={main:45,frontage:60,county:16,street:12,drive:7,dirt:9}
const wide=t=>half(t)+(t.soft?t.shoulder:0)+(t.walk||0)

/** Points [x, z, y] to a kit path: adds distance, heading and curve to each. */
function finish(pts){
  const P=[];let s=0
  for(const [x,z,y=Y0] of pts){const q=P[P.length-1];if(q){const d=Math.hypot(x-q.x,z-q.z);if(d<.02)continue;s+=d}P.push({x,z,y,s,h:0,k:0,b:0})}
  let last=null
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let h=Math.atan2(b.z-a.z,b.x-a.x);if(last!==null)while(h-last>Math.PI)h-=2*Math.PI;if(last!==null)while(h-last<-Math.PI)h+=2*Math.PI;p.h=last=h})
  P.total=s;return P
}
/** Round every corner of a polyline to radius R, then sample it: far apart on straights, close together on bends. */
function rounded(pts,R,step=6){
  const out=[pts[0]],D=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),run=(a,b)=>{const n=Math.max(1,Math.round(D(a,b)/step));for(let i=1;i<=n;i++)out.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])}
  let from=pts[0]
  for(let i=1;i<pts.length-1;i++){const [a,p,b]=[pts[i-1],pts[i],pts[i+1]],la=D(a,p),lb=D(p,b);if(la<.05||lb<.05)continue
    const u=[(a[0]-p[0])/la,(a[1]-p[1])/la],v=[(b[0]-p[0])/lb,(b[1]-p[1])/lb],turn=Math.PI-Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])));if(turn<.03){run(from,p);from=p;continue}
    const t=Math.min(R*Math.tan(turn/2),la*.48,lb*.48),A=[p[0]+u[0]*t,p[1]+u[1]*t],B=[p[0]+v[0]*t,p[1]+v[1]*t];run(from,A)
    const n=Math.max(2,Math.ceil(turn/.13));for(let k=1;k<=n;k++){const q=k/n;out.push([(1-q)**2*A[0]+2*q*(1-q)*p[0]+q*q*B[0],(1-q)**2*A[1]+2*q*(1-q)*p[1]+q*q*B[1]])}from=B}
  run(from,pts[pts.length-1]);return out
}
const dense=(P,s0,s1,step=2)=>{const cut=[...P.filter(p=>p.s<s0||p.s>s1)];for(let s=Math.max(0,s0);s<=Math.min(P.total,s1);s+=step)cut.push(at(P,s));cut.sort((a,b)=>a.s-b.s);return finish(cut.map(p=>[p.x,p.z,p.y]))}

/** Distance from a point to the edge of the nearest line; negative when on it. */
function near(lines,cell=40){
  const m=new Map(),key=(i,j)=>i*100003+j
  lines.forEach(({pts,r},id)=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1]
    for(let i=Math.floor((Math.min(a[0],b[0])-r)/cell);i<=Math.floor((Math.max(a[0],b[0])+r)/cell);i++)for(let j=Math.floor((Math.min(a[1],b[1])-r)/cell);j<=Math.floor((Math.max(a[1],b[1])+r)/cell);j++){const q=key(i,j);(m.get(q)||m.set(q,[]).get(q)).push([a[0],a[1],b[0],b[1],r,id])}}})
  return (x,z,max=0,skip=-1)=>{let best=1e9;const n=Math.ceil(max/cell),i0=Math.floor(x/cell),j0=Math.floor(z/cell)
    for(let i=i0-n;i<=i0+n;i++)for(let j=j0-n;j<=j0+n;j++)for(const [ax,az,bx,bz,r,id] of m.get(key(i,j))||[]){if(id===skip)continue;const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-r;if(d<best)best=d}
    return best}
}
const flat=P=>P.map(p=>[p.x,p.z])
/** Where path P crosses a polyline: [{ s, sin, cos }]. */
function crossings(P,line){
  const out=[]
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ux=b.x-a.x,uz=b.z-a.z
    for(let k=0;k<line.length-1;k++){const c=line[k],d=line[k+1],vx=d[0]-c[0],vz=d[1]-c[1],det=ux*vz-uz*vx;if(Math.abs(det)<1e-6)continue
      const t=((c[0]-a.x)*vz-(c[1]-a.z)*vx)/det,q=((c[0]-a.x)*uz-(c[1]-a.z)*ux)/det;if(t<0||t>=1||q<0||q>=1)continue
      const L=Math.hypot(ux,uz)*Math.hypot(vx,vz);out.push({s:a.s+(b.s-a.s)*t,sin:Math.abs(det)/L,cos:Math.abs(ux*vx+uz*vz)/L})}}
  return out.sort((a,b)=>a.s-b.s)
}

function worldUV(g,[tu,tv]){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2)
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i)),[u,v]=ay>.5&&ay>=ax&&ay>=az?[p.getX(i),p.getZ(i)]:ax>az?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/tu;uv[i*2+1]=v/tv}
  g.setAttribute('uv',new T.BufferAttribute(uv,2))}
/** Merge everything in a group that shares a material (and a map square). Returns a new group. */
function bake(root,cell=400,uv=true){
  root.updateMatrixWorld(true);const B=new Map(),out=new T.Group()
  root.traverse(o=>{if(!o.isMesh||!o.visible)return
    const g=o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k)&&!(k==='color'&&o.material.vertexColors))g.deleteAttribute(k)
    g.morphAttributes={};g.applyMatrix4(o.matrixWorld);const n=g.attributes.position.count
    if(!g.index)g.setIndex([...Array(n).keys()]);if(!g.attributes.normal)g.computeVertexNormals()
    if(uv&&o.material.userData.tile)worldUV(g,o.material.userData.tile);else if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
    let at='';if(cell){g.computeBoundingSphere();const c=g.boundingSphere.center;at=Math.floor(c.x/cell)+','+Math.floor(c.z/cell)}
    const key=o.material.uuid+at+o.castShadow;(B.get(key)||B.set(key,{m:o.material,cast:o.castShadow,list:[]}).get(key)).list.push(g)})
  for(const b of B.values()){const m=new T.Mesh(b.list.length>1?mergeGeometries(b.list):b.list[0],b.m);m.castShadow=b.cast;m.receiveShadow=true;out.add(m)}
  return out
}
/** Copies of one small model. list: [x, y, z, turn]. */
function stamp(model,list,scene){if(!list.length)return
  const b=bake(model,0),m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1)
  for(const k of b.children){const im=new T.InstancedMesh(k.geometry,k.material,list.length);list.forEach(([x,y,z,a],i)=>im.setMatrixAt(i,m4.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),one)));im.castShadow=true;im.receiveShadow=true;scene.add(im)}
}

export async function betterRoads(url,data,scene){
  const net=await (await fetch(url)).json()
  reseed(4242)
  // ---- the few stage helpers the road kit calls, putting everything into one group
  const root=new T.Group();root.userData.dynamic=true
  const put=(m,x,y,z,parent,cast=true)=>{m.position.set(x,y,z);m.castShadow=cast;parent.add(m);return m}
  const c={root,tick(){},block(){},floor(){},light(){},
    box:(w,h,d,x,y,z,m,p=root,s=true)=>put(new T.Mesh(new T.BoxGeometry(w,h,d),m),x,y+h/2,z,p,s),
    cyl:(r,h,x,y,z,m,p=root,seg=12,r2=r)=>put(new T.Mesh(new T.CylinderGeometry(r2,r,h,seg),m),x,y+h/2,z,p),
    pic(w,h,x,y,z,face,m,p=root){const g=new T.Mesh(new T.PlaneGeometry(w,h),m);g.rotation.x=-Math.PI/2;return put(g,x,y,z,p,false)},
    bar(a,b,r,m,p=root,seg=6){const A=new T.Vector3(...a),B=new T.Vector3(...b),g=new T.Mesh(new T.CylinderGeometry(r,r,A.distanceTo(B),seg),m);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());return put(g,...A.add(B).multiplyScalar(.5).toArray(),p)}}
  const M={old:worldMat('oldwood',1.2),gun:mat(0x2b2d30,{metalness:.6,roughness:.42}),steel:mat(0x8f938f,{metalness:.35,roughness:.5}),gray:worldMat('metalGray',1.1,{roughness:.6,metalness:.2}),black:mat(0x24221f,{roughness:.6}),cream:mat(0xd5cbaf)}
  const K=roadKit(c,{M,amber:mat(0xffd9a0)}),barriers=new T.Group(),solids=[],surf=[],clear=[],lamps=[],signs={stop:[],yield:[],bendR:[],bendL:[],oneway:[],end:[],cross:[],block:[],speed:[],slow:[]}
  const grab=(into,fn)=>{const n=root.children.length;fn();for(const o of root.children.slice(n))into.add(o)}
  const turn=a=>Math.PI/2-a*D2R                                  // a sign's turn from the kit's "heading leaving the junction"
  const wall=(P,o,h,skip)=>{for(let s=0;s<=P.total;s+=1.1){if(skip&&skip.some(([a,b])=>s>a&&s<b))continue;const p=at(P,s),[x,z]=side(p,o);solids.push([x,z,.5,p.y-.2,p.y+h])}}
  const real={stop:K.stop,yield:K.yield,signal:K.signal};K.stop=(x,z,a)=>signs.stop.push([x,0,z,turn(a)]);K.yield=(x,z,a)=>signs.yield.push([x,0,z,turn(a)])
  const LAMP=[0,1].map(()=>[0xd8332a,0xe0a32c,0x46b06a].map(col=>new T.MeshStandardMaterial({color:0x1c1b1a,emissive:col,emissiveIntensity:0})))
  K.signal=(x,z,a,reach,phase)=>{const g=real.signal(x,z,a,reach,phase);let n=0;g.traverse(o=>{if(o.isMesh&&o.material.emissive?.getHex()&&o.material.color.getHex()===0x1c1b1a)o.material=LAMP[phase][n++%3]});solids.push([x,z,.3,0,6]);return g}

  // ---- interstate
  const I=finish(net.interstate.pts.map(([x,z,y])=>[x,z,y+Y0])),HW=TYPE.highway,W=half(HW)
  const ramps=net.ramps.map(r=>({...r,P:finish(r.pts.map(([x,z,y])=>[x,z,y+Y0]))})),RW=half(TYPE.ramp)
  const onRamp=near(ramps.map(r=>({pts:flat(r.P),r:RW}))),onHW=near([{pts:flat(I),r:9.7}])
  const cuts=(P,o,test,step=2)=>{const out=[];let a=null;for(let s=0;s<=P.total+step;s+=step){const hit=s<=P.total&&test(...side(at(P,s),o));if(hit&&a===null)a=Math.max(0,s-step/2);if(!hit&&a!==null){out.push([a,s-step/2]);a=null}}return out}
  const spans=net.interstate.bridges.map(b=>({...b,a:b.s-13,b:b.s+13})),EDGE=W-.35
  {const g={};for(const s of [-1,1]){const n=s>0?'right':'left';g[n]=cuts(I,s*9.4,(x,z)=>onRamp(x,z)<0);g['b'+n]=cuts(I,s*EDGE,(x,z)=>onRamp(x,z)<.35)}
   K.road(I,'highway',{deck:true,barrier:false,gaps:g})
   grab(barriers,()=>{for(const s of [-1,1])K.jersey(I,s*EDGE,W,g['b'+(s>0?'right':'left')])});for(const s of [-1,1])wall(I,s*EDGE,1,g['b'+(s>0?'right':'left')])
   const parts=[0,...spans.sort((a,b)=>a.a-b.a).flatMap(b=>[b.a,b.b]),I.total];for(let i=0;i<parts.length;i+=2)for(const s of [-1,1])K.skirt(slice(I,parts[i],parts[i+1]),s*W,K.verge,{w:W,y:.012})
   surf.push({P:I,W,run:2,spans})
   // bridges: slab on girders, columns, and a sloped concrete end wall holding back each bank
   for(const b of spans){const D=slice(I,b.a,b.b);K.sweep(D,0,[[-W-.25,0],[W+.25,0],[W+.25,-.4],[W-.5,-.55],[-W+.5,-.55],[-W-.25,-.4]],K.conc);K.ribbon(D,-1.75,1.75,K.layered(K.conc,6),{y:.052})
     for(let o=-10.5;o<=10.6;o+=3)K.sweep(D,o,[[-.3,-.5],[.3,-.5],[.3,-1.25],[-.3,-1.25]],K.concD)
     for(const e of [-1,1]){const p=at(I,e<0?b.a:b.b),Y=p.y-.02,d=Y*2,q=[[-W-d,-.05],[W+d,-.05],[W+.1,Y],[-W-.1,Y]].map(([o,y])=>{const [x,z]=side(p,o);return[x,y,z]});for(const idx of [[0,1,2,0,2,3],[0,2,1,0,3,2]])K.mesh(q.flat(),[0,0,1,0,1,1,0,1],idx,K.concD,true)
       for(let o=-W-d+1;o<W+d;o+=1.1){const [x,z]=side(p,o),top=Math.min(Y,(W+d-Math.abs(o))/2);if(top>.7)solids.push([x,z,.6,-1,top-1.6])}
       const r=at(I,b.s+e*7.6);const cap=c.box(1.1,.8,W*2-1.6,r.x,r.y-2.06,r.z,K.conc);cap.rotation.y=-r.h
       for(const o of [-9.4,-3.2,3.2,9.4]){const [x,z]=side(r,o);c.cyl(.48,r.y-1.9,x,-.05,z,K.conc,root,16);solids.push([x,z,.6,-1,4])}}
     for(const e of [-1,1]){const p=at(I,b.s),[x,z]=side(p,e*(W+.32)),g=new T.Group();g.position.set(x,0,z);g.rotation.y=-p.h+(e>0?0:Math.PI);root.add(g);K.plate(g,3,.62,p.y-.75,signArt(600,124,[['CLEARANCE  17 FT',.54,.5]],{bg:0xd8a526,fg:0x1d1a16,amount:40,font:'Arial,sans-serif'}))}}}
  // ---- ramps
  for(const r of ramps){const P=r.P,F=net.interstate.frontage,g={};
    for(const n of ['left','right'])g[n]=cuts(P,(n==='left'?-1:1)*2.2,(x,z)=>onHW(x,z)<(n==='left'?2.7:0)||onHW(x,z)>F-9.7-3.7)
    K.road(P,'ramp',{gaps:g});surf.push({P,W:RW,run:2,spans:[]});const e=r.off?1:-1;for(const s of r.off?[P.total*.55]:[P.total*.3,P.total*.42])K.arrow(P,s,0,'ahead')}
  // ---- exit signs
  const NAME={1:'COUNTY ROAD',2:'TOWN CENTER',3:'EAST SIDE'},green={bg:0x2f5a45,fg:0xeee8d8,amount:60,font:'Arial,sans-serif'}
  for(const b of spans)if(b.exit)for(const d of [1,-1]){          // d: 1 eastbound, -1 westbound
    const S=b.s-d*740,gore=b.s-d*215
    if(S>40&&S<I.total-40){const p=at(I,S),[x,z]=side(p,d*6.4),g=new T.Group();g.position.set(x,p.y,z);g.rotation.y=turn(p.h/D2R+(d>0?180:0));root.add(g)
      for(const u of [-6.4,6.9]){c.cyl(.17,7.7,u,-.8,0,M.steel,g,12,.13);const [a,e]=side(p,d*(6.4+u));solids.push([a,e,.5,p.y-1,p.y+7])}for(const y of [6.1,6.85])c.bar([-6.4,y,0],[6.9,y,0],.07,M.steel,g);for(let u=-6.4;u<6.5;u+=1.33)c.bar([u,6.1,0],[u+.66,6.85,0],.04,M.steel,g),c.bar([u+.66,6.85,0],[u+1.33,6.1,0],.04,M.steel,g)
      const m=new T.Group();m.position.set(2.9,0,.2);g.add(m);K.plate(m,5.6,2.3,6.4,signArt(1120,460,[['EXIT  '+b.exit,.2,.2],[NAME[b.exit],.52,.26],['1/4 MILE',.83,.2]],green));const n=new T.Group();n.position.set(-3.1,0,.2);g.add(n);K.plate(n,4.4,1.8,6.4,signArt(880,360,[['HIGHWAY  8',.32,.28],[d>0?'EAST':'WEST',.72,.28]],green))}
    if(gore>10&&gore<I.total-10){const p=at(I,gore),[x,z]=side(p,d*(W+4)),g=K.board(x,z,p.h/D2R+(d>0?180:0),[['EXIT  '+b.exit,.34,.36],['\u2197',.74,.4]],{w:2.2,h:1.7,y:2.6,...green});solids.push([x,z,.5,0,3])}}
  for(const [s,d] of [[500,1],[1500,1],[2550,1],[900,-1],[1900,-1],[2900,-1]]){const p=at(I,s),[x,z]=side(p,d*(W+1.2));signs.speed.push([x,p.y-.5,z,turn(p.h/D2R+(d>0?180:0))])}

  // ---- junctions
  const ways=net.nodes.map(()=>[]);net.edges.forEach((e,i)=>{if(e.a<0||e.b<0)return;ways[e.a].push([i,0]);ways[e.b].push([i,1])})
  const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s},trim=net.edges.map(()=>[null,null]),discs=[],deads=[],juncs=[]
  let signalled=0
  const along=(p,left)=>{let q=p[1];for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>=left)return[a[0]+(b[0]-a[0])*left/l,a[1]+(b[1]-a[1])*left/l];left-=l;q=b}return q}
  const aim=(arms,x,z,r)=>{const point=(a,d)=>{const q=along(a.p,Math.min(Math.max(12,d),a.L*.6));a.a=(Math.atan2(q[1]-z,q[0]-x)/D2R+360)%360};for(const a of arms)point(a,14)
    for(let it=0;it<4;it++){const S=[...arms].sort((a,b)=>a.a-b.a),R=S.map(()=>0);S.forEach((A,i)=>{const j=(i+1)%S.length,B=S[j],gap=((B.a-A.a)%360+360)%360;if(Math.abs(gap-180)<8||gap>180||gap<4)return
        const ha=half(A.opt),hb=half(B.opt),g=gap*D2R,k=r*Math.min(1.6,90/Math.max(40,gap));R[i]=Math.max(R[i],(hb+ha*Math.cos(g))/Math.sin(g)+k);R[j]=Math.max(R[j],(ha+hb*Math.cos(g))/Math.sin(g)+k)})
      S.forEach((a,i)=>point(a,Math.min(45,R[i]+2)))}}
  net.nodes.forEach(([x,z],n)=>{const list=ways[n];if(list.length<2)return
    const arms=list.map(([i,end])=>{const e=net.edges[i],p=end?[...e.pts].reverse():e.pts;return{a:0,p,L:len(p),type:'county',opt:TYPE[e.type],kind:e.type,rank:RANK[e.type],ref:[i,end],out:e.type==='frontage'&&end===0,skip:true}})
    // aim each arm at the spot where its road leaves the paving, so roads that curve straight away still line up
    const soil=arms.every(a=>a.rank===0),r=soil?4:arms.some(a=>a.rank===0)?5:arms.some(a=>a.kind==='street')?6:arms.filter(a=>a.rank===3).length>1?9:7
    aim(arms,x,z,r)
    const top=Math.max(...arms.map(a=>a.rank)),opp=(a,b)=>Math.abs(Math.abs(((a.a-b.a)%360+540)%360-180)-180)<38,mains=arms.filter(a=>a.rank===3)
    let free=null;for(const a of arms)for(const b of arms)if(a!==b&&a.rank===top&&b.rank===top&&opp(a,b)&&!free)free=[a,b]
    const kinds=new Set(mains.map(a=>a.kind)),big=mains.length===4,lights=big&&(kinds.size>1?net.interstate.bridges.some(b=>b.exit&&Math.hypot(b.x-x)<30):true)&&signalled<8
    if(lights)signalled++
    if(arms.length>2)for(const a of arms){if(a.out||a.rank===0&&top>0&&a.kind!=='drive')continue;a.control=a.kind==='drive'?null:lights?'signal':big?'stop':free&&free.includes(a)?null:'stop';if(a.kind==='street'&&top===2&&arms.some(b=>b.kind==='street'&&b!==a))a.zebra=arms.length>3}
    const J=K.junction(x,z,arms,{r,y:Y0,surface:soil?'gravel':mains.length>1?'asphalt':'asphaltOld'})
    juncs[n]=J;for(const a of J)trim[a.ref[0]][a.ref[1]]={d:a.reach,a:a.a*D2R}
    discs.push({pts:[[x-.05,z],[x+.05,z]],r:Math.min(16,Math.max(...J.map(a=>a.reach))*.75)})
    if(kinds.has('frontage'))for(const a of J)if(a.kind!=='frontage'){const o=J.find(b=>b.out);if(o){const ux=Math.cos(a.a*D2R),uz=Math.sin(a.a*D2R);const w=wide(TYPE.frontage)+2,k=J.length>3?8.5:0;signs.oneway.push([x-ux*w+uz*k,0,z-uz*w-ux*k,turn(a.a),Math.sign(Math.cos(o.a*D2R)*Math.cos((a.a-90)*D2R)+Math.sin(o.a*D2R)*Math.sin((a.a-90)*D2R))])}}})

  // ---- roads between them
  const roads=[]
  // a road that leaves the map runs on 280 m so it fades out of sight. One that would cross another road out there curves away from it.
  const inMap=E=>Math.abs(E[0])<1380&&Math.abs(E[1])<1330,tails=new Map()
  {const tail=(E,P,turn)=>{let h=Math.atan2(E[1]-P[1],E[0]-P[0]),p=E;const out=[],n=turn?6:0;for(let k=0;k<n;k++){h+=turn/n;p=[p[0]+Math.cos(h)*14,p[1]+Math.sin(h)*14];out.push(p)}const l=280-n*14;out.push([p[0]+Math.cos(h)*l,p[1]+Math.sin(h)*l]);return out}
   const list=[];net.edges.forEach((e,i)=>{for(const end of [0,1]){const n=end?e.b:e.a,q=e.pts,E=end?q[q.length-1]:q[0],P=end?q[q.length-2]:q[1];if(n<0||ways[n].length>1||e.type==='frontage'||inMap(E)||(E[0]-P[0])*E[0]+(E[1]-P[1])*E[1]<=0)continue;list.push({i,end,E,P,w:wide(TYPE[e.type]),pts:tail(E,P,0)})}})
   const others=me=>[...net.edges.flatMap((e,i)=>i===me.i?[]:[{pts:e.pts,r:wide(TYPE[e.type])}]),...list.filter(t=>t!==me).map(t=>({pts:[t.E,...t.pts],r:t.w})),{pts:flat(I),r:W}],path=t=>finish([t.E,...t.pts]),hits=(P,O)=>O.some(o=>crossings(P,o.pts).length)
   for(const t of list){const O=others(t);if(!hits(path(t),O))continue
     const gap=near(O);let best=null,score=-1e9;for(let a=5;a<=70;a+=5)for(const s of [1,-1]){const T1={...t,pts:tail(t.E,t.P,s*a*D2R)},P=path(T1);if(hits(P,O))continue;let room=20;for(let d=50;d<P.total;d+=8){const p=at(P,d);room=Math.min(room,gap(p.x,p.z,20)-t.w)}const k=room*4-a;if(k>score){score=k;best=T1.pts}}if(best)t.pts=best}
   for(const t of list)tails.set(t.i*2+t.end,t.pts)}
  net.edges.forEach((e,i)=>{const t=TYPE[e.type];let q=e.pts.map(p=>[...p]);const t0=trim[i]
    const stops=[0,1].map(end=>{const n=end?e.b:e.a;if(n<0||ways[n].length>1)return null;const E=end?q[q.length-1]:q[0],P=end?q[q.length-2]:q[1];if(inMap(E)||e.type==='frontage')return e.type==='frontage'?null:'dead'
      const X=tails.get(i*2+end);if(!X)return 'dead';if(end)q.push(...X);else q.unshift(...[...X].reverse());return null})
    const L=len(q),ta=t0[0]?.d||0,tb=t0[1]?.d||0,list=[];if(L-ta-tb<1.5)return
    const from=(p,o)=>o?[p[0]+Math.cos(o.a)*o.d,p[1]+Math.sin(o.a)*o.d]:p;list.push(from(q[0],t0[0]));let s=0;for(let k=1;k<q.length-1;k++){s+=Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]);if(s>ta+5&&s<L-tb-5)list.push(q[k])}list.push(from(q[q.length-1],t0[1]))
    let P=finish(rounded(list,BEND[e.type]));if(P.length<2)return;const R={i,e,t,P,W:wide(t),bridges:[],stops,parked:[]};roads.push(R)
    // creek bridges: the road humps up over the water where there is room to climb
    const hits=data.waterways.flatMap(w=>crossings(P,w)).filter(h=>h.sin>.3).sort((a,b)=>a.s-b.s)
    for(const h of hits){const l=(9.5+R.W*h.cos)/h.sin,b=R.bridges[R.bridges.length-1];if(b&&h.s-l<b.b+24){b.b=h.s+l;continue}R.bridges.push({a:h.s-l,b:h.s+l})}
    for(const b of R.bridges){b.a=Math.max(.5,b.a);b.b=Math.min(P.total-.5,b.b);b.run=Math.min(34,b.a-2,P.total-b.b-2);b.rise=b.run>5?Math.min(1.3,b.run*.055):0}
    if(R.bridges.some(b=>b.rise)){for(const b of R.bridges)if(b.rise)P=dense(P,b.a-b.run-2,b.b+b.run+2);for(const p of P)for(const b of R.bridges)if(b.rise)p.y=Math.max(p.y,Y0+b.rise*ease(1-Math.max(b.a-p.s,p.s-b.b,0)/b.run));R.P=P}
  })
  const flatRoads=roads.map(r=>({pts:flat(r.P),r:r.W}))
  const nearRail=near(data.rail.map(p=>({pts:p,r:0})),40);let bridgeCount=0
  for(const R of roads){const {e,t,P}=R,H=half(t),W1=H+(t.soft?t.shoulder:0),g={}
    if(e.type==='frontage')for(const n of ['left','right'])g[n]=cuts(P,(n==='left'?-1:1)*3.4,(x,z)=>onRamp(x,z)<-.1)
    K.road(P,t,{gaps:g,deck:true});if(e.type==='frontage'){K.dash(P,0,.11,3,9,K.white,{w:W1});for(let s=12;s<P.total-6;s+=90)for(const o of [-1.75,1.75])K.arrow(P,s,o,'ahead')}
    const parts=[0,...R.bridges.flatMap(b=>[b.a,b.b]),P.total];if(!t.walk)for(let i=0;i<parts.length;i+=2)for(const s of [-1,1])K.skirt(slice(P,parts[i],parts[i+1]),s*W1,K.verge,{w:W1,y:.012})
    if(R.bridges.some(b=>b.rise))surf.push({P,W:R.W,run:2,spans:[]})
    for(const b of R.bridges){const D=slice(P,b.a,b.b);if(D.length<2)continue;bridgeCount++;const w=R.W+.15,stone=RANK[e.type]>1&&e.type!=='county',Dp=finish(D.map(p=>[p.x,p.z,p.y]))
      K.sweep(Dp,0,[[-w-.2,0],[w+.2,0],[w+.2,-.4],[-w-.2,-.4]],stone?K.conc:M.old)
      for(const s of [-1,1]){if(stone){K.sweep(Dp,s*w,[[-.16,0],[-.12,.8],[.12,.8],[.16,0]],K.conc);K.sweep(Dp,s*w,[[-.04,1],[-.04,1.09],[.04,1.09],[.04,1]],M.steel)}else for(const y of [.5,.95])K.sweep(Dp,s*w,[[-.04,y-.08],[-.04,y+.08],[.04,y+.08],[.04,y-.08]],M.old)
        for(let q=.1;q<=Dp.total;q+=stone?2.6:2){const p=at(Dp,q),[x,z]=side(p,s*w);const k=c.box(stone?.07:.16,stone?.32:1.1,stone?.07:.16,x,p.y+(stone?.76:0),z,stone?M.steel:M.old);k.rotation.y=-p.h}wall(Dp,s*w,1.1)}
      for(let q=2;q<Dp.total-1;q+=5)for(const s of [-1,1]){const p=at(Dp,q),[x,z]=side(p,s*(w-.7));c.cyl(.2,p.y+.6,x,-1,z,stone?K.conc:M.old,root,8)}}
    // sharp bends get a warning sign on the way in, both ways
    if(e.type==='main'||e.type==='county')for(let i=1;i<P.length-1;i++){let a=i;while(i<P.length-1&&Math.abs(P[i+1].h-P[i].h)>.03)i++;const d=P[i].h-P[a].h;if(Math.abs(d)<.9)continue
      for(const w of [1,-1]){const s=w>0?P[a].s-34:P[i].s+34;if(s<8||s>P.total-8)continue;const p=at(P,s),[x,z]=side(p,w*(R.W+1));signs[(d*w>0)?'bendR':'bendL'].push([x,0,z,turn(p.h/D2R+(w>0?180:0))]);solids.push([x,z,.3,0,2.5])}}
    R.stops.forEach((s,end)=>{if(s!=='dead')return;const p=end?P[P.length-1]:P[0];if(nearRail(p.x,p.z,10)<9)return;const w=end?1:-1,ux=Math.cos(p.h)*w,uz=Math.sin(p.h)*w,rad=Math.max(5.5,H*1.75),cx=p.x+ux*(rad*.4),cz=p.z+uz*(rad*.4);deads.push([[p.x,p.z],{pts:flat(P)},end])
      for(const [r,m,y] of [[rad+1.1,K.soft,.019],[rad,K.top[t.surface],.03]]){const g=new T.CircleGeometry(r,36);g.rotateX(-Math.PI/2);g.translate(cx,Y0+y,cz);const k=new T.Mesh(g,m);root.add(k)}
      discs.push({pts:[[cx-.05,cz],[cx+.05,cz]],r:rad+1});if(RANK[e.type]){const a=Math.atan2(uz,ux);signs.block.push([cx+ux*(rad+1.2),0,cz+uz*(rad+1.2),-a]);for(const o of [-1.2,0,1.2])solids.push([cx+ux*(rad+1.2)-uz*o,cz+uz*(rad+1.2)+ux*o,.6,0,1.3]);if(P.total>70){const q=at(P,end?P.total-40:40),[x,z]=side(q,w*(R.W+.9));signs.end.push([x,0,z,turn(a/D2R+180)])}}})
  }

  // ---- railroad
  const onRoad=near([...flatRoads,...discs]),rust=mat(0x6d4a36,{metalness:.4,roughness:.55}),bed=worldMat('gravel',3,{color:0xb3aca0}),onWater=near(data.waterways.map(p=>({pts:p,r:8.5}))),ties=[];let crossed=0
  for(const line of data.rail){let q=line.map(p=>[...p]);for(const end of [0,1]){const E=end?q[q.length-1]:q[0],P=end?q[q.length-2]:q[1];if(Math.abs(E[0])<1380)continue;const l=Math.hypot(E[0]-P[0],E[1]-P[1]),X=[E[0]+(E[0]-P[0])/l*280,E[1]+(E[1]-P[1])/l*280];end?q.push(X):q.unshift(X)}
    const P=finish(rounded(q,300,5));let a=0,was=null;const runs=[];for(let s=0;s<=P.total;s+=.62){const p=at(P,s),k=onRoad(p.x,p.z)<1.4?'road':onWater(p.x,p.z)<0?'water':'land';if(k!==was){if(was)runs.push([was,a,s]);a=s;was=k}if(k!=='road')ties.push([p.x,.17,p.z,-p.h])}runs.push([was,a,P.total])
    for(const [k,s0,s1] of runs){const Q=slice(P,s0,s1);if(Q.length<2)continue;for(const p of Q)p.y=0
      if(k==='land')K.sweep(Q,0,[[-2.6,0],[-1.6,.24],[1.6,.24],[2.6,0]].reverse(),bed);if(k==='water')for(const o of [-.75,.75])K.sweep(Q,o,[[-.2,-.3],[-.2,.2],[.2,.2],[.2,-.3]].reverse(),M.old)
      for(const o of [-.75,.75])K.sweep(Q,o,[[-.035,0],[-.035,.14],[.035,.14],[.035,0]].reverse(),rust,{y:k==='road'?.05:.32})
      if(k==='road')for(const [o,w] of [[-1.35,.45],[0,.6],[1.35,.45]])K.ribbon(Q,o-w,o+w,K.layered(M.old,6),{y:Y0+.055})}
    for(const R of roads)for(const h of crossings(R.P,flat(P))){crossed++;const off=(4.4+R.W*h.cos)/Math.max(.4,h.sin);for(const w of [1,-1]){const s=h.s-w*off;if(s<1||s>R.P.total-1)continue;const p=at(R.P,s),[x,z]=side(p,w*(R.W+.7));signs.cross.push([x,0,z,turn(p.h/D2R+(w>0?180:0))]);solids.push([x,z,.35,0,3.6]);if(R.t.surface.startsWith('asphalt')){const l=half(R.t)-(R.t.park||0)-.2;w>0?K.bar(R.P,s-1.8,.2,l):K.bar(R.P,s+1.8,-l,-.2)}}}}
  {const t=new T.Group();c.box(.22,.16,2.5,0,0,0,M.old,t);stamp(t,ties,scene)}

  // ---- small models, stamped wherever they are needed
  const model=fn=>{const g=fn();g.removeFromParent();g.position.set(0,0,0);g.rotation.set(0,0,0);return g},plate=(w,h,y,lines,o)=>{const g=new T.Group();K.post(g,y+h/2);K.plate(g,w,h,y,signArt(Math.round(w*300),Math.round(h*300),lines,{font:'Arial,sans-serif',amount:40,...o}));return g},white={bg:0xe3dcc6,fg:0x231f1a},yellow={bg:0xd8a526,fg:0x1d1a16}
  stamp(model(()=>real.stop(0,0,90)),signs.stop,scene);stamp(model(()=>real.yield(0,0,90)),signs.yield,scene);stamp(model(()=>K.curveWarn(0,0,90,true)),signs.bendR,scene);stamp(model(()=>K.curveWarn(0,0,90,false)),signs.bendL,scene)
  stamp(plate(1.5,.7,2,[['DEAD END',.52,.34]],yellow),signs.end,scene);stamp(plate(1,1.3,2.4,[['SPEED',.17,.16],['LIMIT',.36,.16],['65',.7,.38]],white),signs.speed,scene)
  for(const d of [1,-1])stamp(plate(1.3,.5,2,[[d>0?'ONE WAY \u2192':'\u2190 ONE WAY',.55,.36]],{bg:0x1d1c1a,fg:0xeee8d8}),signs.oneway.filter(s=>s[4]===d),scene)
  {const g=new T.Group();for(const s of [-1,1])c.box(.12,1.15,.12,0,0,s*1.2,M.old,g);for(const y of [.45,.85])c.box(.05,.22,2.9,-.08,y,0,y>.6?mat(0xa63a2a):M.cream,g);stamp(g,signs.block,scene)}
  {const g=new T.Group(),lamp=new T.MeshStandardMaterial({color:0x5a1512,emissive:0xff3020,emissiveIntensity:.25});c.cyl(.07,3.6,0,0,0,M.steel,g,8);for(const r of [-.75,.75])c.box(1.35,.22,.03,0,2.95,.06,M.cream,g).rotation.z=r;for(const k of [-1,1]){const b=c.cyl(.2,.05,0,0,0,M.black,g,14);b.rotation.x=Math.PI/2;b.position.set(k*.36,2.2,.08);const d=c.cyl(.13,.05,0,0,0,lamp,g,14);d.rotation.x=Math.PI/2;d.position.set(k*.36,2.2,.12)}c.box(.8,.06,.06,0,2.17,.02,M.gun,g);c.box(.5,.7,.4,.5,0,-.3,M.gray,g)
   const arm=new T.Group();arm.position.set(-.2,1.05,.15);arm.rotation.z=-1.3;for(let i=0;i<8;i++)c.box(.55,.1,.04,-.3-i*.55,-.05,0,i%2?M.cream:mat(0xa63a2a),arm);g.add(arm);stamp(g,signs.cross,scene)}
  for(const s of [...signs.stop,...signs.yield])solids.push([s[0],s[2],.25,0,2.6])

  // ---- lamps. [x, z, heading, side, height]
  const every=(P,off,gap,o={})=>{for(let s=o.from??gap/2;s<P.total-4;s+=gap){const sd=lamps.length%2?1:-1,p=at(P,s),[x,z]=side(p,off*sd);if(Math.abs(x)>1700||Math.abs(z)>1650)continue;if(o.ok&&!o.ok(x,z))continue;lamps.push([x,z,p.h,sd,o.high?p.y:0])}}
  every(I,W+.05,52,{high:true,ok:(x,z)=>onRamp(x,z)>1.5})
  for(const R of roads){const gap={main:62,frontage:80,street:38,county:92}[R.e.type];if(!gap)continue;const me=roads.indexOf(R);every(R.P,R.t.walk?half(R.t)+.7:R.W+1.1,gap,{ok:(x,z)=>onRoadBut(x,z,me)>.4&&onRamp(x,z)>.6&&onWater(x,z)>0})}
  function onRoadBut(x,z,me){return onRoad(x,z,0,me)}

  // ---- cars
  const specs=[olderSedan,farmPickup,stationWagon,workVan,coupe,fleet[6]],lights=new Set()
  const models=specs.map(s=>{const r=vehicle(s).root;r.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;if(o.material.blending!==T.NormalBlending)o.visible=false}});const b=bake(r,0,false);b.traverse(o=>{const m=o.material;if(m&&m.emissive&&m.emissive.getHex()&&'emissiveIntensity'in m)lights.add(m)});return b})
  const traffic=[],cars=[],corners=near(discs)
  for(let i=0;i<20;i++){const car=models[i%5].clone(),dir=i%2?1:-1,lane=i%4<2?7.7:4;scene.add(car);traffic.push({car,dir,lane,s:I.total*((i*.381)%1),v0:lane>5?22+i%3:27+i%4,v:24,o:0,oh:0,lv:0,sp:0,crash:0,fx:1,fz:0,pull:false,notice:0,rest:0,react:.3+(i*.37)%1.1,me:null})}
  for(const R of roads)if(R.t.park)for(const sd of [-1,1])for(let s=5.2;s<R.P.total-5;s+=6.4)if(rnd()<.3){const p=at(R.P,s),[x,z]=side(p,sd*(half(R.t)-1.25));if(corners(x,z,6)<3||net.open?.some(o=>Math.hypot(x-o[0],z-o[1])<o[2]))continue;const car=models[rnd(models.length)|0].clone();car.position.set(x,Y0+.03,z);car.rotation.y=-p.h+(sd>0?0:Math.PI);scene.add(car);cars.push(car);R.parked.push([s,sd]);for(const o of [-1.3,1.3])solids.push([x+Math.cos(p.h)*o,z+Math.sin(p.h)*o,.95,0,1.6])}
  const town=townTraffic({roads,juncs,net,models:models.slice(0,5),scene,finish,crossings,freeway:{I,traffic,lane:7.7,ramps:ramps.map(r=>({...r,t:TYPE.ramp}))}})   // no patrol cars in the civilian mix

  // one quieter grass everywhere: banks, medians and the open ground
  const grassMap=K.verge.map;root.traverse(o=>{if(o.isMesh&&o.material.map===grassMap)o.material.color.setHex(0xb2ae86)});K.verge.color.setHex(0xb2ae86)
  scene.add(bake(root));const barrierMesh=bake(barriers);scene.add(barrierMesh)

  // ---- heights: what the car stands on. Banks count too, so you can drive up a grass slope or under a bridge.
  const H=new Map(),cell=40,key=(i,j)=>i*100003+j
  for(const u of surf)for(let k=0;k<u.P.length-1;k++){const a=u.P[k],b=u.P[k+1],m=u.W+Math.max(a.y,b.y)*u.run+1,mid=(a.s+b.s)/2,open=u.spans.some(q=>mid>q.a&&mid<q.b)
    for(let i=Math.floor((Math.min(a.x,b.x)-m)/cell);i<=Math.floor((Math.max(a.x,b.x)+m)/cell);i++)for(let j=Math.floor((Math.min(a.z,b.z)-m)/cell);j<=Math.floor((Math.max(a.z,b.z)+m)/cell);j++){const q=key(i,j);(H.get(q)||H.set(q,[]).get(q)).push([a,b,u.W,open?0:u.run])}}
  const levels=(x,z)=>{const out=[];for(const [a,b,w,run] of H.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]){const dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);if(t<-.02||t>1.02)continue;const d=Math.abs(-(x-a.x)*dz+(z-a.z)*dx)/Math.hypot(dx,dz);let y=a.y+(b.y-a.y)*t;if(d>w){if(!run)continue;y-=(d-w)/run;if(y<=0)continue}out.push(y+.03)}return out}
  const all=near([...flatRoads,...discs,...ramps.map(r=>({pts:flat(r.P),r:RW})),{pts:flat(I),r:W}])
  const ground=(x,z,y)=>{let g=onRoad(x,z)<0?Y0+.03:0;for(const l of levels(x,z))if(l<=y+.9&&l>g)g=l;return g}
  const roof=(x,z,y)=>Math.min(1e9,...levels(x,z).filter(l=>l>y+3))-1.35    // underside of a bridge overhead
  const startP=at(I,I.total*.36),[sx,sz]=side(startP,7.7)
  let here=[]
  return{net,roads,town,lamps,curbCars:cars,solids,deads,barriers:barrierMesh,ground,roof,verge:K.verge,
    clear:[...flatRoads,...discs,...ramps.map(r=>({pts:flat(r.P),r:RW+1})),{pts:flat(I).filter((_,i)=>i%4===0||i===I.length-1),r:net.interstate.frontage},...data.rail.map(p=>({pts:p,r:3}))],
    onRoad:(x,z)=>all(x,z,6),start:{x:sx,z:sz,h:-startP.h},
    stats:{roads:roads.length,miles:Math.round((roads.reduce((n,r)=>n+Math.min(r.P.total,1e4),0)+I.total)/160.9344)/10,junctions:discs.length-deads.length,bridges:spans.length,creek:bridgeCount,rail:crossed,signals:signalled,stops:signs.stop.length},
    tick(t,dt,st,night){
      const siren=st.signal===2,SHOULDER=10.55
      const k=t%16;LAMP.forEach((L,ph)=>{const q=(k+ph*8)%16,on=q<6.5?2:q<8?1:0;L.forEach((m,i)=>m.emissiveIntensity=i===on?3:0)});for(const m of lights)m.emissiveIntensity=night*2.2
      const joining=town.ghosts()
      for(const v of [...traffic]){const before=v.s
        if(v.crash>0){       // knocked loose: slide, spin and stop, then sit a while before pulling away
          const slow=(q,by)=>Math.sign(q)*Math.max(0,Math.abs(q)-by*dt);v.v=slow(v.v,6);v.lv=slow(v.lv,6);v.sp*=Math.exp(-1.6*dt);v.o+=v.lv*dt;v.oh+=v.sp*dt
          const lo=1.6-v.lane,hi=EDGE-1.3-v.lane;if(v.o<lo||v.o>hi){v.o=Math.max(lo,Math.min(hi,v.o));v.lv*=-.3;v.v*=.8}
          if(Math.abs(v.v)+Math.abs(v.lv)<.2&&(v.crash-=dt)<=0){v.crash=0;v.oh=Math.atan2(Math.sin(v.oh),Math.cos(v.oh));v.lv=v.sp=0}}
        else{            // ease across to where it wants to be: its lane, or the shoulder. Waits for a gap before crossing a lane.
          const go=(v.pull?SHOULDER-v.lane:0)-v.o,way=Math.sign(go);let clear=Math.abs(go)<.05
          if(!clear){clear=true;for(const o of traffic)if(o!==v&&o.dir===v.dir&&!o.crash){const g=((o.s-v.s+I.total*1.5)%I.total)-I.total/2,d=(o.lane+o.o-v.lane-v.o)*way;if(d>.5&&d<3.4&&g>-14&&g<9)clear=false}
            if(!v.pull&&v.me&&v.me.f>-22&&v.me.f<9)clear=false}      // do not pull out into the player
          const rate=clear?way*Math.min(Math.abs(go)*1.6,Math.max(.35,Math.min(2.4,v.v*.2))):0;v.o+=rate*dt;if(Math.abs(go)<.03&&!v.pull)v.o=0
          const aim=v.v>.5?Math.max(-.16,Math.min(.16,rate/Math.max(5,v.v))):0;v.oh+=(aim-v.oh)*(1-Math.exp(-3*dt));if(!rate&&Math.abs(v.oh)<.002)v.oh=0}
        const p=at(I,v.dir>0?v.s:I.total-v.s),[x,z]=side(p,v.dir*(v.lane+v.o));let want=v.v0
        for(const o of traffic)if(o!==v&&o.dir===v.dir&&Math.abs(o.lane+o.o-v.lane-v.o)<2.2){const g=((o.s-v.s)%I.total+I.total)%I.total;if(g<24)want=Math.min(want,g<9?0:o.v)}
        if(v.lane>5)for(const [d,s,q] of joining)if(d===v.dir){const g=s-v.s;if(g>0&&g<50)want=Math.min(want,Math.max(0,q+(g-9)*.45))}      // someone joining from a ramp, or slowing to leave
        const fx=Math.cos(p.h)*v.dir,fz=Math.sin(p.h)*v.dir,ax=st.x-x,az=st.z-z,f=ax*fx+az*fz;if(f>0&&f<30&&Math.abs(-ax*fz+az*fx)<2.4&&Math.abs(st.y-p.y)<2)want=f<9?0:Math.min(want,Math.max(0,(f-8)*1.2))
        // siren behind: each driver takes a moment to notice, slows, and stops on the shoulder until you are past or switch it off
        {const lat=v.lane+v.o+(-ax*fz+az*fx),along=Math.cos(st.h)*fx-Math.sin(st.h)*fz,here=lat>0&&lat<14&&Math.abs(st.y-p.y)<3;v.me=here?{f}:null
         if(siren&&here&&along>.3&&f<6&&f>-150){v.notice+=dt;v.rest=1.6;if(v.notice>v.react)v.pull=true}
         else{v.notice=0;if(v.pull&&(f>22||!siren||!here||f<-190)&&(v.rest-=dt)<=0)v.pull=false}
         if(v.crash)v.pull=false;if(v.pull)want=Math.min(want,Math.abs(SHOULDER-v.lane-v.o)<.35?0:11)}
        if(!v.crash)v.v+=Math.max(-9*dt,Math.min(4*dt,want-v.v));v.s=((v.s+v.v*dt)%I.total+I.total)%I.total;if(town.exit(v,before))continue
        const e=at(I,v.dir>0?v.s+3:I.total-v.s-3);v.car.position.set(x,p.y+.04,z);v.car.rotation.set(0,-p.h+(v.dir>0?0:Math.PI)-v.oh,v.oh?0:Math.atan2(e.y-p.y,3));v.fx=fx;v.fz=fz;v.car.visible=(x-st.x)**2+(z-st.z)**2<640*640}
      for(const q of cars)q.visible=(q.position.x-st.x)**2+(q.position.z-st.z)**2<640*640
      town.tick(t,dt,st);here=town.near(st.x,st.z)},
    moving:()=>[...traffic,...here].flatMap(v=>[-1.3,1.3].map(o=>[v.car.position.x+Math.cos(v.car.rotation.y)*o,v.car.position.z-Math.sin(v.car.rotation.y)*o,.95,v.car.position.y,v.car.position.y+1.5,{v,o,vx:v.fx*v.v-v.fz*v.lv,vz:v.fz*v.v+v.fx*v.lv}])),
    /** The player hit traffic car v. n points from it to the player; c is the closing speed; o is front (+) or back (-). */
    crash(v,nx,nz,c,o){const along=-(nx*v.fx+nz*v.fz)*c*.55,across=-(-nx*v.fz+nz*v.fx)*c*.55;v.v+=along;v.lv+=across;v.sp=Math.max(-3,Math.min(3,v.sp+o*across*.22));if(c>2.5)v.crash=7}}
}
