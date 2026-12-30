// Capture the playable offline build without adding captions or frames to the screenshots.
// QA/portable-test.json is produced by "node verify.cjs places transfer" in an isolated test profile.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('url')
const {execFileSync}=require('child_process')
const fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const profile=JSON.parse(fs.readFileSync('QA/portable-test.json')).profile
const dest='Store',stats=[]
function check(file,w,h,type=2){
 const data=fs.readFileSync(dest+'/'+file)
 assert.equal(data.readUInt32BE(16),w)
 assert.equal(data.readUInt32BE(20),h)
 assert.equal(data[24],8);assert.equal(data[25],type)
 if(w===512)assert(data.length<=1024*1024)
 stats.push({file,width:w,height:h,bits:type===2?24:32,bytes:data.length})
}
async function capture(browser,dir,width,height){
 const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:3,locale:'ko-KR'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await page.addInitScript(data=>{
  // Match in-game timing exactly when the GPU or program running the test is busy.
  const key='lumi.closet.v1'
  if(sessionStorage.getItem('useTour'))localStorage.setItem(key,JSON.stringify(data))
  let ticks=[],time=0
  window.requestAnimationFrame=f=>ticks.push(f)
  performance.now=()=>time
  window.advance=(commands,n)=>{
   for(const name of commands){
    const b=document.querySelector('[data-act="'+name+'"]')
    if(!b||b.disabled)throw Error('Missing '+name)
    b.click()
   }
   for(let i=0;i<n;i++){
    time+=1000/30
    const q=ticks;ticks=[]
    q.forEach(f=>f(time))
   }
  }
 },profile)
 await require('./story-open.cjs')(page)
 const load=async()=>{
  await page.goto(pathToFileURL('../Lumi Closet.html').href)
  await page.waitForSelector('#loading',{state:'detached',timeout:45000})
  await page.evaluate(()=>document.fonts.ready)
 }
 const go=(commands='',n=1)=>page.evaluate(([c,n])=>window.advance(c,n),[commands.split(' ').filter(Boolean),n])
 fs.mkdirSync(dest+'/'+dir,{recursive:true})
 async function snap(name,cmd,n=31){
  await go(cmd,n)
  await page.evaluate(async()=>{
   await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))
   document.getAnimations().forEach(a=>{if(Number.isFinite(a.effect.getTiming().iterations))a.finish()})
  })
  await page.waitForTimeout(170)
  const original=await page.screenshot({type:'png'})
  const file=dir+'/'+name+'.png'
  const rgb=original[25]===2?original:execFileSync('ffmpeg',['-v','error','-i','pipe:0','-vframes','1','-pix_fmt','rgb24','-c:v','png','-f','image2pipe','pipe:1'],{input:original,maxBuffer:16*1024*1024,windowsHide:true})
  fs.writeFileSync(dest+'/'+file,rgb)
  check(file,3*width,3*height);console.log('OK',file,rgb.length)
 }
 await load()
 await go('lookbook look:0',39);await page.waitForTimeout(2700)
 await snap('01-Salon','',4)
 await go('missions mission:3 start:3 tab:0 pick:6 tab:1 pick:6 tab:2 pick:7 color:5 tab:3 pick:2 color:7 tab:4 pick:8 tab:5 pick:0 pick:3 studio mood:0 closet',28)
 await snap('02-Hanok','tab:0',5)
 await snap('03-Mission','brief',12)
 await go('start:3 beauty submit',1)
 await page.waitForFunction(()=>document.querySelector('#result').dataset.step==='judge',null,{polling:60})
 // Skip the reveal, then let the falling petals and the report settle.
 await go('skip',45)
 assert.equal(await page.locator('#result .look .stamp').textContent(),'성공')
 await snap('04-Pass','',6)
 await page.evaluate(()=>sessionStorage.setItem('useTour','1'))
 await load()
 const best=i=>'missions travel revisit:'+i+' wearBest:'+i
 await go(best(7),12)
 await snap('05-Photo','photo mood:1 frame:8',28)
 await go('closet '+best(0)+' tab:6 set studio mood:0 closet',32)
 await go('runway',1)
 await page.waitForFunction(()=>document.body.classList.contains('showtime'),null,{polling:90,timeout:60000})
 await snap('06-Show','',57)
 await go('endShow',17)
 await snap('07-Album','missions travel',14)
 assert.equal(await page.locator('.tourItem .shotMini').count(),8)
 assert.deepEqual(errors,[])
 await page.close()
}
async function run(){
 check('icon-512.png',512,512,6);check('icon-1024.png',1024,1024);check('feature-1024x500.png',1024,500)
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  for(const [target,w,h] of [['Google-Play',360,640],['App-Store',440,956]])await capture(browser,target,w,h)
  fs.writeFileSync('QA/store-check.json',JSON.stringify(stats,null,2))
  console.log('PASS',stats.length,'verified images')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
