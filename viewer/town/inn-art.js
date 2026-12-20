import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export const ink={amber:0xffae4c,slate:0x27354f,water:0x157676,red:0xff4931,blue:0x68baff}

// One seeded asphalt painting shared by the town and the arena.
function pavement(){
  const canvas=document.createElement('canvas')
  canvas.width=1560;canvas.height=1320
  const c=canvas.getContext('2d')
  let seed=240
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='#625f60';c.fillRect(0,0,1560,1320)
  c.scale(30,30);c.translate(26,4)
  for(let i=0;i<260;i++){
    c.fillStyle=i%2?'#30262521':'#dbc59f10'
    c.fillRect(rand()*52-26,rand()*44-4,rand()*4,rand()*3)
  }
  for(let i=0;i<105;i++){
    let x=rand()*52-26,z=rand()*44-4
    c.beginPath();c.moveTo(x,z)
    for(let j=0;j<13;j++)c.lineTo(x+=rand()*.36-.12,z+=rand()*.56-.22)
    c.strokeStyle='#261d1a91';c.lineWidth=.035;c.stroke()
  }
  for(const row of [20,33])for(let i=0;i<14;i++){
    const x=-20.8+i*3.2
    c.fillStyle='#cdb78b';c.font='bold .46px sans-serif';c.textAlign='center'
    c.fillText(String(i+(row===20?1:15)).padStart(2,'0'),x,row+2.47)
    for(const s of [-1,1]){
      c.fillStyle='#1a120f36';c.fillRect(x+s*.7,row-1.9,.22,3+rand()*2)
    }
    if(rand()<.5){
      c.beginPath();c.ellipse(x,row-1,rand()*.7+.3,rand()*.6+.2,.5,0,7)
      c.fillStyle='#24181270';c.fill()
    }
  }
  for(const x of [-19,17]){
    c.fillStyle='#ded0ab'
    c.save();c.translate(x,26.5);if(x<0)c.rotate(Math.PI)
    c.fillRect(-1,-.14,1.6,.28);c.beginPath();c.moveTo(.4,-.54);c.lineTo(1.2,0);c.lineTo(.4,.54);c.fill();c.restore()
  }
  for(let i=0;i<95000;i++){
    c.fillStyle=i%2?'#15121844':'#fff5d83a'
    c.fillRect(rand()*52-26,rand()*44-4,rand()*.1,.05)
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return map
}

export function innArt(root,part,lit,label){
  const group=new T.Group()
  group.position.x=210;root.add(group)
  const kit=new GLTFLoader().loadAsync('./motor-inn.glb').then(({scene})=>{
    scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
    group.add(scene)
  })
  function plane(x,y,z,w,d,mat){
    const o=new T.Mesh(new T.PlaneGeometry(w,d),mat)
    o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;group.add(o)
    return o
  }
  const lot=new T.MeshStandardMaterial({map:pavement()})
  plane(0,.006,18,52,44,lot)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.38,'#ffffff88');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(canvas)
  const spill=new T.MeshBasicMaterial({map,color:ink.amber,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const halo=new T.SpriteMaterial({map,color:ink.amber,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  function lamp(x,y,z,w){
    const star=new T.Sprite(halo)
    star.position.set(x,y,z);star.scale.setScalar(1.7);group.add(star)
    lit(x+210,y,z,.41,.26,.4)
    plane(x,.051,z,w,w,spill)
  }
  for(const s of [-1,1]){
    for(const z of [26.5,14.5,27]){
      const x=s*(z===26.5?17:z===27?6:10.5)
      part(x+210,2.32,z,.13,4.64,.13,0x393331)
      part(x+210,4.65,z,1.35,.12,.16,0x343333)
      for(const k of [-1,1])part(x+210+k*.55,4.62,z,.57,.17,.54,0x343333)
      lamp(x,4.44,z,14)
    }
    lamp(.5+s*5,5.15,40,11)
    for(const z of [2,6.5,11])lamp(s*10.9,2.52,z,7)
    for(const x of [6,17]){
      for(let i=-3;i<=3;i++)part(210+s*x+i*.45,.66,x===17?26.5:27,.25,.42,.68,0xb2702c,0,.0)
    }
    for(let j=0;j<3;j++){
      const x=210+s*10.5+j*.73-.73
      part(x,1.42,14.5,.82,.96,.76,0x526131,.5*j,.1,1)
    }
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*25/6
    lamp(x-1.64,2.35,.44,7)
    for(const y of [0,3.1]){
      label(String((y?201:101)+i),210+x-.9,y+1.83,.178,.66,.29,{bg:'#372820',size:165})
      part(210+x-.9,y+1.06,.17,.82,1.11,.045,0x254343)
      part(210+x+.82,y+1.55,.255,1.6,.065,.05,0x573927)
      for(const s of [-1,1])part(210+x+.82+s*.65,y+1.55,.23,.21,1.33,.06,0xa85939)
    }
  }
  // Tile band, coping, shallow rainwater and lane stripes in the old basin.
  for(let i=-12;i<=12;i++)for(const s of [-1,1]){
    part(210+i*.38,.056,10+s*2.6,.365,.075,.34,0xe3cfaa)
    part(210+i*.38,.058,10+s*2.34,.36,.056,.16,i%2?0x257b77:0xbed9c4)
  }
  for(let j=-6;j<=6;j++)for(const s of [-1,1])part(210+s*4.64,.056,10+j*.37,.37,.075,.35,0xe3cfaa)
  const water=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`
    varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time;
    void main(){
      vec2 p=v*vec2(48.,24.);float t=time*.8;
      float wave=sin(p.x+sin(p.y*2.+t))+cos(p.y+sin(p.x*.8-t));
      float edge=min(min(v.x,1.-v.x),min(v.y,1.-v.y));
      float shimmer=pow(abs(wave)*.5,6.);
      vec3 c=mix(vec3(.015,.075,.082),vec3(.023,.32,.29),smoothstep(0.,.2,edge));
      c+=vec3(.17,.28,.25)*shimmer;
      c+=vec3(.35,.18,.045)*pow(.5+.5*cos(p.x*.65+wave*.3),12.)*v.y;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`})
  plane(0,.045,10,9,5,water)
  // The vacancy blade faces the highway above the east wing.
  const blade=label('VACANCY',225.9,7.5,13.62,6.5,1.38,{bg:'#4b0c11',color:'#ff6345',size:158})
  blade.material.emissive.setHex(0xffffff)
  blade.material.emissiveIntensity=2
  for(const u of [223.4,228.4])part(u,6.67,13.51,.11,1.92,.12,0x37231d)
  const red=spill.clone()
  red.color.setHex(ink.red)
  plane(16,.057,14.5,9,5,red)
  const wet=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0xc9dcff,blending:T.AdditiveBlending})
  for(const x of [-17,-6,6,17])for(let j=0;j<6;j++)
    plane(x+Math.sin(j*13)*.43,.055,28+j*.61,1.6+j*.22,.22+j*.08,wet)
  const lights=[[-6,2,2],[6,2,2],[-6,4,27],[6,4,27]].map(([x,y,z])=>{
    const l=new T.PointLight(ink.amber,0,14,1.65)
    l.position.set(x,y,z);group.add(l);return l
  })
  return {kit,update(t,night,rain,low,player){
    const near=root.position.x!==0||Math.abs(player.x-210)<72&&Math.abs(player.z-18)<68
    group.visible=near
    if(!near)return
    water.uniforms.time.value=t
    red.opacity=night*.38
    wet.opacity=rain*.22
    lot.roughness=.88-rain*.69
    spill.opacity=.04+night*.29
    halo.opacity=.2+night*.5
    lights.forEach((l,i)=>{l.intensity=night*(i>=2?40:24);l.visible=!low})
  }}
}
