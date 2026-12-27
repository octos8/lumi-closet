const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
process.chdir(__dirname)
const run=async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true})
 let errors=[]
 page.on('pageerror',e=>{console.log('error',e);errors.push(e)})
 page.on('console',msg=>{if(msg.type()!=='debug')console.log(msg.text().slice(0,500))})
 page.on('request',req=>{if(req.url().startsWith('http'))throw new Error('external: '+req.url())})
 page.setDefaultTimeout(28000)
 const click=a=>page.locator('[data-act="'+a+'"]:visible').last().click()
 const snap=async(name,t=500)=>{await page.waitForTimeout(t);await page.screenshot({path:name+'.png'})}
 const size=async(w,h)=>page.setViewportSize({width:w,height:h})
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lumi.closet.v1')))
 await page.goto(pathToFileURL('../Lumi Closet.html').href)
 await page.waitForSelector('#loading',{state:'detached'})
 if(process.argv.includes('smoke')){
 await snap('desktop')
 await click('tab:3');await click('pick:1');await click('color:4');await snap('hair')
 await size(390,844);await click('tab:0');await snap('mobile')
 await click('photo');await snap('mobileStudio')
 await size(1366,768);await snap('studio')
 }
 if(process.argv.includes('runway')){
 await click('tab:5');await click('pick:2');await click('runway')
 await snap('walk0',900);await snap('walk1',1250)
 await page.keyboard.press('Space');await snap('stop')
 await page.keyboard.press('Space');await snap('walk2',1400);await snap('walk3',1420)
 await page.waitForFunction(()=>document.getElementById('showPause').textContent==='다시 보기',null,{timeout:27000})
 await snap('walk4')
 await click('pause');await page.waitForTimeout(220);await click('endPhoto');await click('closet');await click('avatar');await click('form:1');await click('photo');await click('pose:2');await snap('pose',1000)
 await click('closet');await click('tab:1');await click('pick:4');await click('tab:5');await click('pick:0')
 await size(390,844);await click('runway');await snap('phoneRun',5100)
 await page.keyboard.press('Escape')
 }
 if(process.argv.includes('places'))await require('./places.cjs')({page,click,snap,size,saved,assert})
 if(process.argv.includes('transfer'))await require('./transfer.cjs').make({page,click,snap,size,saved,assert})
 if(process.argv.includes('import'))await require('./transfer.cjs').restore({page,click,snap,size,saved,assert})
 if(process.argv.includes('layers'))await require('./layers.cjs')({page,click,snap,size,saved,assert})
 if(process.argv.includes('coverage'))await require('./coverage.cjs')({page,click,snap,size,saved,assert})
 if(process.argv.includes('full'))await require('./full.cjs')({page,click,snap,size,saved,assert})
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
