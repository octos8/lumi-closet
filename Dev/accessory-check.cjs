// Test the shipped HTML with the actual game controls at full canvas resolution.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
const assert=require('node:assert/strict'),fs=require('fs')
process.chdir(__dirname)
const channel=process.env.BROWSER||'chrome'
async function run(){
 const browser=await chromium.launch({channel,headless:true,args:['--no-first-run']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
  await require('./story-open.cjs')(page,true)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  // Software readback avoids browser GPU -> CPU canvas migration between two reads.
  await page.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(kind,opts){
    if(this.id==='doll'&&kind==='2d')opts={...opts,willReadFrequently:true}
    return get.call(this,kind,opts)
   }
  })
  await page.goto(pathToFileURL('../Lumi Closet.html').href)
  await page.waitForSelector('#loading',{state:'detached',timeout:45000})
  const click=a=>page.locator('[data-act="'+a+'"]:visible').last().click()
  const check=async(look,complex=false)=>page.evaluate(async({look,complex})=>{
   const wait=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   function hit(action){
    const btn=document.querySelector('[data-act="'+action+'"]')
    if(!btn||btn.disabled)throw Error('No '+action)
    btn.click()
   }
   const state=()=>JSON.parse(localStorage.getItem('lumi.closet.v1')).state
   const ids=()=>{let v=state();return JSON.stringify([v.pick.slice(0,5),v.colors.slice(0,5),v.avatar,v.pose,v.tone,v.stage,v.expression])}
   hit('lookbook');hit('look:'+look)
   if(complex){
    hit('tab:0');hit('color:3');hit('tab:1');hit('color:4')
    hit('tab:4');hit('pick:6');hit('tab:3');hit('pick:7')
   }else if(look===6){hit('tab:4');hit('pick:8')}
   hit('tab:5');hit('pick:0');await wait()
   const base=ids(),c=document.querySelector('#doll'),g=c.getContext('2d')
   const {width:w,height:h}=c,H=h*Math.min(.87,w/h*1.994),s=H/1260,x0=w*.5-320*s,y0=h*.914-1240*s
   function pixels(){return new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}
   const before=pixels(),report={look,complex,measured:[],base}
   for(const acc of [1,2,3,4,5,6,7,8,0]){
    hit('pick:'+acc)
    if(complex&&acc)hit('color:'+(acc+2)%8)
    await wait()
    if(base!==ids())throw Error('Outfit state changed at '+look+' '+acc)
    const after=pixels()
    const bounds=[[0,0,0,0],[232,75,408,161],[190,114,450,509],[209,116,431,220],[341,558,639,1006],[341,558,639,1006],[224,75,416,168],[234,170,406,396],[173,158,467,537]][acc]
    const [l,t,r,b]=bounds.map((v,j)=>Math.round((j%2?y0:x0)+s*v))
    let outside=0,inside=0,first=[]
    for(let i=0;i<before.length;i++)if(before[i]!==after[i]){
     const x=i%w,y=~~(i/w)
     if(!acc||x<l||x>r||y<t||y>b){
      if(!outside)first=[(x-x0)/s,(y-y0)/s,before[i].toString(16),after[i].toString(16)]
      outside++
     }else inside++
    }
    if(outside>0||acc&&!inside)throw Error('Outside expected area '+JSON.stringify({look,complex,acc,inside,outside,first}))
    report.measured.push({acc,inside,outside})
    if(acc){hit('pick:0');await wait()}
   }
   return report
  },{look,complex})
  await click('tab:5');await click('pick:1');await click('pick:0')
  const checks=[]
  for(let i=0;i<9;i++){checks.push(await check(i));console.log('Stable look',i)}
  for(let i of [0,6,8]){checks.push(await check(i,true));console.log('Stable custom',i)}
  await click('lookbook');await click('look:6');await click('tab:4');await click('pick:8');await click('tab:5')
  for(let j of [1,2,4,8])await click('pick:'+j)
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')).state)
  const solo=async n=>{
   const s=await state()
   assert.equal(s.pick[5],n);assert.deepEqual(s.more,{1:6,2:2})
   assert.equal(await page.locator('#items .tile[aria-pressed=true]').count(),3)
  }
  await solo(8)
  await page.waitForTimeout(2250)
  await page.screenshot({path:'QA/hanbokGame.png'})
  for(const j of [4,5,8,5,4,8]){await click('pick:'+j);await solo(j)}
  await click('undo');await solo(4);await click('redo');await solo(8)
  await click('save');await click('random');await click('book');await click('view:0');await click('load:0')
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')).state)
  const st=await read()
  assert.deepEqual(st.pick,[6,6,7,0,8,8])
  assert.deepEqual(st.more,{1:6,2:2})
  await page.reload();await page.waitForSelector('#loading',{state:'detached',timeout:45000})
  assert.deepEqual(await read(),st)
  assert.deepEqual(errors,[])
  fs.writeFileSync('QA/fit-'+channel+'.json',JSON.stringify({channel,checks,st,errors},null,2))
  console.log(channel,'PASS accessory overlays and restoration,',checks.length*9,'comparisons, no changed pixels outside local accessory areas')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
