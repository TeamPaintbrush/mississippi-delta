// Puts finished mission sites and small building lots into the drivable world.
// The builders in ../mission-buildings are used as they are: this file gives them the same helpers stage.js does, then joins what they
// draw into a few large meshes, trims it to its plot, and keeps the walls so the car cannot drive through them. Metres, y up.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {PAL,mat} from '../mission-buildings/shared/stage.js'
import {worldMat} from '../mission-buildings/shared/textures.js'

const GLOW=new Map()     // the same lamp glass everywhere
/** The drawing helpers a builder expects (see ../mission-buildings/shared/stage.js), without a page round them. */
export function recorder(land={x0:-60,z0:-60,x1:60,z1:60},extra={}){
  const root=new T.Group();root.userData.layer=true
  const colliders=[],floors=[],specs=[],glows=[],ticks=[],lakes=[]
  const asMat=m=>typeof m==='number'?mat(m):m,put=(b,x,y,z,parent,shadow=true)=>{b.position.set(x,y,z);b.castShadow=shadow;b.receiveShadow=true;parent.add(b);return b}
  const c={T,scene:new T.Group(),root,PAL,mat,ft:m=>Math.round(m*3.28084),land,clear:[],colliders,floors,rooms:[],lights:[],specs,glows,ticks,lakes,...extra,
    onLake:l=>lakes.push(l),reg:(k,l,o,on=true)=>{o.visible=on;return o},
    layer(k,l,on=true){const g=new T.Group();g.userData.layer=true;if(on)root.add(g);return g},tick:f=>ticks.push(f),
    box:(w,h,d,x,y,z,m,p=root,s=true)=>put(new T.Mesh(new T.BoxGeometry(w,h,d),asMat(m)),x,y+h/2,z,p,s),
    cyl:(r,h,x,y,z,m,p=root,seg=12,r2=r)=>put(new T.Mesh(new T.CylinderGeometry(r2,r,h,seg),asMat(m)),x,y+h/2,z,p),
    ball:(r,x,y,z,m,p=root,seg=12)=>put(new T.Mesh(new T.SphereGeometry(r,seg,Math.max(6,seg*.7|0)),asMat(m)),x,y,z,p),
    pic(w,h,x,y,z,face,m,p=root){const g=new T.Mesh(new T.PlaneGeometry(w,h),m);if(face==='up')g.rotation.x=-Math.PI/2;else g.rotation.y={s:0,n:Math.PI,e:Math.PI/2,w:-Math.PI/2}[face];return put(g,x,y,z,p,false)},
    bar(a,b,r,m,p=root,seg=6){const A=new T.Vector3(...a),B=new T.Vector3(...b),g=new T.Mesh(new T.CylinderGeometry(r,r,A.distanceTo(B),seg),asMat(m));g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());return put(g,...A.add(B).multiplyScalar(.5).toArray(),p)},
    floor(x0,z0,x1,z1,y){floors.push({x0,z0,x1,z1,y})},pit(){},room(){},mark(){},glow(m,day,night){const k=m.map?0:[m.color.getHex(),m.emissive.getHex(),day,night,m.roughness].join(),q=k&&GLOW.get(k)||m;if(k)GLOW.set(k,q);glows.push({m:q,day,night});return q},
    block(x0,z0,x1,z1,y0,y1){const q={x0:Math.min(x0,x1),z0:Math.min(z0,z1),x1:Math.max(x0,x1),z1:Math.max(z0,z1),y0,y1};colliders.push(q);return q},
    on:g=>({...c,root:g,box:(a,b,d,x,y,z,m,p=g,s)=>c.box(a,b,d,x,y,z,m,p,s),cyl:(a,b,x,y,z,m,p=g,s,t)=>c.cyl(a,b,x,y,z,m,p,s,t),ball:(a,x,y,z,m,p=g,s)=>c.ball(a,x,y,z,m,p,s),pic:(w,h,x,y,z,f,m,p=g)=>c.pic(w,h,x,y,z,f,m,p),bar:(a,b,r,m,p=g,s)=>c.bar(a,b,r,m,p,s),run:q=>c.run({parent:g,...q}),door:q=>c.door({parent:g,...q})}),
    // doors stand shut: the car stays outside
    door({x,z,axis='x',y=0,w=.95,h=2.1,make,parent=root}){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=axis==='x'?0:-Math.PI/2;parent.add(g);make(g,w,h);const s=axis==='x'?[w/2,.05]:[.05,w/2];return{g,col:c.block(x-s[0],z-s[1],x+s[0],z+s[1],y,y+h)}},
    shutter({x,z,axis='x',y=0,w=3.6,h=3.3,open=false,make,parent=root}){const g=new T.Group();g.position.set(x,y+h,z);g.rotation.y=axis==='x'?0:-Math.PI/2;if(open)g.scale.y=.07;parent.add(g);make(g,w,h);const s=axis==='x'?[w/2,.06]:[.06,w/2];return{g,col:open?{}:c.block(x-s[0],z-s[1],x+s[0],z+s[1],y,y+h)}},
    wall(axis,a0,a1,fixed,y0,h,thick,m,openings=[],parent=root){c.run({axis,a0,a1,at:fixed,y:y0,h,t:thick,m,parent,holes:openings.map(p=>({c:a0+p.at+p.w/2,w:p.w,h:p.h,y:p.y||0}))})},
    run({axis,a0,a1,at,y,h,t,m,holes=[],parent=root,solid=true,shadow=true}){
      const piece=(s,e,lo,hi)=>{if(e-s<.01||hi-lo<.01)return;const len=e-s,k=(s+e)/2;if(axis==='x'){c.box(len,hi-lo,t,k,y+lo,at,m,parent,shadow);solid&&c.block(s,at-t/2,e,at+t/2,y+lo,y+hi)}else{c.box(t,hi-lo,len,at,y+lo,k,m,parent,shadow);solid&&c.block(at-t/2,s,at+t/2,e,y+lo,y+hi)}}
      let cur=a0;for(const p of [...holes].sort((a,b)=>a.c-b.c)){const s=p.c-p.w/2,e=p.c+p.w/2;piece(cur,s,0,h);piece(s,e,0,p.y||0);piece(s,e,(p.y||0)+p.h,h);cur=e}piece(cur,a1,0,h)},
    gable(x0,z0,x1,z1,y,rise,over,m,parent=root,end=mat(PAL.white)){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,half=d/2+over,len=Math.hypot(half,rise),ang=Math.atan2(rise,half)
      for(const s of [-1,1]){const p=put(new T.Mesh(new T.BoxGeometry(w+over*2,.08,len),asMat(m)),cx,y+rise/2,cz+s*half/2,parent);p.rotation.x=s*ang}
      const tri=new T.Shape();tri.moveTo(-d/2,0);tri.lineTo(d/2,0);tri.lineTo(0,rise*d/2/half);tri.closePath();for(const sx of [x0,x1]){const t=put(new T.Mesh(new T.ExtrudeGeometry(tri,{depth:.15,bevelEnabled:false}),end),sx-.075,y,cz,parent);t.rotation.y=Math.PI/2}},
    lamp(x,y,z,p=root){c.cyl(.06,3.6,x,y,z,PAL.dark,p,6);c.light(x,y+3.5,z,0xffb85c,0,26,20)}}
  // the town kit swaps c.light for its own pool of lights. Here every light is only written down; the world lights the nearest few.
  // a place you can walk into keeps what the car does not need: roofs on their own, rooms, and doors that swing (same rules as stage.js)
  if(extra.walk){c.roof=new T.Group();c.upper=new T.Group();c.doors=[];c.layer=(k,l,on=true)=>{const g=new T.Group();g.userData.layer=true;if(on)(k==='r'?c.roof:k==='u'?c.upper:root).add(g);return g}
    c.room=(name,x0,z0,x1,z1,y=0,h=3.2)=>c.rooms.push({name,x0,z0,x1,z1,y,h})
    c.door=({x,z,axis='x',y=0,w=.95,h=2.1,hinge=-1,swing=1,name='Door',make})=>{const g=new T.Group(),X=axis==='x',leaf=new T.Group();g.position.set(x+(X?hinge*w/2:0),y,z+(X?0:hinge*w/2));g.rotation.y=X?0:-Math.PI/2;leaf.position.x=-hinge*w/2;g.add(leaf);make(leaf,w,h)
      const s=X?[w/2,.05]:[.05,w/2],d={g,base:g.rotation.y,a:0,open:false,dir:-hinge*swing*(X?-1:1),col:c.block(x-s[0],z-s[1],x+s[0],z+s[1],y,y+h),x,z,y,name};c.doors.push(d);return d}
    c.shutter=({x,z,axis='x',y=0,w=3.6,h=3.3,open=false,name='Bay door',make})=>{const g=new T.Group(),X=axis==='x';g.position.set(x,y+h,z);g.rotation.y=X?0:-Math.PI/2;make(g,w,h);const s=X?[w/2,.06]:[.06,w/2],d={g,a:open?1:0,open,col:c.block(x-s[0],z-s[1],x+s[0],z+s[1],y,y+h),x,z,y,name,reach:2.9,speed:1.1,apply(a){g.scale.y=1-a*.93}};d.col.off=open;d.apply(d.a);c.doors.push(d);return d}}
  const light=(x,y,z,color,day,night,dist=9)=>{const s={x,y,z,color:new T.Color(color),day,night,dist,distance:dist,position:new T.Vector3(x,y,z)};if(y>-20)specs.push(s);return s}
  Object.defineProperty(c,'light',{get:()=>light,set(){},enumerable:true})
  return c
}

// ---- joining. Plain colours become vertex colours on a few shared materials, so a yard full of cars is still one draw
const plains=new Map(),PATCH=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))}
const plain=(r,m,side,flat,leaf)=>{const R=r<.3?.25:r<.72?.55:.9,k=[R,m>.3,side,flat,leaf].join();if(!plains.has(k)){const q=new T.MeshStandardMaterial({vertexColors:true,roughness:R,metalness:m>.3?.35:0,side,flatShading:flat});if(leaf)q.onBeforeCompile=PATCH;plains.set(k,q)}return plains.get(k)}
// One material for nearly everything solid. Its tiling textures are the layers of one array (layer 0 is white, for plain colours; alpha holds the bump height),
// and each vertex carries its colour and `surf` = [layer, roughness, metalness]. So a whole house is a few draws, not forty.
const SIZE=512,DEEP=24,sheet=new T.DataArrayTexture(new Uint8Array(SIZE*SIZE*4*DEEP).fill(255,0,SIZE*SIZE*4),SIZE,SIZE,DEEP),layerOf=new Map()
Object.assign(sheet,{colorSpace:T.SRGBColorSpace,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8,needsUpdate:true})
const layer=m=>{const k=m.map.source.uuid;if(!layerOf.has(k)){const n=layerOf.size+1;if(n>=DEEP)return 0;const px=im=>{const c=document.createElement('canvas');c.width=c.height=SIZE;const g=c.getContext('2d');g.translate(0,SIZE);g.scale(1,-1);g.drawImage(im,0,0,SIZE,SIZE);return g.getImageData(0,0,SIZE,SIZE).data}   // canvas pictures are stored top row first
    const a=px(m.map.image),b=m.bumpMap?px(m.bumpMap.image):null,o=n*SIZE*SIZE*4,D=sheet.image.data;for(let i=0;i<a.length;i+=4){D[o+i]=a[i];D[o+i+1]=a[i+1];D[o+i+2]=a[i+2];D[o+i+3]=b?b[i]:255}sheet.needsUpdate=true;layerOf.set(k,n)}return layerOf.get(k)}
const solidMat=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1});m.customProgramCacheKey=()=>'town solid';m.onBeforeCompile=q=>{q.uniforms.sheet={value:sheet}
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 surf;varying vec3 vSurf;varying vec2 vTile;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSurf=surf.xyz*vec3(255.,1.,1.);vTile=uv;')
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform highp sampler2DArray sheet;varying vec3 vSurf;varying vec2 vTile;').replace('#include <map_fragment>','float lay=floor(vSurf.x+.5);vec4 tile=texture(sheet,vec3(vTile,lay));diffuseColor.rgb*=tile.rgb;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vSurf.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vSurf.z;')
    .replace('#include <normal_fragment_maps>',`{vec2 dh=vec2(texture(sheet,vec3(vTile+dFdx(vTile),lay)).a,texture(sheet,vec3(vTile+dFdy(vTile),lay)).a)*2.2-tile.a*2.2;vec3 sx=normalize(dFdx(-vViewPosition)),sy=normalize(dFdy(-vViewPosition)),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}`)};return m}
const SOLID=solidMat(),surfAll=(g,l,r,m)=>{const n=g.attributes.position.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=l;a[i*4+1]=r*255;a[i*4+2]=m*255}g.setAttribute('surf',new T.BufferAttribute(a,4,true))}
const flats=new Map(),flatMat=(m,y)=>{const n=1+Math.max(0,Math.round(y*100)),k=m.uuid+n;if(!flats.has(k)){const q=m===SOLID?solidMat():m.clone();q.userData=m.userData;q.polygonOffset=true;q.polygonOffsetFactor=-n;q.polygonOffsetUnits=-n*2;flats.set(k,q)}return flats.get(k)}
// The same boards, tin or brick in another paint colour is one material: the colour moves into the vertices
const paints=new Map(),painted=m=>{const own=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey():'',k=[m.map.uuid,m.bumpMap?.uuid,m.bumpScale,Math.round(m.roughness*5),Math.round(m.metalness*4),m.side,own].join();if(!paints.has(k)){const q=m.clone();q.userData=m.userData;q.color.set(0xffffff);q.vertexColors=true;if(own){q.onBeforeCompile=m.onBeforeCompile;q.customProgramCacheKey=()=>'painted'+own}paints.set(k,q)}return paints.get(k)}
function worldUV(g,[tu,tv]){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2)
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i)),[u,v]=ay>.5&&ay>=ax&&ay>=az?[p.getX(i),p.getZ(i)]:ax>az?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/tu;uv[i*2+1]=v/tv}g.setAttribute('uv',new T.BufferAttribute(uv,2))}
const paintAll=(g,col)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),o=g.attributes.color;for(let i=0;i<n;i++){a[i*3]=col.r*(o?o.getX(i):1);a[i*3+1]=col.g*(o?o.getY(i):1);a[i*3+2]=col.b*(o?o.getZ(i):1)}g.setAttribute('color',new T.BufferAttribute(a,3))}
/** Cut triangles down to a rectangle. With `cell`, also cut them along a grid. */
function trimmed(g,[x0,z0,x1,z1],cell=0,ox=0,oz=0){
  const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,C=g.attributes.color,I=g.index,pos=[],nor=[],uv=[],col=[]
  const half=(poly,a,v,s)=>{const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=(p[a]-v)*s,dq=(q[a]-v)*s;if(dp>=0)out.push(p);if(dp*dq<0){const t=dp/(dp-dq);out.push(p.map((e,k)=>e+(q[k]-e)*t))}}return out}
  const box=(poly,a,b,c,d)=>{for(const [k,v,s] of [[0,a,1],[0,c,-1],[2,b,1],[2,d,-1]]){poly=half(poly,k,v,s);if(poly.length<3)return null}return poly}
  const emit=q=>{for(let i=1;i<q.length-1;i++)for(const v of [q[0],q[i],q[i+1]]){pos.push(v[0],v[1],v[2]);nor.push(v[3],v[4],v[5]);uv.push(v[6],v[7]);if(C)col.push(v[8],v[9],v[10])}}
  for(let i=0;i<I.count;i+=3){let q=[0,1,2].map(k=>{const j=I.getX(i+k);return[P.getX(j),P.getY(j),P.getZ(j),N.getX(j),N.getY(j),N.getZ(j),U.getX(j),U.getY(j),...(C?[C.getX(j),C.getY(j),C.getZ(j)]:[])]});q=box(q,x0,z0,x1,z1);if(!q)continue;if(!cell){emit(q);continue}
    const xs=q.map(p=>p[0]),zs=q.map(p=>p[2]);for(let a=Math.floor((Math.min(...xs)-ox)/cell);a*cell+ox<Math.max(...xs);a++)for(let b=Math.floor((Math.min(...zs)-oz)/cell);b*cell+oz<Math.max(...zs);b++){const r=box(q,a*cell+ox,b*cell+oz,(a+1)*cell+ox,(b+1)*cell+oz);if(r)emit(r)}}
  if(!pos.length)return null
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('normal',new T.Float32BufferAttribute(nor,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(C)o.setAttribute('color',new T.Float32BufferAttribute(col,3));const F=g.attributes.surf;if(F)surfAll(o,F.array[0],F.getY(0),F.getZ(0));o.setIndex([...Array(pos.length/3).keys()]);return o
}
const NONE=new T.BufferGeometry(),drop=function(){this.array=null}   // once the card has a shape, the page does not need its own copy
const isGrass=m=>m.map&&m.map===worldMat('grass',6).map
/** Join everything drawn in `root`. Returns { parts: [{geo, mat, cast, fine, c, r}], batches: [InstancedMesh] }.
 *  fine: 1 for tiny pieces, 2 for small ones, 0 for walls, roofs, ground and lit windows, so far lots can be drawn with less.
 *  keep: [x0,z0,x1,z1] trims to a plot. cell: size of the map squares. expand: turn batches of grass into plain geometry. swap(mat, geo) may return another material. */
export function join(root,{keep=null,cell=0,expand=false,glows=[],swap,ground}={}){
  root.updateMatrixWorld(true);const B=new Map(),batches=[],lit=new Set(glows.map(g=>g.m)),box=new T.Box3(),col=new T.Color()
  const add=(g,m,cast)=>{g.computeBoundingBox();box.copy(g.boundingBox);const r=box.getSize(new T.Vector3()).length()/2,cx=(box.min.x+box.max.x)/2,cz=(box.min.z+box.max.z)/2,dy=box.max.y-box.min.y
    if(keep){const [x0,z0,x1,z1]=keep;if(box.max.x<x0||box.min.x>x1||box.max.z<z0||box.min.z>z1)return
      const flat=dy<.06&&Math.abs(box.min.y)<.03
      if(ground&&flat&&isGrass(m)){const q=trimmed(g,keep,ground.cell,ground.ox,ground.oz);if(q){ground.paint(q);put(q,ground.mat,false,99,cx,cz)}return}
      if(box.min.x<x0||box.max.x>x1||box.min.z<z0||box.max.z>z1){if(r>2.6){g=trimmed(g,keep);if(!g)return}else if(cx<x0||cx>x1||cz<z0||cz>z1)return}}
    if(dy<.09&&box.min.y>-.05&&box.max.y<.2&&r>.6)m=flatMat(m,box.max.y)
    put(g,m,cast,r,cx,cz)}
  const put=(g,m,cast,r,cx,cz)=>{const fine=r<.42?1:r<1.15&&!lit.has(m)?2:0,at=cell?Math.floor(cx/cell)+','+Math.floor(cz/cell):'',k=[m.uuid,cast&&fine!==1,fine,at].join();(B.get(k)||B.set(k,{mat:m,cast:cast&&fine!==1,fine,list:[]}).get(k)).list.push(g)}
  const one=(src,matrix,m,cast,leaf,tint)=>{let g=src.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k)&&!(k==='color'&&m.vertexColors))g.deleteAttribute(k);g.morphAttributes={};g.applyMatrix4(matrix);const n=g.attributes.position.count
    if(!g.index)g.setIndex([...Array(n).keys()]);if(!g.attributes.normal)g.computeVertexNormals();const alt=swap?.(m);if(alt)m=alt
    if(m.userData.tile)worldUV(g,m.userData.tile);else if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
    if((m.isMeshStandardMaterial||m.isMeshLambertMaterial)&&!m.map&&!m.transparent&&!m.alphaTest&&!m.normalMap&&!lit.has(m)&&!(m.roughness<.08)&&!alt){if(m.flatShading){g=g.toNonIndexed();g.computeVertexNormals();g.setIndex([...Array(g.attributes.position.count).keys()])}paintAll(g,tint?col.copy(m.color).multiply(tint):m.color);if(m.side===T.FrontSide&&!leaf){surfAll(g,0,m.roughness??.55,m.metalness??0);m=SOLID}else m=plain(m.roughness??.55,m.metalness,m.side,false,leaf)}
    else if(m.isMeshStandardMaterial&&m.map&&m.userData.tile&&!m.transparent&&!m.alphaTest&&!alt&&!isGrass(m)){paintAll(g,m.color);const l=m.side===T.FrontSide&&m.map.image.width===SIZE&&!Object.hasOwn(m,'customProgramCacheKey')?layer(m):0
      if(l){m.map.updateMatrix();const u=g.attributes.uv,v=new T.Vector2();if(m.map.rotation)for(let i=0;i<u.count;i++){v.fromBufferAttribute(u,i).applyMatrix3(m.map.matrix);u.setXY(i,v.x,v.y)}surfAll(g,l,m.roughness,m.metalness);m=SOLID}else m=painted(m)}
    add(g,m,cast)}
  const visit=o=>{if(!o.visible||o.isSprite||o.isPoints||o.isLight)return
    if(o.isInstancedMesh){if(expand){const M=new T.Matrix4(),tint=new T.Color();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);if(o.instanceColor)o.getColorAt(i,tint);else tint.set(1,1,1);one(o.geometry,M,o.material,o.castShadow,o.material.side===T.DoubleSide,tint)}}
      else{const M=new T.Matrix4();let n=0;const tint=new T.Color();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const x=M.elements[12],z=M.elements[14];if(keep&&(x<keep[0]||x>keep[2]||z<keep[1]||z>keep[3]))continue;o.setMatrixAt(n,M);if(o.instanceColor){o.getColorAt(i,tint);o.setColorAt(n,tint)}n++}o.count=n;if(n){o.frustumCulled=true;o.computeBoundingSphere();batches.push(o)}}}
    else if(o.isMesh&&!Array.isArray(o.material)&&o.material.blending===T.NormalBlending)one(o.geometry,o.matrixWorld,o.material,o.castShadow)
    for(const k of o.children)visit(k)}
  visit(root)
  const parts=[];for(const b of B.values()){const by=new Map();for(const g of b.list){const k=Object.keys(g.attributes).sort().join();(by.get(k)||by.set(k,[]).get(k)).push(g)}   // plain and textured pieces never share a material, but be safe
    for(const list of by.values()){const geo=list.length>1?mergeGeometries(list):list[0];geo.computeBoundingSphere();for(const a of [...Object.values(geo.attributes),geo.index])a.onUpload(drop);parts.push({geo,mat:b.mat,cast:b.cast,fine:b.fine})}}
  root.traverse(o=>{if(o.isMesh&&!batches.includes(o))o.geometry=NONE})   // the separate pieces are finished with
  return{parts,batches}
}

/** Everything solid, as turned boxes in a grid, so a lot at any angle can be hit. */
export function boxes(cell=20){
  const G=new Map(),F=new Map(),key=(i,j)=>i*100003+j
  const add=(M,o,v)=>{const r=Math.hypot(o[4],o[5]);for(let i=Math.floor((o[0]-r)/cell);i<=Math.floor((o[0]+r)/cell);i++)for(let j=Math.floor((o[1]-r)/cell);j<=Math.floor((o[1]+r)/cell);j++){const k=key(i,j);(M.get(k)||M.set(k,[]).get(k)).push(v)}}
  const place=(q,x,z,a)=>{const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2,c=Math.cos(a),s=Math.sin(a);return[x+cx*c+cz*s,z-cx*s+cz*c,c,-s,(q.x1-q.x0)/2,(q.z1-q.z0)/2]}
  let count=0
  return{
    /** Copy a builder's walls and floors to (x, z), turned by a. */
    put(cols,floors,x,z,a,keep,id){for(const q of cols){if(q.off||!(q.y1>.22)||q.y0>2||keep&&((q.x0+q.x1)/2<keep[0]||(q.x0+q.x1)/2>keep[2]||(q.z0+q.z1)/2<keep[1]||(q.z0+q.z1)/2>keep[3]))continue;const o=place(q,x,z,a);o.push(q.y0,q.y1,id);add(G,o,o);count++}
      for(const f of floors){if(f.y<.02||f.y>1.4)continue;const o=place(f,x,z,a);o.push(f.y);add(F,o,o)}},
    get count(){return count},
    near:(x,z)=>G.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[],
    /** How far a circle is inside a box: [depth, nx, nz] or null. */
    push(o,x,z,r){const dx=x-o[0],dz=z-o[1],u=dx*o[2]+dz*o[3],v=-dx*o[3]+dz*o[2],qu=Math.max(-o[4],Math.min(o[4],u)),qv=Math.max(-o[5],Math.min(o[5],v));let eu=u-qu,ev=v-qv,d=Math.hypot(eu,ev);if(d>=r)return null
      if(d<1e-5){const a=o[4]-Math.abs(u),b=o[5]-Math.abs(v);if(a<b){eu=Math.sign(u)||1;ev=0;d=-a}else{eu=0;ev=Math.sign(v)||1;d=-b}}else{eu/=d;ev/=d}
      return[r-d,eu*o[2]-ev*o[3],eu*o[3]+ev*o[2]]},
    floor(x,z,y){let b=0;for(const o of F.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]){if(o[6]>y+.45||o[6]<=b)continue;const dx=x-o[0],dz=z-o[1];if(Math.abs(dx*o[2]+dz*o[3])<=o[4]&&Math.abs(-dx*o[3]+dz*o[2])<=o[5])b=o[6]}return b}}
}

/** Lots drawn many times over. kinds: name -> joined parts. Only what the camera can see is sent to the card. */
export function stamps(scene,far=430,close=130,shade=100){
  const before=function(){this.userData.all=this.count;this.count=Math.min(this.count,this.userData.kind.near)},after=function(){this.count=this.userData.all}   // only lots near the car throw a shadow
  const kinds=new Map(),m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),fr=new T.Frustum(),pm=new T.Matrix4(),sp=new T.Sphere()
  return{kinds,
    kind(name,parts,r){kinds.set(name,{parts,r,at:[]})},
    put(name,x,y,z,a){kinds.get(name).at.push({x,z,m:m4.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),one).toArray().slice()})},
    finish(){for(const k of kinds.values()){const n=k.at.length;if(!n)continue;k.big=new T.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(T.DynamicDrawUsage);k.near=0
      k.meshes=k.parts.map(p=>{const m=new T.InstancedMesh(p.geo,p.mat,n);m.instanceMatrix=k.big;m.castShadow=p.cast;m.receiveShadow=true;m.frustumCulled=false;m.userData.fine=p.fine;m.userData.kind=k;m.onBeforeShadow=before;m.onAfterShadow=after;scene.add(m);return m})}},
    tick(cam,see=far){const lim=[shade,Math.min(close,see),Math.min(close*2,see),Math.min(far,see)];cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const e=cam.position
      for(const k of kinds.values()){if(!k.meshes)continue;let n=0;const cut=[0,0,0,0],list=[];for(const o of k.at){const d=Math.hypot(o.x-e.x,o.z-e.z)-k.r;if(d>lim[3])continue;if(d>75){sp.center.set(o.x,4,o.z);sp.radius=k.r+6;if(!fr.intersectsSphere(sp))continue}list.push([d,o])}
        list.sort((a,b)=>a[0]-b[0]);for(const [d,o] of list){k.big.array.set(o.m,n++*16);for(let i=0;i<4;i++)if(d<lim[i])cut[i]=n}   // nearest first, so each level of detail is the front of one list
        k.near=cut[0];if(n){k.big.clearUpdateRanges();k.big.addUpdateRange(0,n*16);k.big.needsUpdate=true}for(const m of k.meshes){const f=m.userData.fine;m.count=cut[f===1?1:f===2?2:3];m.visible=m.count>0}}}}
}
