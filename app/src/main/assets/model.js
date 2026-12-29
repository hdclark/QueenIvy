/* Queen Ivy: pure simulation, independent of DOM/rendering. Distances use grid cells. */
(function(root){
'use strict';
const W=12,H=9,CORE=54,RESPAWN=300000,VERSION=1;
const id=(x,y)=>y*W+x, xy=i=>[i%W,Math.floor(i/W)];
const gates=[id(0,4),id(11,4),id(6,0),id(6,8)];
const terrain=Array.from({length:W*H},(_,i)=>{
 const [x,y]=xy(i);
 if(gates.includes(i)||i===CORE)return 'meadow';
 if((x<=2&&y<=2)||(x<=1&&y>=6)||(x===3&&y===0))return 'forest';
 if((x>=9&&y<=2)||(x>=10&&y===3)||(x===11&&y>=6))return 'mountain';
 if((y===7&&x>=3&&x<=5)||(y===8&&x>=3&&x<=5)||(x===7&&y===8))return 'water';
 return 'meadow';
});
const TYPES={
 flame:{color:'#ff8051',strong:'leaf',weak:'tide',ability:'Burn — damage over time'},
 tide:{color:'#57d9f4',strong:'flame',weak:'spark',ability:'Splash — damages nearby foes'},
 spark:{color:'#ffe171',strong:'tide',weak:'stone',ability:'Shock — briefly stuns'},
 leaf:{color:'#9be176',strong:'stone',weak:'flame',ability:'Entangle — slows movement'},
 mind:{color:'#c6a3fc',strong:'spark',weak:'leaf',ability:'Pierce — ignores armor, long range'},
 stone:{color:'#d9b096',strong:'spark',weak:'tide',ability:'Quake — bonus damage to armor'}
};
const SPECIES=[
 ['Cinderkit','flame',12,.88,2.45,0,'common','A fox with coal-black paws and a lantern tail.'],
 ['Brookfin','tide',10,1.05,2.65,0,'common','A floating river spirit with ribbon fins.'],
 ['Thistlehop','leaf',9,.83,2.6,0,'common','A mossy hare whose ears unfurl into leaves.'],
 ['Flickermoth','spark',10,.75,2.65,0,'common','A tiny storm that learned to fly.'],
 ['Pebbleback','stone',18,1.22,2.25,2,'common','A turtle who carries a little mountain.'],
 ['Wispowl','mind',12,1.1,3.3,2,'common','A silent owl whose gaze bends starlight.'],
 ['Emberlynx','flame',23,1.0,2.8,4,'uncommon','A long-eared hunter with a blazing mane.'],
 ['Reefdrake','tide',21,1.15,3.0,4,'uncommon','A miniature sea serpent that swims in air.'],
 ['Bramblehart','leaf',19,.94,3.1,4,'uncommon','A solemn deer with flowering antlers.'],
 ['Stormfeather','spark',20,.78,3.0,6,'uncommon','A proud bird with lightning quills.'],
 ['Granitehorn','stone',31,1.25,2.7,6,'uncommon','A mountain ram with crystalline horns.'],
 ['Moonmoth','mind',23,1.04,3.9,6,'uncommon','A luminous moth from the sleepless gardens.'],
 ['Sunmane','flame',42,1.1,3.25,8,'rare','A lion born wherever dawn touches a hearth.'],
 ['Mistwhale','tide',37,1.22,3.5,8,'rare','A gentle sky whale that sheds tiny rainbows.'],
 ['Elderbloom','leaf',32,.85,3.4,10,'rare','An ancient seed-sprite in a wreath of petals.'],
 ['Tempestil','spark',36,.72,3.5,10,'rare','A winged serpent whose scales hum with thunder.'],
 ['Obsidianox','stone',54,1.28,3.0,12,'legendary','A black crystal guardian of the high peaks.'],
 ['Astralyn','mind',45,.96,4.5,14,'legendary','A celestial stag that appears to those who listen.']
].map(([name,type,damage,interval,range,unlock,rarity,lore],i)=>({i,name,type,damage,interval,range,unlock,rarity,lore}));
const BUILD={
 road:{name:'Road',cost:5,hp:25,unlock:0,desc:'Passable. Invaders prefer roads; route them near towers.'},
 house:{name:'Cottage',cost:35,hp:95,unlock:0,desc:'Houses 5 people. Residents improve income; adjacent roads add trade.'},
 farm:{name:'Farm',cost:35,hp:85,unlock:0,desc:'Produces 9 food per wave, +3 near water.'},
 tower:{name:'Watchtower',cost:65,hp:130,unlock:0,desc:'A versatile familiar tower. Assign a creature to attack.'},
 market:{name:'Market',cost:65,hp:105,unlock:2,desc:'Generates 17 crowns per wave, +5 by a road.'},
 grove:{name:'Royal garden',cost:40,hp:65,unlock:2,desc:'Restores happiness and eases Ivy’s burden.'},
 wall:{name:'Stone wall',cost:15,hp:170,unlock:2,desc:'Redirects ground enemies. Cannot seal all routes.'},
 spire:{name:'Arcane spire',cost:110,hp:115,unlock:4,desc:'+35% reach; +15% attack power.'},
 bastion:{name:'Bastion',cost:130,hp:220,unlock:6,desc:'+40% damage; +10% slower attacks.'},
 sanctuary:{name:'Sanctuary',cost:95,hp:140,unlock:8,desc:'Repairs nearby buildings after each wave and restores morale.'}
};
const ENEMIES={
 imp:{name:'Briar imp',hp:26,speed:1.05,element:'leaf',armor:0,bounty:5,hit:4},
 runner:{name:'Soot jackal',hp:27,speed:1.8,element:'flame',armor:0,bounty:6,hit:5},
 armor:{name:'Crag sentinel',hp:78,speed:.63,element:'stone',armor:.45,bounty:10,hit:8},
 flyer:{name:'Mistwing',hp:44,speed:1.28,element:'tide',armor:0,bounty:8,hit:6,fly:true},
 mage:{name:'Volt shade',hp:63,speed:.9,element:'spark',armor:.12,bounty:12,hit:9},
 boss:{name:'The Hollow Regent',hp:275,speed:.52,element:'mind',armor:.28,bounty:45,hit:20}
};
const orbSpots=[id(3,1),id(5,2),id(8,1),id(2,5),id(4,6),id(8,6),id(9,5),id(7,7),id(1,3),id(10,7),id(5,0),id(9,8)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const towerType=t=>['tower','spire','bastion'].includes(t);
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function create(now=Date.now(),seed=(now>>>0)||1){
 return {version:VERSION,seed,coins:340,food:45,happiness:76,safety:100,trust:0,strain:38,
 wave:0,phase:'build',board:Array(W*H).fill(null),creatures:[{uid:1,species:0,level:1,xp:0,power:100}],nextUid:2,
 orbs:orbSpots.map(cell=>({cell,readyAt:0})),encounter:null,tutorial:0,storyIndex:0,pendingScene:null,ending:null,endingSeen:false,
 choices:[],secrets:[],population:0,leaks:0,kills:0,waveLeaks:0,spawnQueue:[],spawnTimer:0,enemies:[],effects:[],time:0,lastReport:null,settings:{music:true},savedAt:now};
}
function unlocked(s,cell){const [x,y]=xy(cell);return s.wave>=8||(s.wave>=4?x>=1&&x<=10&&y>=1&&y<=7:x>=2&&x<=9&&y>=1&&y<=7)}
function activeGates(s,wave=s.wave+1){return wave<5?[gates[0]]:wave<9?gates.slice(0,2):wave<13?gates.slice(0,3):gates.slice()}
function isOpen(s,c){return c===CORE||(!s.board[c]||s.board[c].type==='road')&&terrain[c]!=='water'&&terrain[c]!=='mountain'}
function adjacent(c){let [x,y]=xy(c);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<W&&b>=0&&b<H).map(([a,b])=>id(a,b))}
function dist(a,b){const x=xy(a),y=xy(b);return Math.hypot(x[0]-y[0],x[1]-y[1])}
function route(s,start){
 const score=Array(W*H).fill(Infinity),prev=Array(W*H).fill(-1),visited=new Set();score[start]=0;
 for(let k=0;k<W*H;k++){let n=-1;for(let i=0;i<score.length;i++)if(!visited.has(i)&&(n===-1||score[i]<score[n]))n=i;
  if(n===-1||!Number.isFinite(score[n]))break;
  if(n===CORE){const path=[];for(let j=n;j!==-1;j=prev[j])path.push(j);return path.reverse()}
  visited.add(n);
  for(const c of adjacent(n)){if(!isOpen(s,c))continue;const cost=s.board[c]?.type==='road'?.42:terrain[c]==='forest'?1.5:1;
   if(score[n]+cost<score[c]){score[c]=score[n]+cost;prev[c]=n}}
 }
 return null;
}
function allRoutes(s){return gates.every(g=>route(s,g))}
function quote(s,type,cell) {
 const b=BUILD[type];if(!b)return 'Select a building.';
 if(s.phase!=='build')return 'Wait until the wave has ended.';
 if(s.pendingScene!==null||s.encounter)return 'Finish the current event.';
 if(!Number.isInteger(cell)||cell<0||cell>=W*H)return 'Choose a plot.';
 if(s.wave<b.unlock)return 'Unlocks after wave '+b.unlock+'.';
 if(!unlocked(s,cell))return 'This land unlocks after wave '+(s.wave<4?4:8)+'.';
 if(gates.includes(cell)||cell===CORE)return 'Reserved for the royal keep or gates.';
 if(s.board[cell])return 'This plot is occupied.';
 if(terrain[cell]!=='meadow')return 'Build on meadow tiles.';
 if(s.orbs.some(o=>o.cell===cell))return 'A familiar shrine protects this plot.';
 if(s.coins<b.cost)return 'Not enough crowns.';
 return '';
}
function place(s,type,cell){
 let error=quote(s,type,cell);if(error)return {ok:false,error};
 const b=BUILD[type];s.board[cell]={type,hp:b.hp,maxHp:b.hp,level:1,uid:null,cd:0};
 if(!allRoutes(s)){s.board[cell]=null;return {ok:false,error:'That would block a gate. Leave an open route to the keep.'}}
 s.coins-=b.cost;updatePop(s);return {ok:true}
}
function updatePop(s){s.population=s.board.filter(b=>b?.type==='house').reduce((a,b)=>a+b.level*5,0)}
function assign(s,cell,uid){
 if(s.phase!=='build'||s.pendingScene!==null||s.encounter)return {ok:false,error:'Assign between waves.'};
 let b=s.board[cell];if(!b||!towerType(b.type))return {ok:false,error:'Select a battle tower.'};
 if(uid!==null&&!s.creatures.some(c=>c.uid===uid))return {ok:false,error:'Familiar not found.'};
 if(uid!==null)for(const other of s.board)if(other?.uid===uid)other.uid=null;
 b.uid=uid;b.cd=0;return {ok:true}
}
function upgrade(s,cell){
 let b=s.board[cell];if(s.phase!=='build'||s.pendingScene!==null||s.encounter||!b)return {ok:false,error:'Upgrade between waves.'};
 if(b.type==='road'||b.level>=5)return {ok:false,error:'Already at maximum level.'};
 const cost=upgradeCost(b);if(s.coins<cost)return {ok:false,error:'Not enough crowns.'};
 s.coins-=cost;b.level++;b.maxHp=Math.round(BUILD[b.type].hp*(1+(b.level-1)*.35));b.hp=b.maxHp;updatePop(s);return {ok:true}
}
function upgradeCost(b){return Math.ceil(BUILD[b.type].cost*(.65+.35*b.level))}
function repair(s,cell){let b=s.board[cell];if(s.phase!=='build'||s.encounter||s.pendingScene!==null||!b)return {ok:false,error:'Repair between waves.'};
 let cost=repairCost(b);if(!cost)return {ok:false,error:'Already intact.'};if(s.coins<cost)return {ok:false,error:'Not enough crowns.'};
 b.hp=b.maxHp;s.coins-=cost;return {ok:true}}
function repairCost(b){return Math.ceil((1-b.hp/b.maxHp)*BUILD[b.type].cost*.5)}
function sell(s,cell){let b=s.board[cell];if(s.phase!=='build'||s.encounter||s.pendingScene!==null||!b)return {ok:false,error:'Demolish between waves.'};
 s.coins+=Math.floor(BUILD[b.type].cost*.55*b.level);s.board[cell]=null;updatePop(s);return {ok:true}}
function startCatch(s,cell,now=Date.now()){
 if(s.phase!=='build'||s.pendingScene!==null||s.encounter)return {ok:false,error:'Catch familiars between waves.'};
 let o=s.orbs.find(o=>o.cell===cell);if(!o)return {ok:false,error:'No shrine here.'};
 if(!unlocked(s,cell))return {ok:false,error:'The shrine is beyond our borders.'};
 if(o.readyAt>now)return {ok:false,error:'The shrine is recharging.'};
 const pool=SPECIES.filter(f=>f.unlock<=s.wave);
 const weights={common:12,uncommon:5,rare:2,legendary:.8};
 let r=rng(s)*pool.reduce((a,f)=>a+weights[f.rarity],0),f=pool[0];
 for(const f2 of pool){r-=weights[f2.rarity];if(r<=0){f=f2;break}}
 // A shrine is consumed exactly once; unfinished encounters are saved.
 o.readyAt=now+RESPAWN;
 s.encounter={species:f.i,attempts:0,points:0,target:.2+rng(s)*.6,power:85+Math.floor(rng(s)*31)};
 return {ok:true}
}
function catchAttempt(s,position){
 const e=s.encounter;if(!e||!Number.isFinite(position))return {ok:false,error:'No active encounter.'};
 const f=SPECIES[e.species],width={common:.22,uncommon:.16,rare:.115,legendary:.085}[f.rarity];
 let diff=Math.abs(clamp(position,0,1)-e.target);
 let points=diff<=width*.45?2:diff<=width?1:0;
 e.attempts++;e.points+=points;
 const need={common:2,uncommon:3,rare:4,legendary:5}[f.rarity];
 if(e.points>=need){const c={uid:s.nextUid++,species:e.species,level:Math.max(1,Math.floor(s.wave/6)+1),xp:0,power:e.power};
  s.creatures.push(c);s.encounter=null;return {ok:true,done:true,caught:true,creature:c,points}}
 if(e.attempts>=3){s.coins+=10;s.encounter=null;return {ok:true,done:true,caught:false,points}}
 e.target=.2+rng(s)*.6;return {ok:true,done:false,points}
}
function abandonCatch(s){s.encounter=null}
function stats(c,b={type:'tower',level:1}){let f=SPECIES[c.species];return {
 damage:f.damage*(c.power/100)*(1+.23*(c.level-1))*(1+.3*(b.level-1))*(b.type==='bastion'?1.4:b.type==='spire'?1.15:1),
 interval:f.interval*(b.type==='bastion'?1.1:1),range:f.range*(b.type==='spire'?1.35:1)+.15*(b.level-1),type:f.type
}}
function gain(c,xp){c.xp+=xp;while(c.xp>=c.level*22&&c.level<30){c.xp-=c.level*22;c.level++}}
function threat(s){
 let forest=0,mountain=0;for(let i=0;i<s.board.length;i++){let b=s.board[i];if(!b||!towerType(b.type))continue;
  if(terrain.some((t,j)=>t==='forest'&&dist(i,j)<=2))forest++;
  if(terrain.some((t,j)=>t==='mountain'&&dist(i,j)<=2))mountain++;
 }return {forest,mountain}
}
function preview(s){
 let wave=s.wave+1,t=threat(s),pool=['imp','imp','runner'];
 if(wave>=3||t.mountain)pool.push('armor');
 if(wave>=5)pool.push('flyer');if(wave>=7)pool.push('mage');
 if(t.forest)pool.push('runner','imp');if(t.mountain)pool.push('armor','armor');
 return {wave,pool:[...new Set(pool)],weights:pool,gates:activeGates(s,wave),boss:wave%3===0,forest:t.forest,mountain:t.mountain}
}
function startWave(s){
 if(s.phase!=='build'||s.pendingScene!==null||s.encounter)return {ok:false,error:'Finish the current event.'};
 if(!s.board.some(b=>b&&towerType(b.type)&&b.uid!==null))return {ok:false,error:'Assign a familiar to at least one tower first.'};
 if(s.tutorial<5)return {ok:false,error:'Finish Ivy’s tutorial first.'};
 if(!allRoutes(s))return {ok:false,error:'A gate is blocked.'};
 let p=preview(s);s.phase='battle';s.waveLeaks=0;s.enemies=[];s.effects=[];s.spawnTimer=.5;s.spawnQueue=[];
 let count=Math.min(92,5+p.wave*2+p.forest+p.mountain);
 for(let i=0;i<count;i++){
  let kind=i===0?'imp':p.weights[Math.floor(rng(s)*p.weights.length)];
  s.spawnQueue.push({kind,gate:p.gates[i%p.gates.length]})
 }
 if(p.boss)s.spawnQueue.push({kind:'boss',gate:p.gates[p.gates.length-1]});
 return {ok:true}
}
function spawn(s,item){let e=ENEMIES[item.kind],w=s.wave+1,[x,y]=xy(item.gate);
 let scaling=1+(w-1)*.105+Math.max(0,w-18)*.065;
 let hp=e.hp*scaling*(item.kind==='boss'&&w===18?2:1);
 const path=e.fly?[item.gate,CORE]:route(s,item.gate);
 if(!path)return;
 s.enemies.push({kind:item.kind,hp,maxHp:hp,x,y,path,next:1,slow:0,stun:0,burn:0,burnDmg:0,lastUid:null})
}
function hurt(s,e,n,c){if(e.hp<=0)return;e.hp-=n;e.lastUid=c.uid;if(e.hp<=0){s.kills++;s.coins+=ENEMIES[e.kind].bounty;gain(c,e.kind==='boss'?24:3)}}
function damage(s,c,b,e,st){
 let def=ENEMIES[e.kind],type=TYPES[st.type],mul=type.strong===def.element?1.55:type.weak===def.element?.65:1;
 return st.damage*mul*(1-(st.type==='mind'?0:st.type==='stone'?def.armor*.15:def.armor));
}
function fire(s,cell,b,c,e,st){
 let n=damage(s,c,b,e,st);hurt(s,e,n,c);
 if(st.type==='flame'&&e.hp>0){e.burn=2.5;e.burnDmg=n*.16}
 if(st.type==='leaf')e.slow=2.3;
 if(st.type==='spark')e.stun=Math.max(e.stun,.55);
 if(st.type==='tide')for(let other of s.enemies)if(other!==e&&Math.hypot(other.x-e.x,other.y-e.y)<1.3)hurt(s,other,damage(s,c,b,other,st)*.57,c);
 s.effects.push({cell,x:e.x,y:e.y,type:st.type,species:c.species,age:0,life:.46});
 b.cd=st.interval;
}
function breach(s,e){
 const hit=ENEMIES[e.kind].hit;s.waveLeaks++;s.leaks++;s.safety=clamp(s.safety-hit,0,100);s.happiness=clamp(s.happiness-hit*.55,0,100);
 // The invader damages the closest occupied district along its path; no permanent obstacle trap.
 let choices=s.board.map((b,i)=>b&&b.type!=='road'&&e.path.some(p=>dist(p,i)<=1.5)?i:-1).filter(i=>i>=0);
 if(choices.length){let cell=choices[Math.floor(rng(s)*choices.length)],b=s.board[cell];b.hp=Math.max(0,b.hp-hit*3);if(!b.hp){s.board[cell]=null;updatePop(s)}}
}
function economy(s){
 let gold=32,food=0,mood=0,repair=0,people=0;
 for(let i=0;i<s.board.length;i++){let b=s.board[i];if(!b)continue;let adj=adjacent(i),road=adj.some(c=>s.board[c]?.type==='road'),water=adj.some(c=>terrain[c]==='water');
  if(b.type==='house'){gold+=(road?7:4)*b.level;people+=5*b.level}
  if(b.type==='farm')food+=(water?12:9)*b.level;
  if(b.type==='market')gold+=(road?22:17)*b.level;
  if(b.type==='grove')mood+=4*b.level;
  if(b.type==='sanctuary'){mood+=3*b.level;repair+=12*b.level}
 }
 return {gold,food,people,consumption:Math.ceil(people*.65)+3,mood,repair}
}
function finish(s){
 s.wave++;s.phase='build';let eco=economy(s),bonus=25+s.wave*3;
 s.coins+=eco.gold+bonus;s.food=clamp(s.food+eco.food-eco.consumption,0,999);
 s.happiness=clamp(s.happiness+eco.mood+(s.food>0?3:-10)+(s.waveLeaks===0?4:0),0,100);
 s.safety=clamp(s.safety+(s.waveLeaks===0?12:4),0,100);
 s.strain=clamp(s.strain+4+(s.waveLeaks?5:0)-eco.mood,0,100);
 for(let b of s.board)if(b){b.hp=Math.min(b.maxHp,b.hp+eco.repair);b.cd=0;if(b.uid){let c=s.creatures.find(c=>c.uid===b.uid);if(c)gain(c,6+s.wave)}}
 s.lastReport={wave:s.wave,gold:eco.gold+bonus,food:eco.food-eco.consumption,leaks:s.waveLeaks};
 if(s.wave%2===0&&s.wave<=18)s.pendingScene=s.wave/2-1;
}
function step(s,dt){
 if(s.phase!=='battle'||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(dt,.2);s.time+=dt;s.spawnTimer-=dt;
 if(s.spawnTimer<=0&&s.spawnQueue.length){spawn(s,s.spawnQueue.shift());s.spawnTimer=Math.max(.28,.82-s.wave*.022)}
 for(let e of s.enemies){if(e.hp<=0)continue;
  if(e.burn>0){e.burn-=dt;const c=s.creatures.find(c=>c.uid===e.lastUid);if(c)hurt(s,e,e.burnDmg*dt,c)}
  if(e.hp<=0)continue;
  if(e.stun>0){e.stun-=dt;continue}
  let speed=ENEMIES[e.kind].speed*(e.slow>0?.48:1);e.slow=Math.max(0,e.slow-dt);
  let remain=speed*dt;
  while(remain>0&&e.next<e.path.length){let [x,y]=xy(e.path[e.next]),d=Math.hypot(x-e.x,y-e.y);
   if(d<=remain+.00001){e.x=x;e.y=y;e.next++;remain-=d}else{e.x+=(x-e.x)*remain/d;e.y+=(y-e.y)*remain/d;remain=0}}
  if(e.next>=e.path.length){breach(s,e);e.hp=0}
 }
 for(let i=0;i<s.board.length;i++){let b=s.board[i];if(!b?.uid||!towerType(b.type))continue;let c=s.creatures.find(c=>c.uid===b.uid);if(!c)continue;
  b.cd=Math.max(0,b.cd-dt);if(b.cd>0)continue;
  let st=stats(c,b),[x,y]=xy(i);
  let e=s.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<=st.range).sort((a,b)=>Math.hypot(a.x-6,a.y-4)-Math.hypot(b.x-6,b.y-4))[0];
  if(e)fire(s,i,b,c,e,st)
 }
 s.enemies=s.enemies.filter(e=>e.hp>0);s.effects=s.effects.filter(e=>(e.age+=dt)<e.life);
 if(s.safety<=0){s.phase='defeat';s.enemies=[];s.spawnQueue=[];s.effects=[];return}
 if(!s.enemies.length&&!s.spawnQueue.length)finish(s)
}
function recover(s){if(s.phase!=='defeat')return false;s.phase='build';s.safety=70;s.happiness=Math.max(s.happiness,40);s.food=Math.max(25,s.food);s.coins=Math.max(160,s.coins)+70;s.strain=clamp(s.strain+8,0,100);return true}
function choose(s,choice,cost=0){
 if(s.pendingScene===null)return {ok:false,error:'No royal audience.'};
 if(s.coins<cost)return {ok:false,error:'Not enough crowns.'};s.coins-=cost;
 switch(choice){
  case 'rest':s.trust+=3;s.strain-=17;s.happiness+=3;break;
  case 'work':s.trust-=1;s.strain+=11;s.coins+=70;s.safety+=8;break;
  case 'delegate':s.trust+=4;s.strain-=14;s.safety+=10;break;
  case 'village':s.trust+=2;s.strain-=7;s.happiness+=14;s.food+=18;break;
  case 'capital':s.coins+=85;s.happiness-=4;s.strain+=6;s.safety+=9;break;
  case 'ending':s.ending=s.trust>=12&&s.strain<=45?'dawn':s.happiness>=65?'crown':'ember';break
 }
 s.happiness=clamp(s.happiness,0,100);s.safety=clamp(s.safety,0,100);s.strain=clamp(s.strain,0,100);
 s.choices.push(choice);s.storyIndex=s.pendingScene+1;s.pendingScene=null;return {ok:true}
}
const RELICS=[
 {cell:id(2,1),unlock:2,name:'The First Leaf',lore:'Beneath an ancient cedar is the ribbon Ivy wore to her coronation. She remembers planting this tree herself.',coins:45,food:0},
 {cell:id(9,2),unlock:4,name:'A Mountain’s Promise',lore:'An old shepherd carved a message: A crown cannot carry what a village can share.',coins:80,food:0},
 {cell:id(4,7),unlock:6,name:'The River Bell',lore:'The little silver bell belonged to a forgotten ferryman. Ivy restores it to the riverside shrine.',coins:30,food:30},
 {cell:id(11,6),unlock:10,name:'A Star for Ivy',lore:'A fallen star holds a letter in a child’s handwriting: Dear Ivy, thank you for making our home safe.',coins:120,food:20}
];
function explore(s,cell){
 const r=RELICS.find(r=>r.cell===cell);if(!r||s.phase!=='build'||s.pendingScene!==null||s.encounter||s.wave<r.unlock||!unlocked(s,cell))return null;
 s.secrets??=[];if(s.secrets.includes(cell))return null;
 s.secrets.push(cell);s.coins+=r.coins;s.food+=r.food;s.happiness=clamp(s.happiness+4,0,100);return r
}
function load(raw,now=Date.now()){
 try{let s=typeof raw==='string'?JSON.parse(raw):raw;
  if(!s||s.version!==VERSION||!Array.isArray(s.board)||s.board.length!==W*H||!Array.isArray(s.creatures)||!Array.isArray(s.orbs)||!['build','battle','defeat'].includes(s.phase)||!Number.isFinite(s.coins)||!Number.isInteger(s.wave)||s.wave<0)return null;
  if(!s.board.every(b=>b===null||(BUILD[b.type]&&Number.isFinite(b.hp)))||!s.creatures.every(c=>SPECIES[c.species]&&Number.isFinite(c.uid))||!s.orbs.every(o=>orbSpots.includes(o.cell)&&Number.isFinite(o.readyAt)))return null;
  s.effects=[];s.secrets??=[];s.savedAt=now;return s
 }catch{return null}
}
const api={W,H,CORE,RESPAWN,VERSION,id,xy,gates,terrain,TYPES,SPECIES,BUILD,ENEMIES,orbSpots,create,unlocked,activeGates,isOpen,route,allRoutes,place,assign,upgrade,upgradeCost,repair,repairCost,sell,startCatch,catchAttempt,abandonCatch,stats,threat,preview,startWave,step,economy,recover,choose,load,dist,towerType,RELICS,explore};
root.IvyModel=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
