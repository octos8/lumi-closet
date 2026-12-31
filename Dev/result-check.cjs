// Shared by the browser tests: submit, let the reveal play or skip it, and read the verdict.
exports.finish=async page=>{
 await page.waitForFunction(()=>['judge','morph','meet','away','notice','wow','feel','score','pause','stamp','final'].includes(document.querySelector('#result').dataset.step)&&!document.querySelector('#result').hidden)
 await page.evaluate(()=>{const b=document.querySelector('[data-act="skip"]');if(!b.hidden)b.click()})
 await page.waitForSelector('#result[data-step="final"]')
}
// Starting over asks first, then clears scores and stories but not the lookbook. With keep, the records are put back
// afterwards for checks that still need them.
exports.startOver=async(page,keep=false)=>{
 const assert=require('node:assert/strict'),key='lumi.closet.v1'
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const act=a=>page.evaluate(a=>[...document.querySelectorAll('[data-act="'+a+'"]')].at(-1).click(),a)
 const before=await read()
 await act('reset');assert.match(await page.innerText('dialog[open]'),/지운 기록은 되돌릴 수 없어요/);assert.deepEqual(await read(),before)
 await act('restart');await page.waitForSelector('#story:not([hidden])[data-part=talk]')
 const now=await read()
 assert.deepEqual([now.best,now.records,now.travel],[Array(8).fill(0),Array(8).fill(0),Array(8).fill(null)])
 assert.deepEqual([now.story.open,now.story.picks],[0,Array(16).fill(-1)]);assert.deepEqual([now.mission,now.state.pick],[6,[-1,-1,-1,-1,0,0]])
 assert.deepEqual([now.book,now.volumes],[before.book,before.volumes]);assert.equal(await page.locator('dialog[open]').count(),0)
 await page.click('#story .leave');assert.equal(await page.isVisible('#story'),false)
 if(!keep)return
 await page.evaluate(([k,b])=>{const s=JSON.parse(localStorage.getItem(k));for(const f of ['best','records','travel','story'])s[f]=b[f];localStorage.setItem(k,JSON.stringify(s))},[key,before])
 await page.reload();await page.waitForSelector('#loading',{state:'detached',timeout:45000})
}
exports.stamp=page=>page.locator('#result .look .stamp').innerText()
exports.points=async page=>Number(await page.locator('#result .resultShow .score strong b').innerText())
