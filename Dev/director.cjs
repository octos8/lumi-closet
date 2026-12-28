const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
process.chdir(__dirname)
async function main(){
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true})
 await require('./story-open.cjs')(page)
 let errors=[]
 page.on('pageerror',e=>{console.log('error',e);errors.push(e)})
 page.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,200))})
 page.on('request',r=>assert(!r.url().startsWith('http')))
 if(process.argv.includes('speed')){
  const start=Date.now()
  await page.goto(pathToFileURL('../Lumi Closet.html').href)
  await page.waitForSelector('#loading',{state:'detached'})
  console.log('Startup (inc. fading logo)',Date.now()-start,'ms')
  console.log(await page.evaluate(async()=>{
   let g=document.querySelector('#doll').getContext('webgl2')
   let driver=g.getExtension('WEBGL_debug_renderer_info')
   let times=[]
   for(let i=0;i<101;i++) times.push(await new Promise(requestAnimationFrame))
   const list=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
   return {device:driver?g.getParameter(driver.UNMASKED_RENDERER_WEBGL):null,renderer:[g.drawingBufferWidth,g.drawingBufferHeight],msP50:list[49],msP95:list[94],fps:100000/(times.at(-1)-times[0])}
  }))
  return
 }
 await page.addInitScript(()=>{
  localStorage.setItem('lumi.closet.v1',JSON.stringify({edition:3,mission:-1,records:Array(8).fill(3)}))
  let ticks=[],t=0,animations=new Map()
  window.requestAnimationFrame=f=>ticks.push(f)
  performance.now=()=>t
  window.frame=(n,a)=>{
   for(const c of a){
    let b=document.querySelector('[data-act="'+c+'"]')
    if(!b)throw Error('Missing '+c)
    b.click()
   }
   for(let i=0;i<n;i++){
    t+=1000/30;let q=ticks;ticks=[];q.forEach(f=>f(t))
    for(let anim of document.getAnimations()){
     if(!animations.has(anim)){animations.set(anim,t);anim.pause()}
     anim.currentTime=t-animations.get(anim)
    }
   }
  }
 })
 const adv=(n,cmd='')=>page.evaluate(([n,a])=>window.frame(n,a),[n,cmd.split(' ').filter(x=>x)])
 async function snap(name,n,cmd=''){
  await adv(n,cmd)
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))))
  await page.screenshot({path:name+'.png'})
 }
 await page.goto(pathToFileURL('../Lumi Closet.html').href)
 await page.waitForSelector('#loading',{state:'detached'})
 await page.evaluate(()=>document.fonts.ready)
 if(process.argv.includes('fx')){
  await snap('salon',27)
  await snap('effect0',7,'pick:1')
  await snap('effect1',7)
  await snap('effect2',27,'stage')
  await snap('effect3',15,'tab:1 pick:1')
  await snap('effect4',26,'stage')
  await snap('effect5',26,'stage')
  await snap('effect6',20,'photo frame:2')
  await snap('effect7',22,'closet tab:6 set')
  await snap('effect8',14,'runway')
  await snap('effect9',65)
  await snap('effect10',60)
  await snap('effect11',64)
  await snap('effect12',61)
 }
 if(process.argv.includes('frames')){
  for(let i=0;i<8;i++){
   let stage=[6,2,4,5,1,3,0,7][i],look=['1 8 5 1 7 8','1 1 1 4 4 7','8 2 4 6 2 6','6 6 7 2 8 7','2 7 2 3 2 2','5 5 0 7 3 5','1 1 1 1 5 7','3 4 3 7 3 2'][i].split(' ')
   let cmds=look.map((k,j)=>'tab:'+j+(j===5?' pick:0':'')+' pick:'+k).join(' ')
   await snap('pf'+i,32,cmds+' photo scene:'+stage+' mood:'+(i%4)+' frame:'+(1+i))
   await adv(12,'capture')
   let data=await page.locator('img.shot').getAttribute('src')
   fs.writeFileSync('frame'+i+'.png',Buffer.from(data.split(',')[1],'base64'))
   await adv(1,'close closet')
  }
 }
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
