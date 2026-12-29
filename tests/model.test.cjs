const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../app/src/main/assets/model.js');
const S=require('../app/src/main/assets/story.js');
function stock(seed=7){let s=M.create(1000,seed);s.coins=10000;s.tutorial=5;return s}
function add(s,type,x,y){let r=M.place(s,type,M.id(x,y));assert.equal(r.ok,true,r.error);return M.id(x,y)}
function battle(s,max=20000){assert.equal(M.startWave(s).ok,true);for(let i=0;i<max&&s.phase==='battle';i++)M.step(s,.05);assert.notEqual(s.phase,'battle','wave must terminate')}
test('placement costs crowns, respects terrain, shrines, locks, preserves gate routes',()=>{
 let s=stock();let cost=s.coins;let i=add(s,'house',3,4);assert.equal(s.coins,cost-35);assert.equal(s.population,5);assert.equal(M.place(s,'farm',i).ok,false);assert.equal(M.place(s,'road',M.CORE).ok,false);assert.equal(M.place(s,'road',M.orbSpots[0]).ok,false);
 s.wave=8;for(let [x,y] of [[5,4],[7,4],[6,3]])add(s,'wall',x,y);let balance=s.coins;assert.equal(M.place(s,'wall',M.id(6,5)).ok,false);assert.equal(s.coins,balance);assert.ok(M.allRoutes(s));
});
test('road routing weights, placement threat and unlocks',()=>{
 let s=stock();assert.equal(M.place(s,'market',M.id(4,4)).ok,false);assert.equal(M.place(s,'tower',M.id(10,5)).ok,false);s.wave=8;
 let path=M.route(s,M.gates[0]);add(s,'road',3,3);add(s,'road',4,3);add(s,'road',5,3);assert.ok(M.route(s,M.gates[0]).length>=path.length);
 add(s,'tower',3,2);add(s,'tower',9,3);let p=M.preview(s);assert.ok(p.forest>0&&p.mountain>0);assert.ok(p.pool.includes('armor'));
});
test('real-time shrine recharge, saved encounter, rarity and caught individual',()=>{
 let s=stock();let cell=M.id(3,1),now=123456;assert.ok(M.startCatch(s,cell,now).ok);assert.equal(s.orbs.find(o=>o.cell===cell).readyAt,now+M.RESPAWN);
 s=M.load(JSON.stringify(s),now+999);assert.ok(s.encounter);let r=M.catchAttempt(s,s.encounter.target);assert.equal(r.caught,true);assert.equal(s.creatures.length,2);assert.ok(s.creatures[1].power>=85);
 assert.equal(M.startCatch(s,cell,now+M.RESPAWN-1).ok,false);assert.ok(M.startCatch(s,cell,now+M.RESPAWN).ok);
 for(let i=0;i<3;i++){r=M.catchAttempt(s,0);if(r.done)break}assert.equal(r.caught,false);assert.equal(s.encounter,null)
});
test('tower assignment is unique; upgrading and repair preserve inventory',()=>{
 let s=stock(),a=add(s,'tower',4,4),b=add(s,'tower',5,3);assert.ok(M.assign(s,a,1).ok);assert.ok(M.assign(s,b,1).ok);assert.equal(s.board[a].uid,null);assert.equal(s.board[b].uid,1);let before=M.stats(s.creatures[0],s.board[b]).damage;
 assert.ok(M.upgrade(s,b).ok);assert.ok(M.stats(s.creatures[0],s.board[b]).damage>before);s.board[b].hp=2;assert.ok(M.repair(s,b).ok);assert.equal(s.board[b].hp,s.board[b].maxHp);assert.ok(M.sell(s,b).ok);assert.equal(s.creatures.length,1)
});
test('combat wave can be won, creates resources, experience and persistent midwave state',()=>{
 let s=stock();let a=add(s,'tower',3,4);M.assign(s,a,1);M.upgrade(s,a);M.upgrade(s,a);M.upgrade(s,a);M.upgrade(s,a);add(s,'house',4,5);add(s,'farm',3,5);
 assert.ok(M.startWave(s).ok);for(let i=0;i<80;i++)M.step(s,.05);s=M.load(JSON.stringify(s));assert.equal(s.phase,'battle');for(let i=0;i<20000&&s.phase==='battle';i++)M.step(s,.05);
 assert.equal(s.wave,1);assert.equal(s.phase,'build');assert.ok(s.kills>0);assert.ok(s.creatures[0].xp>0||s.creatures[0].level>1);assert.ok(s.lastReport.gold>0);
 battle(s);assert.equal(s.wave,2);assert.equal(s.pendingScene,0);assert.equal(M.startWave(s).ok,false);assert.ok(M.choose(s,'rest').ok);assert.equal(s.pendingScene,null);assert.equal(s.trust,3)
});
test('defeat is recoverable; damaged buildings, safety and mood matter',()=>{
 let s=stock();let a=add(s,'tower',9,7);M.assign(s,a,1);s.safety=1;battle(s);assert.equal(s.phase,'defeat');assert.equal(s.wave,0);assert.ok(M.recover(s));assert.equal(s.phase,'build');assert.equal(s.safety,70)
});
test('endings, story choices and resources',()=>{
 let s=stock();for(let i=0;i<8;i++){s.pendingScene=i;let choice=S.story[i].choices[0];assert.ok(M.choose(s,choice[1],choice[2]).ok)}s.pendingScene=8;assert.ok(M.choose(s,'ending').ok);assert.equal(s.ending,'dawn');
 let a=stock();a.trust=-1;a.strain=95;a.pendingScene=8;assert.ok(M.choose(a,'ending').ok);assert.equal(a.ending,'crown');
 let b=stock();b.happiness=20;b.pendingScene=8;M.choose(b,'ending');assert.equal(b.ending,'ember');
 assert.equal(S.story.length,9);assert.deepEqual(S.story.map(s=>s.wave),[2,4,6,8,10,12,14,16,18])
});
test('all 18 species have valid elemental effects and progressive unlocks',()=>{
 assert.equal(M.SPECIES.length,18);for(let f of M.SPECIES){assert.ok(M.TYPES[f.type]);assert.ok(f.damage>0&&f.interval>0&&f.range>0);let st=M.stats({species:f.i,power:100,level:2},{type:'spire',level:2});assert.ok(st.damage>f.damage&&st.range>f.range)}
});
test('invalid save is rejected, valid exact respawn state retained',()=>{assert.equal(M.load('{'),null);assert.equal(M.load({version:99}),null);let s=stock();M.startCatch(s,M.id(3,1),2000);let x=M.load(JSON.stringify(s),999999);assert.equal(x.orbs[0].readyAt,302000);assert.equal(x.encounter.species,s.encounter.species)})
test('secret terrain rewards are gated and only awarded once',()=>{
 let s=stock();assert.equal(M.explore(s,M.id(2,1)),null);s.wave=2;let coins=s.coins;let r=M.explore(s,M.id(2,1));assert.equal(r.name,'The First Leaf');assert.equal(s.coins,coins+r.coins);assert.equal(M.explore(s,M.id(2,1)),null);s=M.load(JSON.stringify(s));assert.equal(M.explore(s,M.id(2,1)),null)
});
