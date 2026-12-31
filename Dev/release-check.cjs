// Test the actual standalone release in fresh Chrome and Edge contexts.
// The separate mobile bridge harness covers native API mocks.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
process.chdir(__dirname)
const {finish}=require('./result-check.cjs')
const file='../Lumi Closet.html',digest=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const source=JSON.parse(fs.readFileSync('QA/portable-test.json')).profile
const cases=[]
async function verify(channel){
 const browser=await chromium.launch({channel,headless:true,args:['--no-first-run','--enable-unsafe-swiftshader','--disable-gpu-shader-disk-cache','--disk-cache-size=1048576']})
 try{
  const page=await browser.newPage({locale:'ko-KR',acceptDownloads:true,viewport:{width:1366,height:768}})
  await require('./story-open.cjs')(page)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  page.on('request',q=>{if(/^https?:/.test(q.url()))errors.push(q.url())})
  const launch=()=>page.waitForSelector('#loading',{state:'detached',timeout:45000})
  const act=(...cmd)=>page.evaluate(args=>{for(const action of args){
   const btn=document.querySelector('[data-act="'+action+'"]')
   if(!btn||btn.disabled)throw new Error('Missing action '+action)
   btn.click()
  }},cmd)
  const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')))
  const click=cmd=>page.locator('[data-act="'+cmd+'"]:visible').last().click({timeout:12500})
  await page.goto(pathToFileURL(file).href)
  await launch()
  assert.equal(await page.evaluate(()=>!!window.LumiNative),false)
  assert.equal(await page.locator('[data-act="avatar"]').count(),0)
  const verdict=async(points,pass)=>{
   await click('beauty');await click('submit');await finish(page)
   assert.equal(await page.locator('#result .look .stamp').innerText(),pass?'성공':'실패')
   assert.equal(parseInt(await page.locator('#result .resultShow .score strong').innerText()),points)
  }
  await verdict(0,false)
  await click('suggest:0');await click('pick:1');await click('tab:1');await click('pick:4');await click('tab:2');await click('pick:1')
  await verdict(80,true);await click('retry')
  const checks=[]
  for(const i of [6,1,5,2,3,4,7,0]){
   const look=source.travel[i].state
   const controls=['missions','mission:'+i,'start:'+i]
   for(let c=0;c<6;c++){
    controls.push('tab:'+c)
    if(c===5)controls.push('pick:0')
    controls.push('pick:'+look.pick[c])
    if(c<4||look.pick[c]!==0)controls.push('color:'+look.colors[c])
   }
   controls.push('studio','mood:'+look.expression,'tone:'+look.tone,'closet')
   await act(...controls)
   await verdict(100,true)
   const st=await data()
   assert.equal(st.best[i],100);assert.equal(st.records[i],3)
   await click('retry');checks.push({i,score:st.best[i]})
  }
  await act('save','book','backup')
  const waiting=page.waitForEvent('download')
  await click('exportProfile')
  const dl=await waiting
  const pack=JSON.parse(fs.readFileSync(await dl.path()))
  assert.equal(pack.format,'lumi-closet');assert.equal(pack.profile.book.length,1)
  assert.equal(pack.profile.travel.filter(Boolean).length,8)
  assert.equal(pack.profile.records.reduce((a,b)=>a+b,0),24)
  await dl.delete()
  await click('close')
  await page.reload();await launch()
  await click('missions');await click('travel')
  assert.equal(await page.locator('.tourItem .shotMini').count(),8)
  await act('close','reset');await page.click('#story .leave');await act('tab:5','pick:0','tab:6','set','runway')
  await page.waitForSelector('body.showtime',{timeout:45000})
  await page.waitForTimeout(950)
  await page.keyboard.press('Space')
  assert.equal(await page.locator('#showPause').innerText(),'계속 보기')
  await page.keyboard.press('Escape')
  assert.deepEqual((await data()).state.pick,Array(6).fill(9))
  assert.deepEqual(errors,[])
  console.log('PASS',channel,checks.length,'missions, verdicts 0/80/100, 24 stars, save/restore, runway, zero HTTP requests')
  cases.push({channel,version:browser.version(),checks,verdicts:[0,80,100],stars:24,backup:true,reload:true,runway:true,errors})
 }finally{await browser.close()}
}
;(async()=>{
 for(const channel of ['chrome','msedge'])await verify(channel)
 fs.writeFileSync('QA/release.json',JSON.stringify({digest,cases},null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
