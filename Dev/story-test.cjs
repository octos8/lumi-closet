const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),es=require('esbuild'),fs=require('fs')
process.chdir(__dirname)
// The story between the missions: opening, unlocking, all eight chapters, replays and older records.
const m={exports:{}}
new Function('module','exports',es.buildSync({absWorkingDir:__dirname,stdin:{contents:"export * from './missions.js';export * from './tale.js';export {outings} from './outings.js';export {readProfile} from './profile.js'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(m,m.exports)
const {missions,order,score,offered,chapters,intro,following,readProfile,affection,asked,closeness,freshStory,outings}=m.exports
const key='lumi.closet.v1'
// Text: every chapter leads to the next place, and only known speakers talk.
for(const i of order){
 const c=chapters[i]
 assert.ok(c.chat.length>=4&&c.scene.lines.length>=5&&c.praise<=c.chat.length)
 for(const [w,t] of [...c.chat,...c.scene.lines,c.perfect])assert.ok(['l','d','s','photo','ask'].includes(w)&&t)
 // Three answers in the messages, two in person. Each pays 2 to 4 and gets its own reaction.
 for(const [part,n] of [['chat',3],['scene',2]]){
  const a=asked(i,part);if(!a){assert.ok(i===0&&part==='chat');continue}
  assert.equal(a.length,n);assert.equal(Math.max(...a.map(o=>o[0])),4);assert.equal(Math.min(...a.map(o=>o[0])),2)
  for(const [,say,back] of a)assert.ok(say&&back[0]==='d'&&back[1])
 }
 assert.equal(!!c.then,following(i)!==undefined);assert.equal(!!c.finale,following(i)===undefined)
}
// Something different to do together in every chapter, and no two chapters next to each other run alike.
assert.deepEqual(Object.keys(outings).map(Number).sort(),[...order].sort());assert.equal(new Set(order.map(i=>outings[i].scene)).size,8)
order.reduce((a,i)=>{const o=outings[i],now=o.at+!!o.photo;assert.notEqual(now,a);assert.ok(o.controls.length&&o.steps&&o.help&&o.open[1]&&o.end[1]);return now},'')
// Records saved before the story keep the places already reached.
const old=readProfile({edition:3,best:[0,75,0,0,0,0,100,0],records:[0,2,0,0,0,0,3,0]})
assert.deepEqual([old.story.open,old.story.seen[0]],[2,true])
assert.deepEqual((s=>[s.open,s.seen[0]])(readProfile({records:Array(8).fill(3)}).story),[7,true])
assert.deepEqual(readProfile({}).story,{open:0,seen:Array(9).fill(false),picks:Array(16).fill(-1)})
// Affection runs from 0 to 100, and a story saved before the answers is kept as it was.
const top=order.flatMap(i=>['chat','scene'].map(p=>asked(i,p)?.findIndex(o=>o[0]===4)??-1)),low=order.flatMap(i=>['chat','scene'].map(p=>asked(i,p)?.findIndex(o=>o[0]===2)??-1))
assert.equal(affection(top,Array(8).fill(100)),100);assert.equal(affection(freshStory().picks,Array(8).fill(80)),0);assert.equal(affection(low,Array(8).fill(80)),30)
assert.deepEqual(readProfile({story:{open:4,seen:Array(9).fill(true)}}).story,{open:4,seen:Array(9).fill(true),picks:Array(16).fill(-1)})
assert.equal(readProfile({story:{open:4,seen:Array(9).fill(true),picks:Array(16).fill(7)}}).story.open,0)
assert.ok(closeness(0)&&closeness(100)&&chapters[0].finale.at(-1)[0]===0)
assert.equal(readProfile({story:{open:99,seen:'x'}}).story.open,0)
const good=i=>{const pick=[0,0,0,0,0,0];for(const r of missions[i].rules)pick[r.cat]=r.ids.find(v=>v!==9&&offered(i,r.cat,v));return pick}
const url=pathToFileURL('../Lumi Closet.html').href
async function open(b,o={}){
 const p=await b.newPage({viewport:{width:1280,height:800},...o}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 await require('./story-open.cjs').pastTitle(p)
 await p.goto(url);await p.waitForSelector('#loading',{state:'detached'})
 return Object.assign(p,{errors,prints:0,act:a=>p.evaluate(a=>{const e=[...document.querySelectorAll('[data-act="'+a+'"]')].at(-1);if(!e)throw new Error('missing '+a);e.click()},a),
  saved:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),
  next:()=>p.locator('#story [data-story="next"]:visible').click(),
  // The conversation also moves on by itself, so stop exactly at the last message.
  read:(k=0)=>p.evaluate(k=>{const s=document.querySelector('#story'),b=s.querySelector('.reply>button');for(let n=0;n<40&&(s.dataset.asking||b.classList.contains('quiet'));n++)s.dataset.asking?s.querySelector('.reply [data-pick="'+k+'"]').click():b.click()},k),
  asking:()=>p.evaluate(()=>document.querySelector('#story').dataset.asking||''),
  pick:k=>p.locator('#story [data-pick="'+k+'"]:visible').click(),
  // Does what the two do together at this place, to the end.
  plays:0,outing:async()=>{
   const opened=await p.innerText('#story .speech p'),i=order.find(i=>outings[i].open[1]===opened);assert.ok(i>=0,opened)
   const story=p.locator('#story'),keys=p.locator('.playKeys button'),o=outings[i],end=Date.now()+45000
   assert.equal(await keys.count(),o.controls.length);assert.equal(await p.evaluate(()=>document.activeElement.closest('.playKeys')!==null),true)
   await p.evaluate(()=>document.querySelector('#story .outing').getContext('2d').getImageData(0,0,1,1))
   for(let n=0;await story.getAttribute('data-play')==='on';n++){
    assert.ok(Date.now()<end,'the date of '+i+' comes to its end')
    if(o.hold){await keys.first().focus();await p.keyboard.down(' ');await p.waitForFunction(()=>document.querySelector('#story').dataset.play!=='on',null,{timeout:45000});await p.keyboard.up(' ')}
    else{if(o.timing)await p.waitForSelector('.playKeys .next',{timeout:9000}).catch(()=>{});await keys.nth(n%o.controls.length).evaluate(b=>b.disabled||b.click());await p.waitForTimeout(140)}
   }
   assert.equal(await p.locator('.playDots').getAttribute('aria-valuenow'),String(o.steps));assert.equal(await p.locator('#story .speech p').innerText(),o.end[1]);p.plays++
  },
  walk:async(k,look=async()=>{},until='')=>{const said=[];for(let n=0;n<40&&await p.isVisible('#story')&&(!until||await p.getAttribute('#story','data-part')!==until);n++){await look();if(await p.getAttribute('#story','data-play')==='on')await p.outing();if(await p.locator('#story[data-snap=done]').count()){p.prints++;await p.waitForTimeout(80);assert.deepEqual(await p.fits(),[])}said.push(await p.innerText('#story .speech p'));if(await p.asking())await p.pick(k);else await p.next();await p.waitForFunction(()=>document.querySelector('#story').dataset.snap!=='count')}return said},
  fits:()=>p.evaluate(()=>{const s=document.querySelector('#story'),bad=[];for(const e of s.querySelectorAll('.phone,.speech,.place,button,.love')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1))bad.push(e.className)}
   const box=s.querySelector('.speech').getBoundingClientRect(),place=s.querySelector('.place').getBoundingClientRect(),skip=s.querySelector('.leave').getBoundingClientRect()
   if(s.dataset.part==='meet'){if(place.right>skip.left)bad.push('place under skip');if(!s.dataset.play)for(const f of s.querySelectorAll('.figure:not(:empty)>*')){const r=f.getBoundingClientRect();if(r.top<0||r.bottom>box.top+4||!r.width)bad.push('figure '+[r.top,r.bottom,box.top].map(Math.round))}
    const t=s.querySelector('.speech p').getBoundingClientRect(),n=s.querySelector('.speech>button').getBoundingClientRect();if(n.width&&t.bottom>n.top&&t.right>n.left)bad.push('text under button')}
   for(const e of s.querySelectorAll('.options button')){const r=e.getBoundingClientRect(),t=e.firstChild.getBoundingClientRect();if(r.width&&(t.left<r.left||t.right>r.right||t.top<r.top-1||t.bottom>r.bottom+1||r.height<40))bad.push('answer '+e.textContent)}
   if(s.dataset.asking==='chat'&&s.querySelector('.log').clientHeight<90)bad.push('messages squeezed')
   return bad})})
}
async function wear(p,i){
 for(const [c,v] of good(i).entries()){
  await p.act('tab:'+c)
  if((await p.saved().catch(()=>null))?.state?.pick[c]!==v)await p.act('pick:'+v)
 }
}
async function submit(p){
 await p.act('beauty');if(await p.locator('dialog[open] [data-act="anyway"]').count())await p.act('anyway')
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
 // Leaving as she got out of bed is pointed out first, and one press leads to the shelf that is missing.
 await p.act('beauty');assert.equal(await p.evaluate(()=>document.body.classList.contains('beauty')),false)
 assert.match(await p.innerText('dialog[open]'),/상의, 하의, 신발, 머리/);await p.act('dress:0');assert.equal(await p.locator('dialog[open]').count(),0)
 // Failing tells nothing and opens nothing.
 await submit(p);assert.equal(await p.locator('[data-act^="tale:"]').count(),0);assert.equal((await p.saved()).story.open,0);await p.act('retry')
 for(const [n,i] of order.entries()){
  assert.equal((await p.saved()).mission,i)
  await wear(p,i)
  const s=(await p.saved()).state;assert.deepEqual(score(s,i),[true,true,true,true])
  await submit(p)
  const data=await p.saved();assert.equal(data.best[i],100);assert.equal(data.story.open,Math.min(7,n+1));assert.equal(data.story.seen[n+1],false)
  await p.act('tale:'+i)
  const first=await p.walk(top[n*2],async()=>assert.deepEqual(await p.fits(),[]),'talk')
  const c=chapters[i],talk=c.chat.length+1+(asked(i,'chat')?1:0)
  assert.match(await p.innerText('#story .chatNote'),/\+5/)
  assert.equal(await p.getAttribute('#story','data-part'),'talk')
  await p.read(top[n*2])
  assert.equal(await p.locator('#story .bubbleRow').count(),talk);assert.equal(await p.locator('#story .snapshot img').count(),1)
  assert.ok((await p.locator('#story .log').innerText()).includes(c.perfect[1]))
  await p.next();assert.equal(await p.getAttribute('#story','data-part'),'meet')
  if(outings[i].at!=='chat'){assert.equal(await p.locator('#story .her canvas').count(),1);assert.equal(await p.locator('#story .him img').count(),1)}
  // Back asks before the date is lost. Going on keeps the place, and the back button works again.
  if(!n)for(let k=0;k<2;k++){
   await p.waitForFunction(()=>location.hash==='#story');await p.goBack();await p.waitForSelector('dialog[open]');assert.match(await p.innerText('#dlgTitle'),/그만 볼까요/);assert.equal(await p.isVisible('#story'),true)
   const line=await p.innerText('#story .speech p');await p.click('dialog .foot [data-act="close"]');await p.waitForFunction(()=>location.hash==='#story');assert.equal(await p.innerText('#story .speech p'),line)
  }
  const said=[...first,...await p.walk(top[n*2+1],async()=>assert.deepEqual(await p.fits(),[]))]
  assert.ok(said.includes(asked(i,'scene')[top[n*2+1]][2][1]))
  // Every date has its picture of the two together.
  assert.ok(said.includes((outings[i].photo?.[1]||c.scene.photo)[1]));assert.equal(p.prints,n+1);assert.equal(p.plays,n+1)
  if(c.finale)assert.equal(said.at(-1),c.finale[0][2])
  assert.deepEqual((await p.saved()).story.picks.slice(0,n*2+2),top.slice(0,n*2+2))
assert.equal((await p.saved()).story.seen[n+1],true)
  // The brief names the wishes only. Points and suggestions wait behind the hint.
  if(n<7){
   assert.equal(await p.locator('dialog .rule').count(),4);assert.equal(await p.locator('dialog [data-act^="suggest:"]').count(),0);assert.doesNotMatch(await p.innerText('dialog .criteria'),/\d+점/)
   await p.act('hint:'+order[n+1]);assert.equal(await p.locator('dialog [data-act^="suggest:"]').count(),4);assert.match(await p.innerText('dialog .criteria'),/35점/)
  }
  if(n<7){assert.equal(await p.innerText('#dlgTitle'),missions[order[n+1]].name);await p.act('start:'+order[n+1]);assert.equal(await p.locator('#tabs .tab').first().getAttribute('aria-pressed')??await p.locator('#tabs .tab').first().getAttribute('aria-selected'),'true')}
 }
 assert.match(await p.innerText('#dlgTitle'),/앨범/)
 // Every chapter can be watched again without changing the records.
 const before=await p.saved()
 // A second reading marks the last answer. Another answer changes the affection, never the score.
 await p.act('missions');assert.match(await p.innerText('.loveBar'),/호감도 100/);await p.act('chapters');await p.act('retell:6')
 await p.evaluate(()=>{const s=document.querySelector('#story');while(!s.dataset.asking)s.querySelector('.reply>button').click()})
 assert.equal(await p.locator('#story [data-pick] small').count(),1)
 await p.keyboard.press(String(low[0]+1));assert.equal(await p.asking(),'')
 let now=await p.saved();assert.equal(now.story.picks[0],low[0]);assert.deepEqual([now.best,now.records],[before.best,before.records]);await p.keyboard.press('Escape')
 assert.match(await p.innerText('.loveBar'),/호감도 98/)
 // The picture can be taken again and saved. Leaving in the middle of the countdown is safe.
 await p.act('missions');await p.act('chapters');await p.act('retell:7');assert.equal(await p.getAttribute('#story','data-play'),'on');await p.click('#story .leave');assert.equal(await p.getAttribute('#story','data-part'),'talk');await p.read(top[12])
 await p.next();for(let k=0;k<20&&!await p.locator('#story[data-snap=ready]').count();k++)if(await p.asking())await p.pick(0);else await p.next()
 await p.pick(2);await p.waitForSelector('#story[data-snap=done]');const file=p.waitForEvent('download');await p.click('[data-snap=keep]');assert.match((await file).suggestedFilename(),/^Lumi-\d+\.png$/)
 assert.match(await p.innerText('#story .speech p'),/저장했어요/);assert.match(await p.innerText('[data-snap=keep]'),/저장했어요/)
 await p.click('#story [data-snap=again]');assert.equal(await p.locator('#story .print canvas').count(),0);await p.waitForFunction(()=>document.querySelectorAll('#story .sample canvas').length===3);await p.pick(1);await p.click('#story .leave');await p.waitForTimeout(2800);assert.equal(await p.isVisible('#story'),false);await p.act('close')
 // Skipping while an answer is open leaves the earlier answer as it was, and the next story still works.
 await p.act('retell:6');await p.evaluate(()=>{const s=document.querySelector('#story');while(!s.dataset.asking)s.querySelector('.reply>button').click()})
 await p.click('#story .leave');assert.equal((await p.saved()).story.picks[0],low[0])
 // Only the messages are skipped: the date and the picture still follow. The next press goes to the picture.
 assert.equal(await p.getAttribute('#story','data-part'),'meet');assert.equal(await p.asking(),'');assert.equal(await p.innerText('#story .leave'),'바로 놀러 가기')
 const rest=await p.walk(0);assert.ok(rest.includes(chapters[6].scene.photo[1]));assert.equal(await p.locator('.chapters').isVisible(),true)
 assert.equal(await p.evaluate(()=>new Promise(r=>setTimeout(()=>r(location.hash),400))),'')
 // The browser's back button closes the story and stays in the game, in the messages and on the date.
 for(const part of ['talk','meet']){
  await p.act('retell:6');await p.waitForFunction(()=>location.hash==='#story');if(part==='meet')await p.click('#story .leave')
  assert.equal(await p.getAttribute('#story','data-part'),part);await p.goBack();await p.waitForFunction(()=>document.querySelector('#story').hidden)
  assert.equal(await p.locator('.chapters').isVisible(),true);assert.ok(p.url().endsWith('.html'))
  await p.goForward();await p.waitForFunction(()=>location.hash==='');assert.equal(await p.isVisible('#story'),false)
 }
 before.story=(await p.saved()).story
 await p.act('retell:6');await p.read(top[0]);await p.click('#story .leave');await p.click('#story .leave');assert.equal(await p.getAttribute('#story','data-play'),'on');assert.equal(await p.innerText('#story .leave'),'이 장면 건너뛰기');await p.click('#story .leave');assert.equal(await p.innerText('#story .leave'),'바로 사진 찍기');await p.click('#story .leave');assert.equal(await p.getAttribute('#story','data-snap'),'ready');assert.equal(await p.innerText('#story .leave'),'나가기');await p.click('#story .leave');await p.act('close');before.story=(await p.saved()).story
 await p.act('missions');assert.equal(await p.locator('.mission.locked').count(),0)
 await p.act('chapters');assert.equal(await p.locator('.chapters button:not([disabled])').count(),9)
 await p.act('retell:0');await p.keyboard.press('Escape');assert.equal(await p.locator('.chapters').isVisible(),true)
 assert.deepEqual(await p.saved(),before)
 // The first page button shows the title. Going on returns to the closet with every record.
 await p.evaluate(()=>{window.stayOnTitle=true});await p.act('close');await p.act('home');await p.waitForSelector('#title:not([hidden])')
 assert.match(await p.innerText('#title .openMenu'),/이어하기[^]*처음부터/);assert.equal(await p.evaluate(()=>document.querySelector('main').inert),true)
 await p.keyboard.press('r');assert.deepEqual(await p.saved(),before)
 await p.click('#title [data-act="reset"]');assert.match(await p.innerText('dialog[open]'),/지운 기록은 되돌릴 수 없어요/);await p.act('close')
 await p.click('#title [data-act="begin"]');await p.waitForSelector('#title',{state:'hidden'});assert.equal(await p.isVisible('#story'),false)
 assert.equal(await p.evaluate(()=>document.querySelector('main').inert),false);assert.deepEqual(await p.saved(),before);await p.evaluate(()=>{window.stayOnTitle=false})
 // Starting over asks, clears everything but the lookbook, and opens the first messages.
 await p.act('tab:6');await p.act('set');await p.act('save');assert.deepEqual((await p.saved()).state.pick,Array(6).fill(9));assert.equal((await p.saved()).book.length,1);const worn=await p.saved()
 await p.act('reset');await p.act('close');assert.deepEqual(await p.saved(),worn)
 await require('./result-check.cjs').startOver(p)
 assert.deepEqual((await p.saved()).story,{...freshStory(),seen:[true,...Array(8).fill(false)]})
 assert.equal(await p.locator('[data-act="undo"]').isDisabled(),true)
 // The saved look stays, but its rewards have to be won again.
 await p.act('book');await p.act('view:0');await p.act('load:0');assert.deepEqual((await p.saved()).state.pick.filter(k=>k===9),[]);assert.deepEqual((await p.saved()).state.more,{});assert.match(await p.innerText('#toast'),/보상은 빼고/)
 await p.act('missions');assert.equal(await p.locator('.mission.locked').count(),7);await p.act('close');before.story=(await p.saved()).story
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
  await p.evaluate(()=>{const s=document.querySelector('#story');while(!s.dataset.asking)s.querySelector('.reply>button').click()});await p.waitForTimeout(400)
  assert.deepEqual(await p.fits(),[],width+'x'+height+' answers')
  await p.read();assert.deepEqual(await p.fits(),[],width+'x'+height);await p.next()
  for(let k=0;k<7&&!await p.getAttribute('#story','data-play');k++){await p.waitForTimeout(620);assert.deepEqual(await p.fits(),[],width+'x'+height+' '+k);if(await p.asking())await p.pick(1);else await p.next()}
  assert.equal(await p.getAttribute('#story','data-play'),'on');await p.waitForTimeout(900);assert.deepEqual(await p.fits(),[],width+'x'+height+' together')
  for(const b of await p.locator('.playKeys button').all()){const q=await b.boundingBox();assert.ok(q.height>=41.5&&q.width>=60)}
  // The phone's back button leaves the story and still leads to the next date.
  const back=()=>p.evaluate(()=>window.dispatchEvent(new CustomEvent('lumi:nativeback',{cancelable:true})))
  await back();assert.match(await p.innerText('#dlgTitle'),/그만 볼까요/);await back();assert.equal(await p.locator('dialog[open]').count(),0);assert.equal(await p.isVisible('#story'),true)
  await back();await p.act('quitStory')
  assert.equal(await p.isVisible('#story'),false);assert.equal(await p.innerText('#dlgTitle'),missions[1].name)
  assert.deepEqual(p.errors,[]);await p.close();console.log('OK',width+'x'+height)
 }))
}
// An earlier place passed again: his story must not promise a place other than the one that opens.
async function again(b){
 const p=await open(b)
 await p.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,{edition:3,plainStart:1,fitVersion:3,season:'seoul',mission:5,best:[0,80,0,0,0,0,80,0],records:[0,2,0,0,0,0,2,0],story:{open:2,seen:[true,true,true,...Array(6).fill(false)]}}])
 await p.reload();await p.waitForSelector('#loading',{state:'detached'});await p.act('missions');await p.act('mission:6');await p.act('start:6');await wear(p,6);await submit(p);await p.act('tale:6')
 await p.click('#story .leave');const said=await p.walk(0);assert.ok(!said.includes(chapters[6].then.line));assert.equal(await p.innerText('#dlgTitle'),'도윤과의 데이트')
 assert.equal((await p.saved()).mission,6)
 await p.act('mission:5');await p.act('start:5');await p.act('missions');await p.act('travel');await p.act('revisit:6');await p.act('wearBest:6');assert.match(await p.innerText('#toast'),/^성수 쇼룸에서/)
 assert.deepEqual(p.errors,[]);await p.close();console.log('OK an earlier place again')
}
// Going on dressing instead of reading keeps his story within reach, after a reload too.
async function later(b){
 const p=await open(b);await p.click('#story .leave');await wear(p,6);await submit(p);await p.act('retry')
 assert.match(await p.innerText('#toast'),/미션 → 채팅/);assert.equal((await p.saved()).story.seen[1],false)
 await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.equal(await p.isVisible('#story'),false)
 await p.act('missions');await p.act('chapters');assert.equal(await p.locator('.chapters button:not([disabled])').count(),2);assert.match(await p.innerText('.chapters [data-act="retell:6"]'),/아직 못 본/)
 await p.act('retell:6');await p.click('#story .leave');await p.walk(0);assert.equal(p.prints,1);assert.equal((await p.saved()).story.seen[1],true)
 assert.ok(!/아직 못 본/.test(await p.innerText('.chapters')));assert.deepEqual(p.errors,[]);await p.close();console.log('OK a story read later')
}
// Rewards hang with the other clothes, the bar shows without the first story, and nobody wears 'nothing' as a choice.
async function rewards(b){
 const p=await open(b)
 await p.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,{edition:3,plainStart:1,fitVersion:3,season:'seoul',mission:4,best:Array(8).fill(100),records:Array(8).fill(3),story:{open:7,seen:[true,false,true,...Array(6).fill(false)]}}])
 await p.reload();await p.waitForSelector('#loading',{state:'detached'});await p.act('missions');assert.equal(await p.locator('.loveBar').count(),1);await p.act('close')
 for(const c of [0,1,2,3,4,5]){
  await p.act('tab:'+c);assert.equal(await p.locator('#items [data-act="pick:9"]').count(),1)
  if(c===5)assert.equal(await p.getAttribute('#items [data-act="pick:0"]','aria-pressed'),'false')
  await p.act('pick:9');assert.equal(await p.getAttribute('#items [data-act="pick:9"]','aria-pressed'),'true')
 }
 await p.act('pick:9');assert.equal((await p.saved()).state.pick[5],0);await p.act('tab:2');await p.act('pick:6');assert.equal((await p.saved()).state.pick[2],6)
 await p.act('missions');await p.act('mission:6');await p.act('start:6');assert.match(await p.innerText('#toast'),/신발은 임시로/)
 await p.act('tab:0');await p.act('pick:1');await p.act('tab:1');await p.act('pick:4');const worn=(await p.saved()).state
 await p.act('right');assert.match(await p.innerText('#toast'),/실행 취소/);assert.notDeepEqual((await p.saved()).state.pick,worn.pick);await p.act('undo');assert.deepEqual((await p.saved()).state.pick,worn.pick)
 await p.act('missions');await p.act('mission:7');await p.act('start:7');assert.match(await p.innerText('#toast'),/어울리는 옷만 남겼어요\. 하의는 새로 골라 주세요\./)
 assert.equal(await p.locator('.scene').count(),0);await p.act('photo');assert.equal(await p.locator('.scene[aria-pressed=true]').count(),1);assert.equal(await p.locator('.scene[aria-pressed=false]').count(),7)
 assert.deepEqual(p.errors,[]);await p.close();console.log('OK rewards in the wardrobe')
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
 try{const only=process.argv[2];await Promise.all([journey,screens,again,later,rewards].filter(f=>!only||f.name===only).map(f=>f(b)));console.log('PASS')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
