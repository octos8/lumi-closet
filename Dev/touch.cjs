const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),fs=require('fs')
process.chdir(__dirname)
const {finish}=require('./result-check.cjs')
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 await require('./story-open.cjs')(p)
 const errors=[],reports=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 const tap=a=>p.locator('[data-act="'+a+'"]:visible').last().tap({timeout:12000})
 const snap=name=>p.screenshot({path:'QA/touch-'+name+'.png',scale:'css'})
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')))
 await p.goto(pathToFileURL('../Lumi Closet.html').href)
 await p.waitForSelector('#loading',{state:'detached',timeout:45000})
 const sizes=[[390,844],[320,568],[412,915],[768,1024],[932,430],[844,390],[667,375],[568,320],[740,360],[971,590],[1024,600],[480,720],[430,717],[393,852]]
 for(let name of ['closet','photo']){
  if(name==='photo')await tap('photo')
  for(let [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(270)
   const stat=await p.evaluate(()=>{
    const flags=[],rect=b=>b.getBoundingClientRect()
    const items=document.querySelector('#items'),box=rect(items),btns=[...document.querySelectorAll('main button:enabled')].filter(b=>rect(b).width)
    let smallest=1000
    for(const b of btns){
     const r=rect(b),x=r.left+r.width*.5,y=r.top+r.height*.5
     const canScroll=items.contains(b)&&items.scrollHeight>items.clientHeight
     if(canScroll&&(y<box.top||y>=box.bottom))continue
     const hit=document.elementFromPoint(x,y)?.closest('button')
     smallest=Math.min(smallest,r.width,r.height)
     if(b!==hit)flags.push([b.dataset.act,'covered by',hit?.dataset.act||'-'])
     if(r.top<-.5||r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)flags.push([b.dataset.act,'clipped'])
     const child=b.querySelector('img')
     if(child&&getComputedStyle(child).display!=='none'&&rect(child).height<14)flags.push([b.dataset.act,'small preview'])
    }
    return {flags,scroll:items.scrollHeight-items.clientHeight,minButton:Math.floor(smallest)}
   })
   reports.push({width,height,name,...stat})
   if(stat.flags.length||[390,320,844,568,932,768,971].includes(width))await snap(name+width)
   if(stat.flags.length)console.log(name,width,height,JSON.stringify(stat))
  }
 }
 await tap('closet')
 for(const [width,height] of [[568,320],[844,390],[320,568],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(280)
  for(const action of ['missions','brief','submit']){
   if(action==='submit')await tap('beauty')
   await tap(action);if(action==='submit')await finish(p)
   await p.waitForTimeout(390);await snap(action+width)
   await tap(action==='submit'?'retry':'close')
  }
 }
 await tap('tab:3');await tap('pick:8');await tap('color:2')
 await tap('missions');await tap('mission:2');await tap('start:2')
 await tap('beauty');await tap('submit');await finish(p)
 assert.equal(await p.locator('.look .stamp').textContent(),'실패')
 await tap('suggest:0')
 assert.equal(await p.locator('.suggested').count(),1)
 await tap('pick:4');await tap('tab:0');await tap('pick:0');await tap('tab:1');await tap('pick:2');await tap('tab:3');await tap('pick:7')
 await tap('beauty');await tap('submit');await finish(p);assert.equal(await p.locator('.look .stamp').textContent(),'성공')
 await tap('reward');await tap('mood:2');await tap('capture');await tap('close');await tap('closet')
 assert.equal((await saved()).state.frame,3)
 await tap('save');await tap('book');await tap('view:0');await tap('load:0')
 assert.equal((await saved()).book.length,1)
 await p.waitForTimeout(900);await snap('roller')
 fs.writeFileSync('QA/touch.json',JSON.stringify({reports,errors},null,2))
 assert.deepEqual(errors,[])
 console.log('PASS touch input, missions, photo, book,',reports.filter(v=>!v.flags.length).length,'/',reports.length,'viewports clean')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
