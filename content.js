'use strict';
/* ============ MURDER INC. — expansion content: builds, traits, bosses, jobs, cosmetics ============ */

/* ---------- BUILDS ---------- */
const BUILDS = {
  bleed:{n:'The Butcher',ic:'drop',col:'#d03a3a',
    d:'Stack Bleed on everything, then make it pay. Bleed ignores Cover, so it melts armored bosses.',
    how:'Pile on Bleed with Shiv, Garrote and Leech Jar. Double it with Open Veins, then cash it in with Butcher\'s Hook or Bloodbath. Thousand Cuts and the Open Wounds trait make it snowball.'},
  cash:{n:'The Racketeer',ic:'coin',col:'#f2c440',
    d:'Money is ammo. Earn cash in the middle of a fight and spend it on damage and protection.',
    how:'Shakedown, Protection Money and Loan Shark keep cash flowing. Golden Gun and Make It Rain turn it into damage, Payroll turns it into Cover. Compound Interest and the Diamond Pinky Ring reward a fat wallet.'},
  muscle:{n:'The Enforcer',ic:'arrow',col:'#64b04a',
    d:'Build Muscle until every punch lands like a freight train.',
    how:'Stack Muscle with Pump Iron, Blood Oath and Full Moon Rising. Roid Rage doubles it, Haymaker and Knuckle Sandwich hit with it several times. Alpha Instinct turns Muscle into Cover too.'},
  cover:{n:'The Bunker',ic:'shield',col:'#4a6fd0',
    d:'Turtle up behind a wall of Cover, then hit them with the wall.',
    how:'Build Cover with Sandbag Wall and Fortify the Joint, double it with Reinforce. Bunker Down or Hold the Line keeps it between turns. Armored Car Ram deals damage equal to your Cover.'},
  hex:{n:'The Witch Doctor',ic:'eye',col:'#8a4ab8',
    d:'Weaken, mark and curse your enemies. Even your own curses become weapons.',
    how:'Spread Weak and Marked with Mass Hex and the Don\'s Doll. Evil Eye deals damage every time you hex. Voodoo Pin hits harder per debuff. Dark Patron and Curse Transfer turn the curses from shady deals into power.'},
  vanish:{n:'The Cleaner',ic:'fire',col:'#e2762f',
    d:'Cards that disappear after use, and payoffs every time one does.',
    how:'Play cheap Vanish cards like Fall Guy and Disposable Goon. Cleanup Crew gives Cover and No Witnesses deals damage each time a card Vanishes. Burn the Evidence vanishes your whole hand at once.'}
};

/* ---------- NEW CARDS ---------- */
Object.assign(CARDS, {
  // Butcher
  veins:{n:'Open Veins',c:1,ty:'atk',r:'c',ic:'drop',fx:[['d',4],['blx2']],u:[['d',7],['blx2']]},
  leechjar:{n:'Leech Jar',c:1,ty:'skl',r:'c',ic:'bottle',fx:[['bl',3],['heal',2]],u:[['bl',5],['heal',3]]},
  hook:{n:"Butcher's Hook",c:1,ty:'atk',r:'u',ic:'blade',fx:[['dbleed',4,1]],u:[['dbleed',5,2]]},
  bloodbath:{n:'Bloodbath',c:2,ty:'atk',r:'u',ic:'drop',fx:[['bltrig']],uc:1},
  cuts:{n:'Thousand Cuts',c:2,ty:'pow',r:'r',ic:'blade',fx:[['pw','cuts',1]],uc:1},
  // Racketeer
  protmoney:{n:'Protection Money',c:1,ty:'skl',r:'c',ic:'coin',fx:[['b',6],['cash',8]],u:[['b',8],['cash',12]]},
  counttake:{n:'Count the Take',c:0,ty:'skl',r:'c',ic:'book',fx:[['cashdraw',100,3]],u:[['cashdraw',75,4]]},
  rain:{n:'Make It Rain',c:1,ty:'atk',r:'u',ic:'coin',fx:[['pay',15],['all',12]],u:[['pay',12],['all',16]]},
  payroll:{n:'Payroll',c:1,ty:'pow',r:'u',ic:'book',fx:[['pw','payroll',4]],u:[['pw','payroll',6]]},
  takeover:{n:'Hostile Takeover',c:2,ty:'atk',r:'r',ic:'crown',fx:[['d',18],['bounty',40]],u:[['d',24],['bounty',60]]},
  // Enforcer
  pumpiron:{n:'Pump Iron',c:1,ty:'skl',r:'c',ic:'arrow',fx:[['mus',1],['b',5]],u:[['mus',2],['b',6]]},
  haymaker:{n:'Haymaker',c:2,ty:'atk',r:'c',ic:'blade',fx:[['dmus',12,3]],u:[['dmus',16,3]]},
  sandwich:{n:'Knuckle Sandwich',c:1,ty:'atk',r:'u',ic:'blade',fx:[['d',5,2],['mus',1]],u:[['d',6,2],['mus',1]]},
  moonrise:{n:'Full Moon Rising',c:1,ty:'pow',r:'u',ic:'moon',fx:[['pw','moonrise',1]],u:[['pw','moonrise',2]]},
  roidrage:{n:'Roid Rage',c:1,ty:'skl',r:'r',ic:'arrow',fx:[['musx2']],uc:0,x:1},
  // Bunker
  riotbash:{n:'Riot Shield Bash',c:1,ty:'atk',r:'c',ic:'shield',fx:[['b',4],['d',5]],u:[['b',6],['d',7]]},
  reinforce:{n:'Reinforce',c:1,ty:'skl',r:'c',ic:'shield',fx:[['bx2']],uc:0},
  ram:{n:'Armored Car Ram',c:1,ty:'atk',r:'u',ic:'gun',fx:[['dcover']],uc:0},
  fortify:{n:'Fortify the Joint',c:2,ty:'skl',r:'u',ic:'chest',fx:[['b',10],['nextb',10]],u:[['b',13],['nextb',13]]},
  bunker:{n:'Bunker Down',c:2,ty:'pow',r:'r',ic:'shield',fx:[['pw','barricade',1]],uc:1},
  // Witch Doctor
  donsdoll:{n:"The Don's Doll",c:0,ty:'skl',r:'c',ic:'eye',fx:[['wk',1],['mk',1]],u:[['wk',1],['mk',2],['dr',1]]},
  voodoopin:{n:'Voodoo Pin',c:1,ty:'atk',r:'c',ic:'blade',fx:[['dhex',3,4]],u:[['dhex',4,5]]},
  masshex:{n:'Mass Hex',c:1,ty:'skl',r:'u',ic:'skull',fx:[['wkall',1],['mkall',2],['blall',2]],u:[['wkall',2],['mkall',2],['blall',3]],x:1},
  evileye:{n:'Evil Eye',c:1,ty:'pow',r:'u',ic:'eye',fx:[['pw','evileye',3]],u:[['pw','evileye',5]]},
  cursetransfer:{n:'Curse Transfer',c:1,ty:'skl',r:'r',ic:'skull',fx:[['curseburn',10]],u:[['curseburn',15]]},
  // Cleaner
  fallguy:{n:'Fall Guy',c:0,ty:'atk',r:'c',ic:'skull',fx:[['d',7]],u:[['d',10]],x:1},
  goon:{n:'Disposable Goon',c:0,ty:'skl',r:'c',ic:'hat',fx:[['b',5]],u:[['b',8]],x:1},
  burnev:{n:'Burn the Evidence',c:1,ty:'atk',r:'u',ic:'fire',fx:[['burnhand',5]],u:[['burnhand',7]]},
  cleanup:{n:'Cleanup Crew',c:1,ty:'pow',r:'u',ic:'chest',fx:[['pw','cleanup',4]],u:[['pw','cleanup',6]]},
  nowit:{n:'No Witnesses',c:1,ty:'pow',r:'r',ic:'fire',fx:[['pw','nowit',4]],u:[['pw','nowit',6]]},
  // general
  snitch:{n:'Snitch',c:0,ty:'skl',r:'c',ic:'eye',fx:[['dr',2]],u:[['dr',2],['mk',1]],x:1},
  graverob:{n:'Grave Robbing',c:1,ty:'skl',r:'u',ic:'chest',fx:[['b',7],['cash',10]],u:[['b',10],['cash',15]]},
  silverstorm:{n:'Silver Storm',c:3,ty:'atk',r:'r',ic:'gun',fx:[['all',8,2,'beast'],['mkall',1]],u:[['all',10,2,'beast'],['mkall',2]]}
});

const CARD_BUILD = {
  bleed:['shiv','wolfsbane','garrote','hellhound','rounds','ambush','veins','leechjar','hook','bloodbath','cuts'],
  cash:['shake','bribe','hush','bloodmoney','loanshark','dirty','golden','transfusion','dice','protmoney','counttake','rain','payroll','takeover','graverob'],
  muscle:['oath','lycan','moonshine','frenzy','feral','pumpiron','haymaker','sandwich','moonrise','roidrage','kneecap'],
  cover:['caddy','sandbag','bodyguard','stoneskin','humanshield','vest','loyalty','racket','riotbash','reinforce','ram','fortify','bunker','ledger'],
  hex:['shoes','offer','hitlist','godfather','dust','hexdoll','mixer','donsdoll','voodoopin','masshex','evileye','cursetransfer','snitch'],
  vanish:['stitches','gin','lastrites','mistform','feast','fallguy','goon','burnev','cleanup','nowit']
};
Object.entries(CARD_BUILD).forEach(([b, ids]) => ids.forEach(id => { if (CARDS[id]) CARDS[id].bt = b; }));

/* ---------- NEW STATUSES ---------- */
Object.assign(ST, {
  cuts:['Thousand Cuts','blade','Every card you play applies this much Bleed to a random enemy.'],
  payroll:['Payroll','coin','Whenever you gain cash in a fight, gain this much Cover.'],
  moonrise:['Full Moon Rising','moon','Start of turn: gain this much Muscle and lose 1 HP.'],
  barricade:['Bunker Down','shield','Your Cover no longer disappears at the start of your turn.'],
  evileye:['Evil Eye','eye','Whenever you apply Weak or Marked to an enemy, deal this much damage to it.'],
  cleanup:['Cleanup Crew','chest','Whenever a card Vanishes, gain this much Cover.'],
  nowit:['No Witnesses','fire','Whenever a card Vanishes, deal this much damage to ALL enemies.']
});
Object.assign(POWTXT, {
  cuts:n=>`Every card you play: ${n} Bleed to a random enemy.`,
  payroll:n=>`Whenever you gain cash: +${n} Cover.`,
  moonrise:n=>`Start of turn: +${n} Muscle, lose 1 HP.`,
  barricade:()=>`Your Cover no longer expires.`,
  evileye:n=>`When you Weaken or Mark an enemy, deal ${n} to it.`,
  cleanup:n=>`When a card Vanishes: +${n} Cover.`,
  nowit:n=>`When a card Vanishes: deal ${n} to ALL.`
});

/* ---------- NEW ABILITIES ---------- */
Object.assign(RELICS, {
  sommelier:{n:'Blood Sommelier',ic:'drop',r:'u',b:'bleed',d:'Heal 1 HP whenever an enemy takes Bleed damage (max 4 per turn).'},
  apron:{n:"Butcher's Apron",ic:'blade',r:'c',b:'bleed',d:'Your attacks deal +2 damage to Bleeding enemies.'},
  goldtooth:{n:'Gold Tooth Grin',ic:'coin',r:'u',b:'cash',d:'Kills pay 50% more cash.'},
  pinky:{n:'Diamond Pinky Ring',ic:'diamond',r:'r',b:'cash',d:'Your attacks deal +1 damage for every $100 you carry (max +5).'},
  ironjaw:{n:'Iron Jaw',ic:'skull',r:'u',b:'muscle',d:'Whenever a single hit deals you 10+ damage, gain 2 Muscle.'},
  bullring:{n:'Brass Bull Ring',ic:'arrow',r:'u',b:'muscle',d:'Start each fight with 2 Muscle. Enemies deal 1 more damage per hit.'},
  fedora2:{n:'Reinforced Fedora',ic:'hat',r:'c',b:'cover',d:'Keep up to 5 Cover between turns.'},
  spikevest:{n:'Spiked Vest',ic:'shield',r:'c',b:'cover',d:'Start each fight with Retaliate 2.'},
  shrunken:{n:'Shrunken Head',ic:'skull',r:'u',b:'hex',d:'Marked enemies take 75% more damage instead of 50%.'},
  rosary2:{n:'Cursed Rosary',ic:'eye',r:'c',b:'hex',d:'Whenever you apply Weak, also apply 1 Bleed.'},
  incinerator:{n:'Incinerator',ic:'fire',r:'u',b:'vanish',d:'The first time a card Vanishes each turn, gain 1 Nerve.'},
  acidbath:{n:'Acid Bath',ic:'bottle',r:'c',b:'vanish',d:'Whenever a card Vanishes, deal 4 damage to a random enemy.'},
  blackbook:{n:'Black Book',ic:'book',r:'r',d:'Card rewards offer 1 more card.'},
  hearse:{n:'Getaway Hearse',ic:'chest',r:'c',d:'Gain 3 Cover whenever you play a Power.'}
});
const RELIC_BUILD = {bleed:['teeth','zippo'],cash:['rabbit','bloodyledger','safe','pen'],muscle:['knuckles','idol','locket'],cover:['vest','chainmail'],hex:['hexbag','blackcat'],vanish:[]};
Object.entries(RELIC_BUILD).forEach(([b, ids]) => ids.forEach(id => { if (RELICS[id]) RELICS[id].b = b; }));

/* ---------- TRAITS (passives: permanent for the run) ---------- */
const PASSIVES = {
  openwounds:{n:'Open Wounds',b:'bleed',d:'Bleed on enemies never fades.'},
  interest:{n:'Compound Interest',b:'cash',d:'After each fight, gain 8% interest on your cash (max $30).'},
  alpha:{n:'Alpha Instinct',b:'muscle',d:'Your Muscle also adds to every Cover card you play.'},
  holdline:{n:'Hold the Line',b:'cover',d:'Keep half your Cover at the start of each turn.'},
  patron:{n:'Dark Patron',b:'hex',d:'Curses become playable for 0: they Vanish, draw 1 card and pay you $5.'},
  cleanhands:{n:'Clean Hands',b:'vanish',d:'Whenever a card Vanishes, heal 1 HP.'},
  thickblood:{n:'Thick Blood',d:'+12 Max HP.',get:r=>{r.maxHp+=12;r.hp+=12;}},
  quickdraw:{n:'Quick Draw',d:'Draw 1 extra card every turn.'},
  reputation:{n:'Fearsome Reputation',d:'Start each fight with 1 Weak on ALL enemies.'},
  secondwind:{n:'Second Wind',d:'Once per fight, the first time you drop below 30% HP, heal 12% of your Max HP.'},
  deeppockets:{n:'Deep Pockets',d:'Card rewards offer 1 more card.'},
  killer:{n:'Killer Instinct',d:'Whenever you kill an enemy, gain 1 Nerve.'}
};

/* ---------- ALTERNATE BOSSES ---------- */
Object.assign(ENEMIES, {
  mary:{n:'Bloody Mary, the Bootlegger',sp:'ghost',pal:{p:'t',k:'R'},sc:1.55,hp:[136,136],tags:['undead'],cash:[100,100],boss:1,ai:'seq',
    moves:[{nm:'Bathtub Hex',wk:1,mk:1,d:6},{nm:'Mirror, Mirror',d:5,h:3},{nm:'Last Call',b:10,mus:1},{nm:'Scream',d:13,bl:2},{nm:'Bloody Mary x3',d:6,h:3}]},
  alpha:{n:'The Alpha, Pack Boss',sp:'werewolf',pal:{b:'g',B:'d',y:'r',N:'s'},sc:1.6,hp:[180,180],tags:['beast'],cash:[150,150],boss:1,ai:'seq',
    moves:[{nm:'Howl at the Moon',mus:2,b:12},{nm:'Maul',d:5,h:3},{nm:'Rip and Tear',d:13,bl:3},{nm:'Stalk',wk:2,mk:1,d:6},{nm:'Feral Charge',d:19}]},
  lichgf:{n:'Don Lichtenstein, Lich Godfather',sp:'skeleton',pal:{p:'y',k:'V'},sc:1.7,hp:[206,206],tags:['undead'],cash:[250,250],boss:1,ai:'seq',
    moves:[{nm:'Raise the Family',sum:'skeleton',n:2},{nm:'Soul Audit',wk:2,mk:2,d:8},{nm:'Phylactery',b:18,heal:10},{nm:'Death Sentence',d:6,h:3},{nm:'Final Judgment',d:22}]}
});
const BOSSES = {1:['don','mary'],2:['count','alpha'],3:['goliath','lichgf']};

/* ---------- NEW CHARACTERS ---------- */
Object.assign(CHARS, {
  rosa:{n:'Rosa "The Wall" Vitale',d:'A bodyguard turned boss. Hides behind Cover, then flattens people with it.',hp:84,cash:60,
    deck:['whip','whip','whip','whip','whip','duck','duck','duck','duck','sandbag'],relic:'chainmail',pal:{D:'R',d:'r',r:'w',n:'N'},cost:25},
  bones:{n:'Bones Malone',d:'An undead hitman. Low HP, but everything he touches bleeds.',hp:68,cash:70,
    deck:['whip','whip','whip','whip','duck','duck','duck','duck','shiv','garrote'],relic:'teeth',pal:{n:'p',N:'g',D:'k',d:'D',r:'v'},cost:35}
});

/* ---------- MORE VAULT PERKS ---------- */
PERKS.hp.max = 5; PERKS.hp.cost = [6,10,14,18,24];
Object.assign(PERKS, {
  safehouse:{n:'Safehouse',d:'Speakeasies heal 10% more.',max:1,cost:[12]},
  consig:{n:'Consigliere',d:'Card rewards offer 1 more card.',max:1,cost:[18]},
  heirloom:{n:'Family Heirloom',d:'Start each run with a random uncommon ability.',max:1,cost:[22]},
  bloodline:{n:'Bloodline',d:'Start each run with a random Trait.',max:1,cost:[28]},
  gym:{n:'Old Gym Membership',d:'Start each run with +1 permanent Muscle.',max:1,cost:[30]}
});

/* ---------- COSMETICS ---------- */
const SUITS = {
  classic:{n:'House Colors',d:"Your boss's own look.",pal:{},cost:0},
  pinstripe:{n:'White Pinstripe',d:'Cream suit, black band.',pal:{D:'w',d:'s',r:'k'},cost:6},
  blood:{n:'Blood Red',d:'For bosses who never get the stains out.',pal:{D:'R',d:'r',r:'k'},cost:8},
  goldrush:{n:'Gold Rush',d:'Gold suit, red band.',pal:{D:'B',d:'y',r:'r'},cost:12},
  ghost:{n:'Ghost of Chicago',d:'Pale blue and see-through.',pal:{D:'c',d:'p',n:'s',N:'g',k:'U'},cost:15},
  undertaker:{n:'Undertaker',d:'Jet black, violet band.',pal:{D:'k',d:'D',r:'v'},cost:10},
  swamp:{n:'Swamp Thing',d:'Mossy green and dripping.',pal:{D:'h',d:'G',r:'y'},cost:10}
};
const THEMES = {
  crimson:{n:'Crimson',d:'The house style.',cost:0},
  noir:{n:'Film Noir',d:'Black and white, like an old gangster picture.',cost:10},
  neon:{n:'Neon Vegas',d:'Hot pink and electric cyan.',cost:12},
  toxic:{n:'Toxic Waste',d:'Radioactive green.',cost:12},
  royal:{n:'Royal Family',d:'Purple velvet and gold.',cost:15},
  frost:{n:'Cold Case',d:'Icy blues.',cost:12}
};
const FRAMES = {
  plain:{n:'Plain Cards',d:'Standard card borders.',cost:0},
  gilded:{n:'Gilded Cards',d:'Gold trim on every card.',cost:14},
  bloody:{n:'Bloodstained Cards',d:'Dripping red borders.',cost:10}
};

/* ---------- NEW ODD JOBS (harder choices, bigger rewards) ---------- */
EVENTS.push(
  {id:'heist',t:'The Big Score',ic:'chest',
   txt:'The First Vampire Savings & Loan keeps its vault open after dark. Inside: blood diamonds, bearer bonds, and the Count\'s personal reserve.',
   opts:[
    {l:'Full crew heist',s:'Fight the vault guards (elite). Win: +$200 and choose a Trait.',go:()=>({fight:['vamplt','bat'],kind:'elite',cash:200,passive:1,txt:'The vault guards are awake.'})},
    {l:'Inside job',s:'-$100. Gain a rare ability. Heat +2.',ok:r=>r.cash>=100,go:r=>{r.cash-=100;addHeat(2);const id=randRelic('r');if(id)gainRelic(id);return id?`The teller was on your payroll. You walk out with ${RELICS[id].n}.`:'The safe was already empty.';}},
    {l:'Case the joint and leave',s:'Gain card: Snitch.',go:()=>{addCard('snitch');return 'You make some notes for later.';}}
   ]},
  {id:'altar',t:'Altar of the Old Ones',ic:'skull',
   txt:'Under a subway platform, something old and many-eyed waits on a stone altar. It wants an offering. It offers power back.',
   opts:[
    {l:'Offer blood',s:'-14 Max HP. Gain a random Trait.',ok:r=>r.maxHp>30,go:r=>{r.maxHp-=14;r.hp=Math.min(r.hp,r.maxHp);const p=randPassive();if(p)gainPassive(p);return p?`Something inside you changes. Trait gained: ${PASSIVES[p].n}.`:'The altar is silent.';}},
    {l:'Offer your best card',s:'Lose your rarest card. Gain 2 random Traits.',go:r=>{const c=loseRarest();const a=randPassive();if(a)gainPassive(a);const b=randPassive();if(b)gainPassive(b);return `It takes ${c||'nothing'}. You gain ${[a,b].filter(Boolean).map(x=>PASSIVES[x].n).join(' and ')||'nothing'}.`;}},
    {l:'Back away slowly',s:'Nothing happens.',go:()=>'Nine eyes follow you up the stairs.'}
   ]},
  {id:'devil',t:'Deal with the Devil',ic:'fire',
   txt:'A man in a red suit is waiting in your booth. He already ordered for you. "One signature and you\'ll never run out of nerve. Small print is standard."',
   opts:[
    {l:'Sign in blood',s:'Gain a random boss ability (+1 Nerve every turn). Add curses Debt and Bloodlust.',go:r=>{const p=shuffle(Object.keys(RELICS).filter(k=>RELICS[k].r==='b'&&!has(k)));if(p[0])gainRelic(p[0]);addCard('debt');addCard('bloodlust');return p[0]?`The ink burns. You gain ${RELICS[p[0]].n}.`:'He looks disappointed. You already own everything he sells.';}},
    {l:'Haggle',s:'-$75. Gain a random Trait. Add curse Debt.',ok:r=>r.cash>=75,go:r=>{r.cash-=75;addCard('debt');const p=randPassive();if(p)gainPassive(p);return p?`He shakes on it. Trait gained: ${PASSIVES[p].n}.`:'Deal fell through.';}},
    {l:'Walk out',s:'Heat -1.',go:()=>{addHeat(-1);return 'He laughs as you leave. You will see him again.';}}
   ]},
  {id:'turf',t:'Turf War',ic:'crown',
   txt:'The vampires and the werewolves are about to go to war over the docks. Both sides want you on their payroll.',
   opts:[
    {l:'Side with the vampires',s:'Gain upgraded Vampiric Kiss and Leech Siphon. The wolves remember.',go:r=>{addCard('kiss');addCard('siphon');r.deck.slice(-2).forEach(c=>c.up=1);r.flags.ambush=1;return 'The Count sends a fruit basket. The wolves send a warning.';}},
    {l:'Side with the werewolves',s:'Gain upgraded Lycanthropy and Moonshine Courage. The vampires remember.',go:r=>{addCard('lycan');addCard('moonshine');r.deck.slice(-2).forEach(c=>c.up=1);r.flags.ambush=1;return 'The pack howls your name. The vampires are not amused.';}},
    {l:'Play both sides',s:'+$180. Heat +3. Fight the hitmen they sent (elite).',go:r=>{r.cash+=180;addHeat(3);return {fight:[...pick(ENC[act()].e)],kind:'elite',txt:'Both families figured it out at the same time.'};}}
   ]},
  {id:'hostage',t:'The Hostage',ic:'eye',
   txt:"Hunters grabbed your nephew Vinnie. The note says: come alone, or he's going in the river with silver chains on.",
   opts:[
    {l:'Trade yourself',s:'Lose 25% of your current HP. Gain Trait: Fearsome Reputation.',go:r=>{hurtPlayerRaw(Math.ceil(r.hp*.25));gainPassive('reputation');return 'They beat you black and blue, but they let Vinnie go. Word gets around: you never abandon family.';}},
    {l:'Storm the warehouse',s:'Elite fight. Win: choose a Trait.',go:()=>({fight:[...pick(ENC[act()].e)],kind:'elite',passive:1,txt:'You kick the door in.'})},
    {l:'Leave him',s:'Heat -2. Add curse: Haunted.',go:()=>{addHeat(-2);addCard('haunted');return 'You tell yourself it was business. Vinnie\'s ghost does not agree.';}}
   ]},
  {id:'casino',t:'The Ghost Casino',ic:'coin',
   txt:'A casino that closed in 1929 is open tonight. The dealers have no reflections. The house always wins. Usually.',
   opts:[
    {l:'Bet it all',s:'45%: double your cash. 55%: lose it all.',ok:r=>r.cash>=20,go:r=>{if(Math.random()<.45){r.cash*=2;return `The wheel lands on red. You now have $${r.cash}.`;}r.cash=0;return 'Black. The croupier smiles with too many teeth.';}},
    {l:'Bet blood',s:'-10 Max HP. Choose 1 of 3 rare cards.',ok:r=>r.maxHp>25,go:r=>{r.maxHp-=10;r.hp=Math.min(r.hp,r.maxHp);return {cardChoice:'r',txt:'The ghost pays out in something that is not money.'};}},
    {l:'Slot machine',s:'-$40. Upgrade 3 random cards.',ok:r=>r.cash>=40,go:r=>{r.cash-=40;const n=upgradeRandom(3);return `Three cherries. ${n} cards upgraded.`;}}
   ]},
  {id:'fightclub',t:'Werewolf Fight Club',ic:'moon',
   txt:'First rule: do not talk about it. Second rule: the champion is eight feet tall and has never lost.',
   opts:[
    {l:'Fight the champion',s:'Elite fight. Win: permanent +1 Muscle and $80.',go:r=>{r.flags.fcwin=1;return {fight:[act()===3?'frostgiant':'direwolf'],kind:'elite',cash:80,txt:'The champion cracks his knuckles.'};}},
    {l:'Train with them',s:'-$60. Permanent +1 Muscle. Lose 8 HP.',ok:r=>r.cash>=60,go:r=>{r.cash-=60;r.muscle=(r.muscle||0)+1;hurtPlayerRaw(8);return 'They do not hold back. You come out tougher. Permanent +1 Muscle.';}},
    {l:'Bet on the champion',s:'+$40.',go:r=>{r.cash+=40;return 'He wins. Obviously. +$40.';}}
   ]},
  {id:'mortician',t:'The Mortician',ic:'chest',
   txt:'A mortician with stitched-on hands offers his services. "Living, dead, in between. I work on everyone."',
   opts:[
    {l:'Embalm yourself',s:'+14 Max HP and heal 14. Add 2 Haunted curses.',go:r=>{r.maxHp+=14;healP(14);addCard('haunted');addCard('haunted');return 'You smell like formaldehyde, but you feel unkillable.';}},
    {l:'Bury the bodies',s:'-$90. Remove up to 3 cards.',ok:r=>r.cash>=90,go:r=>{r.cash-=90;return {pick:'remove',n:3,txt:'Six feet under. Nobody will find them.'};}},
    {l:'Leave',s:'Nothing happens.',go:()=>'"I\'ll see you eventually," he says.'}
   ]},
  {id:'library',t:'The Forbidden Library',ic:'book',
   txt:'A librarian with a lantern for a head guards a shelf of books bound in something leathery.',
   opts:[
    {l:'Read the Necronomicon',s:'Lose 8 HP. Upgrade 4 random cards. Add curse: Haunted.',go:r=>{hurtPlayerRaw(8);const n=upgradeRandom(4);addCard('haunted');return `Your eyes bleed a little. ${n} cards upgraded.`;}},
    {l:'Steal a grimoire',s:'Choose 1 of 3 rare cards. Heat +2.',go:r=>{addHeat(2);return {cardChoice:'r',txt:'The lantern flares. You run.'};}},
    {l:'Study quietly',s:'Upgrade a card of your choice.',go:()=>({pick:'upgrade',n:1,txt:'Knowledge is power.'})}
   ]},
  {id:'smuggle',t:'The Smuggling Run',ic:'bottle',
   txt:'A cursed crate needs to get across the river before sunrise. Nobody will say what is inside. It is ticking. And whispering.',
   opts:[
    {l:'Open the crate',s:'Gain a rare ability and a random Trait. Add curses Bloodlust and Haunted. Heat +2.',go:r=>{const id=randRelic('r');if(id)gainRelic(id);const p=randPassive();if(p)gainPassive(p);addCard('bloodlust');addCard('haunted');addHeat(2);return `Inside: ${id?RELICS[id].n:'dust'}${p?` and a whisper that becomes part of you (${PASSIVES[p].n})`:''}.`;}},
    {l:'Deliver it sealed',s:'+$120. Heat +1.',go:r=>{r.cash+=120;addHeat(1);return 'Delivered. You decide not to ask.';}},
    {l:'Dump it in the river',s:'Heat -2.',go:()=>{addHeat(-2);return 'The river hisses. The hunters lose your trail.';}}
   ]},
  {id:'sharkoffer',t:"The Loan Shark's Offer",ic:'coin',
   txt:'A shark in a three-piece suit (an actual shark) slides you a fat envelope. "Pay me back whenever. With interest."',
   opts:[
    {l:'Take the big loan',s:'+$220. Add 2 Debt curses.',go:r=>{r.cash+=220;addCard('debt');addCard('debt');return 'The envelope is heavy. So is the feeling in your gut.';}},
    {l:'Buy into his racket',s:'-$80. Gain card: upgraded Loan Shark and the Compound Interest Trait.',ok:r=>r.cash>=80,go:r=>{r.cash-=80;addCard('loanshark');r.deck[r.deck.length-1].up=1;gainPassive('interest');return 'Now you are the one collecting.';}},
    {l:'Decline',s:'Nothing happens.',go:()=>'He bares about three hundred teeth in a smile.'}
   ]}
);
