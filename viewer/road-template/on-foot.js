// The officer on foot: get out of the car, walk the town, open doors, go inside. Metres, y up. Map headings: 0 is east, angles turn toward north.
// Walls and floors come from three places: the roads, everything solid in town (place.solid), and, for a place built with `walk`,
// its full set of walls, floors, stairs, rooms and doors (place.walks, see swamp-crossing.js).
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {wardrobe} from '../people/clothing.js'
import {optimizeActor} from '../town/batch.js'

const WALK=1.9,RUN=4.8,R=.3,TALL=1.75,STEP=.45          // step: how high a stair or kerb the officer takes without climbing
// how the camera sits: [distance, height angle] outdoors. C goes round them, the wheel fine-tunes
const VIEWS=[[13,.72],[19,1.02],[6.5,.34]]

/** world: {place, better, posts(x,z) -> [[x,z,r,y0,y1]], water(x,z) -> metres to open water, below 0 is in it}. */
export function onFoot({scene,canvas,st,hud,sound,world,who='deputy'}){
  const {place,better,posts,water}=world,me={x:0,z:0,y:0,h:0,v:0,vy:0,on:false,room:null,wade:0},cam={yaw:0,pitch:.7,far:13,zoom:1,view:0,look:new T.Vector3(),fresh:true}
  let model=null,mixer=null,clips={},motion='Idle',details=null,stride=0,out=0,from=null,roofOff=null,near=null
  const body=new T.Group();body.visible=false;scene.add(body)
  const ready=new GLTFLoader().loadAsync(who==='investigator'?'../investigator.glb':'../officer.glb').then(gltf=>{
    model=clone(gltf.scene);model.traverse(o=>{if(o.isMesh)o.material=o.material.clone()});const kit=wardrobe(model,who==='investigator'?'POLICE':'SHERIFF');kit.pouch.visible=false;details=kit.animate
    optimizeActor(model,true);model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});body.add(model);mixer=new T.AnimationMixer(model)
    for(const n of ['Idle','Walk','Run'])clips[n]=mixer.clipAction(T.AnimationClip.findByName(gltf.animations,n)).play().setEffectiveWeight(n==='Idle'?1:0)})

  // ---- what stops you and what holds you up
  const walkAt=(x,z)=>place?.walks.find(w=>x>w.x+w.keep[0]&&x<w.x+w.keep[2]&&z>w.z+w.keep[1]&&z<w.z+w.keep[3])
  const hits=(x,z,y)=>{
    const w=walkAt(x,z);if(w){const a=x-w.x,b=z-w.z;for(const c of w.cols)if(!c.off&&y+STEP-.1<c.y1&&y+TALL>c.y0&&a>c.x0-R&&a<c.x1+R&&b>c.z0-R&&b<c.z1+R)return true}
    if(place)for(const b of place.solid.near(x,z)){if(w&&b[8]===w.id||y+STEP-.1>=b[7]||y+TALL<=b[6])continue;if(place.solid.push(b,x,z,R))return true}
    for(const [a,b,r,y0,y1] of posts(x,z)){if(y1!==undefined&&(y>y1-.1||y+TALL<y0))continue;if(Math.hypot(a-x,b-z)<r+R*.8)return true}
    if(me.on&&!out)for(const o of [-1.7,-.6,.6,1.7])if(Math.abs(y-st.y)<1.5&&Math.hypot(st.x+Math.cos(st.h)*o-x,st.z-Math.sin(st.h)*o-z)<.98+R)return true
    return false}
  /** Highest thing to stand on that is no more than a step up from y. null: too deep to stand. */
  const floor=(x,z,y)=>{const w=walkAt(x,z);let best=null;me.wade=0
    if(w){const a=x-w.x,b=z-w.z;for(const f of w.floors)if(a>=f.x0&&a<=f.x1&&b>=f.z0&&b<=f.z1&&f.y<=y+STEP&&(best===null||f.y>best))best=f.y}
    else{const f=place?.floor(x,z,y)||0;if(f>0)best=f}
    if(best!==null&&best>0)return best
    if(better.onRoad(x,z)<0)return Math.max(best??0,better.ground(x,z,y))
    const pool=place?.wet(x,z);if(pool){const h=pool.height?.(x,z)??-1.6;if(best!==null&&best>=h)return best;if(h<-.85)return null;if(h<-.1)me.wade=-h;return h}
    if(water(x,z)<-1.2)return null
    return Math.max(best??0,better.ground(x,z,y))}
  const free=(x,z,y)=>{const f=floor(x,z,y);return f!==null&&!hits(x,z,f)}

  // ---- in and out of the car
  function leave(){if(me.on||!model||Math.abs(st.v)>1.2)return false
    const f=[Math.cos(st.h),-Math.sin(st.h)],l=[-Math.sin(st.h),-Math.cos(st.h)];me.on=true;let spot=null
    for(const [a,b] of [[.2,1.65],[.2,-1.65],[-1.2,1.7],[-1.2,-1.7],[-3.5,0],[3.5,0],[.2,2.6],[.2,-2.6]]){const x=st.x+f[0]*a+l[0]*b,z=st.z+f[1]*a+l[1]*b;if(free(x,z,st.y+.3)){spot=[x,z];break}}
    if(!spot){me.on=false;hud.say?.('No room to open the door here');return false}
    st.v=0;me.x=spot[0];me.z=spot[1];me.y=floor(me.x,me.z,st.y+.3);me.v=me.vy=0;from=[st.x+(spot[0]-st.x)*.45,st.z+(spot[1]-st.z)*.45];out=.45;me.h=Math.atan2(-(spot[1]-st.z),spot[0]-st.x)
    cam.yaw=st.camH;cam.view=0;cam.zoom=1;cam.pitch=VIEWS[0][1];cam.far=VIEWS[0][0];cam.fresh=true;body.visible=true;sound.door?.();hud.foot?.(true);return true}
  function enter(){me.on=false;body.visible=false;roofs(null);st.snapped=0;st.camH=st.h;sound.door?.();hud.prompt?.('');hud.foot?.(false)}
  const byCar=()=>{const c=Math.cos(st.h),s=-Math.sin(st.h),dx=me.x-st.x,dz=me.z-st.z,u=Math.max(-2.3,Math.min(2.3,dx*c+dz*s)),v=Math.max(-.95,Math.min(.95,-dx*s+dz*c));return Math.hypot(dx-c*u+s*v,dz-s*u-c*v)<1.5&&Math.abs(me.y-st.y)<1.4}
  // Distance culling runs every ten frames and must respect the active cutaway.
  function reveal(mesh,visible){
    mesh.userData.cutaway=!visible
    mesh.visible=visible
  }
  const roofs=w=>{
    if(roofOff!==w){
      if(roofOff){
        for(const m of [...roofOff.roof,...roofOff.upper])reveal(m,true)
        for(const d of roofOff.doors)if(d.y>2.5)reveal(d.g,true)
      }
      roofOff=w
      if(w)for(const m of w.roof)reveal(m,false)
    }
    if(w?.upper.length){
      const upstairs=me.y>2.5
      for(const m of w.upper)reveal(m,upstairs)
      for(const d of w.doors)if(d.y>2.5)reveal(d.g,upstairs)
    }
  }
  const act=()=>{if(!me.on)return leave();if(out>0)return;if(near?.door){const d=near.door;if(d.open&&blocksDoor(d))return hud.say?.('You are standing in the doorway');d.open=!d.open;d.col.off=d.open;sound.door?.(d.apply?1.5:.7)}else if(near?.car)enter()}
  const blocksDoor=d=>{const x=me.x-near.w.x,z=me.z-near.w.z,c=d.col;return x>c.x0-R&&x<c.x1+R&&z>c.z0-R&&z<c.z1+R&&me.y<c.y1&&me.y+TALL>c.y0}

  // ---- the camera is turned by dragging, or by Q and Z
  let drag=null;canvas.addEventListener('pointerdown',e=>{if(me.on&&(canvas.style.cursor!=="crosshair"||e.button!==0)){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}})
  canvas.addEventListener('pointermove',e=>{if(!drag||!me.on)return;cam.yaw-=(e.clientX-drag[0])*.006;cam.tilt=Math.max(-.35,Math.min(.4,(cam.tilt||0)+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]})
  for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>drag=null)
  canvas.addEventListener('wheel',e=>{if(me.on){cam.zoom=Math.max(.55,Math.min(1.7,cam.zoom*Math.exp(e.deltaY*.0011)));e.preventDefault()}},{passive:false})

  function tick(dt,t,keys,slowed=false){
    for(const w of place?.walks||[])for(const d of w.doors){const to=d.open?1:0;if(d.a!==to){d.a+=Math.sign(to-d.a)*Math.min(Math.abs(to-d.a),dt*(d.speed||3.2));d.apply?d.apply(d.a):d.g.rotation.y=d.base+d.dir*d.a*1.75}}
    if(!me.on)return
    let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);if(keys.KeyQ)cam.yaw+=1.9*dt;if(keys.KeyZ)cam.yaw-=1.9*dt
    if(keys.pad){
      f=-keys.pad.y;s=keys.pad.x
      if(!keys.pad.aiming)cam.yaw-=keys.pad.rx*2.2*dt
      cam.zoom=Math.max(.55,Math.min(1.7,cam.zoom+dt*(Number(!!keys.pad.down[13])-Number(!!keys.pad.down[12]))))
    }
    if(out>0){out=Math.max(0,out-dt);f=s=0}
    const n=Math.hypot(f,s),run=keys.shift||keys.ShiftLeft||keys.ShiftRight,want=n?Math.min(n,1)*(slowed?.85:run?RUN:WALK)*(me.wade>.3?.5:1):0;me.v+=(want-me.v)*(1-Math.exp(-(n?11:16)*dt))
    if(n){const h=cam.yaw+Math.atan2(-s,f);let d=h-me.h;d=Math.atan2(Math.sin(d),Math.cos(d));me.h+=d*(1-Math.exp(-13*dt));me.to=h}
    // short steps, sliding along whatever is hit
    let went=0;if(me.v>.05){const L=me.v*dt,k=Math.max(1,Math.ceil(L/.1)),a=Math.cos(me.to)*L/k,b=-Math.sin(me.to)*L/k,x0=me.x,z0=me.z
      for(let i=0;i<k;i++)for(const [dx,dz] of [[a,b],[a,0],[0,b]]){if(!dx&&!dz)continue;const x=me.x+dx,z=me.z+dz,y=floor(x,z,me.y);if(y===null||hits(x,z,Math.max(y,me.y-.6)))continue;me.x=x;me.z=z;if(y>me.y)me.y=Math.min(y,me.y+1.6*dt+.12);break}
      went=Math.hypot(me.x-x0,me.z-z0)}
    // pushed aside by a car or a door that comes through
    for(const [a,b,r,y0,y1,ref] of world.cars(me.x,me.z)){const dx=me.x-a,dz=me.z-b,d=Math.hypot(dx,dz)||1,p=r+R-d;if(p>0&&Math.abs(me.y-y0)<2){const x=me.x+dx/d*p,z=me.z+dz/d*p;if(free(x,z,me.y)){me.x=x;me.z=z}}}
    const g=floor(me.x,me.z,me.y)??me.y;if(g<me.y-.02){if(me.y-g<STEP){me.y=Math.max(g,me.y-3.2*dt);me.vy=0}else{me.vy+=14*dt;me.y=Math.max(g,me.y-me.vy*dt)}}else{me.y+=(g-me.y)*(1-Math.exp(-22*dt));me.vy=0}
    // where you are: a room, or under something
    const w=walkAt(me.x,me.z),X=w&&me.x-w.x,Z=w&&me.z-w.z,inRoom=(r,m)=>X>r.x0-m&&X<r.x1+m&&Z>r.z0-m&&Z<r.z1+m&&me.y>r.y-.4&&me.y<r.y+r.h
    me.room=w?w.rooms.find(r=>inRoom(r,0))||null:null
    const under=w&&(me.room||w.rooms.some(r=>inRoom(r,1))||w.floors.some(q=>q.y>me.y+2&&X>q.x0-.6&&X<q.x1+.6&&Z>q.z0-.6&&Z<q.z1+.6));roofs(under?w:null)
    // what E would do
    near=null;let best=1.9;if(w)for(const d of w.doors){if(Math.abs(d.y-me.y)>1)continue;const q=Math.hypot(d.x-X,d.z-Z),far=(d.reach||1.9)-q;if(far>0&&q<best+((d.reach||1.9)-1.9)){best=q;near={door:d,w}}}
    if(!near&&byCar())near={car:1}
    hud.prompt?.(out?'':near?.door?`${near.door.open?'Close':'Open'} ${near.door.name.toLowerCase()}`:near?.car?'Get in the car':'',me.room?.name||'')
    // the figure
    const k=out/.45;body.position.set(me.x+(k?(from[0]-me.x)*k:0),me.y,me.z+(k?(from[1]-me.z)*k:0));body.rotation.y=me.h+Math.PI/2
    const pace=went/Math.max(dt,1e-4),now=pace>2.9?'Run':pace>.15?'Walk':'Idle';motion=now;for(const n in clips){const c=clips[n];c.setEffectiveWeight(c.getEffectiveWeight()+((n===now?1:0)-c.getEffectiveWeight())*Math.min(1,dt*11))}
    if(clips.Walk){clips.Walk.timeScale=Math.min(1.7,pace/1.32||1);clips.Run.timeScale=Math.min(1.8,Math.max(.6,pace/3));mixer.update(dt);details?.(t,now,false)}
    stride+=went;if(stride>(pace>2.9?1.25:.78)){stride=0;sound.step?.(me.wade>.1?'water':me.room||me.y>.09&&w?'wood':better.onRoad(me.x,me.z)<0?'road':'grass',pace>2.9)}}

  // ---- the camera looks down at an angle, and tips over the top when a wall gets in the way
  const eye=new T.Vector3(),aim=new T.Vector3()
  const hidden=(pitch,far)=>blind(pitch,far,.55)||blind(pitch,far,1.6),blind=(pitch,far,up)=>{const c=Math.cos(pitch),s=Math.sin(pitch),bx=-Math.cos(cam.yaw)*c,bz=Math.sin(cam.yaw)*c;for(let d=.4;d<far;d+=.3){const y=me.y+up+s*d;if(y>me.y+9)break;const x=me.x+bx*d,z=me.z+bz*d,w=walkAt(x,z)
      if(w){const a=x-w.x,b=z-w.z;if(w.cols.some(q=>!q.off&&y>q.y0&&y<q.y1&&a>q.x0&&a<q.x1&&b>q.z0&&b<q.z1&&q.y1-q.y0>1))return true}
      if(place)for(const b of place.solid.near(x,z))if(!(w&&b[8]===w.id)&&y>b[6]&&y<b[7]&&place.solid.push(b,x,z,.05))return true}return false}
  let test=0,lift=0
  function camera(C,dt){const [far,base]=VIEWS[cam.view],indoors=!!me.room;let D=(indoors?Math.min(far,11):far)*cam.zoom,P=Math.max(.16,Math.min(1.42,(indoors?Math.max(base,1.02):base)+(cam.tilt||0)))
    if((test-=dt)<=0){test=.12;lift=0;for(let q=P;q<1.4&&hidden(q,D);q+=.12)lift=q+.12-P}
    P=Math.min(1.42,P+lift);const e=cam.fresh?1:1-Math.exp(-5*dt);cam.pitch+=(P-cam.pitch)*e;cam.far+=(D-cam.far)*e
    aim.set(me.x,me.y+1.15,me.z);cam.look.lerp(aim,cam.fresh?1:1-Math.exp(-14*dt));cam.fresh=false
    const c=Math.cos(cam.pitch);eye.set(cam.look.x-Math.cos(cam.yaw)*c*cam.far,cam.look.y+Math.sin(cam.pitch)*cam.far,cam.look.z+Math.sin(cam.yaw)*c*cam.far);C.position.copy(eye);C.lookAt(cam.look)
    if(Math.abs(C.fov-50)>.02){C.fov=50;C.updateProjectionMatrix()}}
  return{me,body,cam,ready,tick,camera,act,enter,leave,floor,hits,walkAt,view:()=>{cam.view=(cam.view+1)%VIEWS.length;cam.zoom=1;cam.tilt=0},get near(){return near}}
}
