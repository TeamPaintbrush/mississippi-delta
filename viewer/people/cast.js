// Adult visual studies, grouped in fours for the height chart.
export const groups=['Suspects','Townspeople','Station staff','Market','Waterfront','Neighbors','Night shift','Visitors']
const traits=['Blunt','Restless','Watchful','Reserved','Chatty','Precise','Patient','Cheerful','Formal','Curious','Decisive','Calm','Generous','Brisk','Dreamy','Anxious','Daring','Taciturn','Methodical','Impatient','Attentive','Skeptical','Resourceful','Reflective','Discreet','Compassionate','Dry humor','Distracted','Persistent','Homesick']
const shifts=[
  ['Work','Talk','Sit'],['Walk','Work','Look around'],['Talk','Walk','Sit'],
  ['Look around','Talk','Walk'],['Work','Walk','Talk'],['Sit','Look around','Work']
]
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
  ['Medic','Dispatch entrance','Navy work shirt and a red shoulder bag.',0,1,.93,'384b61','252f3a','ac4335','bag','4c3528',0],
  ['Grocer','Delta General Store','Canvas apron and a weathered collar.',0,.95,1.18,'47766c','4c433b','bca981','apron','635344',2],
  ['Cook','Magnolia Diner','Flour-dusted apron and a white shirt.',1,.95,1.17,'ded4b9','483934','9e5141','apron','332218',1],
  ['Florist','Market stalls','Sun hat and a sage blouse.',1,.97,.87,'809977','344c48','dac28b','brim','b2724e',0],
  ['Delivery driver','Loading bay','County route bag and faded denim.',0,1.06,.89,'63818e','383838','8c5e37','bag','392d21',1],
  ['Boat captain','Boat launch','Canvas cap and salt-faded shirt.',1,1.02,1.03,'aebcb7','2f4046','292e3d','cap','95897a',2],
  ['Deckhand','River docks','Rust vest with dark straps.',0,1.01,1.2,'455762','504c42','b14d32','float','221c18',1],
  ['Net mender','River landing','Old rubber waders and a sun hat.',1,.89,1.09,'b87452','273f41','405851','waders','bab7a7',0],
  ['Dock foreman','Cold storage','Safety vest and a high crown.',0,1.07,1.04,'714735','374350','d49c35','rescue','413a32',2],
  ['Teacher','Willow Cottage','Soft blue shirt and wire frames.',1,.98,.96,'6e93a6','504542','372c29','clerk','392925',1],
  ['Retired judge','Porch on Main','White beard and dark glasses.',0,.94,1.15,'af9667','373735','362722','shades','d1c9bb',2],
  ['Farmer','Farm road','Dusty overalls and a low cap.',1,1.02,1.1,'954334','464737','595f46','work','6b4132',0],
  ['Pastor','Church steps','Charcoal waistcoat and charcoal hair.',0,1.03,.96,'bab3a2','302d2b','343638','vest','524c49',1],
  ['Night porter','Motor lodge','Navy sleeves and brass name pin.',0,.98,.91,'466076','2f3742','394357','clerk','34231b',0],
  ['Nurse','County clinic','Pale green scrubs and a canvas bag.',1,.96,1.02,'639787','366a69','c1af82','bag','211e1b',2],
  ['Tow operator','Moss Motor Co.','Yellow vest with oil-darkened seams.',0,1.05,1.22,'414547','4c4134','c6aa3c','rescue','211a16',1],
  ['Gas clerk','Service road','Maroon cap and striped cuffs.',1,.93,.9,'a45344','373e47','75383c','cap','281c12',0],
  ['Reporter','Station steps','Field notes in a cross-body bag.',1,1.01,.91,'b5895a','384f4d','664932','bag','563729',1],
  ['Traveler','Bus stop','Light jacket and tinted glasses.',0,1,.99,'b5ae95','365369','422e23','shades','944530',2]
].map(([name,location,note,base,height,width,shirt,pants,accent,look,hair,tone],index)=>({
  name,location,note,base,height,width,shirt,pants,accent,look,hair,tone,
  index,personality:traits[index],routine:shifts[index%shifts.length],group:Math.floor(index/4),id:name.toLowerCase().replaceAll(' ','-'),number:String(index+1).padStart(2,'0')
}))
