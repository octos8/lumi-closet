module.exports=async({page,click,snap,size,saved,assert})=>{
 await size(1280,800)
 await click('missions');await click('free')
 await click('tab:6');await snap('locked')
 await click('gear:4');await click('close')
 let full=0
 for(let c=0;c<6;c++){
  await click('tab:'+c)
  const len=await page.locator('#items button').count()
  assert.equal(len,[25,27,21,10,9,13][c])
  // Number 9 is a reward. Only the hair, just won with the first 100 points, has its tile.
  for(let i of [...Array(len+1).keys()].filter(i=>i!==9||c===3).slice(0,len)){
   const item=page.locator('[data-act="pick:'+i+'"]')
   if(c<4||i>0){
    await item.locator('img').evaluate(t=>t.decode())
    full++
   }
   await item.evaluate(el=>el.click())
   assert.equal(await item.getAttribute('aria-pressed'),String(c<5||i>0))
   if(i===0&&c>3)assert.equal(await page.locator('.swatch:disabled').count(),8)
  }
  await snap('cat'+c)
 }
 console.log(full,'wearables OK')
 await require('./result-check.cjs').startOver(page,true)
 await click('missions');await click('free')
  for(const [w,h] of [[360,640],[412,915],[768,1024],[820,1000],[1024,768],[1920,1080],[2560,1080]]){
   await size(w,h);await page.waitForTimeout(200)
   let out=await page.evaluate(()=>[...document.querySelectorAll('button:not(#runUI button,dialog button)')].filter(b=>{let r=b.getBoundingClientRect();return r.width>0&&(r.bottom>innerHeight+1||r.top<0||r.left<0||r.right>innerWidth+1)}).map(b=>b.dataset.act))
   console.log('layout',w,h,'outside',out)
   if(w===768||w===360||w===820)await snap('size'+w)
 }
}
