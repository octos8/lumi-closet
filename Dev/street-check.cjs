const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
process.chdir(__dirname)
const {finish}=require('./result-check.cjs')
const args=process.argv.slice(2),channel=process.env.BROWSER||'chrome'
async function main(){
 const browser=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  await require('./story-open.cjs')(page)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message.slice(0,300),e.stack?.slice(0,300));errors.push(e.message)})
  page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,300))})
  page.setDefaultTimeout(12000)
  const snap=async(name,t=240)=>{await page.waitForTimeout(t);await page.screenshot({path:'QA/'+name+'.png'});console.log(name)}
  const size=async(width,height)=>{await page.setViewportSize({width,height});await page.waitForTimeout(380)}
  const click=async k=>await page.locator('[data-act="'+k+'"]:visible').first().click()
  await page.goto(pathToFileURL('../Lumi Closet.html').href)
  try{await page.waitForSelector('#loading',{state:'detached'})}catch(e){await snap('trouble');throw e}
  await snap('desktop',540)
  if(!args.includes('simple')){
   await click('lookbook');await snap('newLooks');await click('close')
   await click('zoom');await snap('newPortrait',670);await click('zoom');await page.waitForTimeout(530)
   await click('brief');await snap('newBrief');await click('close');await click('beauty');await click('submit');await finish(page);await snap('newFail',610);await click('retry')
   await click('lookbook');await click('look:1');await click('tab:5');await click('pick:3')
   await click('beauty');await click('submit');await finish(page);await snap('newPass',610);await click('retry')
   await click('tab:0');await snap('newVest',490)
   await click('lookbook');await click('look:0')
  }
  await size(390,844);await page.waitForFunction(()=>!document.querySelector('#toast.show'));await snap('mobileStudio')
  if(!args.includes('simple')){
   await click('lookbook');await snap('mobileLooks');await click('close')
   await click('studio');await snap('mobileFace');await click('closet')
   await click('photo');await snap('mobilePhoto');await click('closet')
   await size(320,568);await snap('xsStudio')
   await size(810,912);await snap('tabStudio')
   await size(1920,1080);await snap('wideStudio')
  }
  if(errors.length)throw Error(JSON.stringify(errors).slice(0,400))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(String(e).slice(0,500));process.exitCode=1})
