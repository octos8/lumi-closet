const fs=require('node:fs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL,fileURLToPath}=require('node:url')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-gpu-shader-disk-cache','--disk-cache-size=1048576']})
 try{
  const p=await b.newPage({viewport:{width:1320,height:858}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',q=>{if(/^https?:/.test(q.url()))errors.push(q.url())})
  await p.goto(pathToFileURL('Store/index.html').href)
  const wait=()=>p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))})
  await wait()
  for(const id of ['android','apple']){
   await p.click('#'+id)
   for(let j=0;j<7;j++){
    await p.locator('.tile').nth(j).click()
    await wait()
    const w=await p.locator('#picture').evaluate(e=>e.naturalWidth)
    assert.equal(w,id==='apple'?1320:1080)
    assert.equal(await p.locator('.tile[aria-pressed="true"]').count(),1)
    assert.equal(await p.locator('#orig').getAttribute('href'),await p.locator('#picture').getAttribute('src'))
   }
   await p.click('#next');assert.equal(await p.locator('#count').innerText(),'1 / 7')
   await p.click('#big');await p.keyboard.press('ArrowRight')
   assert.equal(await p.locator('#count').innerText(),'2 / 7')
   await p.keyboard.press('Escape');await p.click('#prev')
   for(const link of await p.locator('a').evaluateAll(list=>list.map(e=>e.href)))assert(fs.existsSync(fileURLToPath(link)),link)
   for(const id of ['orig','folder']){
    const job=p.waitForEvent('popup',{timeout:7500})
    await p.click('#'+id)
    const popup=await job;await popup.waitForLoadState('domcontentloaded')
    const target=await p.locator('#'+id).evaluate(e=>e.href)
    assert.equal(popup.url(),target)
    if(id==='orig')assert(await popup.locator('img').evaluate(img=>img.naturalWidth>=1080))
    else assert(fs.statSync(fileURLToPath(target)).isDirectory())
    await popup.close()
   }
   for(const [width,height] of [[1320,858],[992,724],[820,915],[768,1024],[390,844],[320,568]]){
    await p.setViewportSize({width,height});await wait()
    await p.evaluate(()=>window.scrollTo(0,0))
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1))
    if((id==='android'&&width===1320)||(id==='apple'&&width===390))await p.screenshot({path:'QA/store-'+id+'.png'})
   }
   await p.setViewportSize({width:1320,height:858})
  }
  assert.deepEqual(errors,[])
  console.log('PASS both galleries, 14 images, zoom, keyboard, PNG and folder links, navigation and 6 viewport sizes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
