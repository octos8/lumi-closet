// Mission result page: node result-test.cjs [draft] [edge]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {finish,stamp,points}=require('./result-check.cjs')
process.chdir(__dirname)
const flags=process.argv.slice(2)
const url=pathToFileURL(flags.includes('draft')?'QA/Walk/candidate.html':'../Lumi Closet.html').href
const channel=flags.includes('edge')?'msedge':'chrome'
;(async()=>{
 const b=await chromium.launch({channel,headless:true,args:['--no-first-run','--enable-unsafe-swiftshader']})
 const errors=[],ok=t=>console.log('PASS',t)
 const open=async(o={})=>{
  const page=await b.newPage({viewport:{width:1440,height:900},...o})
  await require('./story-open.cjs')(page)
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(20000)
  await page.goto(url);await page.waitForSelector('#loading',{state:'detached'})
  const act=a=>page.locator('[data-act="'+a+'"]:visible').last().click()
  const step=()=>page.evaluate(()=>document.querySelector('#result').hidden?'closed':document.querySelector('#result').dataset.step)
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')))
  const until=s=>page.waitForSelector('#result[data-step="'+s+'"]')
  const snap=n=>page.screenshot({path:'QA/Result/'+n+'.png'})
  const reload=async()=>{await page.reload();await page.waitForSelector('#loading',{state:'detached'})}
  return {page,act,step,saved,until,snap,reload}
 }
 try{
  let {page,act,step,saved,until,snap,reload}=await open()
  // 0 points before any styling: sparkle only.
  await act('beauty');await act('submit');await until('judge');await snap('01-judge')
  await until('morph');await page.waitForTimeout(700);await snap('02-same')
  assert.equal(await page.locator('.tag').innerText(),'내 코디')
  await until('final');await page.waitForTimeout(1100);await snap('03-fail')
  assert.equal(await stamp(page),'실패');assert.equal(await points(page),0)
  assert.equal(await page.locator('#result .rule').count(),4);assert.equal(await page.locator('#result .resultShow .stars .lit').count(),0)
  assert.equal(await page.locator('dialog[open]').count(),0)
  ok('0 points, fail, same outfit sparkles')
  const first=await saved()
  await act('suggest:0');assert.equal(await step(),'closed')
  assert.equal(await page.locator('#items .suggested').count(),6)
  await page.waitForFunction(()=>location.hash==='')
  ok('recommendation opens the wardrobe with 6 suggestions')
  await act('pick:1');await act('tab:1');await act('pick:4');await act('tab:2');await act('pick:1')
  const dressed=(await saved()).state
  // Full reveal, watching that nothing leaks before its step.
  await page.evaluate(()=>{window.trace=[];const r=document.querySelector('#result');const f=()=>{if(!r.hidden)trace.push({t:performance.now(),step:r.dataset.step,score:r.querySelector('.date').hidden?getComputedStyle(r.querySelector('.score')).visibility:getComputedStyle(r.querySelector('.date .score')).display==='none'?'hidden':'visible',n:r.querySelector('.score b').textContent,stamp:r.querySelector('.stamp').textContent,line:r.querySelector('.date p').textContent,who:[r.querySelector('.date .him')?.hidden,r.querySelector('.date .her')?.hidden,getComputedStyle(r.querySelector('.date .him')).transform,getComputedStyle(r.querySelector('.date .her')).transform].join(),mood:r.querySelector('.him .on')?.dataset.mood||'',report:r.querySelector('.resultReport').textContent,cls:r.className});requestAnimationFrame(f)};f()})
  await act('beauty');await page.evaluate(()=>{const s=document.querySelector('[data-act="submit"]');s.click();s.click();s.click()})
  await until('morph');await page.waitForTimeout(350);await snap('04-glow')
  await page.waitForTimeout(700);await snap('05-morph');await page.waitForTimeout(600);await snap('06-morph')
  await until('meet');await page.waitForTimeout(900);await snap('07-meet');await until('feel');await page.waitForTimeout(900);await snap('07-feel')
  await until('stamp');await page.waitForTimeout(500);await snap('08-stamp');await until('score');await page.waitForTimeout(600);await snap('08-score')
  await until('final');await page.waitForTimeout(1200);await snap('09-success')
  assert.equal(await page.locator('#result h2').innerText(),'미션 성공!')
  const trace=await page.evaluate(()=>trace)
  for(const f of trace){
   // His face comes first, then the verdict, then the points.
   if(['wait','judge','morph','meet','notice','feel','stamp'].includes(f.step))assert.equal(f.score,'hidden')
   if(['meet','notice'].includes(f.step)){assert.equal(f.line,'');assert.equal(f.mood,'calm')}
   // Both are there from the first moment, and neither slides nor sways until the verdict is out.
   if(['meet','notice','feel','stamp'].includes(f.step)){assert.match(f.who,/^false,false,/);assert.equal(f.who,trace.find(g=>g.step==='meet').who)}
   if(f.step==='feel'){assert.ok(f.line);assert.equal(f.mood,'warm')}
   if(['wait','judge','morph','meet','notice','feel'].includes(f.step)){assert.equal(f.stamp,'');assert.equal(f.report,'');assert.equal(f.cls.trim(),'')}
  }
  const span=s=>{const a=trace.filter(f=>f.step===s);return Math.round(a.at(-1).t-a[0].t)}
  console.log('ms',Object.fromEntries(['wait','judge','morph','meet','notice','feel','stamp','score','pause'].map(s=>[s,span(s)])))
  assert.equal(await stamp(page),'성공');assert.equal(await points(page),80);assert.equal(await page.locator('#result .resultShow .stars .lit').count(),2)
  assert.equal(await page.evaluate(()=>history.length),3,'one result entry for a triple click')
  ok('80 points, success, no early score or verdict, triple click submits once')
  await act('compare:0');await page.waitForTimeout(150);await snap('10-before')
  assert.equal(await page.locator('.tag').innerText(),'비포');await act('compare:1')
  await act('replay');await until('morph');assert.equal(await page.locator('.resultReport').isVisible(),false)
  await page.waitForTimeout(500);await page.mouse.click(300,300);assert.equal(await step(),'final')
  assert.equal(await stamp(page),'성공');assert.equal(await points(page),80)
  ok('compare, replay, tap to skip')
  // Reload must not grade again: tamper with the outfit and expect the stored result.
  const keep=await saved()
  await reload();assert.equal(await step(),'final');assert.equal(await stamp(page),'성공');assert.equal(await points(page),80)
  assert.deepEqual((await saved()).best,keep.best);await snap('11-reload')
  ok('reload keeps the result')
  await page.goBack();await page.waitForTimeout(300);assert.equal(await step(),'closed')
  assert.deepEqual((await saved()).state,dressed);assert.deepEqual((await saved()).best,keep.best)
  await page.goForward();await page.waitForTimeout(500);assert.equal(await step(),'final')
  assert.equal(await points(page),80)
  ok('back returns to the closet without resubmitting, forward shows the same result')
  await act('retry');assert.equal(await step(),'closed');assert.deepEqual((await saved()).state,dressed)
  await page.waitForFunction(()=>location.hash==='')
  assert.equal(await page.locator('[data-act="undo"]').isEnabled(),false,'no extra history after reload')
  ok('retry returns in the submitted outfit')
  // Forward after changing clothes: retry wears the submission again.
  await act('tab:0');await act('pick:7');await page.goForward();await page.waitForTimeout(500)
  assert.equal(await step(),'final');await act('retry')
  assert.deepEqual((await saved()).state,dressed)
  ok('retry restores the submission after later changes')
  // Immediate resubmission races the pending history step.
  await page.waitForFunction(()=>location.hash==='')
  await page.evaluate(()=>{document.querySelector('[data-act="beauty"]').click();document.querySelector('[data-act="anyway"]')?.click();document.querySelector('[data-act="submit"]').click()});await finish(page)
  await page.evaluate(()=>{document.querySelector('#result [data-act="retry"]').click();document.querySelector('[data-act="beauty"]').click();document.querySelector('[data-act="anyway"]')?.click();document.querySelector('[data-act="submit"]').click()})
  await finish(page);await page.waitForTimeout(400);assert.equal(await step(),'final')
  assert.equal(await page.evaluate(()=>location.hash),'#result')
  await page.keyboard.press('Escape');assert.equal(await step(),'closed');await page.waitForFunction(()=>location.hash==='')
  ok('quick resubmission, Escape')
  // Reload in the middle of the reveal replays it and does not spoil it.
  await act('beauty');await act('submit');await until('morph');await reload();assert.ok(['judge','morph'].includes(await step()))
  await page.keyboard.press('Escape');assert.equal(await step(),'final')
  // The messages come after every success, also when they were read before.
  await act('tale:6');assert.equal(await page.getAttribute('#story','data-part'),'talk');await page.click('#story .leave');assert.equal(await page.getAttribute('#story','data-part'),'meet');await page.click('#story .leave');assert.equal(await page.getAttribute('#story','data-play'),'on');await page.click('#story .leave');assert.equal(await page.innerText('#story .leave'),'바로 사진 찍기');await page.click('#story .leave');assert.equal(await page.getAttribute('#story','data-snap'),'ready');await page.click('#story .leave');assert.match(await page.locator('#dlgTitle').innerText(),/피크닉/);await act('start:1')
  const s1=await page.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.start')))
  assert.equal(s1.mission,1);assert.deepEqual(s1.look.pick,dressed.pick)
  assert.deepEqual((await saved()).state.pick,[-1,-1,...dressed.pick.slice(2)],'the picnic keeps the loafers and hangs up the rest')
  ok('mid-reveal reload, next mission stores its own starting outfit')
  // A failed photo shoot is not a failed mission.
  const best=(await saved()).best
  await page.evaluate(()=>{window.oldUrl=HTMLCanvasElement.prototype.toDataURL;HTMLCanvasElement.prototype.toDataURL=()=>{throw Error('test')}})
  await act('beauty');await act('submit');await page.waitForSelector('#toast.show');assert.equal(await step(),'closed')
  assert.deepEqual((await saved()).best,best);await page.evaluate(()=>{HTMLCanvasElement.prototype.toDataURL=oldUrl})
  ok('picture error leaves records alone')
  // Background and framing of the two photos match, even with a cap on one side.
  {
   await act('tab:4');await page.locator('[data-act="pick:4"]:visible').click()
   await act('beauty');await act('submit');await until('morph');await page.waitForTimeout(1500);await snap('12-cap')
   await page.locator('.skip').click();assert.equal(await step(),'final')
   const diff=await page.evaluate(async()=>{
    const r=JSON.parse(sessionStorage.getItem('lumi.closet.result')),px=[]
    for(const k of ['before','after']){const i=new Image();i.src=r[k];await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);px.push(g.getImageData(0,0,i.width,i.height))}
    // Mean difference in the outer margins and around the face.
    const mean=(x,y,w,h)=>{let s=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const q=(j*px[0].width+i)*4;s+=Math.abs(px[0].data[q]-px[1].data[q])}return +(s/w/h).toFixed(2)}
    const W=px[0].width,H=px[0].height
    return {size:[W,H],same:r.same,margin:mean(0,0,Math.round(W*.15),H),floor:mean(0,Math.round(H*.96),W,Math.round(H*.03))}
   })
   console.log('framing',diff);assert.ok(diff.margin<2&&diff.floor<2)
   await act('retry');await page.waitForFunction(()=>location.hash==='')
  }
  ok('same framing with a cap')
  // A result address without data goes to the closet.
  await page.evaluate(()=>sessionStorage.clear());await page.evaluate(()=>{location.hash='#result'});await reload()
  assert.equal(await step(),'closed');assert.equal(await page.evaluate(()=>location.hash),'')
  ok('no stored result opens the closet')
  await page.close()
  // Phones, tablets and short landscape screens.
  ;({page,act,step,saved,until,snap,reload}=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}))
  await act('tab:0');await act('pick:1');await act('tab:1');await act('pick:4');await act('tab:2');await act('pick:1');await act('tab:5');await act('pick:7')
  await act('beauty');await act('submit');await until('morph');await page.waitForTimeout(1300);await snap('m-morph')
  for(const k of ['wow','feel','stamp','score'])  {await until(k);await page.waitForTimeout(900);await snap('m-'+k)}
  await until('final');await page.waitForFunction(()=>document.querySelector('.date').hidden)
  for(const [width,height] of [[390,844],[320,568],[360,640],[412,915],[768,1024],[844,390],[568,320],[932,430],[667,375],[1024,600],[810,912],[1366,768],[1440,900],[1920,1080]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(150)
   const flaws=()=>page.evaluate(()=>{
    const r=document.querySelector('#result'),out=[]
    if(r.scrollWidth>r.clientWidth+1)out.push('horizontal overflow')
    for(const e of r.querySelectorAll('.foot button,.look,.resultShow .score,h2,.compare button,.rule,.skip')){
     const q=e.getBoundingClientRect();if(!q.width)continue
     if(q.left<-1||q.right>innerWidth+1)out.push('clipped '+(e.dataset.act||e.className||e.tagName))
     if(e.scrollWidth>e.clientWidth+2&&e.matches('button,h2'))out.push('text cut '+(e.dataset.act||e.tagName))
     if(e.matches('.foot button')&&(q.bottom>innerHeight+1||q.top<0))out.push('button off screen '+e.dataset.act)
     if(e.matches('.foot button')){const h=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);if(!e.contains(h))out.push('covered '+e.dataset.act)}
     if(r.dataset.step!=='final'&&(q.top<-1||q.bottom>innerHeight+1))out.push('off screen '+(e.className||e.tagName))
    }
    const l=r.querySelector('.look').getBoundingClientRect();return {out,look:Math.round(l.width)+'x'+Math.round(l.height)}
   })
   await page.waitForFunction(()=>!document.querySelector('.look').getAnimations().length)
   const end=await flaws();await snap('size-'+width+'x'+height)
   await act('replay');await until('morph');await page.waitForTimeout(80)
   const mid=await flaws();if([844,320,768].includes(width))await snap('show-'+width)
   await page.locator('.skip').click()
   console.log(width+'x'+height,'reveal',mid.look,'final',end.look,...mid.out,...end.out);assert.deepEqual([...mid.out,...end.out],[])
  }
  assert.equal(await points(page),100)
  await act('reward');assert.equal((await saved()).state.frame,7);assert.ok(await page.locator('body.photoMode').count())
  ok('14 screen sizes, reward')
  await page.close()
  ;({page,act,step,saved,until,snap}=await open({reducedMotion:'reduce'}))
  await act('tab:0');await act('pick:1');await act('beauty')
  // The fade lasts .7 s: the page itself records every frame, so a busy computer cannot miss it.
  await page.evaluate(()=>{
   window.fade=[]
   const f=()=>{const a=document.querySelector('.after');if(document.querySelector('#result').dataset.step==='morph')window.fade.push([a.style.clipPath,Number(a.style.opacity)]);requestAnimationFrame(f)}
   f()
  })
  await act('submit');await until('final')
  const fade=await page.evaluate(()=>window.fade),between=fade.filter(f=>f[1]>0&&f[1]<1)
  assert.ok(between.length>=3,'only '+between.length+' of '+fade.length+' frames in between')
  assert.ok(between.every(f=>f[0]==='none'));assert.ok(fade.every((f,i)=>!i||f[1]>=fade[i-1][1]))
  ok('reduced motion fades')
  assert.deepEqual(errors,[]);console.log('PASS',channel,'result page')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,900),e.stack?.split('\n').filter(l=>l.includes('result-test')).join('\n'));process.exitCode=1})
