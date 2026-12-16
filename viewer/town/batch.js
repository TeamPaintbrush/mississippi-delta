import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// At the street camera distance, millimetre-scale surface detail is subpixel.
// Only collapse vertices within one material and one rigid joint.
export function streetGeometry(parts,cell){
  const positions=[],normals=[],colors=[],joints=[],weights=[],indices=[]
  for(const part of parts){
    const g=part.geometry
    const {position,normal,skinIndex,skinWeight}=g.attributes
    const map=new Map()
    const local=[]
    function vertex(i){
      if(local[i]!==undefined)return local[i]
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      const rigid=skinWeight.getX(i)===1
      const key=rigid?[skinIndex.getX(i),Math.round(x/cell),Math.round(y/cell),Math.round(z/cell)].join(','):null
      let id=map.get(key)
      if(id===undefined){
        id=positions.length/3
        if(rigid)map.set(key,id)
        positions.push(x,y,z)
        normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
        part.material.color.toArray(colors,id*3)
        for(let j=0;j<4;j++){
          joints.push(skinIndex.getComponent(i,j))
          weights.push(skinWeight.getComponent(i,j))
        }
      }
      local[i]=id
      return id
    }
    const src=g.index.array
    for(let k=0;k<src.length;k+=3){
      const a=vertex(src[k]),b=vertex(src[k+1]),c=vertex(src[k+2])
      if(a!==b&&b!==c&&a!==c)indices.push(a,b,c)
    }
  }
  const geometry=new T.BufferGeometry()
  for(const [name,data] of Object.entries({position:positions,normal:normals,color:colors,skinWeight:weights})){
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,name==='skinWeight'?4:3))
  }
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geometry.setIndex(indices)
  return geometry
}

// Flatten rigid parts in their common parent's space. Keep textured materials
// separate so fabric, lettering, and illuminated panes retain their maps.
export function batchRigid(parent){
  const parts=parent.children.filter(n=>n.isMesh&&!n.isSkinnedMesh&&n.visible&&!n.material.map&&!n.material.transparent&&!n.material.emissive?.getHex())
  if(parts.length<2)return
  const geometries=parts.map(part=>{
    part.updateMatrix()
    const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()
    g.applyMatrix4(part.matrix)
    g.deleteAttribute('uv')
    const color=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<color.length;i+=3)part.material.color.toArray(color,i)
    g.setAttribute('color',new T.BufferAttribute(color,3))
    return g
  })
  const mesh=new T.Mesh(mergeGeometries(geometries),new T.MeshLambertMaterial({vertexColors:true,side:parts.some(p=>p.material.side===T.DoubleSide)?T.DoubleSide:T.FrontSide}))
  mesh.castShadow=parts.some(p=>p.castShadow)
  mesh.receiveShadow=true
  parent.remove(...parts)
  parent.add(mesh)
}

export function optimizeActor(model,lead=false){
  const parts=[],parents=[]
  model.traverse(node=>{
    if(node.isSkinnedMesh&&node.visible)parts.push(node)
    if(node.isBone)parents.push(node)
  })
  const [main,...rest]=parts
  main.geometry=streetGeometry(parts,lead ? .009 : .015)
  main.material=new T.MeshLambertMaterial({vertexColors:true})
  // Local edge lighting keeps the playable silhouette readable without
  // adding a dynamic light to every material on the block.
  if(lead){
    main.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        outgoingLight += diffuseColor.rgb * vec3(0.16,0.17,0.19)
          + vec3(0.21,0.155,0.085) * edge * edge;
        #include <opaque_fragment>`)
    }
  }
  // Animated limbs can leave their initial bounds. Residents are already
  // distance culled and the player stays near the camera.
  main.frustumCulled=false
  for(const part of rest)part.removeFromParent()
  for(const parent of parents)batchRigid(parent)
}
