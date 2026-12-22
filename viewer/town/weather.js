import * as T from 'three'
const V=new T.Vector3()
export function stormFlash(age,reduced){
  if(reduced||age<0||age>1)return 0
  const echo=age-.19
  return 2.35*Math.exp(-age*14)+(echo<0?0:1.34*Math.exp(-echo*7))
}
export function makeWeather(scene,renderer,world,audio,announce){
  let seed=714
  const random=()=>((seed=seed*16807%2147483647)-1)/2147483646
  const sun=new T.DirectionalLight('#ffd2a0',3.1)
  sun.position.set(-28,36,12)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;sun.shadow.normalBias=.07
  const cam=sun.shadow.camera
  cam.left=cam.bottom=-52;cam.right=cam.top=52;cam.near=1;cam.far=130
  scene.add(sun,sun.target)
  const hemi=new T.HemisphereLight('#b2c9c9','#3e3d2c',1.4)
  scene.add(hemi)
  const lightning=new T.AmbientLight('#b6d5ff',0);scene.add(lightning)
  const fog=new T.FogExp2('#9e9e87',.009)
  scene.fog=fog
  scene.background=new T.Color('#a5a69a')
  const sky=new T.Mesh(new T.SphereGeometry(230,24,14),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float night;varying vec3 p;
    void main(){
      float up=smoothstep(-.06,.65,normalize(p).y);
      vec3 day=mix(vec3(.78,.53,.32),vec3(.23,.37,.42),up);
      vec3 dark=mix(vec3(.13,.20,.27),vec3(.025,.045,.09),up);
      float stars=step(.9995,fract(sin(dot(floor(p.xz*8.),vec2(12.9898,78.233)))*43758.5453));
      gl_FragColor=vec4(mix(day,dark,night)+stars*night*.27*up,1.);
    }`
  }))
  scene.add(sky)
  const rainfall=rainLayer(scene,random)
  // Reflective puddles laid in the road, with instanced animated splash rings.
  const puddleCanvas=document.createElement('canvas')
  puddleCanvas.width=puddleCanvas.height=128
  const pc=puddleCanvas.getContext('2d'),image=pc.createImageData(128,128)
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const u=(x-64)/64,v=(y-64)/64,r=Math.hypot(u,v)
    const irregular=.83+.09*Math.sin(Math.atan2(v,u)*7)+.05*Math.cos(Math.atan2(v,u)*11)
    const alpha=Math.max(0,Math.min(1,(irregular-r)*12))
    const i=(y*128+x)*4
    image.data[i]=image.data[i+1]=image.data[i+2]=255
    image.data[i+3]=alpha*255
  }
  pc.putImageData(image,0,0)
  const puddleMap=new T.CanvasTexture(puddleCanvas)
  const puddleMat=new T.MeshPhongMaterial({color:'#304c50',map:puddleMap,specular:'#e4c89b',shininess:100,transparent:true,opacity:.4,depthWrite:false})
  const puddles=new T.InstancedMesh(new T.CircleGeometry(1,24),puddleMat,42)
  const matrix=new T.Object3D()
  const puddleSites=[]
  for(let i=0;i<42;i++){
    const x=random()*90-45,z=random()*9-4.5
    puddleSites.push({x,z})
    matrix.position.set(x,.055,z);matrix.rotation.set(-Math.PI/2,0,random()*6);matrix.scale.set(1.2+random()*2.2,.25+random()*.7,1);matrix.updateMatrix()
    puddles.setMatrixAt(i,matrix.matrix)
  }
  scene.add(puddles)
  const rippleMat=new T.MeshBasicMaterial({color:'#c0d2cd',transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})
  const rings=new T.InstancedMesh(new T.RingGeometry(.94,1,20),rippleMat,90)
  const sites=Array.from({length:90},(_,i)=>({x:random()*96-48,z:i<60?random()*9-4.5:33+random()*20,offset:random()}))
  scene.add(rings)
  // Thin drifting fog sheets with transparent edges.
  const fogs=new T.Group()
  for(let i=0;i<7;i++){
    const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
      uniforms:{amount:{value:.05},time:{value:0}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float amount;uniform float time;varying vec2 v;
      void main(){float f=pow(sin(v.x*3.14159)*sin(v.y*3.14159),2.);
      float wave=.65+.35*sin(v.x*23.+time*.3)*sin(v.x*11.-time*.15);
      gl_FragColor=vec4(.62,.7,.7,amount*f*wave);}`
    })
    const m=new T.Mesh(new T.PlaneGeometry(52,6),material);m.position.set((i%3-1)*30,2,-26+i*9);fogs.add(m)
  }
  scene.add(fogs)
  const boltGeo=new T.BufferGeometry()
  const boltPositions=[]
  let x=-22,y=65,z=-75
  for(let i=0;i<11;i++){
    boltPositions.push(x,y,z)
    x+=random()*5-2.5;y-=4.5
    boltPositions.push(x,y,z)
  }
  boltGeo.setAttribute('position',new T.Float32BufferAttribute(boltPositions,3))
  const bolt=new T.LineSegments(boltGeo,new T.LineBasicMaterial({color:'#e6efff',transparent:true,opacity:.9}));bolt.visible=false;scene.add(bolt)
  const insectsGeo=new T.BufferGeometry()
  const insects=Array.from({length:80},()=>new T.Vector3(random()*90-45,.8+random()*3,random()*40-8))
  insectsGeo.setAttribute('position',new T.Float32BufferAttribute(insects.flatMap(p=>p.toArray()),3))
  const bugs=new T.Points(insectsGeo,new T.PointsMaterial({size:.045,color:'#f4df81',transparent:true,opacity:.7,depthWrite:false}))
  scene.add(bugs)
  let thunderCount=0
  let nextStorm=14,flashAt=-100,thunderAt=Infinity,horn=false
  let frame=0
  const warm=new T.Color('#a99e7f'),cool=new T.Color('#253c51'),stormTint=new T.Color('#accbff')
  function update(t,dt,player,night,rain,reduced,low,request=false,elevation=0){
    const stormAllowed=rain>.12
    if(stormAllowed&&(t>=nextStorm||request)){
      if(!reduced){
        flashAt=t
        bolt.position.set(player.x,0,player.z)
        announce('Lightning over the bayou')
      }
      thunderAt=t+2.9
      nextStorm=t+24+random()*15
    }
    if(t>=thunderAt){audio.thunder();thunderCount++;announce('Distant thunder');thunderAt=Infinity}
    const since=t-flashAt
    const flash=stormFlash(since,reduced)
    lightning.intensity=flash
    bolt.visible=flash>.18
    bolt.material.opacity=Math.min(.9,flash)
    sun.intensity=3.0*(1-night)+.32
    sun.color.set('#ffd0a0').lerp(new T.Color('#8bb8eb'),night)
    sun.color.lerp(new T.Color('#fff8e7'),elevation)
    sun.position.set(-28+22*elevation,36-night*13+14*elevation,12)
    hemi.intensity=1.43-night*.18
    hemi.color.set('#c6cfbf').lerp(new T.Color('#94b6dd'),night)
    fog.color.copy(warm).lerp(cool,night)
    fog.color.lerp(new T.Color(0xb0c8d4),elevation)
    fog.color.lerp(stormTint,flash*.18)
    fog.density=.008+rain*.004+.002*Math.sin(t*.045)
    scene.background.copy(fog.color)
    sky.position.set(player.x,0,player.z)
    sun.position.add(sky.position);sun.target.position.copy(sky.position)
    sky.material.uniforms.night.value=night
    fogs.visible=!low
    if(world){
      world.town?.update(reduced?0:t,rain,night)
      world.town?.kit?.update(player,reduced?0:t)
      world.town?.inn?.update(reduced?0:t,night,rain,low,player)
      const lockdown=world.town&&world.root.position.x===-210
      if(lockdown){
        hemi.color.lerp(new T.Color(0x98aaff),night)
        hemi.intensity+=night*.52
        fog.color.lerp(new T.Color(0x27354f),night)
        fog.density*=.68
        sun.color.lerp(new T.Color(0xffa458),4*night*(1-night))
      }
      world.finish.update(night,rain)
      world.road.roughness=.83-rain*.6
      world.windows.forEach(m=>m.emissiveIntensity=.25+night*1.7)
      let nearestLamp=1
      world.lamps.forEach((l,i)=>{
        if(i>0&&Math.abs(l.position.x-player.x)<Math.abs(world.lamps[nearestLamp].position.x-player.x))nearestLamp=i
      })
      world.lamps.forEach((l,i)=>{
        l.visible=!lockdown&&(!low||i===0||i===nearestLamp)
        l.intensity=night*(i===0?14:36)
      })
      const flicker=reduced?1:Math.sin(t*17)*Math.sin(t*3.9)>.56?.15:1
      world.signLights.forEach(m=>m.emissiveIntensity=(.4+night)*flicker)
      if(world.lamps[0])world.lamps[0].intensity*=flicker
    }
    puddleMat.opacity=.12+rain*.43
    rainfall(dt,player,rain,reduced,low)
    rings.visible=rain>.05
    sites.forEach((p,i)=>{
      const phase=(t*.85+p.offset)%1
      matrix.position.set(p.x,p.z>30?.005:.063,p.z)
      matrix.rotation.set(-Math.PI/2,0,0);matrix.scale.setScalar((.08+phase*.44)*(1-phase*.8))
      matrix.updateMatrix();rings.setMatrixAt(i,matrix.matrix)
    })
    rings.instanceMatrix.needsUpdate=true
    fogs.children.forEach((m,i)=>{
      m.position.x=Math.sin(t*.025+i)*12
      m.material.uniforms.time.value=reduced?0:t
      m.material.uniforms.amount.value=(low?.035:.065)+rain*.035
    })
    const arr=insectsGeo.attributes.position
    insects.forEach((p,i)=>{arr.setXYZ(i,p.x+Math.sin(t*.7+i)*.24,p.y+Math.cos(t*.9+i)*.16,p.z+Math.sin(t*.3+i)*.24)})
    arr.needsUpdate=true
    bugs.material.opacity=.15+night*.55
    if(!world)return {flash,thunderCount,train:0}
    if(++frame%(low?3:2)===0)world.updateMoss(reduced?0:t)
    const trainPhase=t%74
    world.train.visible=trainPhase>=31&&trainPhase<57
    if(world.train.visible){
      world.train.position.x=-86+(trainPhase-31)*7
      if(!horn){audio.trainHorn();announce('A freight train beyond Main Street');horn=true}
    }else horn=false
    return {flash,thunderCount,train:world.train.visible?.6:0}
  }
  return {update,sun}
}

export function rainLayer(scene,random){
  // Rain falls around the player. Each segment wraps within the weather volume.
  const count=1400,rainPositions=new Float32Array(count*6),drops=[]
  for(let i=0;i<count;i++)drops.push({x:random()*76-38,z:random()*62-31,y:random()*18,speed:12+random()*11})
  const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainPositions,3))
  const rainMat=new T.LineBasicMaterial({color:'#bdcbd4',transparent:true,opacity:.35,depthWrite:false})
  const rainMesh=new T.LineSegments(rainGeo,rainMat);rainMesh.frustumCulled=false;scene.add(rainMesh)
  return (dt,player,rain,reduced,low)=>{
    rainMesh.visible=rain>.015
    rainMat.opacity=.14+rain*.26
    const limit=low?460:count
    rainGeo.setDrawRange(0,limit*2)
    for(let i=0;i<limit;i++){
      const d=drops[i]
      d.y-=dt*d.speed
      if(d.y<0)d.y+=18
      const x=d.x+player.x,z=d.z+player.z,at=i*6
      rainPositions[at]=x;rainPositions[at+1]=d.y;rainPositions[at+2]=z
      rainPositions[at+3]=x+.06;rainPositions[at+4]=d.y+(reduced?.14:.6);rainPositions[at+5]=z+.06
    }
    rainGeo.attributes.position.needsUpdate=true
  }
}
