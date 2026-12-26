// Wave-local positions. The ground marker and trigger share their coordinates.
const layouts={
  tire:[
    [['alarm',-51,27],['glass',-60,19],['oil',-65,13],['alarm',-54,9,.1]],
    [['oil',-34,9,.1],['alarm',-52,-13],['glass',-43,-11],['oil',-16,-10]],
    [['alarm',16,-28],['glass',26,-20],['oil',30,-31],['alarm',42,-25],['glass',48,-28]]
  ],
  lodge:[
    [['alarm',8,89],['glass',12,75],['oil',5,66]],
    [['glass',-6,30],['alarm',9,25],['oil',15,13]],
    [['alarm',15,-48],['oil',24,-41],['glass',-3,-47]],
    [['glass',-3,-21,.57],['alarm',4,-23,.57],['oil',0,-26,3.48]]
  ],
  gas:[
    [['alarm',-25,13],['glass',-7,10]],
    [['oil',-7,4],['alarm',2,2]],
    [['glass',-8,-12],['oil',-14,-5]]
  ]
}
export function traps(site,wave){
  return layouts[site][wave].map(([kind,x,z,y=0])=>({kind,x,z,y,spent:false}))
}
export const names={alarm:'Tin alarm',oil:'Oil slick',glass:'Broken glass'}
export function checkTraps(s,p,notify){
  s.warning=''
  let nearest=5
  for(const t of s.traps){
    if(t.spent||Math.abs(p.y-t.y)>.5)continue
    const d=Math.hypot(t.x-p.x,t.z-p.z)
    if(d<nearest){nearest=d;s.warning=names[t.kind]}
    if(d>1.25)continue
    t.spent=true
    if(p.crouch){notify(names[t.kind]+' bypassed');continue}
    s.tripped++
    if(t.kind==='glass'){
      p.hp=Math.max(0,p.hp-15);p.hurt=.5
      if(!p.hp)s.mode='failed'
      notify('Broken glass · Lost 15 health',t.kind)
    }else if(t.kind==='oil'){
      p.slip=2.5
      notify('Oil slick · Slowed for 2.5 seconds',t.kind)
    }else{
      for(const a of s.foes)if(!a.outcome)a.delay=Math.min(.35,a.delay)
      if(s.site==='gas'&&s.wave===0&&!s.radio&&!s.foes[0].outcome)s.alarm=Math.max(6,s.alarm)
      notify('Alarm · Guards alerted',t.kind)
    }
    s.warning=''
    break
  }
}
