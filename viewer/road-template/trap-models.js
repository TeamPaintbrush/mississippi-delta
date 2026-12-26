import * as T from 'three'

// Small pools reused on retries and across scenes.
export function trapModels(group){
  const oil=new T.MeshBasicMaterial({color:0x151327,transparent:true,opacity:.83,depthWrite:false})
  const metal=new T.MeshStandardMaterial({color:0xd06b30,metalness:.4,roughness:.45})
  const shards=new T.MeshStandardMaterial({color:0xb6dada,emissive:0x34484a,flatShading:true})
  const pools={alarm:[],glass:[],oil:[]}
  function make(kind){
    const root=new T.Group()
    group.add(root)
    function part(geo,mat,x,y,z){
      const m=new T.Mesh(geo,mat)
      m.position.set(x,y,z)
      root.add(m)
      return m
    }
    if(kind==='alarm'){
      part(new T.BoxGeometry(2.45,.035,.035),metal,0,.19,0)
      for(const x of [-1.2,1.2])part(new T.CylinderGeometry(.08,.1,.46,6),metal,x,.23,0)
      for(const x of [-.3,0,.3])part(new T.CylinderGeometry(.065,.065,.16,8),metal,x,.12,0).rotation.z=x
    }else if(kind==='oil'){
      const patch=part(new T.CircleGeometry(1.25,13),oil,0,.065,0)
      patch.rotation.x=-Math.PI/2
      patch.scale.y=.82
    }else{
      for(let i=0;i<14;i++){
        const m=part(new T.TetrahedronGeometry(.18),shards,Math.sin(i*4)*i/13,.08,Math.cos(i*4)*i/13)
        m.scale.set(.6,.32,1);m.rotation.y=i
      }
    }
    return root
  }
  return traps=>{
    const used={alarm:0,glass:0,oil:0}
    for(const {kind,x,y,z,spent} of traps){
      if(spent)continue
      const pool=pools[kind],i=used[kind]++
      const model=pool[i]??=make(kind)
      model.visible=true
      model.position.set(x,y,z)
    }
    for(const kind in pools)for(let i=used[kind];i<pools[kind].length;i++)pools[kind][i].visible=false
  }
}
