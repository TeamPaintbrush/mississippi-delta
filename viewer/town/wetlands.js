import * as T from 'three'

// The three attachment points match the lower forks in art/delta_kit.py.
export function cypress(place,x,z,scale,turn){
  place?.('Cypress',x,0,z,scale,scale,scale,turn,0,x%3>1?0xdee9c7:0xffffff)
  for(let j=0;j<3;j++){
    const angle=j*2*Math.PI/3-turn
    place?.('SpanishMoss',x+2.36*scale*Math.cos(angle),(5.65+.42*j)*scale,
      z+2.36*scale*Math.sin(angle),scale,scale,scale,turn-j*2*Math.PI/3)
  }
}

export function wetlands(root,part,place,water,obstacles,trail){
  let seed=713
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const pools=[]
  function pool(x,z,w,d,angle){
    const m=new T.Object3D()
    m.position.set(x,-.034,z)
    m.rotation.y=angle
    m.scale.set(w,.027,d)
    m.updateMatrix()
    pools.push(m.matrix)
  }
  function rushes(x,z,size){
    place?.('Cattails',x,0,z,size,size*(.73+rand()*.55),size,rand()*6)
  }
  // The creek itself already blocks movement. Keep the two decks clear.
  for(const [x,z,h] of [[-62,68,1.07],[-58,69,.67],[-43,72,.84],[-38,80,.97],
    [43,64,1.06],[46,69,.68],[60,67,.82],[64,73,1.14],[68,76,.67],
    [-142,153,.94],[-151,157,.74],[-187,144,1.1],[-101,155,.88]]){
    cypress(place,x,z,h,rand()*6)
    if(z>120)obstacles.push({x,z,w:1.4*h,d:1.4*h,height:2,material:'wood'})
    for(let j=0;j<6;j++){
      const a=rand()*6.28,r=h*(1+rand()*1.5)
      rushes(x+r*Math.cos(a),z+r*Math.sin(a),.48+rand()*.51)
    }
  }

  // Low muddy banks, dark open water and sedges in the drainage cuts.
  for(const [x,z,angle] of [[-112,143,.12],[-138,149,-.17],[-151,145,.23],[-174,132,.34],
    [-165,170,-.2],[-192,159,-.36],[-144,159,-.14],[-199,144,-.42]]){
    for(let i=-5;i<=5;i++){
      const u=x+i*Math.cos(angle),v=z-i*Math.sin(angle)+Math.sin(i*.8)*.17
      const width=1.45-.03*i*i+rand()*.22
      pool(u,v,1.48,width,angle)
      for(const side of [-1,1]){
        const a=u+side*width*Math.sin(angle),b=v+side*width*Math.cos(angle)
        part(a,-.034,b,1.31,.12+.08*rand(),.48+rand()*.33,0x57492f,angle,0,1)
        if(rand()<.58)rushes(a,b,.42+rand()*.58)
      }
    }
  }

  // Vary the verge with the actual road tangent, including the western bend.
  for(let i=1;i<trail.length;i++){
    const [x,z]=trail[i-1],[a,b]=trail[i]
    const angle=Math.atan2(z-b,a-x),c=Math.cos(angle),s=Math.sin(angle)
    function offset(t,r){return [x+(a-x)*t+s*r,z+(b-z)*t+c*r]}
    for(const side of [-1,1]){
      for(let j=0;j<8;j++){
        const [u,v]=offset(rand(),side*(2.42+rand()*1.38))
        if(side<0&&[-114,-129,-160,-177].some(door=>Math.abs(door-u)<1.48))continue
        part(u,-.037,v,.3+rand()*.63,.075+rand()*.081,.43,rand()<.5?0x5b6231:0x736040,angle,0,1)
        if(rand()<.37)rushes(u,v,.24+rand()*.38)
      }
    }
  }
  // Broken split rails stand away from front walks and the drivable track.
  for(const [x,z,angle] of [[-147,160.8,-.12],[-105,158,.09],[-192,146,-.33],[-162,168,-.2]]){
    for(let j=0;j<5;j++){
      const u=x+2*j*Math.cos(angle),v=z-2*j*Math.sin(angle)
      part(u,.61,v,.17,1.34,.18,0x635039,angle,rand()*.2,0)
      if(j===4||j===2)continue
      const cx=u+Math.cos(angle),cz=v-Math.sin(angle)
      for(const y of [.47,.99])part(cx,y,cz,2.11,.148,.09,y>.5?0x876b49:0x6b5338,angle)
      obstacles.push({x:cx,z:cz,w:2.09,d:.2,angle:-angle,height:1,material:'wood'})
    }
  }
  for(const [x,z] of [[-139,161],[-184,151],[-102,159],[-169,154]]){
    place?.('Tire',x,.01,z)
    place?.('Tire',x+.57,.19,z+.3,1,1,1,rand()*6,.44)
    for(let j=0;j<4;j++)part(x-.61,.05+j*.062,z+rand()*.64,1.54,.07,.21,0x806446,rand()*.73)
  }
  const waterholes=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),water,pools.length)
  pools.forEach((m,i)=>waterholes.setMatrixAt(i,m))
  waterholes.receiveShadow=true
  root.add(waterholes)
}
