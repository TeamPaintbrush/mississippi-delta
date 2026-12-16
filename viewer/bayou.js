import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Keep the landscape consistent when reviewing different animations.
export function bayou(scene, grip) {
  let seed=125
  function random(){
    seed=seed*16807%2147483647
    return seed/2147483647
  }
  const marsh=new T.Group()
  scene.add(marsh)
  const pieces=[]
  function place(geometry,color,x,y,z,tilt=0,yaw=0){
    geometry.rotateZ(tilt).rotateY(yaw).translate(x,y,z)
    const tint=new T.Color(color).multiplyScalar(.6+.55*random())
    const colors=new Float32Array(geometry.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
    geometry.setAttribute('color',new T.BufferAttribute(colors,3))
    pieces.push(geometry.index?geometry.toNonIndexed():geometry)
  }
  function stem(x,z,y,h,base,top,color,tilt=0,yaw=0){
    place(new T.CylinderGeometry(top,base,h,7),color,x,y+h/2,z,tilt,yaw)
  }
  // Cypress boardwalk and weathered pilings
  for(let i=-20;i<=48;i++){
    const z=i*.24
    place(new T.BoxGeometry(1.94+random()*.1,.115,.231),0x81634b,0,-.059,z,0,(random()-.5)*.006)
    for(const s of [-1,1]){
      if(i%7===0){
        const h=.96+random()*.4
        stem(s*.96,z,-.55,h,.09,.076,0x584335)
        stem(s*.96,z,h-.62,.04,.081,.081,0xc39863)
      }
      place(new T.BoxGeometry(.024,.004,.024),0x342c23,s*.8,0,z)
    }
  }
  for(let i=0;i<140;i++){
    const x=random()*32-16,z=random()*32-12
    if(Math.abs(x)<2.4||Math.hypot(x,z)<5.5)continue
    const r=.12+random()*.42
    stem(x,z,-.55,1.6,r*2,r,0x453d35)
    stem(x,z,1,9,r,r*.44,0x403a32,(random()-.5)*.06)
    for(let j=0;j<4;j++){
      const dx=random()*3-1.5,y=3+random()*3
      stem(x+dx/2,z,y,2,.15,.06,0x403732,-dx*.6)
      place(new T.IcosahedronGeometry(1,0).scale(2.4,1,2),0x253e32,x+dx,y+1,z)
      for(let k=0;k<6;k++){
        const l=.3+random()*2.6
        stem(x+dx+random()-.5,z+random()-.5,y+.8-l,l,.012,.09,0x465444)
      }
    }
  }
  for(let i=0;i<115;i++){
    const x=(random()<.5?-1:1)*(1.4+random()*6),z=random()*17-6
    if(Math.hypot(x,z)<3.5)continue
    for(let j=0;j<12;j++){
      const h=.45+random()*.96
      stem(x+random()*.35,z+random()*.35,-.32,h,.027,.002,0x758249,random()*.42,random()*6.28)
    }
  }
  const wood=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.76}))
  wood.castShadow=wood.receiveShadow=true
  marsh.add(wood)
  const waterGeo=new T.PlaneGeometry(42,42,220,220)
  const pos=waterGeo.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,.035*random()+.02*Math.sin(pos.getX(i)*4+pos.getY(i)*11))
  waterGeo.computeVertexNormals()
  const water=new T.Mesh(waterGeo,new T.MeshPhongMaterial({color:0x183844,specular:0xc1eaff,shininess:64,flatShading:true}))
  water.rotation.x=-Math.PI/2
  water.position.y=-.26
  water.receiveShadow=true
  marsh.add(water)
  const flies=new T.BufferGeometry()
  const dots=[]
  for(let i=0;i<230;i++)dots.push(random()*22-11,random()*2.5,random()*20-6)
  flies.setAttribute('position',new T.Float32BufferAttribute(dots,3))
  marsh.add(new T.Points(flies,new T.PointsMaterial({color:0xffda78,size:.023})))

  const light=new T.SpotLight(0xffedbe,39,12,.31,.63,1.65)
  light.castShadow=true
  light.shadow.mapSize.set(512,512)
  light.shadow.camera.near=.035
  light.shadow.normalBias=.014
  light.position.y=.163
  light.target.position.y=1
  const lens=new T.Mesh(new T.SphereGeometry(.03),new T.MeshBasicMaterial({color:0xfff3c9}))
  lens.position.y=.155
  // Fade the mist away from the center line and lens.
  const haze=new T.Mesh(new T.ConeGeometry(1.35,5,40,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color()}},
    vertexShader:`varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        fade=uv.y*uv.y*abs(dot(normalize(normalMatrix*normal), normalize(p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform vec3 tint; varying float fade;void main(){gl_FragColor=vec4(tint,.135*fade);}`
  }))
  haze.rotation.z=Math.PI
  haze.position.y=2.66
  grip.add(light,light.target,lens,haze)
  const fog=new T.FogExp2(0x20374a,.102)
  return (night,on,cool)=>{
    light.color.setHex(cool?0xc4dfff:0xffedbe)
    lens.material.color.setHex(cool?0xe3f2ff:0xfff3c9)
    haze.material.uniforms.tint.value.setHex(cool?0xc4dfff:0xffedbe)
    marsh.visible=night
    scene.background=night?fog.color:null
    scene.fog=night?fog:null
    light.visible=lens.visible=haze.visible=on
  }
}
