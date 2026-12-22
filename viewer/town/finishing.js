import {fuelStop,storeStock} from './retail.js'
import * as T from 'three'

// Shared tiling grain in metres keeps long roofs and short planks at the same scale.
export function weathered(solid,water,mud){
  let seed=342
  const pixels=new Uint8Array(256*256)
  for(let i=0;i<pixels.length;i++)pixels[i]=(seed=seed*16807%2147483647)%256
  const grain=new T.DataTexture(pixels,256,256,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=grain.needsUpdate=true
  const time={value:0},wet={value:0}
  function finish(material,code){
    material.customProgramCacheKey=()=>code
    material.onBeforeCompile=shader=>{
      shader.uniforms.deltaGrain={value:grain}
      shader.uniforms.deltaTime=time
      shader.uniforms.rainAmount=wet
      shader.vertexShader='varying vec3 vTown;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vTown=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`)
      shader.fragmentShader='varying vec3 vTown; uniform sampler2D deltaGrain; uniform float deltaTime; uniform float rainAmount;\n'+
        shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)
    }
  }
  finish(solid,`
    vec2 uvTown=vTown.xz+vTown.y*vec2(.37,1.);
    float grit=texture2D(deltaGrain,uvTown*.13).r;
    float stains=texture2D(deltaGrain,uvTown*.009).r;
    float shade=texture2D(deltaGrain,uvTown*.0009).r;
    diffuseColor.rgb*=.54+.37*grit+.38*stains+.25*shade;
    if(vTown.y<.01) diffuseColor.rgb*=mix(vec3(.55,.51,.38),vec3(1.23,1.12,.91),stains);
    if((vTown.x>265. || vTown.z>400.) && vTown.y>.016 && vTown.y<.032){
      diffuseColor.rgb*=1.-rainAmount*(.18+.36*stains);
    }
  `)
  const finishStreet=solid.onBeforeCompile
  solid.onBeforeCompile=shader=>{
    finishStreet(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if((vTown.x>265. || vTown.z>400.) && vTown.y>.016 && vTown.y<.032)
        roughnessFactor=mix(roughnessFactor,.14,rainAmount);
    `)
  }
  water.transparent=false
  finish(water,`
    vec2 ripple=vTown.xz*vec2(.011,.078);
    float flow=texture2D(deltaGrain,ripple+deltaTime*vec2(.008,.015)).r;
    float light=texture2D(deltaGrain,ripple*.43-deltaTime*vec2(.006,.021)).r;
    diffuseColor.rgb=mix(vec3(.024,.061,.05),vec3(.129,.236,.23),flow*light);
    if(rainAmount>.01){
      vec2 cell=vTown.xz*1.27;
      float seed=texture2D(deltaGrain,(floor(cell)+.5)/256.).r;
      float phase=fract(seed*12.+deltaTime*(1.+seed));
      float d=length(fract(cell)-.5-.28*vec2(seed-.5,fract(seed*7.)-.5));
      float ring=1.-smoothstep(.008,.044,abs(d-phase*.35));
      diffuseColor.rgb+=vec3(.23,.25,.21)*rainAmount*ring*(1.-phase);
    }
    diffuseColor.rgb+=vec3(.62,.51,.32)*smoothstep(.67,.94,flow*light);
  `)
  // Vary rut width and depth along the road using the same grain as the banks.
  mud.onBeforeCompile=shader=>{
    shader.uniforms.grainMap={value:grain}
    shader.uniforms.rainAmount=wet
    shader.vertexShader='attribute float trackOffset; varying vec3 soil;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        soil=vec3(position.xz,trackOffset);`)
    shader.fragmentShader='varying vec3 soil; uniform sampler2D grainMap; uniform float rainAmount;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float gravel=texture2D(grainMap,soil.xy*.051).r;
        float clay=texture2D(grainMap,soil.xy*.006).r;
        float wear=texture2D(grainMap,soil.xy*.0019).r;
        float lateral=abs(soil.z+.21*(clay-.5)+.11*(gravel-.5));
        float rut=1.-smoothstep(.06,.18+.33*clay,abs(lateral-.86));
        float edge=smoothstep(1.47,2.62,lateral+.56*(wear-.5));
        vec3 dirt=mix(vec3(.127,.076,.041),vec3(.37,.255,.137),clay);
        dirt=mix(dirt,vec3(.122,.128,.042),edge);
        dirt*=.56+.44*gravel+.38*wear;
        dirt*=1.-rut*smoothstep(.18,.74,wear)*.58;
        float puddle=smoothstep(.69,.79,wear+.31*clay+.16*rainAmount)*rut;
        diffuseColor.rgb=mix(dirt*(1.-rainAmount*(.22+.18*rut)),vec3(.063,.06,.042),puddle);`)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor-rainAmount*(.24+.43*rut),.13,puddle);`)
  }
  return (t,rain=0)=>{time.value=t;wet.value=rain}
}

export function frontage(part,lit,label,obstacles,sites,lot,i,place){
  const [area,x,z,w,d,name]=lot
  const shed=area==='Industrial district',shop=area==='Downtown',old=area==='Forgotten streets'
  const front=shed?(z< -76?1:-1):z<0?1:-1
  const h=shed?6:shop?4.7:3.4,face=z+front*d/2
  const wall=shed?[0x89765d,0x9d9984,0x74665c][i%3]:shop?[0xa06448,0x7c5146,0x567270][i%3]:old?0x756657:[0xc0af91,0x637873,0x99896a,0x859899][i%4]
  const roof=[0x464845,0x774d3c,0x515958][i%3],trim=old?0x948066:0xe0d0af
  const at=(u,y,v,a,b,c,color)=>part(x+u,y,face+front*v,a,b,c,color)
  const inspect=(u,v,title,text)=>sites.push({x:x+u,z:face+front*v,title,text})
  obstacles.push({x,z,w,d,height:h+1,material:shed?'metal':'wood'})
  part(x,h/2,z,w,h,d,wall)
  part(x,.19,z,w+.2,.4,d+.2,0x554d44)
  if(shop){
    place?.('Condenser',x+1.8,h+.16,z,1,1,1,front===1?0:Math.PI)
    part(x,h,z,w+.4,.3,d+.4,roof)
    at(0,h+.3,0,w,.85,.36,wall)
    at(0,h+.76,0,w+.32,.14,.52,trim)
    part(x-2,h+.54,z,1.8,.84,1.5,0x777b73)
    for(let j=0;j<6;j++)part(x-2,h+.99,z-.5+j*.2,1.56,.07,.07,0x393d39)
    at(0,.04,1.7,w+.45,.17,3.4,0x978f7d)
  }else{
    const pitch=shed?.16:.29
    const rise=d/4*Math.tan(pitch)
    for(const side of [-1,1]){
      place?.('Tin',x,h+rise+.16,z+side*d/4,(w+.7)/10,1,(d/2/Math.cos(pitch)+.55)/4,0,side*pitch,roof)
      part(x,h+rise,z+side*d/4,w+.7,.2,d/2/Math.cos(pitch)+.55,roof,0,side*pitch)
      for(let j=-w/2;j<=w/2;j+=.82)
        part(x+j,h+rise+.11,z+side*d/4,.042,.052,d/2/Math.cos(pitch)+.54,0x353731,0,side*pitch)
      for(let j=1;j<8;j++)part(x,h+rise*j/8,z+side*(7.5-j)*d/16,w,rise*j/4,d/8+.01,wall)
    }
    part(x,h+2*rise+.12,z,w+.8,.19,.27,0x494237)
    if(!shed&&i%3!==1){
      part(x+w*.31,h+1,z-.7,.82,2.8,.78,0x814b37)
      part(x+w*.31,h+2.42,z-.7,.96,.18,.94,trim)
    }
  }
  for(const side of [-1,1]){
    for(const dx of [-w*.31,w*.31]){
      const size=name==='Gas station'?3.13:shop?2.76:shed?3.6:1.46
      const y=shed?4.55:1.77,wh=shed?1:1.52
      const pane=(v,a,b,c,color)=>part(x+dx,y,z+side*(d/2+v),a,b,c,color)
      pane(.04,size+.21,wh+.22,.16,trim)
      const glow=!old&&(shop||name==='Gas station'||i%3!==0)
      if(glow)lit(x+dx,y,z+side*(d/2+.16),size,wh,.08)
      else pane(.16,size,wh,.08,0x293532)
      for(const u of shed?[-1,0,1]:[0])part(x+dx+u,y,z+side*(d/2+.23),.07,wh,.08,0x43392e)
      pane(.23,size,.07,.08,0x43392e)
      if(old&&i%2===0)for(const off of [-.35,.35])part(x+dx,y+off,z+side*(d/2+.29),size+.32,.28,.09,0x765238)
    }
    if(!shed&&!shop)for(let j=1;j<13;j++)part(x,h*j/13,z+side*(d/2+.01),w,.028,.038,0x4f4841)
  }
  at(0,1.28,0,shed?5:1.32,shed?4.5:2.65,.24,0x303533)
  const rotation=front===1?0:Math.PI
  if(shed){
    const depth=Math.max(1,Math.abs(face+76)-3.45)
    at(0,-.024,depth/2,12,.07,depth,0x817c70)
    for(const side of [-1,1])at(side*3.3,.018,depth/2,.11,.01,depth,0xd6b457)
    for(let j=0;j<15;j++)at(0,.15+j*.22,.14,4.91,.19,.1,0x636965)
    for(const side of [-1,1]){
      at(side*2.65,1.8,.14,.2,3.6,.3,0x332f2a)
      at(side*2.91,.58,.76,.19,1.16,.19,0xe9aa38)
      at(side*2.91,.85,.76,.21,.16,.21,0x292925)
    }
    for(let u=-w/2;u<=w/2;u+=.65)at(u,2.96,.036,.065,5.92,.086,0x645f56)
    const n=i-19
    label(['YAZOO COTTON','DELTA FREIGHT','COUNTY SUPPLY','RIVER COLD STORAGE'][i%4]+'   /   '+n,x,4.67,face+front*.22,6.5,1.22,{rotation})
    at(0,3.76,.74,6,.13,1.68,roof)
    const u=i%2?5:-5
    for(let layer=0;layer<1+i%2;layer++){
      const y=.63+layer*1.19
      place?.('Freight',x+u,y-.58,face+front,1,1,1,rotation)
      if(!place)at(u,y,1,1.68,1.16,1.43,0x9c7449)
      if(!place)for(const a of [-.65,.65])at(u+a,y,1.75,.12,1.14,.1,0x4e4235)
      if(!place)for(const a of [-.45,.45])at(u,y+a,1.75,1.7,.1,.1,0xc9a36b)
    }
    obstacles.push({x:x+u,z:face+front,w:1.7,d:1.6,height:1.2})
    if(n===11)inspect(u,2.25,'County Supply · torn manifest','Friday / flood relief. The carbon copy lists twenty crates. Someone tore the destination off the bottom.')
    return
  }
  at(0,1.82,.14,.95,1,.08,0x526162)
  at(.47,1.05,.21,.09,.12,.11,0xcfab6b)
  const canvas=[0x743c33,0x29564c,0x273f50][i%3]
  place?.('Tin',x,3.03,face+front*.86,w*.086,1,.5,rotation,.16,shop?canvas:roof)
  part(x,2.93,face+front*.86,w*.86,.14,2,shop?canvas:roof,0,front*.16)
  for(const s of [-1,1])at(s*w*.4,1.37,1.6,.14,2.75,.14,trim)
  if(name==='Gas station'){
    fuelStop(part,lit,label,obstacles,place,x,z,face)
  }else if(shop){
    const shops=['DELTA FEED','RIVER BANK','LARK PHARMACY','POST OFFICE','HARDWARE','LAUNDRY','BARBER','RECORDS','MARKET','BAKERY','CAFÉ','PRINT SHOP']
    for(let j=-9;j<=9;j++)at(j*w*.044,2.67,1.8,w*.044,.31,.08,j%2?canvas:trim)
    label(shops[i-8]??name,x,3.95,face+front*.2,w*.84,1.16,{rotation})
    if(shops[i-8]==='MARKET'){
      storeStock(place,label,obstacles,x,face,front,.13,2.32)
      return
    }
    // Newspaper boxes, window displays and an assortment of curbside stock.
    const side=i%2?1:-1
    at(side*3.1,.59,1.24,.68,1.18,.58,i%2?0x275662:0x8e3329)
    at(side*3.1,.82,1.55,.55,.5,.06,0xd8ceb2)
    for(let j=0;j<3;j++)at(side*3.1,.95-j*.11,1.59,.44,.04,.025,0x544134)
    for(let j=0;j<3;j++){
      at(-side*(2+j*.71),.38,.69,.68,.52,.65,0x805235)
      at(-side*(2+j*.71),.68,.69,.56,.22,.55,[0x847638,0xad5d30,0x7c3829][j])
    }
    if(i===11)inspect(1,2,'Post office · mail slot','A rain-softened notice asks drivers to leave undelivered parcels at the diner before the evening storm.')
  }else{
    at(0,.05,1,w*.83,.23,2.05,0x82664c)
    for(const side of [-1,1]){
      at(side*w*.26,.92,1.76,w*.28,.1,.12,trim)
      for(let j=0;j<6;j++)at(side*w*(.13+j*.05),.55,1.76,.07,.78,.07,trim)
    }
    if(name==='Motel')label(name.toUpperCase(),x,3.44,face+front*.16,w*.62,.75,{rotation})
  }
}
