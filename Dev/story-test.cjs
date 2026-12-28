const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),es=require('esbuild'),fs=require('fs')
process.chdir(__dirname)
// The story between the missions: opening, unlocking, all eight chapters, replays and older records.
const m={exports:{}}
new Function('module','exports',es.buildSync({absWorkingDir:__dirname,stdin:{contents:"export * from './missions.js';export * from './tale.js';export {readProfile} from './profile.js'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(m,m.exports)
const {missions,order,score,chapters,intro,following,readProfile}=m.exports
const key='lumi.closet.v1'
// Text: every chapter leads to the next place, and only known speakers talk.
for(const i of order){
 const c=chapters[i]
 assert.ok(c.chat.length>=5&&c.scene.lines.length>=5&&c.praise<=c.chat.length)
 for(const [w,t] of [...c.chat,...c.scene.lines,c.perfect])assert.ok(['l','d','s','photo'].includes(w)&&t)
 assert.equal(!!c.then,following(i)!==undefined);assert.equal(!!c.finale,following(i)===undefined)
}
// Records saved before the story keep the places already reached.
const old=readProfile({edition:3,best:[0,75,0,0,0,0,100,0],records:[0,2,0,0,0,0,3,0]})
assert.deepEqual([old.story.open,old.story.seen[0]],[2,true])
assert.deepEqual((s=>[s.open,s.seen[0]])(readProfile({records:Array(8).fill(3)}).story),[7,true])
assert.deepEqual(readProfile({}).story,{open:0,seen:Array(9).fill(false)})
assert.equal(readProfile({story:{open:99,seen:'x'}}).story.open,0)
const good=i=>{const pick=[0,0,0,0,0,0];for(const r of missions[i].rules)pick[r.cat]=r.ids.find(v=>v!==9);return pick}
const url=pathToFileURL('../Lumi Closet.html').href
async function open(b,o={}){
 const p=await b.newPage({viewport:{width:1280,height:800},...o}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 await p.goto(url);await p.waitForSelector('#loading',{state:'detached'})
 return Object.assign(p,{errors,act:a=>p.evaluate(a=>{const e=[...document.querySelectorAll('[data-act="'+a+'"]')].at(-1);if(!e)throw new Error('missing '+a);e.click()},a),
  saved:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),
  next:()=>p.locator('#story [data-story="next"]:visible').click(),
  // The conversation also moves on by itself, so stop exactly at the last message.
  read:()=>p.evaluate(()=>{const b=document.querySelector('#story .reply button');for(let k=0;k<40&&b.classList.contains('quiet');k++)b.click()}),
  fits:()=>p.evaluate(()=>{const s=document.querySelector('#story'),bad=[];for(const e of s.querySelectorAll('.phone,.speech,.place,button')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1))bad.push(e.className)}
   const box=s.querySelector('.speech').getBoundingClientRect(),place=s.querySelector('.place').getBoundingClientRect(),skip=s.querySelector('.leave').getBoundingClientRect()
   if(s.dataset.part==='meet'){if(place.right>skip.left)bad.push('place under skip');for(const f of s.querySelectorAll('.figure:not(:empty)>*')){const r=f.getBoundingClientRect();if(r.top<0||r.bottom>box.top+4||!r.width)bad.push('figure '+[r.top,r.bottom,box.top].map(Math.round))}
    const t=s.querySelector('.speech p').getBoundingClientRect(),n=s.querySelector('.speech button').getBoundingClientRect();if(t.bottom>n.top&&t.right>n.left)bad.push('text under button')}
   return bad})})
}
async function wear(p,i){
 for(const [c,v] of good(i).entries()){
  await p.act('tab:'+c)
  if((await p.saved().catch(()=>null))?.state?.pick[c]!==v)await p.act('pick:'+v)
 }
}
async function submit(p){
 await p.act('submit');await p.waitForFunction(()=>['judge','morph'].includes(document.querySelector('#result').dataset.step),null,{polling:50});await p.act('skip')
 await p.waitForFunction(()=>document.querySelector('#result').dataset.step==='final',null,{polling:50})
}
async function journey(b){
 const p=await open(b)
 // A brand-new player hears the phone first. The game behind it cannot be reached.
 assert.equal(await p.getAttribute('#story','aria-label'),intro.title)
 assert.equal(await p.evaluate(()=>document.querySelector('main').inert),true)
 await p.read()
 assert.equal(await p.locator('#story .bubbleRow').count(),intro.chat.length)
 await p.next();assert.equal(await p.isVisible('#story'),false)
 assert.equal((await p.saved()).story.seen[0],true)
 await p.act('missions');assert.equal(await p.locator('.mission.locked').count(),7);assert.equal(await p.locator('.mission.locked:not([disabled])').count(),0)
 await p.act('close')
 // Failing tells nothing and opens nothing.
 await submit(p);assert.equal(await p.locator('[data-act^="tale:"]').count(),0);assert.equal((await p.saved()).story.open,0);await p.act('retry')
 for(const [n,i] of order.entries()){
  assert.equal((await p.saved()).mission,i)
  await wear(p,i)
  const s=(await p.saved()).state;assert.deepEqual(score(s,i),[true,true,true,true])
  await submit(p)
  const data=await p.saved();assert.equal(data.best[i],100);assert.equal(data.story.open,Math.min(7,n+1));assert.equal(data.story.seen[n+1],false)
  await p.act('tale:'+i)
  const c=chapters[i],talk=c.chat.length+1,scene=c.scene.lines.length+(c.then?1:0)+(c.finale?1:0)
  assert.equal(await p.getAttribute('#story','data-part'),'talk')
  await p.read()
  assert.equal(await p.locator('#story .bubbleRow').count(),talk);assert.equal(await p.locator('#story .snapshot img').count(),1)
  assert.ok((await p.locator('#story .log').innerText()).includes(c.perfect[1]))
  await p.next();assert.equal(await p.getAttribute('#story','data-part'),'meet')
  assert.equal(await p.locator('#story .her canvas').count(),1);assert.equal(await p.locator('#story .him img').count(),1)
  for(let k=1;k<scene;k++){assert.deepEqual(await p.fits(),[]);await p.next()}
  assert.deepEqual(await p.fits(),[])
  await p.next();assert.equal(await p.isVisible('#story'),false);assert.equal((await p.saved()).story.seen[n+1],true)
  if(n<7){assert.equal(await p.innerText('#dlgTitle'),missions[order[n+1]].name);await p.act('start:'+order[n+1])}
 }
 assert.match(await p.innerText('#dlgTitle'),/앨범/)
 // Every chapter can be watched again without changing the records.
 const before=await p.saved()
 await p.act('missions');assert.equal(await p.locator('.mission.locked').count(),0)
 await p.act('chapters');assert.equal(await p.locator('.chapters button:not([disabled])').count(),9)
 await p.act('retell:0');await p.keyboard.press('Escape');assert.equal(await p.locator('.chapters').isVisible(),true)
 assert.deepEqual(await p.saved(),before)
 // The figure in the closet is still the current outfit after the replay, and the story survives a reload.
 await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.equal(await p.isVisible('#story'),false)
 assert.deepEqual((await p.saved()).story,before.story);assert.deepEqual(p.errors,[]);await p.close();console.log('OK all eight chapters')
}
async function screens(b){
 const done={edition:3,plainStart:1,fitVersion:3,season:'seoul',mission:6,story:{open:7,seen:[true,...Array(8).fill(false)]}}
 const sizes=[[1920,1080],[1366,768],[1024,768],[768,1024],[430,932],[390,844],[360,640],[320,568],[844,390],[667,375]]
 for(let at=0;at<sizes.length;at+=5)await Promise.all(sizes.slice(at,at+5).map(async([width,height])=>{
  const p=await open(b,{viewport:{width,height},reducedMotion:width%4?'no-preference':'reduce',hasTouch:width<800,isMobile:width<800})
  await p.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,done]);await p.reload();await p.waitForSelector('#loading',{state:'detached'})
  await wear(p,6);await submit(p);await p.act('tale:6')
  assert.deepEqual(await p.fits(),[],width+'x'+height)
  await p.read();assert.deepEqual(await p.fits(),[],width+'x'+height);await p.next()
  for(let k=0;k<5;k++){await p.waitForTimeout(620);assert.deepEqual(await p.fits(),[],width+'x'+height);await p.next()}
  assert.deepEqual(await p.fits(),[],width+'x'+height+' arrival')
  // The phone's back button leaves the story and still leads to the next date.
  await p.evaluate(()=>window.dispatchEvent(new CustomEvent('lumi:nativeback',{cancelable:true})))
  assert.equal(await p.isVisible('#story'),false);assert.equal(await p.innerText('#dlgTitle'),missions[1].name)
  assert.deepEqual(p.errors,[]);await p.close();console.log('OK',width+'x'+height)
 }))
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
 try{await Promise.all([journey(b),screens(b)]);console.log('PASS')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
