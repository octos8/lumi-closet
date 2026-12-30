// The web-to-native boundary is simulated inside an isolated browser. No real shares or user saves.
const fs=require('fs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
process.chdir(__dirname)
const {finish}=require('../result-check.cjs')
const results=[]
async function mock(b,platform){
 const android=platform==='android',file=android?'android/app/src/main/assets/public/index.html':'ios/App/App/public/index.html'
 const p=await b.newPage({viewport:{width:android?390:440,height:android?844:956},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ko-KR'})
 await require('../story-open.cjs')(p)
 const log=[]
 p.on('pageerror',e=>{console.log(e.message);log.push(e.message)})
 p.on('request',req=>{if(/^https?:/.test(req.url()))log.push(req.url())})
 await p.addInitScript(isAndroid=>{
  if(isAndroid)window.androidBridge={}
  else{window.webkit={messageHandlers:{bridge:{}}};Object.defineProperty(window,'DecompressionStream',{configurable:true,value:undefined})}
  const ops=window.ops={shares:[],saved:[],callbacks:{},minimized:false}
  window.Capacitor={
   PluginHeaders:[{name:'App',methods:[{name:'addListener',rtype:'callback'},{name:'minimizeApp',rtype:'promise'}]},{name:'Share',methods:[{name:'share',rtype:'promise'}]},{name:'Filesystem',methods:[{name:'writeFile',rtype:'promise'}]}],
   nativeCallback(api,action,config,cb){
    if(action==='addListener')ops.callbacks[config.eventName]=cb
    return 'id'
   },
   async nativePromise(api,method,params){
    if(method==='writeFile'){
     const {path,data,directory,recursive}=params
     const bytes=Uint8Array.from(atob(data),v=>v.charCodeAt(0))
     const uri='file:///mock/'+path
     const info={path,directory,recursive,size:bytes.byteLength,uri}
     if(path.endsWith('.json')){
      const pack=JSON.parse(new TextDecoder().decode(bytes))
      info.format=pack.format;info.book=pack.profile.book.length
     }else{
      const v=new DataView(bytes.buffer);info.image=[v.getUint32(16),v.getUint32(20)]
     }
     ops.saved.push(info)
     return {uri}
    }
    if(method==='share'){ops.shares.push(params.files[0]);return {}}
    if(method==='minimizeApp'){ops.minimized=true;return {}}
    throw new Error('Unexpected '+api+' '+method)
   }
  }
 },android)
 await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#loading',{state:'detached',timeout:45000})
 assert.equal(await p.evaluate(()=>window.Capacitor.getPlatform()),platform)
 await p.addStyleTag({content:':root{--safe-area-inset-top:49px;--safe-area-inset-bottom:28px}'})
 await p.evaluate(()=>window.dispatchEvent(new Event('resize')))
 const tap=key=>p.locator('[data-act="'+key+'"]:visible').last().tap({timeout:10000})
 const back=()=>p.evaluate(()=>window.ops.callbacks.backButton({}))
 const edges=async(w,h,t,r,b,l,mode)=>{
  await p.setViewportSize({width:w,height:h})
  await p.evaluate(args=>{
   ;['top','right','bottom','left'].forEach((k,i)=>document.documentElement.style.setProperty('--safe-area-inset-'+k,args[i]+'px'))
   window.dispatchEvent(new Event('resize'))
  },[t,r,b,l])
  await p.waitForTimeout(305)
  const issues=await p.evaluate(([t,r,b,l])=>{
   const box=x=>x.getBoundingClientRect(),wrong=[]
   const items=document.getElementById('items'),bounds=box(items)
   for(const btn of document.querySelectorAll('main button:enabled')){
    const q=box(btn)
    if(!q.width||!q.height)continue
    const x=q.x+q.width*.5,y=q.y+q.height*.5
    if(items.contains(btn)&&items.scrollHeight>items.clientHeight&&(y<bounds.top||y>=bounds.bottom))continue
    if(document.elementFromPoint(x,y)?.closest('button')!==btn)wrong.push(btn.dataset.act+' overlap')
    if(q.top<t-.5||q.left<l-.5||q.bottom>innerHeight-b+.5||q.right>innerWidth-r+.5)wrong.push(btn.dataset.act+' clipped')
   }
   const doll=box(document.getElementById('doll')),rack=box(document.getElementById('closet'))
   if(doll.width>0&&innerHeight>innerWidth){
    if(rack.left<innerWidth*.3){if(doll.bottom>rack.top+2)wrong.push('stage cropped')}
    else{
     // The wardrobe stands beside her: measure the drawn figure itself.
     const src=document.getElementById('doll'),c=document.createElement('canvas'),k=src.width/doll.width
     c.width=src.width;c.height=src.height
     const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0)
     const d=g.getImageData(0,0,c.width,c.height).data;let lo=1e9,hi=-1,low=-1
     for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>150){if(x<lo)lo=x;if(x>hi)hi=x;low=y}
     if(hi<0||doll.left+lo/k<l-1||doll.left+hi/k>rack.left+1||doll.top+low/k>box(document.getElementById('tools')).top+1)wrong.push('stage cropped')
    }
   }
   return wrong
  },[t,r,b,l])
  if(issues.length||w===844)await p.screenshot({path:'../QA/safe-'+mode+w+'.png',scale:'css'})
  if(issues.length)console.log(w,h,mode,issues)
  return {w,h,mode,issues}
 }
 const safe=[]
 const inspect=async(name)=>{
  await p.waitForTimeout(400)
  const top=await p.locator('[data-act="missions"]').boundingBox()
  const base=await p.locator('#bottomActions').boundingBox()
  const h=p.viewportSize().height
  assert.ok(top.y>48);assert.ok(base.y+base.height<=h-27)
  await p.screenshot({path:'../QA/'+name+'.png',scale:'css'})
 }
 await inspect('native-'+platform)
 const sizes=[[320,568,20,0,0,0],[393,852,59,0,34,0],[440,956,63,0,34,0],[568,320,0,0,0,0],[844,390,0,47,21,47],[932,430,0,59,21,59],[768,1024,24,0,20,0],[375,812,50,0,34,0],[360,780,30,0,24,0],[375,667,20,0,0,0],[740,360,0,30,0,30],[667,375,0,0,0,0]]
 if(android)for(const mode of ['closet','photo']){
  if(mode==='photo')await tap('photo')
  for(const dims of sizes)safe.push(await edges(...dims,mode))
  if(mode==='photo')await tap('closet')
 }
 if(android)await edges(390,844,49,0,28,0,'closet')
 await tap('save');await tap('book');await tap('backup');await tap('exportProfile')
 await p.waitForFunction(()=>window.ops.shares.length===1)
 if(android){await back();assert.equal(await p.locator('dialog[open]').count(),0)}else await tap('close')
 await tap('pick:1');await tap('tab:1');await tap('pick:4');await tap('tab:2');await tap('pick:1');await tap('beauty');await tap('submit');await finish(p)
 assert.equal(await p.locator('.look .stamp').innerText(),'성공')
 if(android)await back();else await tap('retry')
 assert.equal(await p.locator('#result').isVisible(),false)
 await tap('missions');await tap('travel');await tap('tourPrint')
 await p.waitForFunction(()=>window.ops.shares.length===2)
 await tap('close');await tap('photo');await tap('capture');await tap('download')
 await p.waitForFunction(()=>window.ops.shares.length===3)
 if(android){
  await back();await back()
  assert.equal(await p.locator('[data-act="beauty"]:visible').count(),1)
  await tap('runway');await p.waitForSelector('body.showtime',{timeout:45000});await back()
  assert.equal(await p.locator('body.showtime').count(),0)
  await back();await back()
  assert.equal(await p.evaluate(()=>ops.minimized),true)
 }
 await p.evaluate(()=>{ops.callbacks.appStateChange({isActive:false});ops.callbacks.appStateChange({isActive:true})})
 const stats=await p.evaluate(()=>({files:ops.saved,shares:ops.shares,back:ops.minimized}))
 assert.equal(stats.files[0].format,'lumi-closet');assert.equal(stats.files[0].book,1)
 assert.deepEqual(stats.files[1].image,[1920,1440])
 assert.deepEqual(stats.files[2].image,[1440,1800])
 assert(stats.files.every((o,i)=>o.recursive&&o.directory==='CACHE'&&o.path.startsWith('Lumi/')&&o.uri===stats.shares[i]))
 assert.deepEqual(log,[])
 console.log('PASS simulated',platform,stats.files.map(x=>x.path))
 results.push({platform,scope:'Chrome simulation, no device or native OS share sheet',fallback:!android,safe,...stats})
 await p.close()
}
async function go(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-gpu-shader-disk-cache','--disk-cache-size=1048576']})
 try{
  for(const os of ['android','ios'])await mock(browser,os)
  fs.writeFileSync('../QA/native-simulation.json',JSON.stringify(results,null,2))
  assert.deepEqual(results.flatMap(r=>r.safe).filter(s=>s.issues.length),[])
 }finally{await browser.close()}
}
go().catch(e=>{console.error(e);process.exitCode=1})
