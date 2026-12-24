// All game content lives here. No logic.
export const JOBS = {
  miner:     {n:'Miner',      g:'gather', verb:'Mine',  c:'#e08a2e', master:'Dorrin',  tool:'worn_pickaxe'},
  woodcutter:{n:'Woodcutter', g:'gather', verb:'Chop',  c:'#5aa83c', master:'Hazel',   tool:'worn_axe'},
  angler:    {n:'Angler',     g:'gather', verb:'Fish',  c:'#2f9fc4', master:'Old Pell',tool:'worn_rod'},
  blacksmith:{n:'Blacksmith', g:'make',   verb:'Forge', c:'#c2492f', master:'Brunna',  tool:'worn_hammer'},
  carpenter: {n:'Carpenter',  g:'make',   verb:'Build', c:'#b9793a', master:'Tobin',   tool:'worn_saw'},
  cook:      {n:'Cook',       g:'make',   verb:'Cook',  c:'#e5678a', master:'Mimsy',   tool:'worn_pan'},
  guardian:  {n:'Guardian',   g:'fight',  verb:'Slash', c:'#3f6fd1', master:'Captain Rowe', tool:'worn_sword'},
  archer:    {n:'Archer',     g:'fight',  verb:'Shoot', c:'#2f8f5b', master:'Fenn',    tool:'worn_bow'},
  mage:      {n:'Mage',       g:'fight',  verb:'Cast',  c:'#8a55c9', master:'Isolde',  tool:'worn_staff'},
};
export const RANKS = ['Novice','Apprentice','Adept','Expert','Master'];
export const MAX_LV = 15;

// k: mat (raw), part (made material), food, gear.  i: [icon shape, colour, colour 2]
export const ITEMS = {
  copper_ore:{n:'Copper ore',k:'mat',i:['ore','#8b8079','#e8833a'],sell:3},
  iron_ore:{n:'Iron ore',k:'mat',i:['ore','#6d7480','#c9d6e6'],sell:8},
  sun_crystal:{n:'Sun crystal',k:'mat',i:['gem','#ffcf3a','#fff3b0'],sell:60},
  oak_log:{n:'Oak log',k:'mat',i:['log','#8a5a34','#e2b77c'],sell:3},
  maple_log:{n:'Maple log',k:'mat',i:['log','#9a3f2c','#f0b48a'],sell:8},
  heartwood:{n:'Heartwood',k:'mat',i:['log','#4d7d3a','#b8f07a'],sell:60},
  silverfin:{n:'Silverfin',k:'mat',i:['fish','#9fc4d8','#e8f5fb'],sell:5},
  mooncarp:{n:'Mooncarp',k:'mat',i:['fish','#e0a6e8','#fbe6ff'],sell:14},
  king_carp:{n:'King carp',k:'mat',i:['fish','#ffb02e','#fff0b8'],sell:90},
  berry:{n:'Meadow berry',k:'mat',i:['berry','#d8344f','#4f9a3b'],sell:2},
  herb:{n:'Sweet herb',k:'mat',i:['leaf','#5bbf4a','#b6ec8f'],sell:2},
  mushroom:{n:'Button mushroom',k:'mat',i:['shroom','#e8c79a','#fff5e4'],sell:3},
  dew_gel:{n:'Dew gel',k:'mat',i:['drop','#59c7e8','#d5f6ff'],sell:4},
  hog_meat:{n:'Hog meat',k:'mat',i:['meat','#d9604f','#fff1e6'],sell:6},
  hog_hide:{n:'Hog hide',k:'mat',i:['hide','#a06a45','#cf9a6d'],sell:7},
  hog_tusk:{n:'Hog tusk',k:'mat',i:['tusk','#fff1d0','#d9b98a'],sell:9},
  moth_dust:{n:'Moth dust',k:'mat',i:['dust','#b48af0','#f0e2ff'],sell:9},
  shell_plate:{n:'Shell plate',k:'mat',i:['shell','#7f9a8a','#c8e0cf'],sell:12},
  great_tusk:{n:'Great tusk',k:'mat',i:['tusk','#ffe08a','#d98a2e'],sell:150},

  copper_ingot:{n:'Copper ingot',k:'part',i:['ingot','#e8833a','#ffc08a'],sell:8},
  iron_ingot:{n:'Iron ingot',k:'part',i:['ingot','#9aa8ba','#e6eef8'],sell:20},
  oak_plank:{n:'Oak plank',k:'part',i:['plank','#cf9a5c','#a06a34'],sell:8},
  maple_plank:{n:'Maple plank',k:'part',i:['plank','#d9704f','#9a3f2c'],sell:20},

  bread:{n:'Town bread',k:'food',i:['bread','#e0a04a','#ffd79a'],sell:2,heal:35,d:'Heals 35'},
  berry_jam:{n:'Berry jam',k:'food',i:['jar','#d8344f','#ffd6dd'],sell:9,heal:50,d:'Heals 50'},
  grilled_fish:{n:'Grilled silverfin',k:'food',i:['dish','#c98a4a','#9fc4d8'],sell:16,heal:70,buff:['gather',1.25,90],d:'Heals 70, gathering +25% for 90 s'},
  hog_stew:{n:'Hog stew',k:'food',i:['bowl','#b8492f','#ffce7a'],sell:30,heal:100,buff:['atk',1.25,90],d:'Heals 100, attack +25% for 90 s'},
  moon_pie:{n:'Mooncarp pie',k:'food',i:['pie','#e3a85a','#e0a6e8'],sell:44,heal:140,buff:['def',8,120],d:'Heals 140, defense +8 for 2 min'},
  royal_feast:{n:'Royal feast',k:'food',i:['dish','#ffb02e','#d8344f'],sell:200,heal:300,buff:['atk',1.5,180],d:'Heals 300, attack +50% for 3 min'},

  worn_pickaxe:{n:'Worn pickaxe',k:'gear',job:'miner',tier:1,pw:10,i:['pickaxe','#9b8d80','#7a5534']},
  copper_pickaxe:{n:'Copper pickaxe',k:'gear',job:'miner',tier:2,pw:19,i:['pickaxe','#e8833a','#8a5a34'],sell:40},
  iron_pickaxe:{n:'Iron pickaxe',k:'gear',job:'miner',tier:3,pw:32,i:['pickaxe','#c3d0e0','#9a3f2c'],sell:120},
  worn_axe:{n:'Worn axe',k:'gear',job:'woodcutter',tier:1,pw:10,i:['axe','#9b8d80','#7a5534']},
  copper_axe:{n:'Copper axe',k:'gear',job:'woodcutter',tier:2,pw:19,i:['axe','#e8833a','#8a5a34'],sell:40},
  iron_axe:{n:'Iron axe',k:'gear',job:'woodcutter',tier:3,pw:32,i:['axe','#c3d0e0','#9a3f2c'],sell:120},
  worn_rod:{n:'Worn rod',k:'gear',job:'angler',tier:1,pw:10,i:['rod','#9b8d80','#d8d0c4']},
  oak_rod:{n:'Oak rod',k:'gear',job:'angler',tier:2,pw:19,i:['rod','#c98a4a','#ffffff'],sell:40},
  maple_rod:{n:'Maple rod',k:'gear',job:'angler',tier:3,pw:32,i:['rod','#c2492f','#ffffff'],sell:120},
  worn_hammer:{n:'Worn hammer',k:'gear',job:'blacksmith',tier:1,pw:10,i:['hammer','#9b8d80','#7a5534']},
  copper_hammer:{n:'Copper hammer',k:'gear',job:'blacksmith',tier:2,pw:19,i:['hammer','#e8833a','#8a5a34'],sell:40},
  worn_saw:{n:'Worn saw',k:'gear',job:'carpenter',tier:1,pw:10,i:['saw','#9b8d80','#7a5534']},
  copper_saw:{n:'Copper saw',k:'gear',job:'carpenter',tier:2,pw:19,i:['saw','#e8833a','#8a5a34'],sell:40},
  worn_pan:{n:'Worn pan',k:'gear',job:'cook',tier:1,pw:10,i:['pan','#6f6761','#7a5534']},
  copper_pan:{n:'Copper pan',k:'gear',job:'cook',tier:2,pw:19,i:['pan','#e8833a','#8a5a34'],sell:40},
  worn_sword:{n:'Worn sword',k:'gear',job:'guardian',tier:1,pw:10,i:['sword','#b0a79d','#7a5534']},
  copper_sword:{n:'Copper sword',k:'gear',job:'guardian',tier:2,pw:19,i:['sword','#e8833a','#8a5a34'],sell:50},
  iron_sword:{n:'Iron sword',k:'gear',job:'guardian',tier:3,pw:32,i:['sword','#d3deec','#3f6fd1'],sell:140},
  tusk_blade:{n:'Tuskbreaker',k:'gear',job:'guardian',tier:4,pw:50,i:['sword','#ffe08a','#c2492f'],sell:400},
  worn_bow:{n:'Worn bow',k:'gear',job:'archer',tier:1,pw:9,i:['bow','#8a7a68','#e8e0d4']},
  oak_bow:{n:'Oak bow',k:'gear',job:'archer',tier:2,pw:17,i:['bow','#c98a4a','#ffffff'],sell:50},
  maple_bow:{n:'Maple bow',k:'gear',job:'archer',tier:3,pw:29,i:['bow','#c2492f','#ffffff'],sell:140},
  heart_bow:{n:'Heartwood bow',k:'gear',job:'archer',tier:4,pw:45,i:['bow','#6fbf3a','#ffe08a'],sell:400},
  worn_staff:{n:'Worn staff',k:'gear',job:'mage',tier:1,pw:10,i:['staff','#8a7a68','#9ab0c0']},
  oak_staff:{n:'Oak staff',k:'gear',job:'mage',tier:2,pw:18,i:['staff','#c98a4a','#59c7e8'],sell:50},
  maple_staff:{n:'Maple staff',k:'gear',job:'mage',tier:3,pw:31,i:['staff','#c2492f','#b48af0'],sell:140},
  sun_staff:{n:'Sunheart staff',k:'gear',job:'mage',tier:4,pw:48,i:['staff','#6fbf3a','#ffcf3a'],sell:400},

  cloth:{n:'Travel clothes',k:'gear',slot:'armor',tier:1,def:0,hp:0,i:['armor','#b9a48a','#8a7358']},
  hide_vest:{n:'Hide vest',k:'gear',slot:'armor',tier:2,def:4,hp:20,i:['armor','#a06a45','#cf9a6d'],sell:45},
  copper_mail:{n:'Copper mail',k:'gear',slot:'armor',tier:3,def:8,hp:45,i:['armor','#e8833a','#ffc08a'],sell:90},
  iron_mail:{n:'Iron mail',k:'gear',slot:'armor',tier:4,def:14,hp:90,i:['armor','#9aa8ba','#e6eef8'],sell:220},
};

// Every recipe makes the item with the same id.
const r=(job,lv,xp,use,made=1)=>({job,lv,xp,use,made});
export const RECIPES = {
  copper_ingot:r('blacksmith',1,8,{copper_ore:2}),
  copper_pickaxe:r('blacksmith',1,35,{copper_ingot:3,oak_plank:1}),
  copper_axe:r('blacksmith',1,35,{copper_ingot:3,oak_plank:1}),
  copper_sword:r('blacksmith',1,35,{copper_ingot:3,oak_plank:1}),
  copper_hammer:r('blacksmith',2,35,{copper_ingot:3,oak_plank:2}),
  copper_saw:r('blacksmith',2,35,{copper_ingot:3,oak_plank:1}),
  copper_pan:r('blacksmith',2,35,{copper_ingot:4}),
  copper_mail:r('blacksmith',3,60,{copper_ingot:6,hog_hide:2}),
  iron_ingot:r('blacksmith',4,22,{iron_ore:2}),
  iron_pickaxe:r('blacksmith',4,90,{iron_ingot:3,maple_plank:1,hog_tusk:1}),
  iron_axe:r('blacksmith',4,90,{iron_ingot:3,maple_plank:1,hog_tusk:1}),
  iron_sword:r('blacksmith',5,100,{iron_ingot:4,maple_plank:1,hog_tusk:2}),
  iron_mail:r('blacksmith',6,130,{iron_ingot:6,shell_plate:3,hog_hide:2}),
  tusk_blade:r('blacksmith',7,260,{great_tusk:1,sun_crystal:1,iron_ingot:4}),
  oak_plank:r('carpenter',1,8,{oak_log:2}),
  oak_bow:r('carpenter',1,35,{oak_plank:3,dew_gel:2}),
  oak_staff:r('carpenter',1,35,{oak_plank:3,dew_gel:2}),
  oak_rod:r('carpenter',1,35,{oak_plank:3,copper_ingot:1}),
  hide_vest:r('carpenter',2,45,{hog_hide:3,oak_plank:1}),
  maple_plank:r('carpenter',4,22,{maple_log:2}),
  maple_rod:r('carpenter',4,90,{maple_plank:3,iron_ingot:1}),
  maple_bow:r('carpenter',5,100,{maple_plank:4,hog_tusk:2,moth_dust:1}),
  maple_staff:r('carpenter',5,100,{maple_plank:4,moth_dust:3}),
  heart_bow:r('carpenter',7,260,{heartwood:2,great_tusk:1,maple_plank:3}),
  sun_staff:r('carpenter',7,260,{heartwood:1,sun_crystal:1,great_tusk:1,maple_plank:3}),
  berry_jam:r('cook',1,14,{berry:3}),
  grilled_fish:r('cook',1,20,{silverfin:1,herb:1}),
  hog_stew:r('cook',2,34,{hog_meat:2,mushroom:2,herb:1}),
  moon_pie:r('cook',4,60,{mooncarp:1,berry:2,mushroom:1}),
  royal_feast:r('cook',6,220,{king_carp:1,hog_meat:3,herb:3,mushroom:2}),
};

export const NODES = {
  oak:{n:'Oak tree',job:'woodcutter',tier:1,hp:55,xp:11,r:.55,drop:{oak_log:[2,3]},time:28},
  maple:{n:'Maple tree',job:'woodcutter',tier:2,hp:170,xp:30,r:.6,drop:{maple_log:[2,3]},time:36},
  copper:{n:'Copper rock',job:'miner',tier:1,hp:55,xp:11,r:1,drop:{copper_ore:[2,3]},time:28},
  iron:{n:'Iron rock',job:'miner',tier:2,hp:170,xp:30,r:1.1,drop:{iron_ore:[2,3]},time:36},
  bigtree:{n:'Grandfather Oak',job:'woodcutter',tier:2,hp:1500,xp:260,r:2,drop:{heartwood:[2,2],oak_log:[8,10]},time:240,boss:1},
  bigrock:{n:'The Great Vein',job:'miner',tier:2,hp:1500,xp:260,r:2.6,drop:{sun_crystal:[1,2],iron_ore:[6,8]},time:240,boss:1},
  berry:{n:'Berry bush',pick:1,hp:1,xp:3,r:.5,drop:{berry:[2,3]},time:30},
  herb:{n:'Sweet herb',pick:1,hp:1,xp:3,r:.1,drop:{herb:[1,2]},time:30},
  mushroom:{n:'Mushrooms',pick:1,hp:1,xp:3,r:.1,drop:{mushroom:[1,2]},time:30},
};
export const FISH = {
  silverfin:{xp:14,tier:1,need:100,wild:1},
  mooncarp:{xp:34,tier:2,need:150,wild:1.35},
  king_carp:{xp:260,tier:3,need:300,wild:1.7,boss:1},
};
export const MONSTERS = {
  blob:{n:'Dewblob',lv:1,hp:42,atk:8,xp:9,sp:2.1,r:.55,see:0,drop:{dew_gel:[1,2,1]},time:22},
  hog:{n:'Snufflehog',lv:3,hp:125,atk:17,xp:24,sp:2.6,r:.7,see:7,drop:{hog_meat:[1,2,1],hog_hide:[1,1,.75],hog_tusk:[1,1,.5]},time:28},
  moth:{n:'Duskmoth',lv:5,hp:150,atk:16,xp:32,sp:2.4,r:.6,see:9,fly:1.3,drop:{moth_dust:[1,2,1]},time:30},
  snap:{n:'Stonesnap',lv:6,hp:290,atk:25,xp:46,sp:1.5,r:.95,see:6,drop:{shell_plate:[1,2,1],iron_ore:[1,1,.4]},time:34},
  tusker:{n:'Old Tusker',lv:8,hp:3400,atk:34,xp:420,sp:3.2,r:2,see:15,boss:1,drop:{great_tusk:[1,1,1],hog_meat:[4,5,1],hog_hide:[3,4,1]},time:210},
};
export const SKILLS = {
  guardian:[{id:'bash',n:'Shield bash',e:25,cd:5},{id:'whirl',n:'Whirlwind',e:40,cd:8}],
  archer:[{id:'triple',n:'Triple shot',e:25,cd:4},{id:'leap',n:'Leap shot',e:35,cd:7}],
  mage:[{id:'frost',n:'Frost ring',e:35,cd:8},{id:'meteor',n:'Falling star',e:45,cd:9}],
};

// Rank quests. key = lifetime counter, so work done before talking to the master still counts.
const q=(key,n,t,coin,say)=>({key,n,t,coin,say});
export const QUESTS = {
  miner:[q('get:copper_ore',8,'Mine 8 copper ore',40,'Rocks have a weak side. Follow the glint and hit there.'),q('sweet:miner',12,'Land 12 sweet spot hits on rocks',80,'Power is fine. Aim is better.'),q('get:iron_ore',10,'Mine 10 iron ore',160,'Iron laughs at a worn pick. Bring copper or better.'),q('node:bigrock',1,'Break the Great Vein',500,'West ridge. Bigger than my house. You will need iron.')],
  woodcutter:[q('get:oak_log',8,'Chop 8 oak logs',40,'Walk around the trunk first. The tree tells you where.'),q('sweet:woodcutter',12,'Land 12 sweet spot hits on trees',80,'Listen for the crack, not the thud.'),q('get:maple_log',10,'Chop 10 maple logs',160,'The red grove, up northwest. Mind the moths.'),q('node:bigtree',1,'Fell Grandfather Oak',500,'He drops his heartwood and grows back. He enjoys it, I think.')],
  angler:[q('get:silverfin',3,'Catch 3 silverfin',40,'Let go when it runs. Reel when it rests. That is all of fishing.'),q('fish',8,'Catch 8 fish of any kind',80,'Patience pays by the kilo.'),q('get:mooncarp',4,'Catch 4 mooncarp',160,'An oak rod tempts the pink ones.'),q('get:king_carp',1,'Land the King Carp',500,'See the swirl in the middle of the pond? That is him. He only rises for an angler of level 5.')],
  blacksmith:[q('make:copper_ingot',4,'Forge 4 copper ingots',40,'Making a sword counts too, if the ingots were yours.'),q('job:blacksmith',4,'Forge 4 pieces of gear',90,'Strike in the gold. Every time.'),q('make:iron_ingot',6,'Forge 6 iron ingots',160,'Now we are talking.'),q('great:blacksmith',5,'Make 5 things at Great quality',500,'A master is just someone who stopped missing.')],
  carpenter:[q('make:oak_plank',4,'Cut 4 oak planks',40,'Long, calm strokes. Let go on the mark.'),q('job:carpenter',3,'Build 3 pieces of gear',90,'Bows, rods, staves. If it bends, it is ours.'),q('make:maple_plank',6,'Cut 6 maple planks',160,'Maple splits if you rush it.'),q('great:carpenter',5,'Make 5 things at Great quality',500,'Make me jealous.')],
  cook:[q('make:berry_jam',2,'Cook 2 jars of berry jam',40,'Three berries, one jar, no licking the spoon.'),q('job:cook',6,'Cook 6 dishes',90,'Feed the fighters and they come back alive.'),q('make:hog_stew',4,'Cook 4 hog stews',160,'My stew has won fights. Ask the hogs.'),q('great:cook',5,'Make 5 dishes at Great quality',500,'Then you may wear the tall hat with pride.')],
  guardian:[q('kill:guardian',5,'Beat 5 monsters as Guardian',40,'Stand close. Roll away when the ground turns red.'),q('kill:hog',6,'Beat 6 Snufflehogs',90,'They charge straight. You do not have to stand there.'),q('kill:snap',4,'Beat 4 Stonesnaps',180,'They guard the iron on the west ridge.'),q('boss:guardian',1,'Beat Old Tusker as Guardian',500,'Let him hit a pillar. Then hit him.')],
  archer:[q('kill:archer',5,'Beat 5 monsters as Archer',40,'If it touches you, you stood too close.'),q('kill:blob',12,'Beat 12 Dewblobs',90,'Small targets make steady hands.'),q('kill:moth',5,'Beat 5 Duskmoths',180,'They shoot back. Keep moving sideways.'),q('boss:archer',1,'Beat Old Tusker as Archer',500,'A big target is still a target.')],
  mage:[q('kill:mage',5,'Beat 5 monsters as Mage',40,'The staff does the shouting for you.'),q('skill:mage',12,'Use mage skills 12 times',90,'Energy returns. Hesitation does not.'),q('kill:moth',8,'Beat 8 Duskmoths',180,'Their dust makes a fine staff.'),q('boss:mage',1,'Beat Old Tusker as Mage',500,'Drop a star on him. Politely.')],
};
// Main path: teaches the loop. at = map marker.
export const STORY = [
  {key:'talk:mayor',n:1,t:'Talk to Mayor Linden by the fountain',at:'mayor',coin:0},
  {key:'get:oak_log',n:4,t:'Chop 4 oak logs',at:'oak',coin:15},
  {key:'get:copper_ore',n:6,t:'Mine 6 copper ore',at:'copper',coin:15},
  {key:'weapon',n:1,t:'Make a new weapon at the forge',at:'forge',coin:30},
  {key:'kill:blob',n:3,t:'Beat 3 Dewblobs in the meadow',at:'blob',coin:30},
  {key:'fish',n:1,t:'Catch a fish at the pond',at:'pond',coin:30},
  {key:'job:cook',n:1,t:'Cook a dish at the kitchen',at:'kitchen',coin:40},
  {key:'kill:hog',n:3,t:'Beat 3 Snufflehogs',at:'hog',coin:60},
  {key:'tier3',n:1,t:'Make a piece of iron or maple gear',at:'forge',coin:120},
  {key:'kill:tusker',n:1,t:'Beat Old Tusker in the stone circle',at:'boss',coin:300},
];
export const SHOP = {bread:8,berry:6,herb:6,mushroom:8,copper_ore:10,oak_log:10,dew_gel:14};
