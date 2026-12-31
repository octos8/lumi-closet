// Lets the older checks start in the closet with every place open. story-test.cjs covers the story itself.
module.exports=target=>target.addInitScript(()=>{
 // These checks also leave with parts of the outfit unchosen. They press past the reminder; story-test.cjs covers it.
 new MutationObserver(()=>document.querySelector('dialog[open] [data-act="anyway"]')?.click()).observe(document,{subtree:true,attributes:true,attributeFilter:['open']})
 try{
  const key='lumi.closet.v1',raw=JSON.parse(localStorage.getItem(key)||'{"edition":3,"plainStart":1,"season":"seoul"}')
  if(raw.story)return
  raw.story={open:7,seen:Array(9).fill(true)}
  localStorage.setItem(key,JSON.stringify(raw))
 }catch{}
})
