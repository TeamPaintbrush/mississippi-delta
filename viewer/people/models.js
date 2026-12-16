import {fabric} from './clothing.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const skinColors=[['bd8060','d19878','965c47'],['774632','945742','533125'],['a36645','b98259','764534']]
const skinKeys=[['b67857','c88c69','925840'],['c1876b','d79979','a26050']]
const hairKeys=['2c201c','432d22','614333','664536','19161b','2b2123','4e3531']

// The GLBs combine clothing and anatomy by material. Keep triangles by joint
// on a separate geometry so no uniform insignia or equipment carries over.
export function prepare(scene){
  scene.traverse(node=>{
    if(!node.isSkinnedMesh)return
    const g=node.geometry,indices=[]
    const joints=g.attributes.skinIndex
    const name=node.material.name
    for(let k=0;k<g.index.count;k+=3){
      const v=g.index.getX(k)
      const bone=node.skeleton.bones[joints.getX(v)].name
      if(/^(DutyProp|Spark|Torch|Spine)$/.test(bone))continue
      if(bone==='Pelvis'&&!['353833','302e33'].includes(name))continue
      if(/^Arm/.test(bone)&&!['555744','73725a','202532','c5b9a4'].includes(name))continue
      indices.push(v,g.index.getX(k+1),g.index.getX(k+2))
    }
    node.geometry=g.clone()
    node.geometry.setIndex(indices)
    node.visible=indices.length>0
  })
}

export function dress(template,c){
  const model=clone(template)
  model.scale.set(c.width,c.height,(c.width+c.height)/2)
  const skin=skinColors[c.tone]
  model.traverse(node=>{
    if(!node.isSkinnedMesh||!node.visible)return
    node.material=node.material.clone()
    // Vary jaw width and cheek height without scaling the shared skeleton.
    const src=node.geometry, pos=src.attributes.position
    const face=node.skeleton.bones.findIndex(b=>b.name==='Head')
    if(src.index.array.some(v=>src.attributes.skinIndex.getX(v)===face)){
      const geometry=src.clone(),points=geometry.attributes.position
      for(let i=0;i<points.count;i++){
        if(src.attributes.skinIndex.getX(i)!==face)continue
        const y=pos.getY(i),z=pos.getZ(i)
        const lower=1-T.MathUtils.smoothstep(y,1.54,1.7)
        const cheek=Math.exp(-((y-1.65)**2)/.0018)
        const nose=Math.exp(-((y-1.635)**2)/.00055)*Math.max(0,1-Math.abs(pos.getX(i))/.024)
        const profile=(c.index*7%11-5)/5
        points.setZ(i,z+Math.max(0,z/.11)*(.011*profile*nose+.006*lower))
        points.setX(i,pos.getX(i)*(1+(c.index%5-2)*.065*lower+.065*profile*cheek))
        points.setY(i,pos.getY(i)+lower*(c.index%3-1)*.008)
      }
      geometry.computeVertexNormals()
      node.geometry=geometry
    }
    const key=node.material.name
    const tone=skinKeys[c.base].indexOf(key)
    if(tone>=0)node.material.color.set('#'+skin[tone])
    if(hairKeys.includes(key))node.material.color.set('#'+c.hair).multiplyScalar(key==='432d22'?1.3:1)
    if(['555744','73725a','202532','c5b9a4'].includes(key))node.material.color.set('#'+c.shirt)
    if(['353833','302e33'].includes(key))node.material.color.set('#'+c.pants)
  })
  const body=model.getObjectByName('Spine'),head=model.getObjectByName('Head')
  const add=(parent,geo,color,x,y,z)=>{
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#'+color,map:[c.accent,c.shirt,c.pants].includes(color)?fabric:null,roughness:.88,flatShading:true}))
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const box=(parent,color,x,y,z,w,h,d)=>add(parent,new RoundedBoxGeometry(w,h,d,1,.008),color,x,y,z)
  const oval=(parent,color,x,y,z,w,h,d)=>{
    const mesh=add(parent,new T.SphereGeometry(1,16,10),color,x,y,z)
    mesh.scale.set(w,h,d)
    return mesh
  }
  const {look,shirt,accent}=c
  const black='252623',cream='ddd1ae'
  oval(body,skin[0],0,.467,0,.067,.111,.071)
  const build=[.95,1.08,1.02,1,.92,1.12][c.index%6]
  function layer(color,rings,cloth=false){
    const points=rings.map(([y,r])=>new T.Vector2(r,y))
    const mesh=add(body,new T.LatheGeometry(points,16),color,0,0,0)
    if(cloth){
      const p=mesh.geometry.attributes.position
      const colors=[]
      for(let i=0;i<p.count;i++){
        const y=p.getY(i),x=p.getX(i),z=p.getZ(i)
        const waist=Math.exp(-((y-.04)**2)/.012)
        const fold=Math.sin(131*y+12*x+4*z+c.index)*waist
        const size=1+(build-1)*waist+.042*fold
        p.setXYZ(i,x*size,y,z*size)
        const dirt=.16*waist*(1+Math.sin(36*x+19*z+c.index))*.5
        const light=1-dirt+.092*fold
        colors.push(light,light,light-dirt*.35)
      }
      mesh.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      mesh.material.vertexColors=true
      mesh.geometry.computeVertexNormals()
    }
    mesh.scale.z=.71
    mesh.material.side=T.DoubleSide
  }
  layer(shirt,[[-.078,0],[-.078,.176],[-.035,.196],[-.015,.19],[.003,.191],[.018,.18],[.032,.181],[.048,.179],[.065,.176],[.09,.175],[.13,.183],[.27,.218],[.38,.225],[.407,.188],[.45,.075],[.45,0]],true)
  layer('49382c',[[-.095,.196],[-.055,.201]])
  box(body,'b49662',0,-.075,.144,.064,.034,.012)
  const vest=['vest','float','rescue'].includes(look)
  if(vest){
    layer(accent,[[-.02,.213],[.12,.216],[.32,.247],[.395,.23],[.43,.14],[.44,.088]])
    for(const y of [.09,.22])layer(look==='rescue'?cream:black,[[y,.221+y*.14],[y+.027,.226+y*.14]])
  }
  box(body,vest?black:shirt,0,.184,vest?.174:.151,.017,.337,.014)
  for(let i=0;i<4;i++)oval(body,cream,0,.06+i*.084,vest?.184:.164,.005,.005,.004)
  for(const side of [-1,1]){
    box(body,vest?accent:shirt,side*.101,.246,.14,.105,.086,.022).rotation.y=side*.31
    box(body,vest?black:shirt,side*.101,.278,.152,.108,.021,.013).rotation.y=side*.31
  }
  if(['apron','work','waders'].includes(look)){
    box(body,accent,0,.125,.163,.293,.38,.025)
    box(body,accent,0,.056,.185,.186,.1,.023)
    for(const s of [-1,1]){
      box(body,accent,s*.109,.367,.119,.046,.195,.044).rotation.x=-.55
      box(body,'b69760',s*.109,.29,.18,.038,.026,.014)
    }
    if(look==='apron')box(body,accent,0,-.16,.17,.35,.28,.026)
  }
  if(['cap','work','rescue','brim','waders','sheriff','float'].includes(look)){
    oval(head,accent,0,.265,0,.125,.091,.136)
    if(['brim','waders','sheriff'].includes(look)){
      oval(head,accent,0,.236,0,.215,.019,.215)
      add(head,new T.CylinderGeometry(.11,.13,.033,16),black,0,.26,0)
    }else if(look!=='float')oval(head,accent,0,.224,.111,.107,.012,.096)
    else add(head,new T.CylinderGeometry(.129,.126,.048,16),accent,0,.222,0)
  }
  if(look==='sheriff')oval(body,'e8b45c',.093,.314,.153,.035,.04,.009)
  if(['clerk','shades'].includes(look)){
    for(const s of [-1,1]){
      box(head,black,s*.046,.14,.105,.077,.044,.012)
      if(look==='clerk')box(head,'998576',s*.046,.14,.112,.064,.032,.004)
    }
    box(head,black,0,.147,.112,.026,.009,.008)
    if(look==='clerk')box(body,cream,.107,.228,.167,.063,.088,.008)
  }
  if(look==='bag'){
    box(body,'503729',0,.205,.173,.043,.582,.019).rotation.z=-.61
    box(body,accent,-.149,-.04,.174,.205,.178,.096)
    box(body,'802e24',-.149,.006,.224,.199,.056,.014)
  }
  if(['bag','apron','vest','clerk','shades'].includes(look)){
    if(c.index%3===0){
      for(let j=-3;j<=3;j++)oval(head,c.hair,j*.028,.25+.03*Math.cos(j*.5),-.02,.038,.054,.104)
    }else if(c.index%3===1){
      oval(head,c.hair,0,.12,-.136,.079,.145,.058)
    }else{
      for(const side of [-1,1])oval(head,c.hair,side*.089,.17,-.054,.035,.116,.061)
    }
  }
  return model
}
