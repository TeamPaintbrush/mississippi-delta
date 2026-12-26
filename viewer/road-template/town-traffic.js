// Moving cars for the ordinary roads: town streets, main roads, county roads and the one-way frontage roads.
// Every road gives one lane each way (frontage roads one). At a junction a car picks an arm, asks for a clear path, then follows a curve to the next lane.
// They keep to the lights and stop signs already drawn, follow each other, go round a parked patrol car, pull over for the siren and can be hit.
// On the ramps, cars pass between here and the interstate traffic in better-roads.js, which keeps its own list: see `freeway`.
// Only cars near the player exist. One that falls far behind is put back on a road ahead, out of sight.
import {at,side,half} from '../mission-buildings/roads/road.js'

const KIND={           // off: lane middle from road middle. v: cruising speed, m/s. pull: how far over a driver can move. busy: how much traffic
  street:{off:1.7,v:11.2,pull:2.7,busy:1.5},main:{off:1.8,v:15.6,pull:2.1,busy:1.3},county:{off:1.7,v:18.3,pull:1.4,busy:.5},frontage:{off:1.75,v:17.5,pull:1.6,busy:.8},ramp:{off:0,v:27,pull:1.3,busy:.9}}
const MOST=44,FAR=470,GAP=7.2,PASS=-3.4,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(a,b,v)=>Math.max(a,Math.min(b,v))

/** roads: [{ i: edge number, e, t, P, stops, parked: [[s, side]] }]. juncs[n]: the arms of junction n. finish turns [x, z, y] points into a path. */
/** freeway: { I: path, traffic: the interstate's cars, lane: middle of its outside lane, ramps: [{ off, side, P, t }] }. */
export function townTraffic({roads,juncs,net,models,scene,finish,freeway,crossings}){
  let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  // ---- if two roads ever cross with no junction drawn, keep traffic off the shorter one
  const boxes=roads.map(R=>{const x=R.P.map(p=>p.x),z=R.P.map(p=>p.z);return[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]}),closed=new Set()
  roads.forEach((A,i)=>{for(let j=i+1;j<roads.length;j++){const a=boxes[i],b=boxes[j],B=roads[j];if(!KIND[A.e.type]||!KIND[B.e.type]||a[0]>b[1]||b[0]>a[1]||a[2]>b[3]||b[2]>a[3]||closed.has(A)||closed.has(B))continue
    if(crossings(A.P,B.P.map(p=>[p.x,p.z])).length)closed.add(A.P.total<B.P.total?A:B)}})
  // ---- lanes
  const lanes=new Map(),id=(i,d)=>i*2+(d>0?1:0)
  let tiny=0
  for(const R of roads){const K=KIND[R.e.type];if(!K||closed.has(R))continue;if(R.P.total<11){tiny++;continue}   // too short to wait on without blocking the junction behind
    for(const d of R.e.type==='frontage'?[1]:[1,-1]){const B=d>0?R.P:finish([...R.P].reverse().map(p=>[p.x,p.z,p.y])),path=finish(B.map(p=>[...side(p,K.off),p.y])),end=path[path.length-1]
      const n=d>0?R.e.b:R.e.a,J=juncs[n],me=J?.find(a=>a.ref[0]===R.i&&a.ref[1]===(d>0?1:0)),k=path.total/B.total
      // how fast each stretch can be taken, from how sharply it bends
      const caps=path.map((p,i)=>{const q=path[i+1];return q?Math.min(K.v,Math.max(4.5,Math.sqrt(2.6*(q.s-p.s)/Math.max(1e-4,Math.abs(q.h-p.h))))):K.v})
      lanes.set(id(R.i,d),{lane:true,id:id(R.i,d),R,d,K,path,caps,n,J:me?J:null,arm:me,control:me?.control||null,phase:me?J.indexOf(me)%2:0,stop:path.total-((me?.zebra?3.6:.4)+3.2),
        parked:R.parked.filter(p=>p[1]===d).map(p=>(d>0?p[0]:B.total-p[0])*k).sort((a,b)=>a-b),shut:!me&&(R.stops[d>0?1:0]==='dead'||Math.max(Math.abs(end.x),Math.abs(end.z))<1380),cars:new Set()})}}
  const out=L=>L.J?L.J.filter(a=>a!==L.arm).map(a=>lanes.get(id(a.ref[0],a.ref[1]?-1:1))).filter(Boolean):[]
  // ---- turns: a smooth curve from the end of one lane to the start of the next
  const turns=new Map(),inside=new Map(),within=n=>inside.get(n)||inside.set(n,new Set()).get(n)
  const turnTo=(A,B)=>{const key=A.id+'>'+B.id;let c=turns.get(key);if(c)return c
    const a=A.path[A.path.length-1],b=B.path[0],d=Math.hypot(b.x-a.x,b.z-a.z),th=wrap(b.h-a.h),q=Math.abs(th),k=q<.05?d/3:d*(4/3)*Math.tan(q/4)/(2*Math.sin(q/2)),n=Math.max(4,Math.ceil(d/1.2)),pts=[]
    const c1=[a.x+Math.cos(a.h)*k,a.z+Math.sin(a.h)*k],c2=[b.x-Math.cos(b.h)*k,b.z-Math.sin(b.h)*k]
    for(let i=0;i<=n;i++){const u=i/n,w=1-u;pts.push([w**3*a.x+3*w*w*u*c1[0]+3*w*u*u*c2[0]+u**3*b.x,w**3*a.z+3*w*w*u*c1[1]+3*w*u*u*c2[1]+u**3*b.z,a.y+(b.y-a.y)*u])}
    c={from:A,to:B,n:A.n,turn:th,path:finish(pts),cap:Math.min(A.K.v,B.K.v,Math.max(3.8,Math.sqrt(2.6*d/Math.max(.02,2*Math.sin(q/2))))),cars:new Set(),foes:new Map()};turns.set(key,c);return c}
  const cross=(a,b)=>{if(a===b||a.from===b.from)return false;if(a.to===b.to)return true;let r=a.foes.get(b);if(r===undefined){r=a.path.some(p=>b.path.some(q=>(p.x-q.x)**2+(p.z-q.z)**2<2.4*2.4));a.foes.set(b,r);b.foes.set(a,r)}return r}
  const choose=L=>{const list=out(L).map(B=>turnTo(L,B));let w=list.map(c=>Math.abs(c.turn)>2.5?.02:Math.abs(c.turn)<.5?3:1.3*(c.to.K.busy+.3)),r=rnd()*w.reduce((a,b)=>a+b,0);return list.find((c,i)=>(r-=w[i])<=0)||list[list.length-1]||null}

  // ---- ramps. Each is one long piece: out of a lane, along the ramp, into a lane. line: where a joining car waits for a gap.
  const {I,traffic}=freeway,ramps=[],flow=(d,s)=>{const p=at(I,d>0?s:I.total-s),[x,z]=side(p,d*freeway.lane);return{x,z,y:p.y,h:d>0?p.h:wrap(p.h+Math.PI)}}
  const nearest=(P,x,z)=>{let b=1e9,s=0;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],dx=c.x-a.x,dz=c.z-a.z,t=clamp(0,1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)),d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);if(d<b){b=d;s=a.s+(c.s-a.s)*t}}return[b,s]}
  const bend=(a,b)=>{const d=Math.hypot(b.x-a.x,b.z-a.z),k=d*.4,n=Math.ceil(d/3),o=[];for(let i=0;i<=n;i++){const u=i/n,w=1-u,A=w**3,B=3*w*w*u,C=3*w*u*u,D=u**3;o.push([A*a.x+B*(a.x+Math.cos(a.h)*k)+C*(b.x-Math.cos(b.h)*k)+D*b.x,A*a.z+B*(a.z+Math.sin(a.h)*k)+C*(b.z-Math.sin(b.h)*k)+D*b.z,a.y+(b.y-a.y)*u])}return o}
  const part=(P,a,b)=>P.filter(p=>p.s>a+.5&&p.s<b-.5).map(p=>[p.x,p.z,p.y])
  for(const r of freeway.ramps){const P=r.P,dir=r.side==='south'?1:-1,tip=r.off?P[P.length-1]:P[0],top=r.off?P[0]:P[P.length-1]
    let L=null,S=0,best=25;for(const l of lanes.values())if(l.R.e.type==='frontage'){const [d,s]=nearest(l.path,tip.x,tip.z),a=at(l.path,s);if(d<best&&Math.cos(a.h-tip.h)>.9){best=d;L=l;S=s+(d>3?(tip.x-a.x)*Math.cos(a.h)+(tip.z-a.z)*Math.sin(a.h):0)}}   // S can fall just outside the lane, over a junction
    const s=nearest(I,top.x,top.z)[1],sI=dir>0?s:I.total-s;if(!L)continue
    // keep to the frontage road's inside lane where the two run together, clear of cars in the other one
    const Q=finish(P.map(p=>[...side(p,-1.75*Math.max(0,1-(r.off?P.total-p.s:p.s)/80)),p.y]))
    const g={ramp:true,off:r.off,dir,K:KIND.ramp,R:{t:r.t,e:{type:'ramp'}},parked:[],cars:new Set()};let pts,mark
    if(r.off){g.sI=sI-45;g.to=L;g.toS=Math.max(6,Math.min(S+22,L.stop-25));const e=Q.total-Math.max(3,26-(g.toS-S));pts=[...bend(flow(dir,g.sI),at(Q,8)),...part(Q,8,e),...bend(at(Q,e),at(L.path,g.toS))]}
    else{const s0=Math.max(4,Math.min(S-22,L.path.total-32)),e=Math.max(3,26-(S-s0));g.to=null;g.sI=sI+55;pts=[...bend(at(L.path,s0),at(Q,e)),...part(Q,e,Q.total-2),...bend(at(Q,Q.total-2),flow(dir,g.sI))];L.fork={s0,g};g.src=L}
    g.path=finish(pts);const n=g.path.total
    if(r.off){mark=n;for(const p of g.path)if(p.s>n/2&&nearest(L.path,p.x,p.z)[0]<2.9){mark=p.s;break}L.merge=g}else mark=n-56
    g.line=mark-3;g.stop=g.line;g.caps=g.path.map((p,i)=>{const q=g.path[i+1],u=p.s/n,v=r.off?23-8*clamp(0,1,(u-.2)/.6):15+11*clamp(0,1,(u-.1)/.5);return q?Math.min(v,Math.sqrt(2.6*(q.s-p.s)/Math.max(1e-4,Math.abs(q.h-p.h)))):v});ramps.push(g)}
  for(let again=true;again;){again=false;for(const L of [...lanes.values()])if(!L.fork&&(L.shut||L.J&&!out(L).length)){lanes.delete(L.id);again=true}}   // never turn into a dead end
  for(let i=ramps.length;i--;){const g=ramps[i],L=g.to||g.src;if(!lanes.has(L.id)){ramps.splice(i,1);L.merge=L.fork=null}}
  // a far-off interstate car gives up its place to one that joins, and a car that leaves goes back in far off, so the interstate stays as busy
  const place=v=>at(I,v.dir>0?v.s:I.total-v.s),away=(v,m=660)=>{const p=place(v);return Math.hypot(p.x-you.x,p.z-you.z)>m};let you={x:0,z:0}
  const reserve=(dir,m)=>{const i=traffic.findIndex(v=>v.dir===dir&&v.lane>5&&!v.crash&&!v.pull&&away(v,m));return i<0?null:traffic.splice(i,1)[0]}
  const elsewhere=(v,m)=>{for(let k=0;k<40;k++){const s=v.s;v.s=rnd()*I.total;if(away(v,m)&&!traffic.some(o=>o!==v&&o.dir===v.dir&&o.lane===v.lane&&Math.abs(o.s-v.s)<40)){Object.assign(v,{o:0,oh:0,lv:0,sp:0,crash:0,pull:false,notice:0,v:v.v0});return true}v.s=s}return false}
  const giveBack=v=>{elsewhere(v)||elsewhere(v,450);traffic.push(v)}
  const swap=(a,b)=>{const c=a.car;a.car=b.car;b.car=c}

  // ---- cars
  const all=[...lanes.values(),...ramps],cars=[];let near=[],due=0,want=0,first=true
  for(let i=0;i<MOST;i++){const car=models[(i*3+(i/5|0))%models.length].clone();car.visible=false;scene.add(car);cars.push({car,on:null,s:0,v:0,o:0,oh:0,lv:0,sp:0,crash:0,fx:1,fz:0,next:null,go:false,halt:0,held:0,pull:false,pass:false,notice:0,rest:0,react:.3+(i*.37)%1.1,town:true})}
  const drop=v=>{if(v.slot)giveBack(v.slot);v.slot=v.fork=null;v.on?.cars.delete(v);if(v.next)within(v.next.n).delete(v);if(v.last)within(v.last).delete(v);v.on=v.next=v.last=null;v.go=false;v.car.visible=false}
  const enter=(v,g,s)=>{const off=v.on?.ramp;v.on?.cars.delete(v);v.on=g;v.clear=false;v.fork=null;if(g.lane&&g.fork&&!off&&s<g.fork.s0-1&&(rnd()<.45||!out(g).length)&&(v.slot=v.slot||reserve(g.fork.g.dir)||(out(g).length?null:reserve(g.fork.g.dir,450))))v.fork=g.fork
    v.s=s;g.cars.add(v);if(g.lane){v.next=choose(g);v.go=false;v.halt=0;v.held=0}}
  function spawn(v,st){const L=near[rnd()*near.length|0];if(!L||rnd()>L.K.busy/1.5)return
    const s=5+rnd()*(L.path.total-30);if(s<(L.ramp?60:5)||s>L.stop-(L.ramp?60:12)||L.fork&&!out(L).length&&s>L.fork.s0-5)return;const p=at(L.path,s),dx=p.x-st.x,dz=p.z-st.z,d=Math.hypot(dx,dz),ahead=dx*Math.cos(st.h)-dz*Math.sin(st.h)
    if(d>FAR-50||d<(first?45:ahead<-20?90:300))return;for(const o of L.cars)if(Math.abs(o.s-s)<16)return
    Object.assign(v,{v:L.K.v*.8,v0:.9+rnd()*.2,o:0,oh:0,lv:0,sp:0,crash:0,pull:false,pass:false,notice:0,held:0});if(L.ramp&&!L.off&&!(v.slot=reserve(L.dir)))return;enter(v,L,s)}
  /** An interstate car has reached an exit. True if it took it: a town car carries on down the ramp in its place. */
  function exit(v,before){const step=v.s-before,was=before-2*step,now=before-step      // the car on screen is a step behind v.s
    if(v.lane<5||v.crash||v.pull||Math.abs(v.o)>.1)return false
    for(const g of ramps)if(g.off&&g.dir===v.dir&&was<g.sI&&now>=g.sI){const p=g.path[0];if(rnd()>.5||Math.hypot(p.x-you.x,p.z-you.z)>FAR-40)return false
      let a=cars.find(c=>!c.on);if(!a){let far=320;for(const c of cars){const d=Math.hypot(c.car.position.x-you.x,c.car.position.z-you.z);if(d>far&&!c.slot){far=d;a=c}}}if(!a)return false
      const old={s:now,v:v.v};if(!elsewhere(v))return false
      if(a.on)drop(a);swap(a,v);Object.assign(a,{v:old.v,v0:1,o:0,oh:0,lv:0,sp:0,crash:0,pull:false,pass:false,notice:0,held:0,still:0,next:null});enter(a,g,old.s-g.sI);v.car.visible=false;v.car.position.y=-50;return true}
    return false}
  /** Ramp cars the interstate has to allow for: [direction, distance along, speed]. */
  const ghosts=()=>{const o=[];for(const g of ramps)for(const v of g.cars)if(g.off?v.s<32:v.clear)o.push([g.dir,g.off?g.sI+v.s:g.sI-(g.path.total-v.s),Math.max(0,v.v)]);return o}
  const endOf=(v,g)=>g===v.on&&v.fork?v.fork.s0:g.path.total,after=(v,g)=>g===v.on&&v.fork?v.fork.g:g.lane?(g===v.on?v.next:null):g.to
  /** The spot `a` metres further along the way this car is going. */
  const ahead=(v,a)=>{let g=v.on,s=v.s+a;while(s>endOf(v,g)){const n=after(v,g);if(!n)return null;s-=endOf(v,g)-(g.toS||0);g=n}const p=at(g.path,s);p.cap=g.caps?g.caps[Math.max(0,g.path.findIndex(q=>q.s>s)-1)]:g.cap;return p}
  const circles=(x,z,cx,cz)=>[-1.5,0,1.5].map(o=>[x+cx*o,z+cz*o])

  function tick(t,dt,st){you=st
    if((due-=dt)<=0){due=.7;near=all.filter(L=>{const a=L.path,m=a[a.length>>1],r=FAR-50;return[a[0],m,a[a.length-1]].some(p=>(p.x-st.x)**2+(p.z-st.z)**2<r*r)});want=Math.min(MOST,Math.round(near.reduce((n,L)=>n+Math.min(L.path.total,500)*L.K.busy,0)/170))}
    let live=0;for(const v of cars)if(v.on)live++
    for(let k=first?600:5;k--&&live<want;){const v=cars.find(v=>!v.on);if(!v)break;spawn(v,st);if(v.on)live++}first=false
    const siren=st.signal===2,ux=Math.cos(st.h),uz=-Math.sin(st.h),moving=cars.filter(v=>v.on)
    const player=[...circles(st.x,st.z,ux,uz),...Math.abs(st.v)>2?circles(st.x+ux*st.v*.5,st.z+uz*st.v*.5,ux,uz):[]]
    const light=ph=>{const q=(t%16+ph*8)%16;return q<6.5?2:q<8?1:0}
    for(const v of moving){const g=v.on,P=g.path,x0=v.car.position.x,z0=v.car.position.z
      if(v.crash>0){       // knocked loose: slide, spin, stop, then sit a while
        const slow=(q,by)=>Math.sign(q)*Math.max(0,Math.abs(q)-by*dt);v.v=slow(v.v,6);v.lv=slow(v.lv,6);v.sp*=Math.exp(-1.6*dt);v.o+=v.lv*dt;v.oh+=v.sp*dt
        const L=g.lane||g.ramp?g:g.from,H=half(L.R.t)-1,lo=-L.K.off-H,hi=L.parked.length?1:H-L.K.off;if(v.o<lo||v.o>hi){v.o=clamp(lo,hi,v.o);v.lv*=-.3;v.v*=.8}
        if(Math.abs(v.v)+Math.abs(v.lv)<.2&&(v.crash-=dt)<=0){v.crash=0;v.oh=wrap(v.oh);v.lv=v.sp=0}}
      else{
        const L=g.lane||g.ramp?g:g.to;let go=(g.lane||g.ramp?L.K.v:g.cap)*v.v0,why=null;const limit=(n,w)=>{if(n<go){go=n;why=w}}
        // bends and turns coming up
        for(const a of [0,6,12,20,30,42]){const p=ahead(v,a);if(!p)break;limit(Math.sqrt(p.cap*p.cap*v.v0*v.v0+5*a))}
        // the car in front, on this lane, through the turn, and on the lane after
        {let base=-v.s,q=g;for(let i=0;i<3&&q&&base<45;i++){for(const o of q.cars)if(o!==v){const d=base+o.s;if(q===g&&v.fork&&o.s>v.fork.s0+14)continue;if(d>0&&d<45&&!(q===g&&Math.abs(o.o-v.o)>=2.1))limit(Math.max(0,Math.max(0,o.v)*.95+(d-GAP)*.45),'car')}
          if(q.lane&&q===g&&v.next)for(const B of out(q)){const c=turns.get(q.id+'>'+B.id);if(c&&c!==v.next)for(const o of c.cars)if(o.s<9)limit(Math.max(0,o.v*.95+(base+q.path.total+o.s-GAP)*.45),'car')}
          if(q.merge&&q.merge!==g)for(const o of q.merge.cars){const d=base+q.merge.toS-(q.merge.path.total-o.s);if(o.clear&&d>0&&d<45)limit(Math.max(0,o.v*.95+(d-GAP)*.45),'car')}
          if(q.fork&&!(q===g&&v.fork))for(const o of q.fork.g.cars){const d=base+q.fork.s0+o.s;if(o.s<16&&d>0&&d<45)limit(Math.max(0,o.v*.95+(d-GAP)*.45),'car')}
          base+=endOf(v,q)-(q.toS||0);q=after(v,q)}}
        // where it wants to sit across the road
        const dx=st.x-x0,dz=st.z-z0,f=dx*v.fx+dz*v.fz,lat=-dx*v.fz+dz*v.fx,along=ux*v.fx+uz*v.fz,level=Math.abs(st.y-v.car.position.y)<2.5
        const hear=siren&&level&&(g.lane||g.ramp&&v.s>55&&v.s<g.line-12)&&Math.abs(lat)<9+Math.abs(f)*.12&&(along>.5?f<6&&f>-120:along<-.5&&f>-4&&f<130)
        if(hear){v.notice+=dt;v.rest=1.4;if(v.notice>v.react)v.pull=true}else{v.notice=0;if(v.pull&&(!siren||!level||f>18||along<0&&f<-10||Math.abs(f)>140||(v.rest-=dt)<-3))v.pull=false}
        if(!g.lane&&!g.ramp)v.pull=false
        let to=0
        if(v.pull){v.pass=false;to=L.K.pull;if(L.R.t.park&&L.parked.some(s=>s>v.s-7&&s<v.s+17))to=.7
          limit(Math.abs(to-v.o)<.3||v.o>.6&&v.v<.5?0:Math.max(3,Math.min(6.5,v.v)))}
        // a patrol car left in the lane: wait a moment, then go round when nothing is coming
        else if(g.lane&&L.d&&L.R.e.type!=='frontage'){const other=lanes.get(id(L.R.i,-L.d))
          if(v.pass){to=PASS;if(f<-7.5||Math.abs(st.v)>3||g.stop-v.s<9)v.pass=false,to=0}
          else if(v.held>2.5&&Math.abs(st.v)<.5&&f>0&&f<14&&g.stop-v.s>45&&!cars.some(o=>o.on&&(o.on.to===other||o.next?.to===other&&o.on.stop-o.s<30))&&![...(other?.cars||[])].some(o=>{const d=L.path.total-o.s-v.s;return d>-8&&d<75})&&!cars.some(o=>o.on===g&&(o.pass||o.s>v.s&&o.s<v.s+34)))v.pass=true}
        // anything solid in the way: the player, a wreck, a car coming round
        const foes=[];if(level&&dx*dx+dz*dz<3600)foes.push([player,Math.max(0,along*st.v),1]);for(const o of moving)if(o!==v&&(o.crash>0||o.pass)&&(o.car.position.x-x0)**2+(o.car.position.z-z0)**2<2500)foes.push([circles(o.car.position.x,o.car.position.z,Math.cos(o.car.rotation.y),-Math.sin(o.car.rotation.y)),0,0])
        {const w=st.walker;if(w&&Math.abs(w.y-v.car.position.y)<2&&(w.x-x0)**2+(w.z-z0)**2<2500)foes.push([[[w.x,w.z]],0,0])}      // someone on foot in the road
        if(g.src&&v.s<45)for(const o of g.src.cars)if(o.s>g.src.fork.s0)foes.push([circles(o.car.position.x,o.car.position.z,o.fx,o.fz),Math.max(0,o.v),0])   // still beside the lane it left
        let blocked=false;if(foes.length)for(let a=2.5;a<12+v.v*2;a+=1.6){const p=ahead(v,a);if(!p)break;const [px,pz]=side(p,v.o+(to-v.o)*Math.min(1,a/7));let hit=false
          for(const [cs,sp,me] of foes)if(cs.some(c=>(c[0]-px)**2+(c[1]-pz)**2<2.1*2.1)){limit(Math.max(0,sp+(a-8)*.8),'player');hit=true;if(me)blocked=true}if(hit)break}
        v.held=blocked&&v.v<.4?v.held+dt:v.held*(v.v>2?0:1)
        // be ready to stop at the end of the lane after this one: it may be short
        {const c=g.lane?v.go?v.next:null:g,B=c?.to;if(B?.J&&B.J.length>2)limit(Math.max(2,Math.sqrt(6*Math.max(0,(g.lane?g.path.total-v.s+c.path.total:c.path.total-v.s)+B.stop-(c.toS||0)))),'line')}
        // joining from a ramp: wait for a gap at the line, then go
        if(g.ramp){const d=g.line-v.s,left=g.path.total-v.s,list=g.off?[...g.to.cars].map(o=>[o.s-(g.toS-left),o.v]):traffic.filter(o=>o.dir===g.dir&&o.lane+o.o>5.5).map(o=>[o.s-(g.sI-left),o.v])
          if(g.off)for(const o of cars)if(o.on&&o.on.to===g.to&&!o.on.ramp)list.push([o.s-o.on.path.total-(g.toS-left),o.v])
          if(!v.clear&&d<55&&!v.pull){const meet=(e,s)=>e<11&&e>-(11+Math.max(0,s-v.v)*4);v.clear=!list.some(([e,s])=>meet(e,s))&&!(level&&along>.5&&lat<-.5&&lat>-13&&meet(f,along*st.v))}
          if(!v.clear)limit(d<.3?0:Math.sqrt(6*Math.max(0,d-.1)),'gap')
          else for(const [e,s] of list)if(e>0&&e<45)limit(Math.max(0,s*.95+(e-GAP)*.45),'car')}
        // the junction
        if(g.lane&&v.next&&!v.go&&!v.fork){const d=g.stop-v.s,c=v.next,J=g.J,box=within(c.n);let ok=J.length<3
          if(!ok&&d<v.v*v.v/6+9&&!v.pull){ok=true;v.queue=(v.queue||0)+dt
            const sig=g.control==='signal'?light(g.phase):2;if(sig===0||sig===1&&d>v.v*v.v/8)ok=false
            if(g.control==='stop'){if(v.v<.35&&d<2.2)v.halt+=dt;if(v.halt<.8)ok=false}
            if(ok)for(const o of box)if(o!==v){const oc=o.on===c||!o.on.lane?o.on:o.go?o.next:o.via;if(oc&&oc.from&&cross(c,oc)){ok=false;break}}
            if(ok&&v.queue<14)for(const a of J){if(a===g.arm)continue;const A=lanes.get(id(a.ref[0],a.ref[1]?1:-1));if(!A||A===g)continue
              for(const o of A.cars){if(o.go||o.fork||o.crash||o.pull||!o.next||!cross(c,o.next))continue;const od=A.stop-o.s,soon=od/Math.max(3,o.v);if(od<-3||soon>4)continue
                if(!A.control&&g.control||A.control===g.control&&A.control!=='stop'&&(A.control!=='signal'||light(A.phase)===2)&&c.turn<-.6&&o.next.turn>-.6||A.control==='stop'&&g.control==='stop'&&o.halt>v.halt+.01){ok=false;break}}if(!ok)break}
            if(ok)for(const o of c.to.cars)if(o.s<GAP+3&&o.v<2.5){ok=false;break}
            // you: wait if you are about to cross, sitting in the way, or coming through with the siren
            if(ok&&level){const m=c.path[c.path.length>>1],px=m.x-st.x,pz=m.z-st.z,pd=Math.hypot(px,pz),coming=(px*ux+pz*uz)*Math.sign(st.v)>pd*.7&&Math.abs(st.v)>2,behind=f<0&&Math.abs(lat)<3.5&&along>.5
              if(c.path.some(p=>player.some(q=>(q[0]-p.x)**2+(q[1]-p.z)**2<9))||coming&&!behind&&(siren?pd<110:(g.control||c.turn<-.6)&&pd<Math.abs(st.v)*2.6+5))ok=false}}
          if(ok){v.go=true;v.queue=0;if(J.length>2)box.add(v)}else limit(d<.3?0:Math.sqrt(6*Math.max(0,d-.1)),'line')}
        else if(v.go&&g.lane&&g.stop-v.s>v.v*v.v/9+.5&&(v.pull||g.control==='signal'&&light(g.phase)!==2)){   // light changed, or siren: give the turn back
          v.go=false;within(v.next.n).delete(v)}
        // ease across, only as fast as the car is rolling
        const off=to-v.o;let clear=true;if(!v.pull&&Math.abs(off)>.05&&(g.lane||g.ramp))for(const o of g.cars)if(o!==v&&Math.abs(o.o-v.o)>1&&o.s-v.s>-12&&o.s-v.s<8&&(o.o-v.o)*off>0)clear=false
        const rate=clear?Math.sign(off)*Math.min(Math.abs(off)*1.8,v.v*.42,2.4):0;v.o+=rate*dt;if(Math.abs(off)<.02)v.o=to
        const aim=v.v>.3?clamp(-.42,.42,Math.atan2(rate,Math.max(2,v.v))):0;v.oh+=(aim-v.oh)*(1-Math.exp(-dt*Math.min(4,.25+v.v)));if(!rate&&Math.abs(v.oh)<.002)v.oh=0
        v.v=Math.max(0,v.v+clamp(-8.5*dt,2.6*dt,(go-v.v)*(go<v.v?1:.9)))
        if(go<.05&&v.v<.12)v.v=0;v.why=why}
      v.still=v.v<.2?(v.still||0)+dt:0
      v.s=Math.max(.05,v.s+v.v*dt)
      if(v.s>endOf(v,g)){const over=v.s-endOf(v,g)
        if(v.fork)enter(v,v.fork.g,over)
        else if(g.ramp&&!g.off){const k=v.slot;v.slot=null;swap(v,k);Object.assign(k,{s:g.sI+over,v:v.v,o:v.o,oh:v.oh,lv:0,sp:0,crash:v.crash>0?v.crash:0,pull:false,notice:0});traffic.push(k);drop(v);continue}
        else if(g.lane){if(!v.next){drop(v);continue}const c=v.next;if(g.J.length>2)within(c.n).add(v);v.last=c.n;v.via=c;v.next=null;enter(v,c,over)}
        else enter(v,g.to,over+(g.toS||0))}
      if(v.on.lane&&v.last!=null&&v.s>3.2){within(v.last).delete(v);v.last=null}
      const p=at(v.on.path,v.s),[x,z]=side(p,v.o),e=at(v.on.path,v.s+2.5),d=Math.hypot(x-st.x,z-st.z),seen=(x-st.x)*ux+(z-st.z)*uz>-20
      if(d>FAR||v.still>35&&(d>320||!seen&&d>70)){drop(v);continue}
      v.fx=Math.cos(p.h);v.fz=Math.sin(p.h);v.car.visible=true
      v.car.position.set(x,p.y+.04,z);v.car.rotation.set(0,-p.h-v.oh,v.oh?0:Math.atan2(e.y-p.y,2.5))}}
  return{tick,closed,exit,ghosts,ramps,cars,tiny,lanes,turnTo,out,near:(x,z,r=60)=>cars.filter(v=>v.on&&Math.abs(v.car.position.x-x)<r&&Math.abs(v.car.position.z-z)<r)}
}
