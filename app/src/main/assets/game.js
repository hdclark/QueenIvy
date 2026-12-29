(function(){
'use strict';
const M=window.IvyModel,A=window.IvyArt,S=window.IvyStory,$=id=>document.getElementById(id);
const KEY='queen-ivy-save-v1',BACKUP=KEY+'-backup';
let state,existing=false,storageOK=true;
function read(){try{let raw=localStorage.getItem(KEY),old=M.load(raw);if(!old&&raw)old=M.load(localStorage.getItem(BACKUP));return old}catch{storageOK=false;return null}}
state=read();existing=!!state;if(!state)state=M.create();
let selected=-1,tool=null,showPaths=true,speed=1,manualPause=false,foreground=!document.hidden,modalType='',modalLocked=false,modalAnim=null,storyPosition=0,scenePage=null;
let last=performance.now(),lastHud=0,lastSave=0,lastWave=state.wave,lastPhase=state.phase,t=0,speech='',mapNoticeTimer,toastTimer,catchStarted=0,catchPosition=.5,musicUnlocked=false,activeTrack=null;
const mapCanvas=$('map'),g=mapCanvas.getContext('2d'),portrait=$('portrait').getContext('2d');
function save(){try{state.savedAt=Date.now();const old=localStorage.getItem(KEY);if(old&&M.load(old))localStorage.setItem(BACKUP,old);localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;return true}catch{storageOK=false;return false}}
function say(msg){speech=msg;$('talk').textContent=msg}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function mapNotice(msg){$('map-msg').textContent=msg;$('map-msg').hidden=false;clearTimeout(mapNoticeTimer);mapNoticeTimer=setTimeout(()=>$('map-msg').hidden=true,2100)}
function error(r){if(!r.ok){toast(r.error);return true}return false}
function chapter(){return state.wave>=18?'IX · A queendom worth saving':S.story[Math.min(8,Math.floor(state.wave/2))].chapter}
function region(){return state.wave>=8?'THE EXPANDED QUEENDOM':state.wave>=4?'IVY VALE & THE BORDERLANDS':'IVY VALE'}
const tutorialText=[
 ['Build a cottage','Give our first villagers a home, Advisor! Tap Build, choose Cottage, then select an empty green tile.'],
 ['Plant a farm','People cannot live on my charm alone. Build a farm! Farms earn food after every wave.'],
 ['Raise a watchtower','A tower near the western gate can guard the route. Dotted lines show where invaders will walk.'],
 ['Assign a familiar','Tap your tower, select Assign familiar, and bind your starter Cinderkit. A tower needs a familiar to fight!'],
 ['Catch another familiar','Tap a glowing gold shrine. Attune your lure when the moving needle crosses the highlighted band. You have three tries.'],
 ['Defend Ivy Vale','Wonderful! Build another tower for your new friend if you like. Press Start wave, review the threat, and begin the defense.'],
 ['Tutorial complete','The realm is yours to shape. Collect creatures, build and upgrade towers, and guide the QUEENDOM!']
];
function tutorialProgress(caught=false){
 let n=state.tutorial;
 if(n===0&&state.board.some(b=>b?.type==='house'))n++;
 if(n===1&&state.board.some(b=>b?.type==='farm'))n++;
 if(n===2&&state.board.some(b=>M.towerType(b?.type)))n++;
 if(n===3&&state.board.some(b=>b?.uid))n++;
 if(n===4&&(caught||state.creatures.length>1))n++;
 if(n!==state.tutorial){state.tutorial=n;say(tutorialText[n][1]);mapNotice(tutorialText[n][0]);save();return true}
 return false
}
function buildAdvice(type,cell){
 if(tutorialProgress())return;
 const th=M.threat(state);
 if(M.towerType(type)&&th.mountain&&M.terrain.some((t,i)=>t==='mountain'&&M.dist(cell,i)<=2))say('Those peaks are watching us. Expect more armored crag sentinels here.');
 else if(M.towerType(type)&&th.forest&&M.terrain.some((t,i)=>t==='forest'&&M.dist(cell,i)<=2))say('Something rustles in the woods. Our tower has attracted more woodland raiders!');
 else {let a=S.reactions[type]||S.greetings;say(a[Math.floor(Math.random()*a.length)])}
}
function hud(){
 $('coins').textContent=Math.floor(state.coins);$('food').textContent=Math.floor(state.food);$('happy').textContent=Math.round(state.happiness);$('safe').textContent=Math.round(state.safety);$('population').textContent=state.population;
 $('chapter').textContent='· '+chapter();$('region').textContent=region();
 $('waveLabel').textContent=state.phase==='battle'?'Defending wave '+(state.wave+1):state.phase==='defeat'?'The keep has fallen':'Preparing wave '+(state.wave+1);
 $('wave').innerHTML=state.phase==='battle'?'<span>'+(manualPause?'▶':'Ⅱ')+'</span><b>'+(manualPause?'Resume':'Pause')+'</b>':'<span>⚔</span><b>Start wave</b>';
 $('build').disabled=state.phase!=='build';
 $('speed').textContent=speed+'×';$('routes').textContent=showPaths?'Paths on':'Paths off';
 $('battle-progress').hidden=state.phase!=='battle';
 if(state.phase==='battle'){let total=Math.min(92,5+(state.wave+1)*2+M.threat(state).forest+M.threat(state).mountain)+((state.wave+1)%3===0?1:0);
 $('battle-fill').style.width=Math.max(0,(1-(state.spawnQueue.length+state.enemies.length)/total)*100)+'%'}
 let eco=M.economy(state),p=M.preview(state),ready=state.orbs.filter(o=>o.readyAt<=Date.now()&&M.unlocked(state,o.cell)).length;
 $('objective').innerHTML=state.tutorial<6?'<strong>Royal task</strong><br>'+tutorialText[state.tutorial][0]:'<strong>Next harvest</strong><br>+'+eco.gold+' ◈ · '+(eco.food-eco.consumption>=0?'+':'')+(eco.food-eco.consumption)+' food · '+ready+' active shrines';
 $('forecast').innerHTML=state.phase==='battle'?'<strong>Battlefront</strong><br>'+state.enemies.length+' enemies · '+state.spawnQueue.length+' approaching': '<strong>Next wave'+(p.boss?' · BOSS':'')+'</strong><br>'+p.pool.map(k=>M.ENEMIES[k].name).join(', ')+' · '+p.gates.length+' gate'+(p.gates.length>1?'s':'');
 $('selectionCancel').hidden=!tool&&selected<0;
 if(tool)$('selectionText').innerHTML='<strong>'+M.BUILD[tool].name+' · '+M.BUILD[tool].cost+' ◈</strong> — Tap a green plot to place.';
 else if(selected>=0){const b=state.board[selected];$('selectionText').textContent=b?M.BUILD[b.type].name+' · Level '+b.level+(b.uid?' · familiar assigned':''):'Selected plot · '+M.terrain[selected]}
 else $('selectionText').textContent=state.phase==='battle'?'Towers attack automatically. Watch the paths and enemy types.':'Tap a glowing shrine to catch, or a building to inspect.';
}
function button(label,fn,cls='',disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;b.disabled=disabled;b.onclick=fn;return b}
function el(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function actions(parent,...items){let a=el('div','actions');items.forEach(b=>a.append(b));parent.append(a);return a}
function row(parent,name,value){let r=el('div','row');r.append(el('span','',name),el('strong','',String(value)));parent.append(r)}
function title(kicker,name,kind,locked=false){modalType=kind;modalLocked=locked;modalAnim=null;$('modalKicker').textContent=kicker;$('modalTitle').textContent=name;$('modalBody').replaceChildren();$('modal').hidden=false;$('modal').classList.toggle('cinema',kind==='story'||kind==='ending');$('close').hidden=locked;syncMusic();return $('modalBody')}
function close(force=false){if(modalLocked&&!force)return;modalType='';modalLocked=false;modalAnim=null;$('modal').hidden=true;syncMusic();hud()}
function sceneCanvas(parent,kind,cls='scene-art'){let canvas=el('canvas',cls);canvas.width=800;canvas.height=420;parent.append(canvas);let c=canvas.getContext('2d');A.scene(c,kind,t);modalAnim=()=>A.scene(c,kind,t);return canvas}
function artCard(parent,f,cn){let c=el('canvas');c.width=200;c.height=80;parent.append(c);let ctx=c.getContext('2d');A.creature(ctx,f.i,100,42,1.55,0);return c}
function intro(){let p=title('THE IVY CHRONICLES','A queendom awaits','intro',true);sceneCanvas(p,'dawn','intro-art');
 let c=el('div','intro');c.append(el('h2','','Queen Ivy'),el('p','','The Queendom’s Last Stand'),el('p','sub','Build a home for your people. Befriend magical familiars. Defend the vale. Discover the woman behind the crown.'));p.append(c);
 actions(p,button(existing?'Continue your queendom':'Begin a new queendom',()=>{musicUnlocked=true;close(true);syncMusic();if(!existing){save();say(tutorialText[0][1])}resumeEvent()},'primary'));
 if(existing)actions(p,button('Start over…',confirmReset,'danger'));
}
function confirmReset(){let p=title('ROYAL ARCHIVE','Begin again?','reset',true);p.append(el('p','','This replaces your saved queendom and all collected familiars on this device.'));
 actions(p,button('Keep my progress',()=>{close(true);resumeEvent()},'primary'),button('Erase and begin anew',()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(BACKUP)}catch{}state=M.create();existing=false;selected=-1;tool=null;lastWave=0;lastPhase='build';manualPause=false;save();close(true);say(tutorialText[0][1]);hud()},'danger'))
}
function showBuild(){if(state.phase!=='build'){toast('Build between waves.');return}let p=title('ROYAL ARCHITECT','Build your queendom','build');
 p.append(el('p','sub','Choose a structure, then tap an available meadow. Gold shrines, gates and the keep are protected. Roads are passable; buildings redirect ground enemies.'));
 let grid=el('div','cards');for(const [key,b] of Object.entries(M.BUILD)){let card=el('div','card'),can=el('canvas');can.width=180;can.height=86;A.building(can.getContext('2d'),{type:key,level:1,hp:b.hp,maxHp:b.hp},90,52,0);
 card.append(can,el('strong','',b.name),el('span','price',b.cost+' ◈'),el('small','',b.desc));
 let locked=state.wave<b.unlock;card.append(button(locked?'Unlocks wave '+b.unlock:state.coins<b.cost?'Not enough crowns':'Place '+b.name,()=>{tool=key;selected=-1;close();mapNotice('Choose a meadow tile');hud()},'',locked||state.coins<b.cost));grid.append(card)}p.append(grid)
}
function inspect(cell){selected=cell;tool=null;let b=state.board[cell];if(!b)return;let def=M.BUILD[b.type],p=title('PLOT '+(M.xy(cell)[0]+1)+' / '+(M.xy(cell)[1]+1),def.name,'inspect');
 let c=el('canvas','catch-portrait');c.width=400;c.height=150;A.building(c.getContext('2d'),b,200,96,0);p.append(c,el('p','',def.desc));row(p,'Level',b.level);row(p,'Condition',Math.ceil(b.hp)+' / '+b.maxHp);
 if(M.towerType(b.type)){let f=state.creatures.find(c=>c.uid===b.uid);row(p,'Assigned familiar',f?M.SPECIES[f.species].name:'None');if(f){let stat=M.stats(f,b);row(p,'Damage · interval · reach',Math.round(stat.damage)+' · '+stat.interval.toFixed(2)+'s · '+stat.range.toFixed(1))}
 actions(p,button(f?'Change familiar':'Assign familiar',()=>showAssign(cell),'primary',state.phase!=='build'));if(f)actions(p,button('Unassign familiar',()=>{if(!error(M.assign(state,cell,null))){save();inspect(cell)}} ,'',state.phase!=='build'))}
 if(state.phase==='build'){let a=el('div','actions two');a.append(button('Upgrade · '+M.upgradeCost(b)+' ◈',()=>{if(!error(M.upgrade(state,cell))){save();inspect(cell);say('That is an upgrade worthy of a QUEENDOM.')}},'',b.type==='road'||b.level>=5||state.coins<M.upgradeCost(b)),button('Repair · '+M.repairCost(b)+' ◈',()=>{if(!error(M.repair(state,cell))){save();inspect(cell)}},'',!M.repairCost(b)||state.coins<M.repairCost(b)));p.append(a);
 actions(p,button('Demolish · refund '+Math.floor(def.cost*.55*b.level)+' ◈',()=>{let q=title('ROYAL ARCHITECT','Demolish '+def.name+'?','delete');q.append(el('p','','The plot will be cleared. Any assigned familiar returns to the collection.'));actions(q,button('Keep building',()=>inspect(cell)),button('Demolish',()=>{if(!error(M.sell(state,cell))){selected=-1;save();close()}},'danger'))},'danger'))}
}
function showAssign(cell){
 let p=title('BATTLE TOWER','Bind a familiar','assign');p.append(el('p','sub','Each familiar serves one tower. Selecting one already assigned moves it to this tower.'));
 let grid=el('div','cards');for(let c of state.creatures){let f=M.SPECIES[c.species],card=familiarCard(c);
 let other=state.board.findIndex(b=>b?.uid===c.uid);card.append(button(other===cell?'Already assigned':other>=0?'Move here':'Assign',()=>{if(!error(M.assign(state,cell,c.uid))){save();if(!tutorialProgress())say(f.name+' has sworn its tiny, mighty oath to the QUEENDOM.');close();selected=cell;hud();mapNotice(f.name+' stationed')}},'primary',other===cell));grid.append(card)}p.append(grid);actions(p,button('Back to tower',()=>inspect(cell)))}
function familiarCard(c){let f=M.SPECIES[c.species],card=el('div','card'),stats=M.stats(c);artCard(card,f);card.style.setProperty('--type',M.TYPES[f.type].color);
 card.append(el('strong','',f.name+' · Lv '+c.level),el('span','tag',f.type+' / '+f.rarity),el('small','',Math.round(stats.damage)+' attack · '+stats.interval.toFixed(2)+'s · '+stats.range.toFixed(1)+' reach'),el('small','',M.TYPES[f.type].ability));return card}
function collection(mode='owned'){
 let owned=state.creatures.length,discovered=new Set(state.creatures.map(c=>c.species));
 let p=title('FAMILIAR CODEX',owned+' familiars · '+discovered.size+'/18 species','collection');
 let tabs=el('div','actions two');tabs.append(button('My roster',()=>collection('owned'),mode==='owned'?'primary':''),button('Species journal',()=>collection('journal'),mode==='journal'?'primary':''));p.append(tabs);
 p.append(el('p','sub',mode==='owned'?'Tap a card to inspect traits, strengths, XP and assigned tower.':'Discover rare creatures as your queendom grows. Shrine encounters unlock with wave progress.'));
 let grid=el('div','cards');
 if(mode==='owned'){for(let c of state.creatures){let card=familiarCard(c);card.append(button('Inspect '+M.SPECIES[c.species].name,()=>detail(c.uid)));grid.append(card)}}
 else for(let f of M.SPECIES){let card=el('div','card');if(discovered.has(f.i)){artCard(card,f);card.style.setProperty('--type',M.TYPES[f.type].color);card.append(el('strong','',f.name),el('span','tag',f.type+' · '+f.rarity),el('small','',f.lore))}else card.append(el('strong','','Undiscovered'),el('span','tag',f.rarity),el('small','','Shrine encounter after wave '+f.unlock));grid.append(card)}
 p.append(grid)
}
function detail(uid){let c=state.creatures.find(c=>c.uid===uid);if(!c)return collection();let f=M.SPECIES[c.species],st=M.stats(c),p=title('FAMILIAR · '+f.rarity,f.name,'detail');let can=el('canvas','catch-portrait');can.width=400;can.height=180;let ctx=can.getContext('2d');A.creature(ctx,f.i,200,90,3.5,t);p.append(can,el('p','',f.lore));modalAnim=()=>{ctx.clearRect(0,0,400,180);A.creature(ctx,f.i,200,90,3.5,t)};
 row(p,'Element',f.type);row(p,'Level / XP',c.level+' / '+c.xp+' of '+(c.level*22));row(p,'Individual strength',c.power+'%');row(p,'Damage',st.damage.toFixed(1));row(p,'Seconds per attack',st.interval.toFixed(2));row(p,'Range (tiles)',st.range.toFixed(1));row(p,'Strong / weak vs',M.TYPES[f.type].strong+' / '+M.TYPES[f.type].weak);row(p,'Ability',M.TYPES[f.type].ability);
 let where=state.board.findIndex(b=>b?.uid===uid);row(p,'Station',where>=0?M.BUILD[state.board[where].type].name+' ('+M.xy(where).map(x=>x+1).join(', ')+')':'Reserve');
 actions(p,button('Back to collection',()=>collection()))
}
function shrine(o){selected=o.cell;tool=null;let p=title('WILD FAMILIAR','Luminseed shrine','shrine');p.append(el('p','','These ancient shrines attract wild familiars. Attune the seed to befriend one. Once touched, this shrine will regrow in five real-world minutes, even while the app is closed.'));
 if(o.readyAt>Date.now()){let sec=Math.ceil((o.readyAt-Date.now())/1000);row(p,'Recharging',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));actions(p,button('Return',()=>close()));return}
 actions(p,button('Begin attunement',()=>{if(!error(M.startCatch(state,o.cell))){save();showCatch()}},'primary',state.phase!=='build'||!M.unlocked(state,o.cell)))
}
function showCatch(message='Attune when the needle crosses the glowing band. Gold is a perfect hit.'){
 let e=state.encounter;if(!e){close(true);return}let f=M.SPECIES[e.species],p=title('ATTUNE A LUMINSEED',f.name,'catch',true);let can=el('canvas','catch-portrait');can.width=400;can.height=155;p.append(can);let ctx=can.getContext('2d');
 p.append(el('p','',f.lore),el('p','sub',message));row(p,'Rarity / strength',f.rarity+' / '+e.power+'%');row(p,'Attempts / harmony',e.attempts+' of 3 / '+e.points);
 const width={common:.22,uncommon:.16,rare:.115,legendary:.085}[f.rarity];
 let meter=el('div','catch-meter'),z=el('div','catch-zone'),perfect=el('div','catch-perfect'),needle=el('div','catch-needle');
 z.style.left=Math.max(0,e.target-width)*100+'%';z.style.width=Math.min(1,e.target+width)*100-Math.max(0,e.target-width)*100+'%';
 perfect.style.left=(e.target-width*.45)*100+'%';perfect.style.width=width*.9*100+'%';meter.append(z,perfect,needle);p.append(meter);
 catchStarted=performance.now();catchPosition=0;
 modalAnim=()=>{ctx.clearRect(0,0,400,155);A.creature(ctx,f.i,200,75,3.2,t);let phase=(performance.now()-catchStarted)/({common:1400,uncommon:1190,rare:1000,legendary:850}[f.rarity]);catchPosition=1-Math.abs(phase%2-1);needle.style.left=catchPosition*100+'%'};
 let fire=()=>{let r=M.catchAttempt(state,catchPosition);if(error(r))return;save();if(r.done){let q=title(r.caught?'A NEW ALLY':'FAMILIAR DEPARTED',r.caught?'Familiar befriended!':'It slipped away','result',true);
  if(r.caught){q.append(familiarCard(r.creature),el('p','','Ivy: “A new citizen! A very small, very magical citizen. Welcome!”'));tutorialProgress(true)}
  else q.append(el('p','','The seed fades. Ivy promises another chance. You recovered 10 crowns. The shrine will recharge; other glowing shrines may still be available.'));
  actions(q,button('Return to the queendom',()=>{close(true);hud()},'primary'))
 }else showCatch(r.points===2?'Perfect harmony! Keep going.':r.points===1?'Good attunement. Try for the gold band.':'Missed! You still have '+(3-state.encounter.attempts)+' tries.')};
 actions(p,button('Attune now',fire,'primary'),button('Let the familiar go',()=>{M.abandonCatch(state);save();close(true);toast('The shrine will recharge.')},''))
}
function council(){let p=title('ROYAL COUNCIL','The state of the queendom','council'),eco=M.economy(state),pr=M.preview(state);
 row(p,'Next wave',''+pr.wave+(pr.boss?' · Boss battle':''));row(p,'Homes / people',state.board.filter(b=>b?.type==='house').length+' / '+state.population);row(p,'Projected crowns','+'+eco.gold+' plus defence reward');row(p,'Food production / need',eco.food+' / '+eco.consumption);row(p,'Happiness / safety',Math.round(state.happiness)+'% / '+Math.round(state.safety)+'%');row(p,'Ivy’s confidence in her advisor',state.trust>=10?'Deeply trusts you':state.trust>=3?'Growing trust':'Finding your footing');
 if(state.wave>=6)row(p,'Ivy’s workload',state.strain>=70?'Overwhelming':state.strain>=40?'Heavy':'Manageable');row(p,'Invaders stopped / breaches',state.kills+' / '+state.leaks);if(state.lastReport)row(p,'Last wave',state.lastReport.leaks+' breaches · +'+state.lastReport.gold+' crowns');
 p.append(el('h2','','Threat forecast'),el('p','sub','Forest towers attract woodland raiders; mountain towers attract armored enemies. Build roads to guide ground enemies. Flying enemies ignore obstacles.'));pr.pool.forEach(k=>row(p,M.ENEMIES[k].name,M.ENEMIES[k].element+(M.ENEMIES[k].fly?' · flying':M.ENEMIES[k].armor?' · armored':'')));if(pr.boss)row(p,'The Hollow Regent','Boss · massive health');if(pr.forest||pr.mountain)row(p,'Terrain pressure',pr.forest+' forest / '+pr.mountain+' mountain');
 row(p,'Royal relics discovered',(state.secrets||[]).length+' / '+M.RELICS.length);
 for(let r of M.RELICS)if(state.secrets?.includes(r.cell))row(p,r.name,'Found');
 if(state.ending)row(p,'Campaign ending' ,S.endings[state.ending].title);actions(p,button('How to play',help),button('Return',()=>close(),'primary'))
}
function help(){let p=title('THE ADVISOR’S HANDBOOK','How to play','help');
 for(const [h,txt] of [
 ['1. Build freely','Choose a structure from Build, then tap a green meadow. Houses bring people and tax income. Farms feed them. Markets earn crowns, gardens improve morale, and sanctuaries repair buildings. Roads improve nearby income and attract ground enemies. Buildings must leave every gate a route to the keep.'],
 ['2. Catch & assign','Glowing Luminseed shrines replenish five minutes after you begin an encounter. The needle sweeps left and right; press Attune now in the colored target three times or less. Rarer familiars require more perfect hits. Tap a tower to assign, swap, repair, upgrade or demolish.'],
 ['3. Plan the defense','Dotted routes show expected enemy paths. Towers adjacent to forest or mountains increase those enemy threats. Spires reach farther, bastions hit harder. Attack damage depends on elements, level, strength and tower upgrade.'],
 ['4. Survive the waves','Review the forecast before starting. Towers attack automatically; pause or use 2× speed. Breaches damage buildings and lower safety and happiness. Defeat triggers a rescue; rebuild and retry the same wave.'],
 ['5. Care for Ivy','Every second completed wave opens a royal audience. Choices affect mood, safety, treasury and Ivy’s trust/strain, shaping three endings after wave 18. Keep playing to collect the whole codex.'],
 ['6. Saving','Progress autosaves after actions, during waves and when the app goes to the background. Shrine clocks use real device time; waves pause when you’re away. The royal menu offers manual save and reset.']
 ]){p.append(el('h2','',h),el('p','sub',txt))}
 let types=el('div','rows');Object.keys(M.TYPES).forEach(k=>{let d=M.TYPES[k];row(types,k+' → '+d.strong,d.ability)});p.append(types);
 if(state.tutorial<6)actions(p,button('Skip guided tutorial',()=>{state.tutorial=5;save();close();say(tutorialText[5][1]);hud()}));
 actions(p,button('Return to game',()=>close(),'primary'))
}
function menu(){let p=title('ROYAL SETTINGS','The royal archive','menu');row(p,'Campaign progress','Wave '+state.wave);row(p,'Save status',storageOK?'Local autosave active':'Storage unavailable');actions(p,button(state.settings.music?'Music: on':'Music: off',()=>{state.settings.music=!state.settings.music;musicUnlocked=true;save();syncMusic();menu()}),button('Save progress now',()=>{toast(save()?'Progress saved.':'Could not save. Check device storage.')}),button('How to play',help),button('Return to title',()=>{save();existing=true;intro()}),button('Reset queendom…',confirmReset,'danger'),button('Return to game',()=>close(),'primary'))}
function waveDialog(){if(state.phase==='battle'){manualPause=!manualPause;save();hud();return}
 if(state.phase!=='build'){resumeEvent();return}
 if(state.tutorial<5){toast(tutorialText[state.tutorial][1]);return}
 if(!state.board.some(b=>b?.uid&&M.towerType(b.type))){toast('Build a battle tower and assign a familiar first.');return}
 let pr=M.preview(state),p=title('READY THE DEFENDERS','Wave '+pr.wave+(pr.boss?' · Boss':'') ,'wave');
 p.append(el('p','','Ivy: “Defenders, to your towers! Advisor, let’s remind them whose QUEENDOM this is.”'));
 row(p,'Attacking gates',pr.gates.length);for(let k of pr.pool)row(p,M.ENEMIES[k].name,M.ENEMIES[k].element);if(pr.boss)row(p,'The Hollow Regent','Boss');
 row(p,'Forest / mountain towers',pr.forest+' / '+pr.mountain);actions(p,button('Begin defense',()=>{if(error(M.startWave(state)))return;state.tutorial=6;tool=null;selected=-1;manualPause=false;save();close();say('Hold the line, Advisor! Our people are counting on us.');lastPhase='battle';hud()},'primary'),button('Keep building',()=>close()))
}
function waveReport(){let r=state.lastReport;if(!r)return;let p=title('THE BELLS RING','Wave '+r.wave+' survived','report');row(p,'Crown reward','+'+r.gold);row(p,'Net food',(r.food>=0?'+':'')+r.food);row(p,'Breaches',r.leaks);p.append(el('p','',r.leaks?'Ivy: “We’re still here. We can rebuild. We have to.”':'Ivy: “Not a single breach! I hereby award you an invisible medal of exceptional shininess.”'));
 if([2,4,6,8,10,12,14].includes(r.wave))p.append(el('p','sub','New buildings, creatures or land may now be available. Check the Build menu and familiar journal.'));
 actions(p,button('Return to your queendom',()=>close(),'primary'))
}
function story(index,position=0){let sc=S.story[index];if(!sc)return;storyPosition=position;let p=title(sc.chapter,sc.title,'story',true);sceneCanvas(p,sc.scene);
 let l=sc.lines[position],copy=el('div','scene-copy');if(l[0])copy.append(el('b','',l[0]));copy.append(document.createTextNode(l[1]));p.append(copy,el('div','scene-dots',sc.lines.map((_,i)=>i<=position?'●':'○').join(' ')));
 if(position<sc.lines.length-1)actions(p,button('Continue',()=>story(index,position+1),'primary'));
 else{let a=el('div','scene-control');for(let [name,choice,cost] of sc.choices){a.append(button(name,()=>{if(error(M.choose(state,choice,cost)))return;save();if(choice==='ending')ending(0);else{close(true);say(choice==='rest'||choice==='delegate'?'Thank you, Advisor. Truly. I… needed that.':'We will face tomorrow together.');waveReport()}},'',state.coins<cost))}p.append(a)}
}
function ending(position=0){let e=S.endings[state.ending];if(!e)return;let p=title('THE LAST STAND · EPILOGUE',e.title,'ending',true);sceneCanvas(p,'dawn');let l=e.lines[position],copy=el('div','scene-copy');if(l[0])copy.append(el('b','',l[0]));copy.append(document.createTextNode(l[1]));p.append(copy);
 if(position<e.lines.length-1)actions(p,button('Continue',()=>ending(position+1),'primary'));else{p.append(el('p','sub','The campaign is complete. The queendom remains yours: continue expanding, fighting harder waves, and discovering all familiars.'));actions(p,button('Continue in endless mode',()=>{state.endingSeen=true;save();close(true);say('The QUEENDOM stands. And so do we, Advisor.');hud()},'primary'))}}
function defeat(){let p=title('THE KEEP HAS FALLEN','A dawn after the storm','defeat',true);sceneCanvas(p,'dark');p.append(el('p','','Ivy: “I said I’d protect everyone. I can’t do it all alone. But we can try again.”'),el('p','sub','Accept emergency relief to restore safety and receive crowns. Your buildings and remaining familiars stay; retry this wave after rebuilding.'));
 actions(p,button('Accept relief & rebuild',()=>{M.recover(state);lastPhase='build';save();close(true);say('One stone at a time. We can do this.');hud()},'primary'))}
function resumeEvent(){if(state.encounter)showCatch();else if(state.pendingScene!==null)story(state.pendingScene);else if(state.ending&&!state.endingSeen)ending();else if(state.phase==='defeat')defeat()}
function syncMusic(){
 const a=$('valeMusic'),b=$('dreamMusic'),want=modalType==='story'||modalType==='ending'||modalType==='defeat'?b:a;
 for(let el of [a,b]){el.volume=el===b?.38:.25;if(el!==want||!state.settings.music||!musicUnlocked||!foreground)el.pause()}
 if(state.settings.music&&musicUnlocked&&foreground&&want.paused)want.play().catch(()=>{});activeTrack=want;
}
mapCanvas.addEventListener('pointerup',e=>{
 if(modalType)return;const r=mapCanvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*M.W/r.width),y=Math.floor((e.clientY-r.top)*M.H/r.height);if(x<0||x>=M.W||y<0||y>=M.H)return;let cell=M.id(x,y);selected=cell;
 if(tool){let result=M.place(state,tool,cell);if(error(result))return;let type=tool;tool=null;buildAdvice(type,cell);save();hud();return}
 let o=state.orbs.find(o=>o.cell===cell);if(o){if(state.phase!=='build'){toast('Shrines can be used between waves.');return}if(!M.unlocked(state,cell)){toast('Expand the queendom to reach this shrine.');return}shrine(o)}
 else if(state.board[cell])inspect(cell);else if(cell===M.CORE)council();else if(M.gates.includes(cell))mapNotice('Enemy gate · '+(M.activeGates(state).includes(cell)?'active':'unlocks later')+'.');else if(!M.unlocked(state,cell))mapNotice('Expand after wave '+(state.wave<4?4:8)+'.');else if(M.terrain[cell]!=='meadow'){let relic=M.explore(state,cell);if(relic){save();let p=title('A HIDDEN ROYAL RELIC',relic.name,'relic');p.append(el('p','',relic.lore));row(p,'Found',relic.coins+' crowns · '+relic.food+' food');actions(p,button('Keep the memory',()=>close(),'primary'))}else mapNotice(M.terrain[cell]+' terrain')}else if(state.phase==='build')showBuild();hud()
});
$('build').onclick=showBuild;$('collection').onclick=()=>collection();$('council').onclick=council;$('wave').onclick=waveDialog;$('menu').onclick=menu;
$('routes').onclick=()=>{showPaths=!showPaths;hud()};$('speed').onclick=()=>{speed=speed===1?2:1;hud()};$('selectionCancel').onclick=()=>{selected=-1;tool=null;hud()};$('close').onclick=()=>close();
$('hint').onclick=()=>{if(state.tutorial<6)say(tutorialText[state.tutorial][1]);else if(state.safety<55)say('Our safety is falling. Upgrade our defenders or redirect routes closer to towers.');else if(state.food<15)say('The pantry is looking grim. More farms, please!');else if(state.strain>65&&state.wave>=6)say('I can manage. I think. A garden might be rather nice, though.');else say(S.greetings[Math.floor(Math.random()*S.greetings.length)])};
document.addEventListener('pointerdown',()=>{if(!musicUnlocked){musicUnlocked=true;syncMusic()}},{once:true});
window.gameBack=()=>{if(modalType&&!modalLocked)close();else if(modalType==='intro'&&existing){close(true);resumeEvent()}else if(!modalType)menu()};
window.gameLifecycle=active=>{foreground=!!active;last=performance.now();if(!active)save();syncMusic()};
document.addEventListener('visibilitychange',()=>window.gameLifecycle(!document.hidden));window.addEventListener('pagehide',save);
function loop(now){
 let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(foreground)t+=dt;
 if(foreground&&!modalType&&!manualPause&&state.phase==='battle'){let sim=dt*speed;while(sim>0){let d=Math.min(.05,sim);M.step(state,d);sim-=d}}
 if(state.wave!==lastWave||state.phase!==lastPhase){let prev=lastPhase;lastWave=state.wave;lastPhase=state.phase;save();if(state.phase==='defeat')defeat();else if(prev==='battle'&&state.phase==='build'){if(state.pendingScene!==null)story(state.pendingScene);else waveReport()}}
 if(foreground){A.map(g,state,t,selected,tool,showPaths);portrait.clearRect(0,0,126,126);A.queen(portrait,63,71,.74,state.wave>=8&&state.strain>65?'sad':'smile',t,true);if(modalAnim)modalAnim()}
 if(now-lastHud>300){hud();lastHud=now}if(now-lastSave>2500){if(modalType!=='intro'||existing)save();lastSave=now}
 requestAnimationFrame(loop)
}
say(state.tutorial<6?tutorialText[state.tutorial][1]:S.greetings[(state.wave+1)%S.greetings.length]);hud();intro();requestAnimationFrame(loop);
})();
