const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const channel=process.env.BROWSER||'chrome'
async function run(){
 const b=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:920},acceptDownloads:true})
  await require('./story-open.cjs')(p,true)
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')))
  const hit=async k=>p.locator('[data-act="'+k+'"]:visible').last().click()
  const snap=async(name,ms=350)=>{await p.waitForTimeout(ms);await p.screenshot({path:'QA/'+name+'.png'})}
  await p.goto(pathToFileURL("../Lumi Closet.html").href)
  await p.waitForSelector('#loading',{state:'detached'})
  const pick=[0,0,8,7,6,4],colors=[3,1,5,1,3,1]
  for(let [cat,id] of pick.entries()){await hit('tab:'+cat);await hit('pick:'+id);await hit('color:'+colors[cat])}
  assert.deepEqual((await saved()).state.pick,pick)
  assert.deepEqual((await saved()).state.colors,colors)
  await snap('userLook',1050)
  await hit('save')
  await hit('photo');await hit('capture')
  const wait=p.waitForEvent('download')
  await hit('download');await (await wait).saveAs('QA/outfit.png')
  await hit('close')
  await p.reload();await p.waitForSelector('#loading',{state:'detached'})
  assert.deepEqual((await saved()).state.pick,pick)
  assert.deepEqual((await saved()).state.colors,colors)
  await p.setViewportSize({width:390,height:844});await snap('userMobile')
  await hit('tab:5');await hit('pick:8');await snap('backpack',880)
  assert.equal((await saved()).state.pick[5],8);assert.deepEqual((await saved()).state.more,{})
  await hit('tab:6')
  await hit('book');await hit('view:0');await hit('load:0')
  assert.deepEqual((await saved()).state.pick,pick)
  await hit('lookbook');await hit('look:2')
  await hit('tab:3');await hit('pick:8');await hit('tab:4')
  const base=(await saved()).state
  for(const [id,name] of [[3,'beanie'],[4,'ballcap'],[5,'ribbon'],[7,'chromeBand']]){
   await hit('pick:'+id)
   await snap('worn-'+name,800)
   const next=(await saved()).state
   assert.deepEqual(next.pick,base.pick.map((n,j)=>j===4?id:n))
   assert.deepEqual(next.colors.filter((_,i)=>i!==4),base.colors.filter((_,i)=>i!==4))
  }
  for(let cat of [2,0]){
   await hit('tab:'+cat)
   for(let j=0;j<9;j++){
    await hit('pick:'+j)
    const next=(await saved()).state
    assert.equal(next.pick[cat],j)
    assert.deepEqual(next.pick.slice(3),[8,7,0])
   }
  }
  await p.reload();await p.waitForSelector('#loading',{state:'detached'})
  assert.deepEqual((await saved()).state.pick,[8,2,8,8,7,0])
  assert.deepEqual(errors,[])
  console.log('Reproduced outfit via taps, saved photo, reloaded, switched in reward tab, restored look. PASS',channel)
 }finally{await b.close()}
}
run().catch(e=>{console.error(String(e).slice(0,590));process.exitCode=1})
