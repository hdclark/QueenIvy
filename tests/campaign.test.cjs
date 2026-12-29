const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../app/src/main/assets/model.js'),S=require('../app/src/main/assets/story.js');
test('campaign can be completed with ordinary resources, shrines and placement, then endless play',()=>{
 const s=M.create(0,31);s.tutorial=5;
 assert.ok(M.place(s,'house',M.id(4,5)).ok);assert.ok(M.place(s,'farm',M.id(3,5)).ok);
 let now=1;
 for(let wave=1;wave<=19;wave++){
  // Advance the simulated real-time clock by five minutes between waves.
  for(let o of s.orbs.filter(o=>M.unlocked(s,o.cell)&&o.readyAt<=now)){
   if(M.startCatch(s,o.cell,now).ok)while(s.encounter)M.catchAttempt(s,s.encounter.target)
  }
  const pool=s.creatures.filter(c=>!s.board.some(b=>b?.uid===c.uid)).sort((a,b)=>M.stats(b).damage/M.stats(b).interval-M.stats(a).damage/M.stats(a).interval);
  const types=['tower','spire','bastion'].filter(k=>M.BUILD[k].unlock<=s.wave);
  const paths=M.activeGates(s).flatMap(g=>M.route(s,g)||[]);
  const desired=Math.min(15,3+Math.floor(s.wave*.65)),towers=s.board.filter(b=>M.towerType(b?.type)).length;
  for(let n=towers;n<desired&&pool.length&&s.coins>=65;n++){
   function score(cell){let d=paths.reduce((p,x)=>p+(M.dist(cell,x)<=3?1:0),0),nearby=s.board.filter((b,i)=>M.towerType(b?.type)&&M.dist(i,cell)<2).length;return d-nearby*3}
   const positions=Array.from({length:M.W*M.H},(_,i)=>i).filter(i=>M.unlocked(s,i)&&M.terrain[i]==='meadow'&&!s.board[i]&&!M.orbSpots.includes(i)&&!M.gates.includes(i)&&i!==M.CORE).sort((a,b)=>score(b)-score(a));
   const kind=s.coins>=160&&types.includes('spire')?'spire':'tower';
   for(let p of positions)if(M.place(s,kind,p).ok){assert.ok(M.assign(s,p,pool.shift().uid).ok);break}
  }
  for(let [b,i] of s.board.map((b,i)=>[b,i]).filter(([b])=>M.towerType(b?.type)&&b.uid).sort((a,b)=>a[0].level-b[0].level))if(s.coins>=M.upgradeCost(b)+30&&b.level<5)M.upgrade(s,i);
  if(s.wave>=2&&s.coins>=90&&s.board.filter(b=>b?.type==='market').length<4)for(let i=0;i<s.board.length;i++)if(M.place(s,'market',i).ok)break;
  if(s.wave>=2&&s.coins>=65&&s.board.filter(b=>b?.type==='grove').length<3)for(let i=0;i<s.board.length;i++)if(M.place(s,'grove',i).ok)break;
  assert.ok(M.startWave(s).ok);
  for(let i=0;i<20000&&s.phase==='battle';i++)M.step(s,.05);
  assert.equal(s.wave,wave,'Defended wave '+wave);assert.equal(s.phase,'build');
  if(s.pendingScene!==null){const choice=S.story[s.pendingScene].choices.find(c=>s.coins>=c[2]);assert.ok(M.choose(s,choice[1],choice[2]).ok)}
  now+=M.RESPAWN;
 }
 assert.equal(s.ending,'dawn');assert.equal(s.storyIndex,9);assert.equal(s.choices.length,9);assert.ok(s.coins>=0&&s.safety>0);
})
