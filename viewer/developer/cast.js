// Adult visual studies, grouped in fours for the height chart.
export const groups=['Suspects','Townspeople','Station staff']
export const cast=[
  ['Biker','Roadside garage','Leather vest, faded red sleeves and a grey beard.',0,1.04,1.16,'813f32','33383e','252425','vest','aaa295',0],
  ['Dealer','Back of the diner','Peaked cap, plain cotton shirt and narrow silhouette.',1,.93,.87,'456966','342d29','a35b36','cap','33221a',1],
  ['Poacher','Bayou landing','Wide felt brim and high, muddy chest waders.',0,.97,1.07,'a08250','474933','50573e','waders','51301d',2],
  ['Getaway driver','Freight yard','Dark glasses and a worn indigo jacket.',1,.99,1.01,'3c5167','27282c','272325','shades','20191b',0],
  ['Diner server','Magnolia Diner','Pale apron, pencil pocket and a rust blouse.',1,.91,.99,'a34735','473930','e7d8af','apron','5f3928',2],
  ['Mechanic','Moss Motor Co.','Rolled sleeves, grease-darkened bib and cap.',0,1,1.08,'73898a','354756','314353','work','2d221f',1],
  ['Bait shop owner','Marina counter','Sun hat, old canvas shirt and silver hair.',1,.95,1.1,'647343','48382f','b08d51','brim','b7aba0',0],
  ['Fisherman','Swamp crossing','Wool watch cap and a faded orange float vest.',0,.96,.94,'3d585d','3b464a','bf612e','float','775440',2],
  ['Sheriff','County office','Campaign hat and pressed khaki uniform.',0,1.03,1.12,'ae9160','443c31','65503a','sheriff','a8a095',1],
  ['Desk clerk','Front lobby','Dark frames, staff pass and teal blouse.',1,.92,.91,'35605c','3d3634','312a25','clerk','31221d',0],
  ['Rescue officer','Motor pool','Reflective vest and a bright cap for flood duty.',1,.98,1.04,'36414c','29353b','d8ba38','rescue','24201c',1],
  ['Medic','Dispatch entrance','Navy work shirt and a red shoulder bag.',0,1,.93,'384b61','252f3a','ac4335','bag','4c3528',0]
].map(([name,location,note,base,height,width,shirt,pants,accent,look,hair,tone],index)=>({
  name,location,note,base,height,width,shirt,pants,accent,look,hair,tone,
  group:Math.floor(index/4),id:name.toLowerCase().replaceAll(' ','-'),number:String(index+1).padStart(2,'0')
}))
