import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// The parcel builders own dimensions, access and collision. Instance the
// Blender meshes by block so distant neighbourhoods can be culled together.
export function buildingKit(root){
  const blocks=new Map(),transform=new T.Object3D()
  function place(name,x,y,z,w=1,h=1,d=1,angle=0,pitch=0,tint=0xffffff){
    const u=Math.floor(x/32),v=Math.floor(z/32),key=[name,u,v].join('/')
    if(!blocks.has(key))blocks.set(key,{name,items:[],x:u*32+16,z:v*32+16})
    transform.position.set(x,y,z)
    transform.scale.set(w,h,d)
    transform.rotation.set(pitch,angle,0,'YXZ')
    transform.updateMatrix()
    blocks.get(key).items.push([transform.matrix.clone(),new T.Color(tint)])
  }
  async function load(){
    const {scene}=await new GLTFLoader().loadAsync('./delta-kit.glb')
    const material=new T.MeshLambertMaterial({vertexColors:true})
    for(const block of blocks.values()){
      const {name,items}=block
      const mesh=new T.InstancedMesh(scene.getObjectByName(name).geometry,material,items.length)
      mesh.name=name
      items.forEach(([matrix,color],i)=>{
        mesh.setMatrixAt(i,matrix)
        mesh.setColorAt(i,color)
      })
      mesh.receiveShadow=true
      mesh.castShadow=['Dormer','Condenser','Flue','Gallery','Rafters','Pump','SingleWide','VineScreen','Dispenser','IceBox','Returns','CountyCrest','EntryPier','IntakeDoor'].includes(name)
      root.add(mesh)
      block.mesh=mesh
      block.items=null
    }
  }
  function update(player){
    const x=player.x-root.position.x,z=player.z-root.position.z
    for(const block of blocks.values()){
      if(block.mesh)block.mesh.visible=block.name==='SingleWide'||(Math.abs(x-block.x)<64&&Math.abs(z-block.z)<64)
    }
  }
  return {place,load,update}
}
