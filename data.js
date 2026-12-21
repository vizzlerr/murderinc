'use strict';
/* ============ MURDER INC. — game data ============ */

const PAL = {
  k:'#140c1c', w:'#f4efe0', g:'#8b8b9b', d:'#3c3548', D:'#26202f', r:'#d03a3a', R:'#7a1e2a',
  y:'#f2c440', o:'#e2762f', b:'#6b4430', B:'#3e2618', n:'#e8b88e', N:'#b77d5a', G:'#64b04a',
  h:'#2f6238', m:'#8fae6a', M:'#5c7a44', u:'#4a6fd0', U:'#26346a', v:'#8a4ab8', V:'#45205e',
  s:'#c3ccda', c:'#7fd6e6', p:'#d8dccf', t:'#b02848'
};

/* 16px sprites. '.' = transparent. */
const SPR = {
  player:[
    '................',
    '....kkkkkkk.....',
    '...kDDDDDDDk....',
    '...kDDDDDDDk....',
    '..kkrrrrrrrkk...',
    '.kDDDDDDDDDDDk..',
    '...knnnnnnnk....',
    '...knkknkknk....',
    '...knnnnnnnk....',
    '....knNNNnk.....',
    '...kkkwrwkkk....',
    '..kdddwrwdddk...',
    '..kdddwrwdddkkkk',
    '..knddddddkkgggk',
    '...kdddddddkkkk.',
    '...kdd...ddk....',
    '...kkk...kkk....'],
  zombie:[
    '................',
    '.....kkkkkk.....',
    '....kmmmmmmk....',
    '....kmkmmrmk....',
    '....kmmmmmmk....',
    '....kmRRRmmk....',
    '.....kmmmmk.....',
    '...kkbbbbbbkk...',
    '..kmkbbRbbbkmk..',
    '.kmk.kbbbbbk.kmk',
    '.kk..kbbbbbk..kk',
    '......kUUUUk....',
    '......kUkkUk....',
    '.....kUk..kUk...',
    '.....kmmk.kmmk..',
    '.....kkk...kkk..'],
  don:[
    '....kkkkkkkk....',
    '...kDDDDDDDDk...',
    '..kkrrrrrrrrkk..',
    '.kDDDDDDDDDDDDk.',
    '....kmmmmmmk....',
    '....kmrkkmrk....',
    '....kmmmmmmk....',
    '....kmkwkwmk....',
    '.....kmmmmk.....',
    '..kkkDwrwDkkk...',
    '.kDDDDwrwDDDDk..',
    '.kmkDDwrwDDkmk..',
    '.kmkDDDDDDDkmkk.',
    '..k.kDDDDDDkkyk.',
    '....kDDkkDDk.k..',
    '....kDDk.kDDk...',
    '....kkkk.kkkk...'],
  skeleton:[
    '................',
    '.....kkkkkk.....',
    '....kppppppk....',
    '....kpkkpkkk....',
    '....kpkkpkkk....',
    '....kppppppk....',
    '.....kpkpkpk....',
    '......kkkkk.....',
    '....kkkpppkkk...',
    '...kp.kpkpk.pk..',
    '..kp..kpppk..pk.',
    '..kk...kpk...kk.',
    '.......kpk......',
    '......kp.pk.....',
    '.....kp...pk....',
    '.....kk...kk....'],
  bat:[
    '................',
    '................',
    'kk............kk',
    'kVk...k..k...kVk',
    'kVVk..kkkk..kVVk',
    'kVVVkkVVVVkkVVVk',
    'kVVVVVVrrVVVVVVk',
    'kVVVVVVVVVVVVVVk',
    '.kVVkVVwwVVkVVk.',
    '.kVk.kVVVVk.kVk.',
    '..k...kVVk...k..',
    '.......kk.......'],
  ghost:[
    '................',
    '.....kkkkkk.....',
    '....kppppppk....',
    '...kppppppppk...',
    '...kpkkppkkpk...',
    '...kpkkppkkpk...',
    '...kppppppppk...',
    '...kppkkkkppk...',
    '...kpppkkpppk...',
    '..kppppppppppk..',
    '..kppppppppppk..',
    '.kppppppppppppk.',
    '.kppkppppkpppk..',
    '.kpk.kppk.kppk..',
    '.kk...kk...kk...'],
  vampire:[
    '................',
    '.....kkkkkk.....',
    '....kDDDDDDk....',
    '...kDDpppDDDk...',
    '...kDppppppDk...',
    '...kpkrpprkpk...',
    '...kppppppppk...',
    'kk..kpwppwpk..kk',
    'kRk..kppppk..kRk',
    'kRRkkkDwwDkkkRRk',
    'kRRRkDDrrDDkRRRk',
    '.kRRkDDDDDDkRRk.',
    '..kRkDDDDDDkRk..',
    '...kkDDDDDDkk...',
    '.....kDDkDDk....',
    '.....kkk.kkk....'],
  werewolf:[
    '................',
    '...k........k...',
    '..kbk......kbk..',
    '..kbbkkkkkkbbk..',
    '..kbbbbbbbbbbk..',
    '.kbbybbbbbbybbk.',
    '.kbbbbbbbbbbbbk.',
    '..kbbNNNNNNbbk..',
    '..kbNwkkkkwNbk..',
    '...kNwrrrrwNk...',
    '..kbkNNNNNNkbk..',
    '.kbbbbbbbbbbbbk.',
    'kbkbbbbBBbbbbkbk',
    'kwk.kbbbbbbk.kwk',
    '....kbbk.kbbk...',
    '...kwwk...kwwk..'],
  spider:[
    '................',
    '.....kkkkkk.....',
    '....kDDDDDDk....',
    '...kDDvDDvDDk...',
    '...kDDDvvDDDk...',
    'k..kDDDDDDDDk..k',
    '.k.kDDDDDDDDk.k.',
    '..kkkDDDDDDkkk..',
    'kkk.krrkkrrk.kkk',
    '...kkDDDDDDkk...',
    '..k.kkDDDDkk.k..',
    '.k..k.kkkk.k..k.',
    'k..k........k..k',
    '..k..........k..',
    '.k............k.'],
  witch:[
    '.......k........',
    '......kVk.......',
    '.....kVVk.......',
    '....kVVVVk......',
    '...kVVVVVVk.....',
    '.kkkkkyykkkkk...',
    'kVVVVVVVVVVVVk..',
    '...kGGGGGGk.....',
    '...kGkGGkGk.....',
    '...kGGGGGGk.....',
    '...kGGkkGGk.....',
    '....kVVVVk..k...',
    '...kVVVVVVk.kb..',
    '..kVVVVVVVVkb...',
    '..kVVVVVVVVb....',
    '..kkkkkkkkkb....'],
  giant:[
    '....kkkkkkkk....',
    '...kNNNNNNNNk...',
    '...kNkkNNkkNk...',
    '...kNrkNNkrNk...',
    '...kNNNNNNNNk...',
    '...kNNkkkkNNk...',
    '..kkkNwkkwNkkk..',
    '.kNNkbbbbbbkNNk.',
    'kNNkbbbbbbbbkNNk',
    'kNNkbbbBBbbbkNNk',
    'kNNkbbbbbbbbkNNk',
    '.kk.kBBBBBBk.kk.',
    '....kbbkkbbk....',
    '....kbbk.kbbk...',
    '...kNNNk.kNNNk..',
    '...kkkk...kkkk..'],
  torch:[
    '..y...',
    '.yoy..',
    '.oyo..',
    '..o...',
    '.kbk..',
    '..b...',
    '..b...',
    '..k...']
};

/* 8px icons */
const ICO = {
  gun:['........','kkkkkkkk','kssssssk','kkkbbkkk','...bbk..','...bbk..','...kkk..','........'],
  blade:['.......k','......ks','.....ks.','....ks..','k.kks...','.kbk....','kbkk....','kk......'],
  shield:['.kkkkkk.','kssssssk','ksuuuusk','ksuuuusk','ksuuuusk','.ksuusk.','..kssk..','...kk...'],
  skull:['.kkkkkk.','kwwwwwwk','kwkwwkwk','kwkwwkwk','kwwwwwwk','.kwkwkk.','.kwwwwk.','..kkkk..'],
  coin:['..kkkk..','.kyyyyk.','kyykkyyk','kyykyyyk','kyyykkyk','kyykkyyk','.kyyyyk.','..kkkk..'],
  fang:['........','kkkkkkkk','krrrrrrk','kwrrrrwk','kwk..kwk','.k....k.','........','........'],
  moon:['..kkkk..','.kyyk...','kyyk....','kyyk....','kyyk....','kyyyk...','.kyyykk.','..kkkk..'],
  eye:['........','..kkkk..','.kwwwwk.','kwwvvwwk','kwwvvwwk','.kwwwwk.','..kkkk..','........'],
  fire:['...k....','..kok...','..koyk..','.koyyok.','.kyyyok.','koyyyyok','.kooook.','..kkkk..'],
  drop:['...k....','..krk...','..krk...','.krrrk..','krrrrrk.','krrwrrk.','.krrrk..','..kkk...'],
  heart:['.kk..kk.','krrkkrrk','krrrrrrk','krrrrrrk','.krrrrk.','..krrk..','...kk...','........'],
  arrow:['...kk...','..kGGk..','.kGGGGk.','kkGGGGkk','..kGGk..','..kGGk..','..kGGk..','..kkkk..'],
  quest:['.kkkkk..','kyyyyyk.','kykkkyk.','...kyyk.','..kyk...','..kkk...','..kyk...','..kkk...'],
  crown:['........','k.k.k.k.','kykykyk.','kyyyyyk.','kyryyrk.','kyyyyyk.','kkkkkkk.','........'],
  bottle:['..kk....','..kgk...','..kgk...','.kbbbk..','kbbbbbk.','kbyyybk.','kbbbbbk.','.kkkkk..'],
  chest:['........','.kkkkkk.','kbbbbbbk','kkkyykkk','kbbyybbk','kbbbbbbk','kkkkkkkk','........'],
  book:['.kkkkkk.','kRRRRRRk','kRwwwwRk','kRRRRRRk','kRwwwwRk','kRRRRRRk','kwwwwwwk','kkkkkkkk'],
  star:['...kk...','..kyyk..','kkkyykkk','kyyyyyyk','.kyyyyk.','.kyykyyk','kyk..kyk','kk....kk'],
  plus:['........','...kk...','..kGGk..','.kkGGkk.','kGGGGGGk','.kkGGkk.','..kGGk..','...kk...'],
  diamond:['........','.kkkkkk.','krrwrrrk','.krrrrk.','..krrk..','...kk...','........','........'],
  door:['.kkkkkk.','kbbbbbbk','kbBbbBbk','kbBbbBbk','kbbbbbyk','kbBbbBbk','kbBbbBbk','kkkkkkkk'],
  hat:['........','..kkkk..','.kDDDDk.','.kDDDDk.','.krrrrk.','kDDDDDDk','kkkkkkkk','........']
};

/* status effects: [name, icon, description] */
const ST = {
  muscle:['Muscle','arrow','+1 damage per stack on attacks.'],
  weak:['Weak','skull','Deals 25% less damage. Wears off by 1 each turn.'],
  mark:['Marked','eye','Takes 50% more damage. Wears off by 1 each turn.'],
  bleed:['Bleed','drop','Loses HP equal to Bleed each turn, then Bleed drops by 1. Ignores Cover.'],
  thorns:['Retaliate','shield','Whenever hit by an attack, deal this much damage back.'],
  ritual:['Blood Oath','drop','Gain this much Muscle at the start of each turn.'],
  plating:['Kevlar Soul','shield','Gain this much Cover at the start of each turn.'],
  serrated:['Wolfsbane Rounds','blade','Your attacks also apply this much Bleed.'],
  loan:['Loan Shark','coin','Gain this much cash at the start of each turn.'],
  necro:['Necro Contract','book','When an enemy dies: gain 1 Nerve and draw 2.'],
  draw:['Phantom Crew','eye','Draw this many extra cards each turn.'],
  regen:['Werewolf Blood','heart','Heal this much HP at the start of each turn.'],
  armor:['Gargoyle Skin','shield','Take this much less damage from every enemy hit.'],
  mist:['Mist Form','eye','Every enemy hit deals at most 1 damage until your next turn.'],
  nerve:['Made Man','crown','Gain this much extra Nerve every turn.']
};
const POWTXT = {
  thorns:n=>`Retaliate ${n} (hit back when struck).`,
  ritual:n=>`Start of turn: gain ${n} Muscle.`,
  plating:n=>`Start of turn: gain ${n} Cover.`,
  serrated:n=>`Your attacks apply ${n} Bleed.`,
  loan:n=>`Start of turn: gain $${n}.`,
  necro:()=>`When an enemy dies: +1 Nerve, draw 2.`,
  regen:n=>`Start of turn: heal ${n} HP.`,
  armor:n=>`Enemy hits deal ${n} less.`,
  mist:()=>`Enemy hits deal at most 1 until next turn.`,
  nerve:n=>`+${n} Nerve every turn.`,
  draw:n=>`Draw ${n} extra card${n>1?'s':''} each turn.`
};

/* ---------- CARDS ----------
 ty: atk/skl/pow/cur  r: b basic, c common, u uncommon, r rare, s special(event), x curse
 fx ops: d dmg [n,hits,vsTag] | all | rnd [min,max] | b cover | bl/blall bleed | wk/wkall | mk/mkall
 mus | dr draw | en nerve | cash | pay | heal | hurt | bounty/killheal/killen/killmax (on kill)
 pw [status,n] | cashcover [pct,max] | cashdmg [pct,max] | exe [pct,bossDmg] | frenzy [n,hits,lowHits] | dbl [n,bonus]
*/
const CARDS = {
  whip:{n:'Pistol Whip',c:1,ty:'atk',r:'b',ic:'gun',fx:[['d',6]],u:[['d',9]]},
  duck:{n:'Duck & Cover',c:1,ty:'skl',r:'b',ic:'shield',fx:[['b',5]],u:[['b',8]]},
  tommy:{n:'Tommy Gun',c:2,ty:'atk',r:'b',ic:'gun',fx:[['d',5,3]],u:[['d',6,3]]},
  dice:{n:'Loaded Dice',c:0,ty:'skl',r:'b',ic:'coin',fx:[['dr',2],['cash',4]],u:[['dr',3],['cash',6]]},
  hexdoll:{n:'Hex Doll',c:1,ty:'skl',r:'b',ic:'eye',fx:[['wk',1],['mk',1],['bl',2]],u:[['wk',2],['mk',2],['bl',3]]},

  silver:{n:'Silver Bullet',c:1,ty:'atk',r:'c',ic:'gun',fx:[['d',7,1,'beast']],u:[['d',10,1,'beast']]},
  molotov:{n:'Holy Molotov',c:1,ty:'atk',r:'c',ic:'fire',fx:[['all',4,1,'undead']],u:[['all',6,1,'undead']]},
  stake:{n:'Stake to the Heart',c:2,ty:'atk',r:'c',ic:'blade',fx:[['d',13,1,'undead']],u:[['d',17,1,'undead']]},
  shiv:{n:'Shiv',c:0,ty:'atk',r:'c',ic:'blade',fx:[['d',3],['bl',1]],u:[['d',4],['bl',2]]},
  jab:{n:'Brass Knuckles',c:1,ty:'atk',r:'c',ic:'blade',fx:[['d',5],['dr',1]],u:[['d',8],['dr',1]]},
  kneecap:{n:'Kneecap',c:1,ty:'atk',r:'c',ic:'blade',fx:[['d',5],['wk',2]],u:[['d',7],['wk',3]]},
  shake:{n:'Shakedown',c:1,ty:'atk',r:'c',ic:'coin',fx:[['d',7],['bounty',12]],u:[['d',10],['bounty',18]]},
  shoes:{n:'Concrete Shoes',c:1,ty:'skl',r:'c',ic:'skull',fx:[['mk',2],['wk',1]],u:[['mk',3],['wk',2]]},
  fedora:{n:'Tip the Fedora',c:0,ty:'skl',r:'c',ic:'hat',fx:[['b',3],['dr',1]],u:[['b',5],['dr',1]]},
  caddy:{n:'Armored Caddy',c:2,ty:'skl',r:'c',ic:'shield',fx:[['b',13]],u:[['b',17]]},
  dust:{n:'Grave Dust',c:1,ty:'skl',r:'c',ic:'skull',fx:[['b',6],['wkall',1]],u:[['b',8],['wkall',2]]},
  wolfsbane:{n:'Wolfsbane Blade',c:1,ty:'atk',r:'c',ic:'blade',fx:[['d',5],['bl',3]],u:[['d',6],['bl',5]]},
  snake:{n:'Snake Eyes',c:1,ty:'atk',r:'c',ic:'coin',fx:[['rnd',2,14]],u:[['rnd',5,18]]},
  bribe:{n:'Grease the Palm',c:0,ty:'skl',r:'c',ic:'coin',fx:[['pay',8],['b',10]],u:[['pay',8],['b',14]]},
  hush:{n:'Hush Money',c:0,ty:'skl',r:'c',ic:'coin',fx:[['pay',15],['en',2]],u:[['pay',8],['en',2]],x:1},
  ambush:{n:'Back Alley Ambush',c:1,ty:'atk',r:'c',ic:'blade',fx:[['dbl',6,6]],u:[['dbl',8,8]]},
  garrote:{n:'Spider-Silk Garrote',c:1,ty:'atk',r:'c',ic:'drop',fx:[['d',3],['bl',5]],u:[['d',4],['bl',7]]},

  stitches:{n:'Back-Alley Stitches',c:1,ty:'skl',r:'c',ic:'heart',fx:[['heal',5]],u:[['heal',8]],x:1},
  gin:{n:'Bathtub Gin',c:0,ty:'skl',r:'c',ic:'bottle',fx:[['heal',3],['dr',1]],u:[['heal',5],['dr',1]],x:1},

  sandbag:{n:'Sandbag Wall',c:1,ty:'skl',r:'c',ic:'shield',fx:[['b',7],['nextb',4]],u:[['b',9],['nextb',6]]},
  bodyguard:{n:'Hired Bodyguard',c:1,ty:'skl',r:'c',ic:'hat',fx:[['b',6],['pw','thorns',2]],u:[['b',8],['pw','thorns',3]]},
  moonshine:{n:'Moonshine Courage',c:1,ty:'skl',r:'c',ic:'bottle',fx:[['mus',2]],u:[['mus',3]],x:1},

  typewriter:{n:'Chicago Typewriter',c:2,ty:'atk',r:'u',ic:'gun',fx:[['all',5,2]],u:[['all',7,2]]},
  bloodmoney:{n:'Blood Money',c:1,ty:'skl',r:'u',ic:'coin',fx:[['cashcover',10,25]],u:[['cashcover',15,35]]},
  kiss:{n:'Vampiric Kiss',c:2,ty:'atk',r:'u',ic:'fang',fx:[['d',10],['heal',4]],u:[['d',13],['heal',6]]},
  frenzy:{n:'Moonlight Frenzy',c:1,ty:'atk',r:'u',ic:'moon',fx:[['frenzy',3,3,5]],u:[['frenzy',4,3,5]]},
  racket:{n:'Protection Racket',c:1,ty:'pow',r:'u',ic:'shield',fx:[['pw','thorns',3]],u:[['pw','thorns',5]]},
  oath:{n:'Blood Oath',c:2,ty:'pow',r:'u',ic:'drop',fx:[['pw','ritual',1]],u:[['pw','ritual',1]],uc:1},
  vest:{n:'Kevlar Soul',c:1,ty:'pow',r:'u',ic:'shield',fx:[['pw','plating',3]],u:[['pw','plating',5]]},
  rounds:{n:'Wolfsbane Rounds',c:1,ty:'pow',r:'u',ic:'gun',fx:[['pw','serrated',1]],u:[['pw','serrated',2]]},
  loanshark:{n:'Loan Shark',c:1,ty:'pow',r:'u',ic:'coin',fx:[['pw','loan',5]],u:[['pw','loan',8]]},
  hitlist:{n:'Hit List',c:1,ty:'skl',r:'u',ic:'book',fx:[['mkall',2]],u:[['mkall',3]]},
  offer:{n:"An Offer He Can't Refuse",c:1,ty:'skl',r:'u',ic:'eye',fx:[['wk',3],['mk',2]],u:[['wk',4],['mk',3]],x:1},
  bodybag:{n:'Body Bag',c:1,ty:'atk',r:'u',ic:'skull',fx:[['d',9],['killheal',5],['killen',1]],u:[['d',12],['killheal',6],['killen',1]]},
  seance:{n:'Seance',c:1,ty:'skl',r:'u',ic:'eye',fx:[['dr',3]],u:[['dr',4]]},
  mixer:{n:'Cement Mixer',c:2,ty:'atk',r:'u',ic:'skull',fx:[['d',12],['mk',2]],u:[['d',16],['mk',2]]},
  hellhound:{n:'Hellhound Whistle',c:1,ty:'atk',r:'u',ic:'fire',fx:[['all',4],['blall',2]],u:[['all',5],['blall',3]]},
  dirty:{n:'Dirty Money',c:0,ty:'skl',r:'u',ic:'coin',fx:[['en',2]],u:[['en',2],['cash',10]],x:1},
  ledger:{n:'Grim Ledger',c:1,ty:'skl',r:'u',ic:'book',fx:[['b',8],['dr',1]],u:[['b',11],['dr',1]]},
  transfusion:{n:'Blood Transfusion',c:1,ty:'skl',r:'u',ic:'drop',fx:[['pay',25],['heal',8]],u:[['pay',20],['heal',11]]},
  siphon:{n:'Leech Siphon',c:1,ty:'atk',r:'u',ic:'fang',fx:[['drain',7,50]],u:[['drain',10,50]]},
  wolfblood:{n:'Werewolf Blood',c:1,ty:'pow',r:'u',ic:'moon',fx:[['pw','regen',2]],u:[['pw','regen',3]]},
  stoneskin:{n:'Gargoyle Skin',c:1,ty:'pow',r:'u',ic:'shield',fx:[['pw','armor',1]],u:[['pw','armor',2]]},
  humanshield:{n:'Human Shield',c:1,ty:'skl',r:'u',ic:'skull',fx:[['b',14]],u:[['b',19]],x:1},
  buckshot:{n:'Silver Buckshot',c:2,ty:'atk',r:'u',ic:'gun',fx:[['all',6,1,'beast']],u:[['all',9,1,'beast']]},

  godfather:{n:"The Godfather's Word",c:2,ty:'skl',r:'r',ic:'crown',fx:[['wkall',3],['mkall',3]],u:[['wkall',3],['mkall',3]],uc:1,x:1},
  massacre:{n:"Valentine's Massacre",c:3,ty:'atk',r:'r',ic:'gun',fx:[['all',15]],u:[['all',20]]},
  lycan:{n:'Lycanthropy',c:2,ty:'pow',r:'r',ic:'moon',fx:[['mus',3],['hurt',3]],u:[['mus',4],['hurt',2]]},
  feast:{n:'Blood Feast',c:2,ty:'atk',r:'r',ic:'fang',fx:[['d',14],['killmax',3]],u:[['d',18],['killmax',4]],x:1},
  necro:{n:"Necromancer's Contract",c:1,ty:'pow',r:'r',ic:'book',fx:[['pw','necro',1]],uc:0},
  fishes:{n:'Sleeps with the Fishes',c:2,ty:'atk',r:'r',ic:'skull',fx:[['d',10],['exe',30,25]],u:[['d',14],['exe',40,30]]},
  golden:{n:'Golden Gun',c:1,ty:'atk',r:'r',ic:'coin',fx:[['cashdmg',15,40]],u:[['cashdmg',20,60]]},
  loyalty:{n:'Undying Loyalty',c:2,ty:'skl',r:'r',ic:'shield',fx:[['b',20],['heal',3]],u:[['b',26],['heal',5]]},
  lastrites:{n:'Last Rites',c:2,ty:'skl',r:'r',ic:'star',fx:[['heal',14],['b',6]],u:[['heal',18],['b',8]],x:1},
  mistform:{n:'Mist Form',c:2,ty:'skl',r:'r',ic:'eye',fx:[['pw','mist',1]],uc:1,x:1},
  mademan:{n:'Made Man',c:3,ty:'pow',r:'r',ic:'crown',fx:[['pw','nerve',1]],uc:2},
  crew:{n:'Phantom Crew',c:1,ty:'pow',r:'r',ic:'eye',fx:[['pw','draw',1]],uc:0},

  badge:{n:'Badge Shot',c:1,ty:'atk',r:'s',ic:'gun',fx:[['d',9],['mk',2]],u:[['d',12],['mk',3]]},
  informant:{n:'Informant',c:0,ty:'skl',r:'s',ic:'eye',fx:[['dr',2]],u:[['dr',3]]},
  feral:{n:'Feral Rage',c:0,ty:'atk',r:'s',ic:'moon',fx:[['d',9],['hurt',2]],u:[['d',13],['hurt',2]]},

  bloodlust:{n:'Bloodlust',c:-1,ty:'cur',r:'x',ic:'drop',et:['hurt',2],d:'Unplayable. If in hand at end of turn, lose 2 HP.'},
  haunted:{n:'Haunted',c:-1,ty:'cur',r:'x',ic:'skull',d:'Unplayable. A ghost that clogs your hand.'},
  debt:{n:'Debt',c:-1,ty:'cur',r:'x',ic:'coin',et:['cashloss',6],d:'Unplayable. If in hand at end of turn, lose $6.'}
};

/* ---------- ABILITIES (relics) ----------  r: s starter, c, u, r, b boss (drawback) */
const RELICS = {
  knuckles:{n:'Brass Knuckles',ic:'blade',r:'s',d:'Start each fight with 2 Muscle.'},
  rabbit:{n:"Lucky Rabbit's Foot",ic:'coin',r:'s',d:'+40% cash from kills. Black Market prices 10% lower.'},
  hexbag:{n:'Voodoo Hex Bag',ic:'eye',r:'s',d:'Start of fight: apply 1 Marked to ALL enemies.'},

  vest:{n:'Bulletproof Vest',ic:'shield',r:'c',d:'Start each fight with 8 Cover.'},
  chalice:{n:'Blood Chalice',ic:'fang',r:'c',d:'Heal 5 HP after each fight.'},
  pelt:{n:'Wolf Pelt Coat',ic:'moon',r:'c',d:'+12 Max HP.',get:r=>{r.maxHp+=12;r.hp+=12;}},
  blackcat:{n:'Black Cat',ic:'eye',r:'c',d:'Start of fight: apply 1 Weak to ALL enemies.'},
  cigar:{n:'Cuban Cigar Box',ic:'chest',r:'c',d:'Draw 2 extra cards on your first turn.'},
  watch:{n:"Dead Man's Watch",ic:'coin',r:'c',d:'Gain 1 extra Nerve on your first turn.'},
  bloodyledger:{n:'Bloody Ledger',ic:'book',r:'c',d:'Each kill pays an extra $9.'},
  flask:{n:'Holy Water Flask',ic:'bottle',r:'c',d:'Start of fight: deal 6 damage to all Undead.'},
  safe:{n:'Iron Safe',ic:'chest',r:'c',d:'After each fight, earn 5% interest on your cash (max $15).'},

  chainmail:{n:'Chainmail Undershirt',ic:'shield',r:'c',d:'Gain 2 Cover at the start of every turn.'},
  vheart:{n:'Vampire Heart',ic:'heart',r:'u',d:'After every fight, gain 1 Max HP.'},
  lastsupper:{n:'The Last Supper',ic:'bottle',r:'u',d:'Heal 15 HP at the start of every boss fight.'},
  drum:{n:'Drum Magazine',ic:'gun',r:'u',d:'Your first Attack each turn deals +4 damage.'},
  thimble:{n:"Witch's Thimble",ic:'star',r:'u',d:'Whenever you play a Power, deal 4 damage to ALL enemies.'},
  collar:{n:'Hellhound Collar',ic:'fire',r:'u',d:'When an enemy dies, deal 8 damage to a random enemy.'},
  pen:{n:"Consigliere's Pen",ic:'book',r:'u',d:'Black Market prices are 20% lower.'},
  garlic:{n:'Garlic Chain',ic:'shield',r:'u',d:'Take 1 less damage from every hit.'},
  teeth:{n:'Rosary of Teeth',ic:'fang',r:'u',d:'Bleed you apply is increased by 1.'},
  crookedbadge:{n:'Crooked Badge',ic:'star',r:'u',d:'Every Heat increase is reduced by 1.'},
  zippo:{n:'Hellfire Zippo',ic:'fire',r:'u',d:'Start of fight: apply 2 Bleed to ALL enemies.'},

  omerta:{n:'Omerta Pin',ic:'crown',r:'r',d:'Once per run, when you would die, survive at 30% HP instead.'},
  locket:{n:'Full Moon Locket',ic:'moon',r:'r',d:'Start of fight: if below 50% HP, gain 3 Muscle.'},
  idol:{n:'Blood Moon Idol',ic:'moon',r:'r',d:'Every 3rd turn of a fight, gain 2 Muscle.'},
  signet:{n:'Skull Signet',ic:'skull',r:'r',d:'Draw 1 extra card each turn.'},

  devilledger:{n:"Devil's Ledger",ic:'book',r:'b',d:'+1 Nerve every turn. Gain 3 Heat now.',get:r=>{addHeat(3);}},
  crown:{n:'Cursed Crown',ic:'crown',r:'b',d:'+1 Nerve every turn. Add 2 Haunted curses to your deck.',get:r=>{addCard('haunted');addCard('haunted');}},
  pact:{n:'Blood Pact',ic:'drop',r:'b',d:'+1 Nerve every turn. Lose 12 Max HP.',get:r=>{r.maxHp=Math.max(10,r.maxHp-12);r.hp=Math.min(r.hp,r.maxHp);}},
  coffinbed:{n:'Velvet Coffin',ic:'chest',r:'b',d:'+1 Nerve every turn. Speakeasies can no longer heal you.'}
};
const ENERGY_RELICS = ['devilledger','crown','pact','coffinbed'];

/* ---------- ENEMIES ----------
 move: nm name, d dmg, h hits, b block, mus, wk, mk, bl (to player), heal, sum (summon key) */
const ENEMIES = {
  shambler:{n:'Shambler',sp:'zombie',hp:[17,21],tags:['undead'],cash:[8,12],moves:[{nm:'Bite',d:7},{nm:'Groan',mus:2},{nm:'Rotten Claw',d:4,bl:2}]},
  skeleton:{n:'Skeleton Goon',sp:'skeleton',hp:[13,16],tags:['undead'],cash:[7,10],moves:[{nm:'Bone Club',d:6},{nm:'Rattle',b:6,d:3}]},
  bat:{n:'Grave Bat',sp:'bat',hp:[9,12],tags:['beast'],cash:[5,8],moves:[{nm:'Nip',d:3,h:2},{nm:'Screech',wk:1,d:2}]},
  ghoul:{n:'Ghoul',sp:'zombie',pal:{m:'g',M:'d',b:'R'},hp:[24,28],tags:['undead'],cash:[10,14],moves:[{nm:'Maul',d:10},{nm:'Feast',heal:6,mus:1},{nm:'Slash',d:5,mk:1}]},

  thrall:{n:'Vampire Thrall',sp:'vampire',pal:{R:'U'},hp:[30,34],tags:['undead'],cash:[14,18],moves:[{nm:'Drain',d:9,heal:4},{nm:'Mesmerize',wk:2,d:5},{nm:'Mist Form',b:10}]},
  werewolf:{n:'Werewolf',sp:'werewolf',hp:[36,40],tags:['beast'],cash:[15,20],moves:[{nm:'Claw Flurry',d:4,h:3},{nm:'Howl',mus:3},{nm:'Rend',d:11,bl:2}]},
  spider:{n:'Giant Spider',sp:'spider',hp:[30,34],tags:['beast'],cash:[14,18],moves:[{nm:'Venom Bite',d:8,bl:3},{nm:'Web',wk:2,mk:1},{nm:'Skitter',b:8,d:4}]},
  witch:{n:'Swamp Witch',sp:'witch',hp:[26,30],tags:['occult'],cash:[16,20],moves:[{nm:'Hex',mk:2,wk:1},{nm:'Eldritch Bolt',d:12},{nm:'Brew',heal:8,b:6}]},
  spiderling:{n:'Spiderling',sp:'spider',sc:0.7,hp:[9,11],tags:['beast'],cash:[3,5],moves:[{nm:'Bite',d:4,bl:1},{nm:'Skitter',b:4,d:2}]},

  hillgiant:{n:'Hill Giant',sp:'giant',hp:[62,68],tags:['giant'],cash:[22,28],ai:'seq',moves:[{nm:'Wind Up',b:12,mus:3},{nm:'SMASH',d:18},{nm:'Stomp',d:9,wk:1}]},
  golem:{n:'Stone Golem',sp:'giant',pal:{N:'g',b:'d',B:'D',n:'s'},hp:[50,56],tags:['occult'],cash:[20,26],moves:[{nm:'Harden',b:18},{nm:'Crush',d:14},{nm:'Quake',d:7,mk:1}]},
  banshee:{n:'Banshee',sp:'ghost',pal:{p:'c'},hp:[38,42],tags:['undead'],cash:[20,25],moves:[{nm:'Wail',wk:2,mk:2,d:4},{nm:'Shriek',d:7,h:2},{nm:'Fade',b:14}]},
  lich:{n:'Lich Acolyte',sp:'skeleton',pal:{p:'s',k:'V'},hp:[40,46],tags:['undead'],cash:[22,28],moves:[{nm:'Soul Bolt',d:13},{nm:'Dark Pact',mus:3,heal:6},{nm:'Wither',wk:2,bl:4}]},

  butcher:{n:'Ghoul Butcher',sp:'zombie',pal:{m:'r',M:'R',b:'w'},sc:1.25,hp:[52,56],tags:['undead'],cash:[30,40],elite:1,moves:[{nm:'Cleaver',d:15},{nm:'Gorge',heal:10,mus:2},{nm:'Hack',d:6,h:2,bl:2}]},
  bonelord:{n:'Bone Collector',sp:'skeleton',pal:{p:'y'},sc:1.25,hp:[50,54],tags:['undead'],cash:[30,40],elite:1,moves:[{nm:'Bone Spear',d:12},{nm:'Ossify',b:15,mus:2},{nm:'Rattle Bones',d:5,h:2,wk:1}]},
  direwolf:{n:'Dire Werewolf',sp:'werewolf',pal:{b:'d',B:'D',y:'r'},sc:1.3,hp:[82,88],tags:['beast'],cash:[45,55],elite:1,moves:[{nm:'Savage',d:6,h:3},{nm:'Blood Moon',mus:3,b:10},{nm:'Throat Rip',d:14,bl:3}]},
  brood:{n:'Brood Mother',sp:'spider',pal:{D:'V',v:'r'},sc:1.35,hp:[74,80],tags:['beast'],cash:[45,55],elite:1,moves:[{nm:'Lay Eggs',sum:'spiderling'},{nm:'Venom Fang',d:12,bl:4},{nm:'Cocoon',wk:2,mk:2,b:10}]},
  vamplt:{n:'Vampire Lieutenant',sp:'vampire',pal:{R:'v'},sc:1.3,hp:[80,86],tags:['undead'],cash:[45,55],elite:1,moves:[{nm:'Bloodletting',d:6,h:2,heal:6},{nm:'Dominate',wk:2,mk:2,d:6},{nm:'Bat Cloak',b:16,mus:2}]},
  frostgiant:{n:'Frost Giant',sp:'giant',pal:{N:'c',n:'w',b:'u',B:'U'},sc:1.3,hp:[128,138],tags:['giant'],cash:[60,75],elite:1,ai:'seq',moves:[{nm:'Glacier Skin',b:20,mus:3},{nm:'Avalanche',d:24},{nm:'Frostbite',d:8,h:2,wk:2}]},
  lichlord:{n:'Lich Consigliere',sp:'skeleton',pal:{p:'v',k:'V'},sc:1.3,hp:[120,128],tags:['undead'],cash:[60,75],elite:1,moves:[{nm:'Raise Dead',sum:'skeleton'},{nm:'Death Bolt',d:16},{nm:'Soul Tax',wk:2,mk:1,bl:4}]},

  don:{n:'The Rotten Don',sp:'don',sc:1.5,hp:[150,150],tags:['undead'],cash:[100,100],boss:1,ai:'seq',
    moves:[{nm:'Call the Bats',sum:'bat',n:1},{nm:'Tommy Gun',d:3,h:3},{nm:'Business Meeting',b:10,mus:1},{nm:'Rotten Kiss',d:9,wk:1},{nm:'Make an Example',d:14}]},
  count:{n:'Count Vlad Moretti',sp:'vampire',pal:{R:'t',D:'k',p:'s'},sc:1.55,hp:[202,202],tags:['undead'],cash:[150,150],boss:1,ai:'seq',
    moves:[{nm:'Night Falls',mus:2,b:12},{nm:'Exsanguinate',d:13,heal:6},{nm:'Swarm of Bats',sum:'bat',n:1},{nm:'Hypnotize',wk:2,mk:1,d:5},{nm:'Bloodstorm',d:4,h:4,bl:2}]},
  goliath:{n:'Goliath, King of the Hill',sp:'giant',pal:{b:'R',B:'k'},sc:1.7,hp:[260,260],tags:['giant'],cash:[250,250],boss:1,ai:'seq',
    moves:[{nm:'Survey the Turf',b:15,mus:2},{nm:'Earthshaker',d:16,wk:2},{nm:'Pulverize',d:7,h:3},{nm:'Throw a Goon',d:12,mk:1},{nm:'Mountain Fall',d:25}]}
};

const ENC = {
  1:{easy:[['shambler'],['skeleton','bat'],['bat','bat']],
     n:[['shambler','bat'],['ghoul'],['bat','bat','bat'],['skeleton','skeleton'],['ghoul','bat'],['shambler','skeleton']],
     e:[['butcher'],['bonelord','bat']], boss:'don', ambush:'bat'},
  2:{n:[['thrall'],['werewolf'],['spider','bat'],['witch','skeleton'],['thrall','bat'],['spider','spiderling','spiderling'],['witch','thrall']],
     e:[['direwolf'],['brood'],['vamplt','bat']], boss:'count', ambush:'skeleton'},
  3:{n:[['hillgiant'],['golem','bat'],['banshee','skeleton'],['lich'],['banshee','banshee'],['werewolf','witch'],['golem','spiderling']],
     e:[['frostgiant'],['lichlord','skeleton']], boss:'goliath', ambush:'spider'}
};
const ACTNAME = {1:'The Boneyard',2:'Bloodline Boulevard',3:'Titan Heights'};

const CHARS = {
  vito:{n:'Vito "The Knuckles"',d:'A bruiser. Hits hard and takes a beating.',hp:85,cash:60,
    deck:['whip','whip','whip','whip','whip','duck','duck','duck','duck','tommy'],relic:'knuckles',pal:{},cost:0},
  lou:{n:'Lucky Lou',d:'A gambler. Gets rich fast and buys his way out of trouble.',hp:78,cash:150,
    deck:['whip','whip','whip','whip','duck','duck','duck','duck','dice','bribe'],relic:'rabbit',pal:{D:'U',d:'u',r:'y'},cost:10},
  morticia:{n:'Madame Morticia',d:'A voodoo consigliere. Hexes, bleeds and curses.',hp:64,cash:80,
    deck:['whip','whip','whip','whip','duck','duck','duck','duck','hexdoll','shiv'],relic:'hexbag',pal:{D:'V',d:'v',r:'c',n:'p',N:'g'},cost:20}
};

const PERKS = {
  hp:{n:'Thick Skin',d:'+5 Max HP per level.',max:3,cost:[6,10,14]},
  cash:{n:'Nest Egg',d:'+$30 starting cash per level.',max:3,cost:[5,8,12]},
  conn:{n:'Connections',d:'Start each run with a random common ability.',max:1,cost:[15]},
  inside:{n:'Inside Man',d:'Black Market prices 10% lower.',max:1,cost:[12]}
};

const DOOR = {
  fight:{n:'Street Brawl',h:'Fight for cash and a card',ic:'blade'},
  elite:{n:'Made Monster',h:'Tough fight, big payout, ability',ic:'skull'},
  event:{n:'Odd Job',h:'A choice, with consequences',ic:'quest'},
  shop:{n:'Black Market',h:'Spend your dirty money',ic:'coin'},
  rest:{n:'Speakeasy',h:'Rest, sharpen up or lay low',ic:'bottle'},
  treasure:{n:'Stash House',h:'Free loot. Probably.',ic:'chest'},
  train:{n:'Training Den',h:'Get permanently stronger',ic:'arrow'},
  boss:{n:'THE BOSS',h:'Take over the territory',ic:'crown'}
};

/* ---------- EVENTS ----------  go() returns string, or {txt, fight, kind, cash, pick, n} */
const EVENTS = [
  {id:'cop',t:'The Crooked Cop',ic:'eye',
   txt:'A detective with bloodshot eyes and suspiciously long canines corners you in an alley. "I know what went down on Fifth Street. Make it worth my while."',
   opts:[
    {l:'Pay him off',s:'-$40. Heat -2.',ok:r=>r.cash>=40,go:r=>{r.cash-=40;addHeat(-2);return 'He pockets the cash. Your file quietly goes missing.';}},
    {l:'Make him disappear',s:'Heat +2. Gain card: Badge Shot.',go:r=>{addHeat(2);addCard('badge');r.flags.copDead=1;return 'Nobody will miss him. Probably. You keep his service revolver.';}},
    {l:'Walk away',s:'Heat +1.',go:r=>{addHeat(1);return 'He scribbles something in his notebook as you leave.';}}
   ]},
  {id:'partner',t:"The Detective's Partner",ic:'eye',cond:r=>r.flags.copDead,
   txt:'A woman in a trench coat steps out of the fog, silver revolver drawn. "You killed my partner. He was a vampire, sure. But he was MY vampire."',
   opts:[
    {l:'Fight her',s:'Elite fight. Heat +1.',go:r=>{addHeat(1);r.flags.copDead=0;return {fight:[ENC[act()].e[0][0]],kind:'elite',txt:'She came prepared.'};}},
    {l:'Pay blood money',s:'-$80.',ok:r=>r.cash>=80,go:r=>{r.cash-=80;r.flags.copDead=0;return 'She takes the money and spits at your feet. It is over.';}},
    {l:'Run',s:'Lose 12 HP.',go:r=>{hurtPlayerRaw(12);return 'A silver round grazes your shoulder as you dive into the river.';}}
   ]},
  {id:'bloodbank',t:'Blood Bank Job',ic:'drop',
   txt:'A night clinic run by vampires. One fridge full of blood bags, one safe full of cash. The night guard is asleep. For now.',
   opts:[
    {l:'Crack the safe',s:'+$90. Heat +2.',go:r=>{r.cash+=90;addHeat(2);return 'Ninety bucks in old bills. The alarm starts screaming as you leave.';}},
    {l:'Drink the stock',s:'Heal to full. Add curse: Bloodlust.',go:r=>{r.hp=r.maxHp;addCard('bloodlust');return 'It tastes like copper and power. You want more. You will always want more.';}},
    {l:'Take everything',s:'+$90, heal to full, Heat +3, and the guard wakes up.',go:r=>{r.cash+=90;r.hp=r.maxHp;addHeat(3);return {fight:[act()===1?'ghoul':'thrall'],kind:'fight',txt:'The night guard does not appreciate this.'};}}
   ]},
  {id:'witch',t:"The Witch's Bargain",ic:'star',
   txt:'A crone stirs a cauldron in the back of a laundromat. "Everything has a price, sweetie. I take blood or memories."',
   opts:[
    {l:'Trade blood',s:'-10 Max HP. Gain a rare ability.',ok:r=>r.maxHp>25,go:r=>{r.maxHp-=10;r.hp=Math.min(r.hp,r.maxHp);const id=randRelic('r');if(id)gainRelic(id);return id?`She hands you: ${RELICS[id].n}.`:'She shrugs. "Fresh out."';}},
    {l:'Trade a memory',s:'Remove a card from your deck.',go:()=>({pick:'remove',n:1,txt:'You cannot remember why you ever carried that.'})},
    {l:'Leave',s:'Nothing happens.',go:()=>'You back out slowly. The cauldron laughs.'}
   ]},
  {id:'rat',t:'Rat in the Crew',ic:'moon',
   txt:"Your getaway driver has been singing to the Hunters' Guild. He's on his knees in the warehouse, and he's been bitten. The moon is coming up.",
   opts:[
    {l:'Whack him',s:'Heat +1. Upgrade 2 random cards.',go:r=>{addHeat(1);const n=upgradeRandom(2);return `Message sent. The crew sharpens up. (${n} cards upgraded)`;}},
    {l:'Let him go',s:'Heal 10. But he might talk...',go:r=>{healP(10);r.flags.ambush=1;return 'He runs off into the night, howling. You have a bad feeling about this.';}},
    {l:'Flip him',s:'-$30. Gain card: Informant.',ok:r=>r.cash>=30,go:r=>{r.cash-=30;addCard('informant');return 'Now he sings for you.';}}
   ]},
  {id:'grave',t:'Graveyard Shift',ic:'skull',
   txt:'A fresh grave with a marble headstone. Word is the old boss was buried with his diamond cufflinks.',
   opts:[
    {l:'Dig it up',s:'50%: treasure. 50%: something digs back.',go:r=>{if(Math.random()<.5){const id=randRelic(Math.random()<.3?'u':'c');if(id)gainRelic(id);r.cash+=30;return `Jackpot. +$30 and ${id?RELICS[id].n:'nothing else'}.`;}return {fight:[...pick(ENC[act()].e)],kind:'elite',txt:'The grave was not empty.'};}},
    {l:'Pay respects',s:'Heal 12 HP.',go:()=>{healP(12);return 'You leave a cigar on the headstone. You feel a little lighter.';}}
   ]},
  {id:'wake',t:"A Mobster's Wake",ic:'crown',
   txt:'Big Sal is laid out in an open casket, rings on every finger. The widow is weeping. The mourners are not watching.',
   opts:[
    {l:'Loot the coffin',s:'Gain a random ability. Add curse: Haunted. Heat +1.',go:r=>{const id=randRelic(Math.random()<.4?'u':'c');if(id)gainRelic(id);addCard('haunted');addHeat(1);return `You pocket ${id?RELICS[id].n:'a ring'}. Big Sal will not rest easy, and neither will you.`;}},
    {l:'Pay your respects',s:'-$25. Heal 15. Heat -1.',ok:r=>r.cash>=25,go:r=>{r.cash-=25;healP(15);addHeat(-1);return 'The widow squeezes your hand. Word gets around that you have class.';}},
    {l:'Leave',s:'Nothing happens.',go:()=>'You tip your hat and go.'}
   ]},
  {id:'ring',t:'Underground Fight Ring',ic:'blade',
   txt:'Two giants are boxing bare-knuckle in a flooded cellar. The bookie, a goblin in a visor, waves you over.',
   opts:[
    {l:'Bet $50 on the underdog',s:'40% chance to win $150.',ok:r=>r.cash>=50,go:r=>{r.cash-=50;if(Math.random()<.4){r.cash+=150;return 'The little giant lands a haymaker! You win $150.';}return 'The underdog goes down in the second round. So does your money.';}},
    {l:'Step into the ring',s:'Fight. Winner takes $60 extra.',go:()=>({fight:[...pick(ENC[act()].n)],kind:'fight',cash:60,txt:'The crowd roars.'})},
    {l:'Fix the fight',s:'+$80. Heat +1. Lose 6 HP.',go:r=>{r.cash+=80;addHeat(1);hurtPlayerRaw(6);return 'The fix is in. The loser\'s brother finds you in the alley later.';}}
   ]},
  {id:'accountant',t:'The Demon Accountant',ic:'book',
   txt:'A horned man in a pinstripe suit slides a contract across the desk. It is written in something red and still wet.',
   opts:[
    {l:'Sign it',s:'+$120. Add curse: Debt.',go:r=>{r.cash+=120;addCard('debt');return 'Pleasure doing business. Interest is compounded eternally.';}},
    {l:'Cook the books',s:'Remove up to 2 cards. Heat +1.',go:r=>{addHeat(1);return {pick:'remove',n:2,txt:'Those entries never existed.'};}},
    {l:'Decline',s:'Nothing happens.',go:()=>'"You\'ll be back," he says. They always come back.'}
   ]},
  {id:'bite',t:'Moonlit Alley',ic:'moon',
   txt:'A werewolf lunges out of the dark and sinks its teeth into your arm, then bolts. Your blood is burning.',
   opts:[
    {l:'Embrace the beast',s:'+15 Max HP. Gain card: Feral Rage. Add curse: Bloodlust.',go:r=>{r.maxHp+=15;r.hp+=15;addCard('feral');addCard('bloodlust');return 'Your teeth feel sharper. You are hungry all the time now.';}},
    {l:'Cauterize it',s:'Lose 10 HP.',go:()=>{hurtPlayerRaw(10);return 'You burn the wound shut with a cigar lighter. It works.';}}
   ]},
  {id:'poker',t:'Back Room Poker',ic:'coin',
   txt:'Three ghouls and a ghost are playing poker in the back of a speakeasy. There is an empty chair.',
   opts:[
    {l:'Play it straight',s:'-$30. 50%: win $80.',ok:r=>r.cash>=30,go:r=>{r.cash-=30;if(Math.random()<.5){r.cash+=80;return 'Full house. You walk away $50 up.';}return 'The ghost had four aces. Of course he did.';}},
    {l:'Cheat',s:'+$60. 30% chance they notice.',go:r=>{r.cash+=60;if(Math.random()<.3){hurtPlayerRaw(15);addHeat(1);return 'A ghoul spots the ace in your sleeve. You get out with the money, minus 15 HP. Heat +1.';}return 'Smooth as silk. +$60.';}},
    {l:'Leave',s:'Nothing happens.',go:()=>'Not tonight.'}
   ]},
  {id:'hunters',t:"Hunters' Guild Checkpoint",ic:'shield',rep:1,cond:r=>r.heat>=4,
   txt:"Monster hunters with silver crossbows have the street blocked off. Your face is on their wanted poster. Your Heat is too high.",
   opts:[
    {l:'Shoot your way through',s:'Elite fight. Heat +2.',go:r=>{addHeat(2);return {fight:[...pick(ENC[act()].e)],kind:'elite',txt:'They brought a monster of their own.'};}},
    {l:'Bribe them',s:'-$60. Heat -3.',ok:r=>r.cash>=60,go:r=>{r.cash-=60;addHeat(-3);return 'Even hunters have rent to pay.';}},
    {l:'Hand over evidence',s:'Lose your rarest card. Heat -2.',go:r=>{const c=loseRarest();addHeat(-2);return c?`They confiscate your ${c}. You walk.`:'You have nothing they want. They let you go.';}}
   ]},
  {id:'shrine',t:'Saint of Lost Causes',ic:'star',
   txt:'A candlelit shrine in a ruined church. Many mobsters have prayed here. Many of them are dead.',
   opts:[
    {l:'Pray',s:'Upgrade a card of your choice.',go:()=>({pick:'upgrade',n:1,txt:'The candles flicker. You feel steadier.'})},
    {l:'Steal the offerings',s:'+$45. Heat +1. Add curse: Haunted.',go:r=>{r.cash+=45;addHeat(1);addCard('haunted');return 'The saint\'s eyes follow you out.';}}
   ]},
  {id:'tailor',t:'The Undead Tailor',ic:'hat',
   txt:'A skeletal tailor measures you without being asked. "A man in your line of work needs a proper suit. Kevlar lining, silver thread."',
   opts:[
    {l:'Buy the suit',s:'-$70. +10 Max HP.',ok:r=>r.cash>=70,go:r=>{r.cash-=70;r.maxHp+=10;r.hp+=10;return 'It fits like a coffin. In a good way.';}},
    {l:'Trade an old card',s:'Remove a card. Heal 8.',go:()=>{healP(8);return {pick:'remove',n:1,txt:'He takes it as payment and nods politely.'};}},
    {l:'Leave',s:'Nothing happens.',go:()=>'"Your loss," he rattles.'}
   ]}
];
