/* Original, resolution-independent illustrative artwork; all paths hand drawn. */
(function(root){
'use strict';
const M=root.IvyModel,T=80,WIDTH=M.W*T,HEIGHT=M.H*T;
function poly(g,points,fill,stroke,width=1){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
function ellipse(g,x,y,rx,ry,col,stroke,w=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function line(g,pts,color,width=2){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke()}
function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function shade(g,x,y,w,h,a,b){let grad=g.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad}
function spark(g,x,y,r,color){poly(g,[[x,y-r],[x+r*.24,y-r*.25],[x+r,y],[x+r*.24,y+r*.25],[x,y+r],[x-r*.24,y+r*.25],[x-r,y],[x-r*.24,y-r*.25]],color)}
function wiggle(seed){let n=Math.sin(seed*78.233+13.37)*43758.5453;return n-Math.floor(n)}
function tree(g,x,y,size=1,color='#357c60'){g.save();g.translate(x,y);g.scale(size,size);ellipse(g,2,12,18,5,'#163e3c55');rect(g,-3,-16,6,30,'#72533d');for(let i=0;i<3;i++){let yy=-i*11;poly(g,[[-20+i*4,yy+6],[0,yy-32],[20-i*4,yy+6]],color,'#244c3c',1.3);line(g,[[0,yy-28],[-14+i*3,yy+2]],'#93bb7777',1.5)}g.restore()}
function grass(g,x,y,col){line(g,[[x-4,y-4],[x,y],[x+3,y-6]],col,1.2)}
function terrainTile(g,i){let [x,y]=M.xy(i),xx=x*T,yy=y*T,type=M.terrain[i];
 let base=['#86af72','#80aa69','#8ab578','#7ba56a'][Math.floor(wiggle(i)*4)];
 if(type==='water')base='#4e9697';if(type==='forest')base='#527f60';if(type==='mountain')base='#82918a';
 rect(g,xx,yy,T,T,base);rect(g,xx+1,yy+1,T-2,T-2,shade(g,xx,yy,T,T,'#fff5bf1c','#113d4030'));
 g.strokeStyle='#233f3636';g.lineWidth=1;g.strokeRect(xx+.5,yy+.5,T-1,T-1);
 for(let j=0;j<7;j++){const gx=xx+8+wiggle(i*21+j)*64,gy=yy+5+wiggle(i*26+j)*70;
  if(type==='water'){line(g,[[gx-7,gy],[gx+7,gy]],'#b1e4df80',1.3)}
  else if(type==='meadow'){grass(g,gx,gy,'#4f805b88');if((i+j)%13===0){ellipse(g,gx,gy-5,2.5,2.5,'#f8df9e');ellipse(g,gx,gy-5,1,1,'#e3945b')}}
 }
 if(type==='forest'){for(let j=0;j<5;j++){let x1=xx+14+(j%3)*23,y1=yy+39+Math.floor(j/3)*22;tree(g,x1,y1,.72+wiggle(i+j)*.32,['#326e52','#3c8a60','#4a9766'][j%3])}}
 if(type==='mountain'){for(let j=0;j<2;j++){let a=xx+22+j*27,b=yy+66-j*4;poly(g,[[a-27,b],[a-4,b-56],[a+24,b]],'#687d85','#4d646a');poly(g,[[a-4,b-56],[a+24,b],[a+3,b]],'#4e626b');poly(g,[[a-14,b-32],[a-4,b-56],[a+9,b-30],[a+1,b-35],[a-5,b-29]],'#e4e6d5')}}
}
let terrainCache=null;
function background(g){if(!terrainCache){terrainCache=document.createElement('canvas');terrainCache.width=WIDTH;terrainCache.height=HEIGHT;let c=terrainCache.getContext('2d');for(let i=0;i<M.W*M.H;i++)terrainTile(c,i)}g.drawImage(terrainCache,0,0)}
function stone(g,x,y,w,h,col='#ddd3b4'){rect(g,x,y,w,h,col);rect(g,x+w*.74,y,w*.26,h,'#8b9781');for(let j=7;j<h;j+=9){line(g,[[x,y+j],[x+w,y+j]],'#6d7b7250',.7);line(g,[[x+(j%2?5:12),y+j],[x+(j%2?5:12),y+j-9]],'#6d7b7250',.7)}}
function windowArch(g,x,y,w,h){g.fillStyle='#253a47';g.beginPath();g.arc(x+w/2,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fill();rect(g,x+w*.43,y+3,w*.18,h-3,'#f6d994');line(g,[[x+1,y+h*.63],[x+w-1,y+h*.63]],'#edcf90',1)}
function roof(g,x,y,w,h,col='#ab5b52'){poly(g,[[x-w*.12,y],[x+w*.5,y-h],[x+w*1.12,y]],col,'#68484c',1.5);poly(g,[[x+w*.5,y-h],[x+w*1.12,y],[x+w*.72,y]],'#3f596d66');for(let a=0;a<3;a++){let yy=y-3-a*h*.22,ww=w*(1-a*.23);line(g,[[x+w/2-ww/2,yy],[x+w/2+ww/2,yy]],'#efd1a255',1)}}
function turret(g,x,y,w,h,c='#b9c7bb',r='#446d83'){stone(g,x,y,w,h,c);rect(g,x-3,y-2,w+6,6,'#eee4cb');roof(g,x-3,y-2,w+6,w*.82,r);windowArch(g,x+w*.35,y+h*.32,w*.28,h*.35);line(g,[[x+w/2,y-w*.82-5],[x+w/2,y-w*.82-17]],'#aa7e45',1.8);poly(g,[[x+w/2,y-w*.82-16],[x+w/2+12,y-w*.82-13],[x+w/2,y-w*.82-8]],'#eac778')}
function castle(g,x,y){g.save();g.translate(x,y);ellipse(g,0,24,36,11,'#254b4b66');stone(g,-25,-12,50,36,'#dedcc2');turret(g,-33,-22,18,44);turret(g,15,-22,18,44);turret(g,-12,-37,24,51,'#f1e5c6','#537c86');windowArch(g,-6,5,13,20);poly(g,[[-15,23],[-12,13],[12,13],[15,23]],'#d0bb99');spark(g,0,-60,5,'#fff1af');g.restore()}
function building(g,b,x,y,t){g.save();g.translate(x,y);ellipse(g,3,25,29,8,'#254a3f66');
 if(b.type==='road'){rect(g,-36,-36,72,72,'#c2af82');for(let j=0;j<10;j++){let xx=-32+wiggle(x+y+j)*64,yy=-32+wiggle(x+y+j*3)*64;ellipse(g,xx,yy,3,1.5,'#84795b70')}line(g,[[-36,-36],[36,-36],[36,36],[-36,36],[-36,-36]],'#e3d3ab',1)}
 else if(b.type==='house'||b.type==='market'){
  stone(g,-23,-9,45,31,'#eddbb0');roof(g,-25,-12,50,28,b.type==='market'?'#497e88':'#a9534c');rect(g,11,-34,7,15,'#a58a70');
  windowArch(g,-16,-2,10,16);windowArch(g,7,-2,10,16);rect(g,-4,6,10,16,'#685a48');
  if(b.type==='market'){for(let j=0;j<5;j++)poly(g,[[-26+j*10,2],[-16+j*10,2],[-16+j*10,12],[-26+j*10,12]],j%2?'#e8c784':'#b35a55');rect(g,-26,12,50,3,'#7e513f')}
  else{for(let j=-1;j<=1;j++)ellipse(g,j*7+12,20,3,3,['#edb782','#f3e6ac','#c8859a'][j+1])}
 }else if(b.type==='farm'){
  poly(g,[[-31,-20],[28,-20],[35,24],[-32,24]],'#94744a','#705c3a',1.5);
  for(let r=0;r<4;r++)for(let c=0;c<5;c++){let xx=-24+c*12,yy=-14+r*10;line(g,[[xx,yy+5],[xx,yy-5]],'#25543f',1.5);ellipse(g,xx-3,yy,4,2,'#78be67');ellipse(g,xx+3,yy-2,4,2,'#b9d47b');if((r+c)%3===0)ellipse(g,xx,yy-4,2.2,2.2,'#f1d377')}
  tree(g,26,-16,.45,'#77a15d')
 }else if(b.type==='grove'){ellipse(g,0,6,31,24,'#adbd73');ellipse(g,0,6,18,12,'#d8cda5');ellipse(g,0,6,12,8,'#61b2b5','#eaebcd',2);ellipse(g,0,3,4,8,'#c1fafa');tree(g,-23,-10,.58,'#6a9b79');tree(g,23,0,.52,'#a78f9e');for(let j=0;j<9;j++)ellipse(g,Math.cos(j)*27,Math.sin(j)*17+6,3,3,j%2?'#f6d583':'#e997a0')}
 else if(b.type==='wall'){stone(g,-29,-10,57,37);for(let j=0;j<4;j++)rect(g,-29+j*15,-18,10,13,'#d6d0ae')}
 else if(b.type==='sanctuary'){stone(g,-25,-8,50,32,'#d9e1cb');roof(g,-25,-10,50,30,'#628b91');windowArch(g,-8,-3,16,27);spark(g,0,-29,9,'#f1d58b');tree(g,-28,10,.42)}
 else {let h=b.type==='spire'?53:b.type==='bastion'?35:42, w=b.type==='bastion'?46:32;stone(g,-w/2,-h+17,w,h+9,b.type==='spire'?'#c6c1e2':'#d7d4b8');rect(g,-w/2-5,-h+17,w+10,7,'#eaddbe');for(let j=0;j<3;j++)rect(g,-w/2-5+j*(w+3)/3,-h+8,9,12,'#c8c8be');windowArch(g,-6,-3,12,20);ellipse(g,0,-h+19,w*.44,4,'#334e61');if(b.type==='spire'){poly(g,[[0,-60],[-11,-44],[0,-27],[11,-44]],'#b1a2eb','#f6dfff',1.5);spark(g,0,-45,5,'#f7e6ff')}}
 if(b.level>1){rect(g,19,16,15,14,'#244b43');g.fillStyle='#f7dca0';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText(b.level,26.5,27)}
 if(b.hp<b.maxHp){rect(g,-29,31,58,4,'#5e3e45');rect(g,-29,31,58*b.hp/b.maxHp,4,'#df8a6c')}
 g.restore()
}
function creature(g,species,x,y,size=1,t=0,look=1){
 const f=M.SPECIES[species],type=f.type,c=M.TYPES[type].color;
 g.save();g.translate(x,y+Math.sin(t*4+species)*2);g.scale(size*look,size);ellipse(g,0,17,15,4,'#142a3a44');
 const dark='#314b55';g.lineJoin='round';g.lineCap='round';
 if(type==='flame'){
  poly(g,[[11,11],[23,6],[24,-8],[32,-17],[31,0],[38,-6],[32,13],[17,17]],c,dark,1.2);
  poly(g,[[23,8],[29,-4],[31,7],[29,15]],'#ffdb85');
  ellipse(g,5,9,13,10,c,dark,1.3);poly(g,[[-17,-5],[-18,-23],[-4,-14],[7,-22],[12,-2]],c,dark,1.5);poly(g,[[-15,-17],[-9,-11],[-15,-8]],'#f3caa8');ellipse(g,-5,0,16,13,c,dark,1.3);ellipse(g,-7,5,10,6,'#ffe1b5');ellipse(g,-15,0,2.5,4,dark);ellipse(g,2,-1,2.5,4,dark);ellipse(g,-7,4,3,2,dark);if(species>=12){for(let j=0;j<7;j++)spark(g,-7+Math.cos(j)*17,Math.sin(j)*17,5,'#ffe0a5')}
 }else if(type==='tide'){
  poly(g,[[12,1],[31,-15],[26,4],[32,15],[14,9]],'#90e6ee',dark,1.3);ellipse(g,0,0,19,12,c,dark,1.4);ellipse(g,-4,6,15,6,'#c1f6ed');poly(g,[[-6,-10],[2,-22],[7,-10]],'#b1f9ef',dark);ellipse(g,-12,-3,3,4,dark);ellipse(g,-13,-4,1.2,1.2,'white');line(g,[[-15,5],[-8,6]],dark,1);if(species>=7){ellipse(g,2,-12,10,5,'#c4f6ff');spark(g,0,-26,5,'#e2f9ff')}
 }else if(type==='leaf'){
  ellipse(g,6,8,15,11,c,dark,1.2);ellipse(g,-7,-2,12,14,c,dark,1.2);
  for(let j of [-1,1]){g.save();g.translate(-7+j*6,-12);g.rotate(j*.5);ellipse(g,0,-8,4,15,'#78bb65',dark,1.1);line(g,[[0,4],[0,-17]],'#e1eab3',1);g.restore()}
  ellipse(g,-13,-3,2.7,4,dark);ellipse(g,-2,-3,2.7,4,dark);ellipse(g,-7,4,5,3,'#f5deaa');ellipse(g,18,4,6,6,'#e0eec5');if(species>=8){for(let j=0;j<5;j++)ellipse(g,Math.cos(j)*8-7,Math.sin(j)*8-18,4,4,'#f7b5ac')}
 }else if(type==='spark'){
  for(let j of [-1,1])poly(g,[[j*3,3],[j*25,-12],[j*17,8],[j*28,11],[j*7,16]],c,dark,1.3);
  ellipse(g,0,2,13,15,'#f4d778',dark,1.4);poly(g,[[-8,-9],[-2,-22],[3,-12],[11,-18],[8,-7]],'#fff2b6',dark);ellipse(g,-4,-1,2.6,4,dark);ellipse(g,5,-1,2.6,4,dark);poly(g,[[-3,3],[4,3],[0,8]],'#d79252');spark(g,19,-13,4,'#fff8bb');
 }else if(type==='mind'){
  for(let j of [-1,1]){ellipse(g,j*14,0,11,15,'#9a83ca',dark,1.2);ellipse(g,j*16,0,5,8,'#d5b5f1')}
  ellipse(g,0,0,13,16,c,dark,1.3);poly(g,[[-13,-9],[-11,-20],[-4,-12],[5,-20],[12,-9]],c,dark);ellipse(g,-6,0,6,7,'#f5e9ff');ellipse(g,6,0,6,7,'#f5e9ff');ellipse(g,-6,0,2.7,4,dark);ellipse(g,6,0,2.7,4,dark);spark(g,0,-10,4,'#ffe6a3');if(species>=11){ellipse(g,0,-25,13,3,null,'#d8ccff',1.4)}
 }else{
  ellipse(g,0,7,21,12,'#956f65',dark,1.5);poly(g,[[-17,5],[-19,-6],[-6,-15],[10,-10],[23,5],[10,14],[-5,14]],c,dark,1.3);poly(g,[[-6,-15],[1,-23],[10,-10],[2,-3]],'#f0d4b1',dark);ellipse(g,-18,5,8,7,c,dark);ellipse(g,-20,4,2.5,3,dark);line(g,[[-5,14],[-5,19]],dark,3);line(g,[[12,13],[12,19]],dark,3);if(species>=10){poly(g,[[-18,0],[-27,-9],[-17,-11],[-8,-6]],'#f7ddc2',dark);spark(g,10,-15,6,'#dcffe7')}
 }
 g.restore()
}
function enemy(g,e,t){let d=M.ENEMIES[e.kind],x=(e.x+.5)*T,y=(e.y+.5)*T;g.save();g.translate(x,y+Math.sin(t*11+e.x)*2);let r=e.kind==='boss'?23:e.kind==='armor'?16:12;
 ellipse(g,0,14,r,5,'#1b303f55');let c=M.TYPES[d.element].color;
 if(d.fly){for(let j of [-1,1])poly(g,[[0,0],[j*(23+Math.sin(t*12)*3),-14],[j*16,8]],'#729eb0','#334653',1.8)}
 if(e.kind==='boss'||e.kind==='mage'){poly(g,[[-r,14],[0,-r*1.6],[r,14]],'#3d3a62','#232639',2);ellipse(g,0,-r/2,r*.7,r*.76,'#35394b');poly(g,[[-r*.66,-r],[0,-r*1.8],[r*.72,-r]],'#716d92');spark(g,0,-r*.3,r*.33,c)}
 else {ellipse(g,0,4,r,r*.9,e.kind==='armor'?'#758087':'#73495a','#2a3d45',1.8);poly(g,[[-r*.8,-2],[-r,-r*1.15],[-r*.2,-r*.65],[r*.25,-r*.65],[r,-r*1.15],[r*.8,-2]],'#574758','#303a42',1.5);ellipse(g,-r*.4,0,3,3,c);ellipse(g,r*.4,0,3,3,c);if(e.kind==='armor')poly(g,[[-r,4],[-r*.55,-r*.52],[r*.55,-r*.52],[r,4],[0,14]],'#b5b6a1','#465564',1)}
 rect(g,-r,-r-12,r*2,4,'#4c3442');rect(g,-r,-r-12,r*2*Math.max(0,e.hp/e.maxHp),4,'#f09686');if(e.stun>0)spark(g,0,-r-19,5,'#ffe571');if(e.slow>0)ellipse(g,0,13,r+3,6,null,'#a5e28a',2);if(e.burn>0)spark(g,r+3,1,5,'#ff9b62');g.restore()}
function map(g,s,t,selected=-1,build=null,paths=true){g.clearRect(0,0,WIDTH,HEIGHT);background(g);
 for(let i=0;i<M.W*M.H;i++){let [x,y]=M.xy(i);if(!M.unlocked(s,i)){rect(g,x*T,y*T,T,T,'#183d3c5e');if((x+y)%4===0){g.fillStyle='#e4e4b1aa';g.font='12px serif';g.textAlign='center';g.fillText('•',x*T+40,y*T+40)}}}
 if(paths&&s.phase==='build'){for(let gate of M.activeGates(s)){let p=M.route(s,gate);if(p){g.setLineDash([6,7]);line(g,p.map(i=>{let [x,y]=M.xy(i);return [(x+.5)*T,(y+.5)*T]}),'#f5dec69c',2.4);g.setLineDash([])}}}
 for(let i=0;i<s.board.length;i++)if(s.board[i]?.type==='road'){let [x,y]=M.xy(i);building(g,s.board[i],(x+.5)*T,(y+.5)*T,t)}
 for(let o of s.orbs){let [x,y]=M.xy(o.cell),cx=(x+.5)*T,cy=(y+.5)*T;let ready=o.readyAt<=Date.now();
  ellipse(g,cx,cy+10,16,7,'#47675477');ellipse(g,cx,cy+6,15,9,'#c9d4ab','#537d79',2);ellipse(g,cx,cy+5,9,6,'#446d68');
  if(ready){let yy=cy-6+Math.sin(t*3+o.cell)*5;let gr=g.createRadialGradient(cx,yy,2,cx,yy,23);gr.addColorStop(0,'#fff6bd99');gr.addColorStop(1,'#fff6bd00');ellipse(g,cx,yy,23,23,gr);poly(g,[[cx,yy-13],[cx+10,yy],[cx,yy+13],[cx-10,yy]],'#f7d67e','#fff8cc',1.5);poly(g,[[cx,yy-13],[cx+10,yy],[cx,yy+1]],'#fff6c7');spark(g,cx+13,yy-10,3,'#fff6cf')}else{g.fillStyle='#f6ecd6';g.font='bold 11px sans-serif';g.textAlign='center';let d=Math.ceil((o.readyAt-Date.now())/1000);g.fillText(Math.floor(d/60)+':'+String(d%60).padStart(2,'0'),cx,cy-10)}}
 for(let r of M.RELICS)if(s.wave>=r.unlock&&M.unlocked(s,r.cell)&&!s.secrets?.includes(r.cell)){let [x,y]=M.xy(r.cell);if(Math.sin(t*2+r.cell)>.1)spark(g,(x+.7)*T,(y+.25)*T,4,'#fbeab4')}
 for(let i=0;i<s.board.length;i++){let b=s.board[i];if(!b||b.type==='road')continue;let [x,y]=M.xy(i);building(g,b,(x+.5)*T,(y+.5)*T,t);if(b.type==='house'&&s.phase==='build'){let px=(x+.5)*T+Math.sin(t*.9+i)*26,py=(y+.5)*T+26;ellipse(g,px,py+6,5,2,'#24463b55');poly(g,[[px-4,py+4],[px,py-5],[px+4,py+4]],i%2?'#a85f55':'#577f9a','#39584d',1);ellipse(g,px,py-6,3,3,'#e6bd99');line(g,[[px-2,py+4],[px-2+Math.sin(t*6+i)*2,py+7]],'#4b4d47',1.3);line(g,[[px+2,py+4],[px+2-Math.sin(t*6+i)*2,py+7]],'#4b4d47',1.3)}if(b.uid){let c=s.creatures.find(c=>c.uid===b.uid);if(c)creature(g,c.species,(x+.5)*T,(y+.5)*T-32,.65,t)}}
 let [cx,cy]=M.xy(M.CORE);castle(g,(cx+.5)*T,(cy+.5)*T);
 for(let gate of M.gates){let [x,y]=M.xy(gate),xx=(x+.5)*T,yy=(y+.5)*T;ellipse(g,xx,yy,21,21,'#3b585988','#d4be81',2);poly(g,[[xx-7,yy-11],[xx+10,yy],[xx-7,yy+11]],M.activeGates(s).includes(gate)?'#efc77d':'#99a5a0')}
 if(selected>=0){let [x,y]=M.xy(selected),xx=x*T,yy=y*T;g.lineWidth=3;g.strokeStyle='#fff1b5';g.strokeRect(xx+3,yy+3,T-6,T-6);let b=s.board[selected],c=b?.uid?s.creatures.find(c=>c.uid===b.uid):null;
  if(c){let range=M.stats(c,b).range*T;ellipse(g,xx+40,yy+40,range,range,'#eaf6aa13','#f6e5a3a0',2)}}
 for(let e of s.enemies)enemy(g,e,t);
 for(let f of s.effects){let [x,y]=M.xy(f.cell),sx=(x+.5)*T,sy=(y+.5)*T-34,ex=(f.x+.5)*T,ey=(f.y+.5)*T,prog=Math.min(1,f.age/.26),color=M.TYPES[f.type].color;
  g.save();g.globalAlpha=1-(f.age/f.life)*.8;g.shadowBlur=12;g.shadowColor=color;
  if(f.type==='spark'){line(g,[[sx,sy],[sx+(ex-sx)*.3+9,sy+(ey-sy)*.3-12],[sx+(ex-sx)*.6-10,sy+(ey-sy)*.6+12],[ex,ey]],color,4)}
  else if(f.type==='mind'){line(g,[[sx,sy],[ex,ey]],color,3);ellipse(g,ex,ey,10+prog*18,10+prog*18,null,color,2)}
  else if(f.type==='tide'){for(let j=0;j<4;j++)ellipse(g,sx+(ex-sx)*prog+j*5,sy+(ey-sy)*prog-j*5,5+prog*5,4,color);ellipse(g,ex,ey,12+prog*20,8+prog*13,null,color,3)}
  else if(f.type==='leaf'){for(let j=0;j<3;j++)poly(g,[[ex-8+j*8,ey+15],[ex-11+j*8,ey-12*prog],[ex+4+j*8,ey+5]],color)}
  else if(f.type==='stone'){for(let j=0;j<3;j++)poly(g,[[ex-12+j*10,ey+8],[ex-8+j*10,ey-17*prog],[ex+2+j*10,ey+8]],color)}
  else {ellipse(g,sx+(ex-sx)*prog,sy+(ey-sy)*prog,10,10,color);spark(g,ex,ey,8+prog*12,'#ffd88c')}
  g.restore();creature(g,f.species,sx,sy-8,.83,t)
 }
 const v=g.createRadialGradient(WIDTH/2,HEIGHT/2,HEIGHT*.2,WIDTH/2,HEIGHT/2,WIDTH*.63);v.addColorStop(0,'#183b3500');v.addColorStop(1,'#173b354d');rect(g,0,0,WIDTH,HEIGHT,v)
}
// Ivy is middle-aged: silver-threaded curls, expressive eyebrows and a warm, human face.
function queen(g,x,y,scale=1,mood='smile',t=0,crown=true){g.save();g.translate(x,y);g.scale(scale,scale);
 ellipse(g,0,79,50,9,'#101b3455');
 poly(g,[[-22,16],[-41,51],[-55,79],[55,79],[41,50],[22,16]],shade(g,-40,15,80,64,'#368f79','#205a59'),'#173d46',1.7);
 poly(g,[[-20,20],[0,42],[20,20],[13,73],[-13,73]],'#ead7a3','#b69864');line(g,[[-22,24],[-32,61],[-39,77]],'#d2b579',2);line(g,[[22,24],[32,61],[39,77]],'#d2b579',2);
 ellipse(g,0,-13,36,43,'#593f45','#342d3a',2);ellipse(g,-28,8,13,30,'#74514f');ellipse(g,29,8,13,30,'#65464a');
 rect(g,-10,10,20,16,'#d19a80');ellipse(g,-23,-5,5,8,'#e4b096');ellipse(g,23,-5,5,8,'#e4b096');ellipse(g,0,-9,25,32,shade(g,-20,-35,42,60,'#f6ccaf','#c88e78'),'#614550',1.5);
 // Hair part and silver strands.
 poly(g,[[-29,-16],[-30,-42],[-8,-53],[16,-50],[32,-29],[25,-11],[11,-32],[-6,-34],[-19,-19]],'#6a4946','#493541',1.4);
 line(g,[[-25,-21],[-26,-36],[-13,-46]],'#c1adb0',2);line(g,[[19,-42],[28,-28],[27,-15]],'#c1adb0',2);line(g,[[-31,-1],[-34,16],[-23,30]],'#ad9593',1.7);line(g,[[31,-1],[33,17],[23,30]],'#ad9593',1.7);
 const sad=mood==='sad'||mood==='cry',blink=Math.sin(t*.73)>.997;
 line(g,[[-17,-15],[-9,sad?-20:-17],[-3,-16]],'#674b53',2.2);line(g,[[3,-16],[9,sad?-20:-17],[17,-15]],'#674b53',2.2);
 if(blink||mood==='sleep'){line(g,[[-17,-8],[-6,-8]],'#543e47',2);line(g,[[6,-8],[17,-8]],'#543e47',2)}
 else{for(let j of [-1,1]){ellipse(g,j*11,-8,5.5,3.3,'#ffede1');ellipse(g,j*11,-8,2.4,3,'#477b73');ellipse(g,j*11,-8,1.2,2,'#252c3b');line(g,[[j*17,-3],[j*18.5,-1]],'#bd8a7a',.8);line(g,[[j*15,-1],[j*18,1]],'#bd8a7a',.8)}}
 line(g,[[0,-7],[-2,3],[2,4]],'#b98072',1.2);if(sad)line(g,[[-7,13],[0,10],[7,13]],'#97555f',2);else{g.beginPath();g.moveTo(-8,10);g.quadraticCurveTo(0,18,8,10);g.strokeStyle='#99565c';g.lineWidth=2;g.stroke()}
 if(mood==='cry'){ellipse(g,-12,2+((t*7)%14),1.9,4.4,'#bfdef4');ellipse(g,14,1+((t*5)%14),1.8,4,'#bfdef4')}
 ellipse(g,-25,6,2.7,3,'#f1cf7c');ellipse(g,25,6,2.7,3,'#f1cf7c');spark(g,0,30,6,'#f3d284');
 if(crown){poly(g,[[-23,-40],[-29,-61],[-13,-51],[0,-71],[13,-51],[29,-61],[23,-40]],'#dfb761','#fee5a0',1.5);poly(g,[[0,-61],[5,-54],[0,-47],[-5,-54]],'#75b9aa');line(g,[[-23,-40],[23,-40]],'#fff1b9',2)}
 if(sad){line(g,[[-27,49],[-14,64],[0,65]],'#d7aa91',6);line(g,[[27,49],[14,64],[0,65]],'#e3b59a',6)}
 else {line(g,[[-31,36],[-39,52],[-29,61]],'#e1b498',6);line(g,[[31,35],[41,49],[47,39]],'#dfac91',6)}
 g.restore()
}
function scene(g,kind,t,width=800,height=420){g.save();g.scale(width/800,height/420);let sky=kind==='dawn'||kind==='garden';
 rect(g,0,0,800,420,shade(g,0,0,0,420,sky?'#b4c5bd':'#18213b',sky?'#466b62':'#070e22'));
 let zoom=1+Math.sin(t*.16)*.018;g.translate(400,210);g.scale(zoom,zoom);g.translate(-400,-210);
 if(kind==='bedroom'||kind==='mirror'){rect(g,70,0,660,320,'#282d49');for(let j=0;j<6;j++)line(g,[[80+j*128,0],[80+j*128,320]],'#55536b',1);rect(g,490,40,175,186,'#151e38');windowArch(g,508,55,138,160);rect(g,575,55,4,159,'#817a89');ellipse(g,620,93,20,20,'#c1d1de');for(let j=0;j<12;j++)spark(g,515+wiggle(j)*125,62+wiggle(j+8)*128,2,'#d4e5e7aa');
  rect(g,78,235,255,88,'#503d50');rect(g,72,245,266,21,'#b38b8b');rect(g,79,258,250,52,'#726485');rect(g,93,239,60,14,'#d9c7bd');
  rect(g,536,285,132,16,'#7b635c');rect(g,550,301,9,72,'#54484f');rect(g,645,301,9,72,'#54484f');rect(g,591,260,8,27,'#ead7bc');ellipse(g,595,256,4,10,'#f8cf7a');
  if(kind==='mirror'){ellipse(g,200,143,70,110,'#77949d','#d4bb8a',7);queen(g,200,149,.75,'smile',t,false)}
  queen(g,400,249,1.1,'cry',t,false);
 }else if(kind==='throne'||kind==='hall'||kind==='dark'){
  poly(g,[[0,420],[325,142],[475,142],[800,420]],'#47435b');for(let j=0;j<6;j++){let x=65+j*120,h=320-12*j;rect(g,x,0,26,h,'#46465f');rect(g,x-7,h-10,40,20,'#747187');line(g,[[x+6,0],[x+6,h-8]],'#a3a1b055',3)}
  for(let j=0;j<7;j++)line(g,[[0,230+j*j*5],[800,230+j*j*5]],'#a3a1b035',1);for(let j=-4;j<=4;j++)line(g,[[400,142],[400+j*140,420]],'#a3a1b035',1);
  if(kind==='hall'){for(let j=0;j<5;j++){let w=300-j*45,h=325-j*43;g.strokeStyle='#9a90b266';g.lineWidth=8-j;g.strokeRect(400-w/2,155-h/2,w,h)}queen(g,400,265,.92,'sad',t)}
  else{rect(g,350,100,100,187,'#715366');roof(g,337,101,126,23,'#b69c74');rect(g,330,270,140,12,'#92817b');queen(g,400,248,1.12,'sad',t)}
  if(kind==='throne')for(let j=0;j<27;j++){let xx=50+wiggle(j)*700,yy=45+wiggle(j+50)*125;g.font='italic '+(10+wiggle(j+74)*9)+'px Georgia';g.fillStyle='#aab3ce'+['33','55','77'][j%3];g.fillText(['Your Majesty!','Please!','Listen!','Help us!'][j%4],xx,yy)}
  if(kind==='dark')for(let j=0;j<11;j++){let xx=30+j*72,yy=332;rect(g,xx,yy,47,34,'#1d273c');roof(g,xx,yy,47,17,'#293848');if(j>Math.floor(t%12))rect(g,xx+15,yy+12,8,8,'#d5b873')}
 }else if(kind==='collapse'){for(let j=0;j<7;j++){let xx=16+j*116,yy=40+Math.sin(t*.6+j)*12;stone(g,xx,yy,100,75,'#676a83');roof(g,xx,yy,100,35,'#4a496c');line(g,[[xx+43,yy+8],[xx+52,yy+38],[xx+36,yy+59]],'#1a223c',3)}
  for(let j=0;j<10;j++){let xx=wiggle(j)*780,yy=(t*29+j*43)%400;rect(g,xx,yy,9+j%3*4,7,'#8589a1')}
  queen(g,400,290,1.17,'sad',t);
  line(g,[[366,326],[337,255],[367,158]],'#d5ab97',10);line(g,[[434,326],[463,255],[433,158]],'#d5ab97',10)
 }else{ellipse(g,610,118,58,58,'#f7dca5');for(let j=0;j<5;j++){let x=wiggle(j)*850;poly(g,[[x-180,260],[x,94+j*18],[x+188,260]],j%2?'#769995':'#597a83')}
  poly(g,[[0,265],[185,235],[400,278],[650,230],[800,271],[800,420],[0,420]],'#71966e');for(let j=0;j<9;j++)tree(g,j*96,270+(j%3)*22,1.16,j%2?'#5c9271':'#47836a');
  if(kind==='dawn'){castle(g,590,268);for(let j=0;j<3;j++)building(g,{type:'house',level:1,hp:100,maxHp:100},470+j*64,330,t)}
  queen(g,300,276,1.25,'smile',t,kind==='dawn')
 }
 for(let j=0;j<32;j++){let xx=wiggle(j*12)*800,yy=(wiggle(j+20)*420+t*(sky?3:6))%420;ellipse(g,xx,yy,1.1+wiggle(j)*1.5,1.1+wiggle(j)*1.5,sky?'#fff1b777':'#c9d1ed44')}
 let v=g.createRadialGradient(400,205,100,400,205,430);v.addColorStop(0,'#07112300');v.addColorStop(1,sky?'#0d3a3355':'#05091acb');rect(g,0,0,800,420,v);g.restore()
}
root.IvyArt={WIDTH,HEIGHT,T,map,creature,queen,scene,building,castle};
})(globalThis);
