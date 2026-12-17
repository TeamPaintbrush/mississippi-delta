import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Display meshes in local side elevation. No firing or mechanical components.
export function equipment(type){
  const group=new T.Group()
  group.name=type
  const iron=0x383a3c,edge=0x575a59,black=0x212122,wood=0x805036
  function part(x,y,w,h,d,color,angle=0){
    const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,1,.003),new T.MeshStandardMaterial({color,roughness:.78,metalness:color===wood?0:.27}))
    mesh.position.set(x,y,0)
    mesh.rotation.z=angle
    group.add(mesh)
    return mesh
  }
  const pistol=type.includes('pistol'),revolver=type==='Revolver'
  if(pistol||revolver){
    const length=type==='Compact pistol'?.16:revolver?.245:.202
    part(0,0,length,revolver?.025:.038,.031,revolver?edge:iron)
    part(-length*.32,-.068,.046,.108,.034,black,-.26)
    const handle=part(-length*.32,-.075,.042,.088,.039,revolver?wood:iron,-.26)
    part(handle.position.x-.012,-.119,.048,.011,.039,black,-.16)
    for(const y of [-.1,-.048])part(handle.position.x+(y+.075)*.26,y,.006,.006,.041,edge)
    for(let i=-3;i<=3;i++)part(handle.position.x+i*.002,-.075+i*.007,.032,.0015,.040,revolver?0x55311f:black,-.26)
    part(-.02,-.026,.097,.028,.03,iron)
    if(revolver){
      part(-.068,-.007,.079,.061,.038,iron)
      part(-.108,.025,.027,.015,.017,iron,-.63)
      part(.051,-.016,.13,.014,.02,iron)
      const drum=new T.Mesh(new T.CylinderGeometry(.029,.029,.065,16),new T.MeshStandardMaterial({color:0x6c6c67,roughness:.63,flatShading:true}))
      drum.rotation.z=Math.PI/2
      drum.position.set(-.038,-.004,0)
      group.add(drum)
      for(const y of [-.021,-.005,.012])part(-.03,y,.043,.006,y===-.005?.059:.049,iron)
    }
    else for(let i=0;i<5;i++)part(-length*.45+i*.007,0,.003,.027,.033,edge,-.14)
    part(.005,-.053,.006,.037,.009,iron)
    part(-.019,-.071,.05,.006,.009,iron)
    part(-.025,-.05,.007,.024,.008,edge,-.36)
    part(-.044,-.059,.006,.026,.009,iron)
    part(length*.43,.021,.012,.01,.008,black)
  }else{
    const pump=type==='Pump shotgun',short=type==='Carbine'
    const stock=short?black:wood
    part(-.332,-.047,.283,.091,.05,stock,.14)
    part(-.47,-.066,.019,.105,.055,black)
    part(-.182,-.02,.116,.061,.044,stock,.31)
    part(-.044,0,.228,.07,.056,iron)
    part(.245,.019,short?.366:.533,.028,.028,iron)
    part(.175,-.019,short?.246:.21,.051,.051,stock)
    if(pump){
      part(.279,-.019,.4,.024,.025,edge)
      for(let i=0;i<8;i++)part(.126+i*.016,-.021,.006,.056,.054,0x553727)
    }else if(short){
      part(-.108,-.08,.04,.127,.035,black,-.32)
      part(.023,-.092,.068,.162,.036,edge,.15)
      for(let i=0;i<9;i++)part(.08+i*.023,-.018,.006,.054,.054,edge)
    }else{
      part(-.04,.078,.244,.028,.03,black)
      part(.066,.078,.066,.046,.045,iron)
      for(const x of [-.111,.014])part(x,.048,.023,.046,.03,edge)
    }
  }
  group.userData.long=!(pistol||revolver)
  return group
}

export function outfit(model,c){
  const body=model.getObjectByName('Spine')
  const prop=equipment(c.gun)
  body.add(prop)
  if(prop.userData.long){
    prop.position.set(0,.208,.219)
    prop.rotation.z=-1.06
  }else{
    prop.position.set(-.175,-.068,.125)
    prop.rotation.z=-1.37
  }
  function trim(x,y,z,w,h,d,color,angle=0){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:'#'+color,roughness:.9}))
    mesh.position.set(x,y,z);mesh.rotation.z=angle;body.add(mesh)
  }
  if(prop.userData.long)trim(0,.213,.19,.035,.574,.012,'483930',-.59)
  else trim(-.16,-.117,.126,.126,.14,.061,'453429')
  if(c.colors){
    const [cloth,base,thread]=c.colors
    const z=['vest','float','work','waders','bag'].includes(c.look)?.197:.17
    trim(.104,.265,z,.084,.069,.013,base)
    for(let i=0;i<=c.gang;i++)trim(.104+(i-c.gang/2)*.017,.265,z+.009,.009,.044,.005,thread,-.27)
    for(const s of [-1,1]){
      trim(s*.119,.369,.117,.168,.044,.037,cloth,s*.21)
      if(c.rank==='Boss'){
        trim(s*.066,.363,.152,.052,.187,.026,base,-s*.52)
        trim(s*.043,.361,.17,.009,.154,.01,thread,-s*.52)
      }
    }
  }
  return prop
}
