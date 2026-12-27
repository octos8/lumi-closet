// Cross-browser saves are tested with a temporary profile populated through game controls.
const fs=require('fs')
const file='QA/portable-test.json'
const info='QA/transfer.json'
async function make({page,click,snap,size,saved,assert}){
 const original=await saved()
 assert.equal(original.travel.filter(Boolean).length,8)
 for(let i=0;i<12;i++){
  if(i)await click('random')
  await click('save')
  assert.equal((await saved()).book.length,i+1)
 }
 await click('sound');await click('mute');await click('close')
 await click('book')
 for(const [w,h] of [[1366,768],[320,568],[568,320],[390,844]]){
  await size(w,h);await snap('QA/filled'+w)
  const checks=await page.evaluate(()=>{
   const e=document.querySelector('[data-act="backup"]'),rect=e.getBoundingClientRect()
   const album=e.closest('dialog').querySelector('.album')
   const target=document.elementFromPoint(rect.left+rect.width*.5,rect.top+rect.height*.5)
   return {ok:target?.closest('button')===e,box:album.clientHeight,full:album.scrollHeight}
  })
  assert.equal(checks.ok,true);assert.ok(checks.box>=53)
 }
 await click('backup');await snap('QA/backup')
 const waiting=page.waitForEvent('download')
 await click('exportProfile')
 const d=await waiting
 assert.match(d.suggestedFilename(),/^Lumi-Closet-.*\.json$/)
 await d.saveAs(file)
 const {profile}=JSON.parse(fs.readFileSync(file,'utf8'))
 assert.deepEqual(profile,await saved())
 assert.equal(profile.book.length,12);assert.equal(profile.travel.filter(Boolean).length,8)
 const stats={from:'Chrome',book:12,passed:8,stars:profile.records.reduce((a,b)=>a+b,0),bytes:fs.statSync(file).size}
 fs.writeFileSync(info,JSON.stringify(stats,null,2));console.log('PASS',stats)
}
async function restore({page,click,snap,size,saved,assert}){
 const json=JSON.parse(fs.readFileSync(file,'utf8')),profile=json.profile
 const select=async(source,label='기록을 불러올까요')=>{
  const open=page.waitForEvent('filechooser')
  await click('importProfile')
  const trigger=await open
  const data=typeof source==='string'?source:{name:'Lumi-Closet-Import.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(source))}
  await trigger.setFiles(data)
  await page.locator('dialog h2').filter({hasText:label}).waitFor({timeout:20000})
 }
 await click('tab:3');await click('pick:6');await click('save')
 const start=await saved()
 await click('book');await click('backup')
 for(const deform of [
  a=>a.profile.book[0].time='<>',
  a=>a.profile.book[1].thumb='not-an-image',
  a=>a.profile.book[2].thumb='data:image/webp;base64,AAAAAAAAAAA=',
  a=>a.profile.travel[3].points=42,
  a=>a.profile.travel[4].state.pick[4]=0,
  a=>a.profile.state.colors[3]=10,
  a=>a.profile.volumes.music=1000,
  a=>a.version=2,
  a=>a.profile.book.push(a.profile.book[0])
 ]){
  const modified=structuredClone(json);deform(modified)
  await select(modified,'파일을 확인')
  assert.deepEqual(await saved(),start)
  await click('backup')
 }
 await size(320,568)
 await select(file);await snap('QA/import320');await click('backup')
 assert.deepEqual(await saved(),start)
 await size(1366,768);await select(file);await snap('QA/import1366')
 // Previewing or cancelling a restoration must never destroy the previous profile.
 await page.evaluate(()=>{
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=function(...args){Storage.prototype.setItem=store;throw new DOMException('Out of space','QuotaExceededError')}
 })
 await click('applyProfile')
 assert.match(await page.locator('dialog h2').innerText(),/저장 공간/)
 assert.deepEqual(await saved(),start)
 await click('backup');await select(file);await click('applyProfile')
 assert.deepEqual(await saved(),profile)
 await click('book');await click('backup');await click('checkPrevious');await click('applyProfile')
 assert.deepEqual(await saved(),start)
 await click('book');await click('backup');await click('checkPrevious');await click('applyProfile')
 assert.deepEqual(await saved(),profile)
 await page.reload()
 await page.waitForSelector('#loading',{state:'detached',timeout:45000})
 assert.deepEqual(await saved(),profile)
 await click('book');assert.equal(await page.locator('.album .look').count(),12)
 await click('view:11');await click('load:11')
 assert.deepEqual((await saved()).state,profile.book[11].state)
 await click('missions');await click('travel')
 assert.equal(await page.locator('.tourItem .shotMini').count(),8)
 await snap('QA/imported')
 const stats={...JSON.parse(fs.readFileSync(info,'utf8')),to:'Edge',rejectedInvalid:9,cancelledSafely:true,quotaErrorPreservesSave:true,undoRestore:true,reload:true,bookLookup:true,albumLookup:true}
 fs.writeFileSync(info,JSON.stringify(stats,null,2))
 console.log('PASS',stats)
}
module.exports={make,restore}
