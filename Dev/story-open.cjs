// Lets the older checks start in the closet with every place open. story-test.cjs covers the story itself.
// With free, they start without a mission, where the whole wardrobe is open.
// pastTitle presses the button of the title screen, so a check begins where the player does after it.
const pastTitle=target=>target.addInitScript(()=>new MutationObserver(()=>{const b=document.querySelector('#title:not([hidden]):not(.go) [data-act="begin"]');if(b&&!window.stayOnTitle)b.click()}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']}))
module.exports=async(target,free=false)=>{await pastTitle(target);await target.addInitScript(free=>{
 // These checks also leave with parts of the outfit unchosen. They press past the reminder; story-test.cjs covers it.
 new MutationObserver(()=>document.querySelector('dialog[open] [data-act="anyway"]')?.click()).observe(document,{subtree:true,attributes:true,attributeFilter:['open']})
 try{
  const key='lumi.closet.v1',raw=JSON.parse(localStorage.getItem(key)||'{"edition":3,"plainStart":1,"season":"seoul"}')
  if(raw.story)return
  if(free)Object.assign(raw,{edition:3,plainStart:1,season:'seoul',mission:-1})
  raw.story={open:7,seen:Array(9).fill(true)}
  localStorage.setItem(key,JSON.stringify(raw))
 }catch{}
},free)}
module.exports.pastTitle=pastTitle
