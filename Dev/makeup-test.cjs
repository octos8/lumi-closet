// Make-up, earrings and the meeting: node makeup-test.cjs [draft]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {finish,points}=require('./result-check.cjs')
process.chdir(__dirname)
const url=pathToFileURL(process.argv.includes('draft')?'QA/Walk/candidate.html':'../Lumi Closet.html').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),ok=t=>console.log('PASS',t),errors=[]
 try{
  const open=async(o={})=>{
   const p=await b.newPage({viewport:{width:1280,height:800},...o});p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message))
   await require('./story-open.cjs')(p)
   p.load=async()=>{await p.goto(url);await p.waitForSelector('#loading',{state:'detached'})}
   p.act=async(...list)=>{for(const a of list)await p.locator('[data-act="'+a+'"]:visible').last().click()}
   p.saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')))
   await p.load();return p
  }
  const p=await open(),state=async()=>(await p.saved()).state
  // A save from before make-up existed still opens.
  await p.act('pick:1');await p.evaluate(()=>{const k='lumi.closet.v1',s=JSON.parse(localStorage.getItem(k));delete s.state.makeup;localStorage.setItem(k,JSON.stringify(s))})
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});await p.act('beauty')
  assert.equal((await p.saved()).state.pick[0],1);ok('older save opens')
  await p.act('shade:3','brush:1','shade:2','brush:2','shade:4','brush:3','shade:2','brush:4','shade:3')
  assert.deepEqual((await state()).makeup,[3,2,4,2,3])
  await p.act('undo');assert.deepEqual((await state()).makeup,[3,2,4,2,0]);await p.act('redo')
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.deepEqual((await state()).makeup,[3,2,4,2,3]);ok('shades, undo, reload')
  // A save from before the lashes keeps its four shades.
  await p.evaluate(()=>{const k='lumi.closet.v1',s=JSON.parse(localStorage.getItem(k));s.state.makeup.pop();localStorage.setItem(k,JSON.stringify(s))})
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});await p.act('beauty','brush:4','shade:1');assert.deepEqual((await state()).makeup,[3,2,4,2,1]);ok('save without lashes')
  // Earrings belong to the accessories in the closet, not to the mirror.
  assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('#tabs .tab').length,document.querySelector('.beauty #closet').textContent.includes('귀걸이')]),[5,false])
  await p.keyboard.press('Escape');await p.act('tab:5')
  const worn=async()=>{const s=await state();return [s.pick[5],...Object.keys(s.more).map(Number)].filter(i=>[3,10,11,12,13].includes(i))}
  for(const i of [10,12,3,13]){await p.act('pick:'+i);assert.deepEqual(await worn(),[i])}
  await p.act('pick:13');assert.deepEqual(await worn(),[]);await p.act('pick:11','beauty')
  await p.keyboard.press('Escape');assert.equal(await p.locator('body.beauty').count(),0);assert.deepEqual(await worn(),[11]);ok('one pair at a time, none, Escape')
  await p.act('tab:1','pick:4','tab:2','pick:1')
  await p.act('beauty','submit');await finish(p);const made=await points(p);await p.act('retry')
  await p.act('beauty','brush:0','shade:0','brush:1','shade:0','brush:2','shade:0','brush:3','shade:0','brush:4','shade:0','submit');await finish(p)
  assert.equal(await points(p),made);assert.equal(made,100);ok('make-up does not change the score, new earrings meet the condition')
  await p.act('retry');await require('./result-check.cjs').startOver(p);assert.deepEqual((await state()).makeup,[0,0,0,0,0]);ok('start over clears it');await p.close()
  // Every place: the reaction comes before the verdict and the score, and one tap moves one beat.
  await Promise.all([[6,1,5,2],[3,4,7,0]].map(async(list,n)=>{
   const q=await open(n?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{})
   for(const i of list){
    await q.act('missions','mission:'+i,'start:'+i,'beauty','submit')
    for(const s of ['meet','feel','stamp','score','final']){
     await q.waitForSelector('#result[data-step="'+s+'"]')
     const v=await q.evaluate(()=>{const v=e=>e.checkVisibility({visibilityProperty:true});return {line:document.querySelector('.date p').textContent,mood:document.querySelector('.him .on')?.dataset.mood,stamp:v(document.querySelector('.date .stamp')),score:[...document.querySelectorAll('#result .score')].some(v),fits:(()=>{const s=document.querySelector('.date .speech').getBoundingClientRect();return s.top>0&&s.bottom<=innerHeight+1&&s.left>=0&&s.right<=innerWidth+1})()}})
     if(s==='meet')assert.deepEqual([v.line,v.mood,v.stamp,v.score],['','calm',false,false])
     if(s==='feel')assert.deepEqual([!!v.line,v.mood,v.stamp,v.score,v.fits],[true,'flustered',false,false,true])
     if(s==='stamp')assert.deepEqual([v.stamp,v.score],[true,false])
     if(s==='meet'||s==='stamp'){await q.waitForTimeout(300);await q.mouse.click(180,300)}
    }
    await q.act('retry')
   }
   await q.close()
  }));ok('reaction first in all eight places')
  assert.deepEqual(errors,[]);console.log('PASS makeup and date')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,900),e.stack?.split('\n').filter(l=>l.includes('makeup-test')).join('\n'));process.exitCode=1})
