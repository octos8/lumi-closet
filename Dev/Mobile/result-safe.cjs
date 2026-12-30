// Result page inside simulated display cutouts and system bars. No device involved.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
process.chdir(__dirname)
const sizes=[[390,844,49,0,28,0],[320,568,20,0,0,0],[393,852,59,0,34,0],[440,956,63,0,34,0],[568,320,0,0,0,0],[844,390,0,47,21,47],[932,430,0,59,21,59],[768,1024,24,0,20,0]]
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run']})
 try{
 const found=[]
 await Promise.all(['android/app/src/main/assets/public/index.html','ios/App/App/public/index.html'].map(async file=>{
  const os=file.split('/')[0],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await require('../story-open.cjs')(p)
  p.on('pageerror',e=>found.push([os,e.message]))
  await p.goto(pathToFileURL(file).href);await p.waitForSelector('#loading',{state:'detached',timeout:45000})
  const tap=a=>p.locator('[data-act="'+a+'"]:visible').last().tap()
  await tap('pick:1');await tap('beauty');await tap('submit');await p.waitForSelector('#result[data-step="final"]',{timeout:30000})
  for(const [w,h,t,r,bt,l] of sizes){
   await p.setViewportSize({width:w,height:h})
   await p.evaluate(v=>['top','right','bottom','left'].forEach((k,i)=>document.documentElement.style.setProperty('--safe-area-inset-'+k,v[i]+'px')),[t,r,bt,l])
   const look=()=>p.evaluate(([t,r,b,l])=>{
    const root=document.querySelector('#result'),end=root.dataset.step==='final',out=[]
    for(const e of root.querySelectorAll(end?'.foot button,.look,h2':'.look,h2,.resultShow .score,.skip')){
     const q=e.getBoundingClientRect();if(!q.width)continue
     const name=(end?'final ':'reveal ')+(e.dataset.act||e.className||e.tagName)
     if(q.left<l-1||q.right>innerWidth-r+1)out.push(name+' side')
     if(q.top<t-1||q.bottom>innerHeight-b+1)out.push(name+' top/bottom '+Math.round(q.top)+'-'+Math.round(q.bottom))
    }
    return out
   },[t,r,bt,l])
   await p.waitForTimeout(200);await p.waitForFunction(()=>!document.querySelector('.look').getAnimations().length)
   const end=await look();if(os==='android')await p.screenshot({path:'../QA/Result/safe-'+w+'.png'})
   await tap('replay');await p.waitForSelector('#result[data-step="morph"]')
   const mid=await look();if(os==='android'&&(w===393||w===844))await p.screenshot({path:'../QA/Result/safe-show-'+w+'.png'})
   await p.locator('.skip').tap()
   for(const x of [...mid,...end])found.push([os,w+'x'+h,x])
  }
 }))
 for(const f of found)console.log(...f)
 assert.equal(found.length,0);console.log('PASS result page inside safe areas, 2 projects x',sizes.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})
