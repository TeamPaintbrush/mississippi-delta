// Parking lots you can drive: in from the road, round the lanes, into a stall and out again. Lot space as in swamp-lots.js: road at z = 0, lot behind it.
// The rule: a driveway always opens straight into a lane, and nothing is painted or parked across it.
//   axis 'x'  lanes run along the road. Driveways cut through every row but the back one. Two of them on any lot wide enough, so there is no dead end.
//   axis 'z'  one lane runs back from the road, for lots beside a building. The deep end is hatched and kept empty to turn round in.
import * as T from 'three'
import {worldMat,rnd} from '../mission-buildings/shared/textures.js'
import {mat} from '../mission-buildings/shared/stage.js'
import {signArt} from '../mission-buildings/shared/props.js'
import {parked} from '../mission-buildings/shared/cars.js'
import {STALL,DEEP,LANE,MODULE} from '../mission-buildings/shared/parking.js'
import {olderSedan,farmPickup,stationWagon,coupe,workVan,vehicle} from '../fleet/vehicles.js'
const PAINTS=[0x6d6a52,0x4f6270,0x8a3f33,0xb8a888,0x3f4f3f,0x7a7f84,0x9a7a4a]

/** x0,z0,x1,z1: the lot (z1 is the road side). gate: driveway width. gates: driveway middles, if not the usual ones. Returns {gates:[[x,width]],stalls:[[x,z,angle,taken]]}. */
export function carPark(c,N,{x0,z0,x1,z1,modules=1,axis='x',gate=6.8,gates,cars=.4,surface='asphaltOld',sign,accessible=true}){
  const {box,cyl,block,pic}=c,R=c.root,gravel=surface==='gravel',top=worldMat(surface,gravel?4:6),X=axis==='x',Y=.036
  const paint=mat(0xd9d2ba,{roughness:.95}),yellow=mat(0xc08a10,{roughness:.95}),old=mat(0x6a5842),conc=worldMat('concrete',2)
  const U=X?z1-z0:x1-x0,V=X?x1-x0:z1-z0,pad=(U-modules*MODULE)/2,at=(u,v)=>X?[x0+v,z1-u]:[x0+u,z1-v]
  const slab=(du,h,dv,u,y,v,m,sh=false)=>{const [x,z]=at(u,v);return box(X?dv:du,h,X?du:dv,x,y,z,m,R,sh)}
  gates??=X?(V>=2*gate+3*STALL?[x0+gate/2+.4,x1-gate/2-.4]:[(x0+x1)/2]):[x0+pad+DEEP+LANE/2]
  if(!X)gate=LANE
  // ground, then the driveways, wider where they meet the road
  if(gravel)N.patch(x0,z0,x1,z1,top,.028,.3);else{box(x1-x0+.3,.03,z1-z0+.3,(x0+x1)/2,0,(z0+z1)/2,worldMat('concrete',3),R,false);box(x1-x0,Y,z1-z0,(x0+x1)/2,0,(z0+z1)/2,top,R,false)}
  for(const g of gates){const h=gate/2;if(gravel){N.patch(g-h,z1-.6,g+h,1.4,top,.026,.2);N.patch(g-h-1.3,-1.4,g+h+1.3,1.4,top,.025,.2)}
    else{const s=new T.Shape([[-h,-z1+.2],[h,-z1+.2],[h,2.4],[h+.5,1],[h+1.6,-.2],[h+1.6,-1.4],[-h-1.6,-1.4],[-h-1.6,-.2],[-h-.5,1],[-h,2.4]].map(p=>new T.Vector2(...p))),q=new T.Mesh(new T.ShapeGeometry(s),top);q.rotation.x=-Math.PI/2;q.position.set(g,.034,0);q.receiveShadow=true;R.add(q)
      // in on the right as you come off the road, out on the other side: arrows, a yellow line between them and a stop bar
      const y=Y+.004,z=z1+.2;for(let a=z1-DEEP;a<-1.6;a+=1.9)box(.16,.006,1.1,g,y,a+.55,yellow,R,false);box(h-.5,.006,.35,g-h/2,y,-1.5,paint,R,false)
      for(const [x,d] of [[g+h/2,-1],[g-h/2,1]]){box(.16,.006,1.5,x,y,z-d*.3,paint,R,false);const t=new T.Mesh(new T.ShapeGeometry(new T.Shape([[-.45,0],[.45,0],[0,1.1]].map(p=>new T.Vector2(...p)))),paint);t.rotation.set(-Math.PI/2,0,d>0?Math.PI:0);t.position.set(x,y+.006,z+d*.45);t.receiveShadow=true;R.add(t)}}}
  const stalls=[],hatch=(u,v)=>{for(let i=-2;i<=2;i++){const q=slab(DEEP*.72,.006,.12,u,Y+.002,v+i*.5,paint);q.rotation.y=X?.35:-.35}}
  for(let k=0;k<modules;k++)for(const side of [0,1]){const u0=pad+k*MODULE+(side?DEEP+LANE:0),mid=u0+DEEP/2,back=side===1&&k===modules-1
    // the stretches of this row that no driveway crosses
    let runs=[[.2,V-.2]];if(X&&!back)for(const g of gates)runs=runs.flatMap(([a,b])=>[[a,Math.min(b,g-x0-gate/2)],[Math.max(a,g-x0+gate/2),b]]).filter(([a,b])=>b-a>=STALL)
    for(const [a,b] of runs){const n=Math.floor((b-a)/STALL+.001),v0=X?(a+b-n*STALL)/2:a+.6;for(let i=0;i<=n;i++)if(!gravel&&v0+i*STALL<V)slab(DEEP-.3,.008,.1,mid,Y,v0+i*STALL,paint)
      for(let i=0;i<n;i++){const v=v0+(i+.5)*STALL;if(v+STALL/2>V)continue;const [x,z]=at(mid,v);if(!X&&i>=n-1){if(!gravel)hatch(mid,v);continue}
        const nose=X?(side?Math.PI/2:-Math.PI/2):(side?0:Math.PI),stop=slab(.16,.13,1.8,side?u0+DEEP-.55:u0+.55,gravel?.02:Y,v,gravel?old:conc,true);stop.rotation.y=rnd(-.02,.02)
        if(accessible&&!gravel&&back&&i===(n>>1)){slab(1.5,.006,1.5,mid,Y,v,mat(0x3d6577,{roughness:.9}));slab(.9,.007,.16,mid,Y+.002,v,paint);slab(.16,.007,.9,mid,Y+.002,v,paint);stalls.push([x,z,nose,0]);continue}
        if(rnd()<.5){const q=new T.Mesh(new T.CircleGeometry(rnd(.25,.6),14),mat(0x26231f,{transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));q.rotation.x=-Math.PI/2;q.position.set(x+rnd(-.5,.5),Y+.01,z+rnd(-.5,.5));R.add(q)}
        const taken=rnd()<cars?1:0;stalls.push([x,z,nose,taken]);if(!taken)continue
        const spec=[...[olderSedan,farmPickup,stationWagon,coupe,workVan][rnd(5)|0]];spec[2]=PAINTS[rnd(PAINTS.length)|0];const [px,pz]=at(mid+(side?.1:-.1),v+rnd(-.1,.1));parked(c,vehicle(spec).root,px,pz,nose+(rnd()<.25?Math.PI:0)+rnd(-.03,.03))}}}
  if(sign){const x=gates[0]+gate/2+1.7,z=Math.min(-2.2,z1+2);for(const s of [-1,1])cyl(.045,2.3,x+s*.62,0,z,old,R,8);box(1.7,.95,.06,x,1.35,z,old);pic(1.6,.85,x,1.825,z+.04,'s',signArt(512,272,[[sign,.34,sign.length>10?.19:.26],['\u2190  PARKING',.7,.24]],{bg:0x2f3a2a,fg:0xe6d6a6,amount:90}));block(x-.75,z-.1,x+.75,z+.1,0,2.3)}
  return{gates:gates.map(g=>[g,gate]),stalls}
}
