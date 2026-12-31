// Shared by the browser tests: submit, let the reveal play or skip it, and read the verdict.
exports.finish=async page=>{
 await page.waitForFunction(()=>['judge','morph','walk','meet','away','notice','wow','feel','score','pause','stamp','final'].includes(document.querySelector('#result').dataset.step)&&!document.querySelector('#result').hidden)
 await page.evaluate(()=>{const b=document.querySelector('[data-act="skip"]');if(!b.hidden)b.click()})
 await page.waitForSelector('#result[data-step="final"]')
}
exports.stamp=page=>page.locator('#result .look .stamp').innerText()
exports.points=async page=>Number(await page.locator('#result .resultShow .score strong b').innerText())
