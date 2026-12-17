import * as T from 'three'
import {box,round,mark,part} from '../fleet/parts.js'

const rubber=0x202326,steel=0x8e9696,gunmetal=0x424a50,cream=0xeee6ce,red=0xa43827,navy=0x203551,gold=0xe2a63a
function ring(g,c,x,y,z,r,t){
  return part(g,new T.TorusGeometry(r,t,8,32),c,x,y,z)
}
function strut(g,c,x,y,z,end,r){
  const v=new T.Vector3(...end).sub(new T.Vector3(x,y,z))
  const o=round(g,c,x+v.x/2,y+v.y/2,z+v.z/2,r,v.length())
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
}
function radio(g){
  box(g,rubber,0,0,0,.074,.165,.044,.011)
  round(g,gunmetal,-.021,.137,0,.006,.116,'y',.003)
  for(const x of [.003,.024])round(g,gunmetal,x,.09,0,.008,.019)
  box(g,0x7e9e91,0,.049,.022,.052,.023,.003)
  mark(g,'CH  04','#142224',0,.049,.024,.046,.015)
  for(let i=0;i<6;i++)box(g,gunmetal,0,.023-i*.006,.023,.054,.003,.003)
  for(let i=0;i<9;i++)box(g,i===0?red:gunmetal,(i%3-1)*.018,-.029-Math.floor(i/3)*.013,.022,.014,.009,.005)
  box(g,gold,-.037,.017,0,.007,.027,.021)
  box(g,gunmetal,0,-.006,-.023,.034,.095,.011)
}
function shield(g){
  box(g,0x303939,0,0,0,.598,1.06,.062,.04)
  box(g,rubber,0,.269,.037,.41,.188,.034,.013)
  box(g,0x607884,0,.269,.056,.339,.119,.012)
  mark(g,'POLICE','#f2ead7',0,-.035,.034,.49,.129)
  for(const x of [-.249,.249]){
    box(g,rubber,x,0,.033,.026,1.02,.008)
    for(let i=0;i<7;i++)round(g,steel,x,.443-i*.147,.043,.009,.008,'z')
    box(g,rubber,x*.52,0,-.13,.044,.245,.037)
    for(const y of [-.105,.105])box(g,steel,x*.52,y,-.078,.031,.029,.103)
  }
}
function bag(g){
  box(g,red,0,0,0,.43,.267,.227,.036)
  box(g,0x812d21,0,-.04,.112,.33,.15,.069,.016)
  for(const s of [-1,1]){
    box(g,rubber,s*.124,0,0,.032,.272,.235,.006)
    box(g,rubber,s*.07,.16,0,.019,.085,.029)
    box(g,steel,s*.124,.068,.125,.045,.037,.016)
    box(g,cream,s*.124,-.034,.15,.033,.053,.006)
  }
  box(g,rubber,0,.198,0,.162,.021,.03,.01)
  mark(g,'MEDIC','#fff3da',0,-.032,.15,.189,.067)
  box(g,rubber,0,-.126,0,.431,.032,.228,.01)
}
function cuffs(g){
  for(const s of [-1,1]){
    ring(g,steel,s*.063,0,0,.038,.005)
    ring(g,gunmetal,s*.063,0,-.004,.034,.002)
    box(g,steel,s*.029,0,0,.027,.039,.018,.004)
    round(g,rubber,s*.027,0,.009,.003,.002,'z')
    round(g,gunmetal,s*.1,0,0,.007,.014,'z')
    ring(g,gunmetal,s*.009,0,0,.008,.002)
  }
  ring(g,steel,0,0,.002,.007,.002).rotation.x=1.2
}
function torch(g){
  round(g,rubber,0,0,0,.019,.198)
  for(let i=0;i<11;i++)round(g,gunmetal,0,-.086+.011*i,0,.02,.004)
  round(g,gunmetal,0,.095,0,.021,.051,'y',.034)
  round(g,rubber,0,.134,0,.035,.027)
  round(g,steel,0,.149,0,.03,.004)
  round(g,cream,0,.152,0,.019,.003)
  round(g,gold,0,.055,.018,.008,.007,'z')
  g.rotation.x=.52
}
function baton(g){
  round(g,rubber,0,-.19,0,.023,.199)
  for(let i=0;i<12;i++)round(g,gunmetal,0,-.27+.014*i,0,.024,.005)
  round(g,gunmetal,0,0,0,.015,.205)
  round(g,steel,0,.181,0,.011,.193)
  round(g,rubber,0,.28,0,.015,.02)
  ring(g,rubber,.031,-.259,0,.04,.004).scale.y=1.5
}
function camera(g){
  box(g,rubber,0,0,0,.065,.092,.032,.008)
  box(g,gunmetal,0,.01,-.02,.045,.09,.014)
  round(g,gunmetal,0,.017,.018,.022,.008,'z')
  round(g,0x142337,0,.017,.023,.016,.005,'z')
  round(g,0x42637b,-.004,.021,.026,.006,.002,'z')
  round(g,red,.024,.035,.016,.003,.003,'z')
  box(g,gunmetal,0,-.021,.018,.04,.017,.006,.003)
  mark(g,'REC','#f3e6ba',0,-.021,.022,.034,.013)
}
function spray(g){
  round(g,rubber,0,0,0,.021,.106)
  round(g,0x9d492a,0,-.003,0,.0214,.066)
  mark(g,'OC','#f8e9ce',0,0,.022,.036,.019)
  round(g,gunmetal,0,.06,0,.019,.02)
  box(g,rubber,0,.072,0,.045,.01,.041,.004)
  round(g,steel,0,.061,.019,.004,.004,'z')
}
export const supplies=[
  ['Portable radio',radio],['Ballistic shield',shield],['Trauma bag',bag],['Handcuffs',cuffs],
  ['Patrol flashlight',torch],['Expandable baton',baton],['Body camera',camera],['OC spray',spray]
]

export function motorcycle(g){
  for(const x of [-.76,.76]){
    ring(g,rubber,x,.335,0,.265,.073)
    round(g,steel,x,.335,0,.224,.057,'z')
    round(g,gunmetal,x,.335,0,.162,.082,'z')
    for(let i=0;i<5;i++)box(g,steel,x,.335,0,.395,.023,.087).rotation.z=i*Math.PI/5
  }
  box(g,rubber,-.12,.755,0,1.03,.125,.389,.048)
  box(g,cream,.217,.844,0,.498,.278,.398,.092)
  box(g,gunmetal,-.07,.47,0,.603,.404,.417,.07)
  for(let i=0;i<7;i++)box(g,steel,-.025,.375+i*.036,0,.442,.016,.439)
  for(const s of [-1,1]){
    strut(g,steel,.76,.335,s*.109,[.395,1.083,s*.109],.037)
    strut(g,rubber,-.76,.335,s*.11,[.14,.46,s*.11],.043)
    box(g,navy,-.756,.666,s*.283,.54,.38,.208,.046)
    mark(g,'POLICE','#fff7dc',-.76,.681,s*.39,.429,.119,s<0?Math.PI:0)
    box(g,s>0?red:0x28529d,-.798,.883,s*.279,.174,.064,.146)
    round(g,steel,-.481,.29,s*.26,.059,.87,'x')
  }
  round(g,rubber,.366,1.083,0,.028,.85,'z')
  round(g,cream,.628,.924,0,.106,.18,'x')
  box(g,0x617682,.545,1.17,0,.051,.351,.429,.018).rotation.z=.26
}
export function helicopter(g){
  const oval=(c,x,y,z,w,h,d)=>part(g,new T.SphereGeometry(1,16,10),c,x,y,z).scale.set(w,h,d)
  oval(navy,0,1.52,0,2.43,1.22,1.12)
  oval(0x263b46,1.17,1.72,0,1.49,.98,1.068)
  oval(cream,.39,1.01,0,2.18,.68,1.065)
  box(g,navy,-.58,2.51,0,2.02,.583,1.32,.23)
  round(g,navy,-4.08,1.91,0,.157,5.69,'x',.61).rotation.z=-1.71
  box(g,cream,-6.64,2.77,0,.52,1.89,.126).rotation.z=.32
  box(g,navy,-5.72,2.27,0,.6,.078,2.49)
  for(const s of [-1,1]){
    box(g,cream,-.36,1.48,s*1.063,1.81,1.08,.09,.044)
    box(g,0x2d454f,-.36,1.72,s*1.12,1.54,.495,.05,.024)
    mark(g,'POLICE','#24344a',-.36,1.25,s*1.117,1.52,.35,s<0?Math.PI:0)
    for(const x of [-.99,.93])strut(g,steel,x,.72,s*.54,[x,.092,s*1.09],.054)
    round(g,gunmetal,.084,.073,s*1.09,.07,4.16,'x')
    strut(g,gunmetal,2.1,.073,s*1.09,[2.43,.28,s*1.09],.07)
  }
  round(g,steel,0,2.94,0,.118,.569)
  const rotor=new T.Group(),tail=new T.Group()
  g.add(rotor,tail);rotor.position.y=3.25;tail.position.set(-6.62,2.75,.171)
  for(let i=0;i<2;i++){
    box(rotor,rubber,0,0,0,10.72,.049,.227).rotation.y=i*Math.PI/2
    box(tail,gunmetal,0,0,0,1.45,.115,.05).rotation.z=i*Math.PI/2
  }
  return t=>{rotor.rotation.y=t*1.9;tail.rotation.z=t*3.2}
}
