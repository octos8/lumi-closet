const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),fs=require('fs')
process.chdir(__dirname)
async function go(){
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  let errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
  await page.addInitScript(()=>{
   // The wardrobe photograph only redraws on changes, while the
   // ambient effects canvas receives each visible animation tick.
   window.renderTimes=[]
   const proto=CanvasRenderingContext2D.prototype,clear=proto.clearRect
   proto.clearRect=function(...args){
    if(this.canvas.id==='sparkles'){
     const t=performance.now()
     if(!renderTimes.length||t-renderTimes.at(-1)>3)renderTimes.push(t)
    }
    return clear.apply(this,args)
   }
   localStorage.setItem('lumi.closet.v1',JSON.stringify({records:Array(8).fill(3)}))
  })
  await require('./story-open.cjs')(page,true)
  const touch=(...a)=>page.evaluate(list=>{for(const k of list)document.querySelector('[data-act="'+k+'"]').click()},a)
  const snap=async name=>{await page.waitForTimeout(490);await page.screenshot({path:name+'.png'})}
  const begin=Date.now()
  await page.goto(pathToFileURL('../Lumi Closet.html').href)
  await page.waitForSelector('#loading',{state:'detached',timeout:45000})
  let stats={loadMs:Date.now()-begin,profiles:[]}
  await page.waitForTimeout(650)
  for(const [w,h] of [[1440,900],[1920,1080],[390,844]]){
   await page.setViewportSize({width:w,height:h})
   await page.waitForTimeout(660)
   await page.evaluate(()=>renderTimes.length=0)
   await page.waitForTimeout(2450)
   let result=await page.evaluate(()=>{
    const t=window.renderTimes,g=document.querySelector('#doll')
    const gaps=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b)
    return {frames:t.length,fps:Math.round((t.length-1)*1000/(t.at(-1)-t[0])),p95:Math.round(gaps[Math.floor(gaps.length*.95)]||0),buffer:[g.width,g.height],sample:'2D wardrobe animation ticks'}
   })
   console.log(w,h,result)
   stats.profiles.push({w,h,...result})
  }
  const sizes=[[320,568],[360,640],[375,667],[390,844],[412,915],[768,1024],[820,1000],[900,920],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1080]]
  let layout=[]
  for(const mode of ['closet','photo']){
   if(mode==='photo')await touch('photo','frame:3')
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(250)
    const issues=await page.evaluate(()=>{
     const flags=[]
     const items=document.querySelector('#items')
     for(const b of document.querySelectorAll('main button:enabled')){
      const r=b.getBoundingClientRect()
      if(!r.width)continue
      const x=r.x+r.width*.5,y=r.y+r.height*.5
      const canScroll=items.contains(b)&&items.scrollHeight>items.clientHeight
      if(canScroll&&(y<items.getBoundingClientRect().top||y>=items.getBoundingClientRect().bottom))continue
      if(b!==document.elementFromPoint(x,y)?.closest('button'))flags.push(b.dataset.act+' covered')
      if(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)flags.push(b.dataset.act+' clipped')
     }
     const shot=document.querySelector('#frameView').getBoundingClientRect()
     if(shot.width && Math.abs(shot.width/shot.height-.8)>.002)flags.push('wrong aspect')
     return flags
    })
    if(issues.length){console.log('CHECK',mode,width,height,issues);await snap(mode+width)}
    else if([320,820,1024].includes(width))await snap(mode+width)
    layout.push({mode,width,height,issues})
   }
  }
  await page.setViewportSize({width:1440,height:900})
  await touch('frame:1','scene:1','zoom')
  await snap('closePhoto')
  await touch('capture')
  let data=await page.locator('img.shot').getAttribute('src')
  fs.writeFileSync('closePrint.png',Buffer.from(data.split(',')[1],'base64'))
  await touch('close','closet')
  await snap('closeUp')
  await touch('zoom','tab:5','pick:0','pick:4','pick:8','pick:1','pick:3','pick:7')
  await snap('fullKit')
  stats.layout=layout;stats.errors=errors
  fs.writeFileSync('QA/usability.json',JSON.stringify(stats,null,2))
  assert.deepEqual(errors,[])
  assert.deepEqual(layout.filter(x=>x.issues.length),[])
  console.log(layout.length,'layout checks',layout.filter(x=>x.issues.length).length,'to examine')
 }finally{await browser.close()}
}
go().catch(e=>{console.error(e);process.exitCode=1})
