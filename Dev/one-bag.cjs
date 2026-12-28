const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
process.chdir(__dirname)
async function main(){
 const key='lumi.closet.v1'
 const channel=process.env.BROWSER||'chrome'
 const b=await chromium.launch({channel,headless:true,args:['--no-first-run']})
 try{
  const old=JSON.parse(fs.readFileSync('QA/portable-test.json','utf8')).profile
  delete old.fitVersion
  old.season='seoul'
  old.mission=-1
  const src=old.book[0].thumb
  const make=(i,more)=>({pick:[6,6,7,0,8,i],colors:[1,4,5,0,5,6],tone:0,avatar:2,stage:0,pose:0,frame:0,expression:0,more})
  old.state=make(8,{1:6,2:2,5:6})
  old.book=[make(8,{1:6,2:2,5:6}),make(5,{8:6}),make(1,{4:0,8:6,2:2})].map(state=>({state,thumb:src,time:'2026. 12. 22.'}))
  old.travel[1].state.more={4:0};old.travel[1].state.pick[5]=8;old.travel[1].state.colors[5]=6
  const p=await b.newPage({viewport:{width:1366,height:860},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(([k,s])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s))},[key,old])
  await require('./story-open.cjs')(p)
  const data=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const tap=a=>p.locator('[data-act="'+a+'"]:visible').last().click()
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached',timeout:45000})}
  await p.goto(pathToFileURL('../Lumi Closet.html').href)
  await ready();await tap('tab:5')
  await p.waitForTimeout(300)
  assert.equal(await p.locator('.tile[aria-pressed=true]').count(),3)
  await p.screenshot({path:'QA/hanbokGame.png'})
  await tap('pick:5')
  let cur=await data()
  assert.equal(cur.fitVersion,3)
  assert.deepEqual(cur.state.more,{1:6,2:2})
  assert.equal(cur.state.pick[5],5)
  assert.equal(cur.travel[1].points,100)
  assert.deepEqual(cur.travel[1].state.more,{})
  assert.equal(cur.book.length,3)
  assert.deepEqual(cur.book.map(x=>x.state.more),[{1:6,2:2},{},{2:2,4:0}])
  assert.ok(cur.book.every(x=>x.thumb!==src))
  await p.waitForTimeout(230);await p.screenshot({path:'QA/hanbokNylon.png'})
  await tap('undo');await tap('redo')
  for(let i of [4,8,5,8,4,5,4,8]){
   await tap('pick:'+i)
   let s=(await data()).state
   assert.deepEqual(s.pick,[6,6,7,0,8,i]);assert.deepEqual(s.more,{1:6,2:2})
   assert.equal(await p.locator('.tile[aria-pressed=true]').count(),3)
  }
  await tap('book');await p.screenshot({path:'QA/bagMigration.png'});await tap('view:2');await tap('load:2')
  cur=await data()
  assert.deepEqual(cur.state.more,{2:2,4:0})
  await p.reload();await ready()
  assert.deepEqual(await data(),cur)
  await tap('book');await tap('backup')
  const waiting=p.waitForEvent('filechooser')
  await tap('importProfile')
  await (await waiting).setFiles({name:'Lumi-Closet-old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'lumi-closet',version:1,profile:old}))})
  await tap('applyProfile')
  await p.waitForTimeout(660)
  const after=await data()
  assert.deepEqual(after.state.more,{1:6,2:2});assert.equal(after.state.pick[5],8)
  assert.equal(after.book.length,3);assert.equal(after.travel.filter(Boolean).length,8)
  assert.ok(after.book.every(x=>x.thumb!==src))
  assert.deepEqual(errors,[])
  fs.writeFileSync('QA/one-bag-'+channel+'.json',JSON.stringify({channel,switches:8,books:3,travel:8,legacyBackup:true,errors},null,2))
  console.log('PASS',channel,'old two-bag saves and backup, 3 restored thumbnails, 8 destinations, both directions, undo and redo, 8 bag swaps')
 }finally{await b.close()}
}
main().catch(e=>{console.error(e.message.slice(0,500),e.stack?.split('\n').slice(-5));process.exitCode=1})
