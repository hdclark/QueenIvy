const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:412,height:850},hasTouch:true,isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const open=()=>page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
 const click=(name)=>page.getByRole('button',{name,exact:true}).click();
 const cell=async(x,y)=>{const b=await page.locator('#map').boundingBox();await page.mouse.click(b.x+b.width*(x+.5)/12,b.y+b.height*(y+.5)/9)};
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('queen-ivy-save-v1')));
 await open();await click('Begin a new queendom');
 // No test hooks: exercise the normal touch interface and verify persisted state.
 await click('Build');await click('Place Cottage');await cell(4,5);
 await click('Build');await click('Place Farm');await cell(3,5);
 await click('Build');await click('Place Watchtower');await cell(3,4);
 await cell(3,4);await click('Assign familiar');await click('Assign');
 assert.equal((await save()).board[51].uid,1);
 await cell(3,1);await click('Begin attunement');
 await page.waitForFunction(()=>document.querySelector('.catch-needle'));
 // Synchronize with the visible needle rather than modifying game state.
 for(let i=0;i<3;i++){
  if(!await page.getByRole('button',{name:'Attune now',exact:true}).isVisible())break;
  await page.evaluate(()=>new Promise((resolve,reject)=>{
   const start=performance.now();
   function tick(){
    let n=document.querySelector('.catch-needle'),p=document.querySelector('.catch-perfect');
    if(n&&p){let x=parseFloat(n.style.left),a=parseFloat(p.style.left),w=parseFloat(p.style.width);
     if(x>a+w*.2&&x<a+w*.8){[...document.querySelectorAll('button')].find(b=>b.textContent==='Attune now').click();resolve();return}}
    if(performance.now()-start>7000){reject(new Error('Timing meter failed to sweep'));return}requestAnimationFrame(tick)
   }tick()
  }))
 }
 await click('Return to the queendom');
 let s=await save();assert.ok(s.creatures.length>=2);assert.equal(s.tutorial,5);assert.ok(s.orbs[0].readyAt>Date.now());
 await click('Familiars');await page.getByRole('button',{name:'Inspect Cinderkit',exact:true}).first().click();assert.ok(await page.getByText('Individual strength').isVisible());await click('Back to collection');await click('Close dialog');
 await click('Build');await click('Place Watchtower');await cell(5,3);await cell(5,3);await click('Assign familiar');await page.getByRole('button',{name:'Assign',exact:true}).click();
 await page.getByRole('button',{name:'Battle speed'}).click();
 await page.getByRole('button',{name:/Start wave/}).click();await click('Begin defense');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('queen-ivy-save-v1')).phase==='battle');
 await page.getByRole('button',{name:/Pause/}).click();assert.ok(await page.getByRole('button',{name:/Resume/}).isVisible());
 await page.reload();await click('Continue your queendom');assert.ok(await page.getByText('Defending wave 1').isVisible());
 await page.getByRole('button',{name:'Battle speed'}).click();await page.getByRole('heading',{name:'Wave 1 survived'}).waitFor({timeout:45000});await click('Return to your queendom');
 assert.equal((await save()).wave,1);assert.deepEqual(errors,[]);
 if(process.env.SCREENSHOT)await page.screenshot({path:process.env.SCREENSHOT,fullPage:true});
 await browser.close();console.log('UI smoke passed: build, assign, catch, collection, wave, pause and resume save.');
})().catch(e=>{console.error(e);process.exit(1)})
