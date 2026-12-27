const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
process.chdir(__dirname)
const main=async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const page=await browser.newPage({viewport:{width:1284,height:618}})
  page.on('pageerror',console.error)
  await page.goto(pathToFileURL('test.html').href)
  await page.waitForFunction(()=>window.m)
  let bg='data:image/webp;base64,'+fs.readFileSync('Artwork/seongsu.webp').toString('base64')
  await page.evaluate(async bg=>{
   const root=document.body,canvas=document.querySelector('canvas')
   const css=document.createElement('style')
   css.textContent='body{color:#221e1c;background:#f9f7f2!important;font-family:Malgun Gothic,sans-serif}canvas{display:none!important}.banner{display:flex;justify-content:space-between;align-items:baseline;margin:22px 28px 17px;height:43px}.banner b{font:italic 38px Georgia}.banner i{font:12px Arial;letter-spacing:.21em;margin-left:14px;color:#614a43}.banner span{font-size:14px;font-weight:bold}.shots{display:flex;gap:8px;margin:0 26px}figure{margin:0;flex:1}figcaption{font-weight:600;font-size:14px;margin-top:11px;text-align:center}img{display:block;width:100%;background:#d9cbbf;object-fit:cover}.pic{position:relative;overflow:hidden}.pic::before{content:"";position:absolute;inset:-10px;background:url('+bg+') center/cover;filter:blur(6px) brightness(1.1)}.pic img{background:transparent;position:relative}'
   document.head.appendChild(css)
   root.insertAdjacentHTML('beforeend','<div class="banner"><div><b>Lumi</b><i>SEOUL COLLECTION</i></div><span>게임 속 3D 모델</span></div><div class="shots"></div>')
   for(let [j,a] of [-.095,.662,1.49].entries()){
    m.portraitAsset(816,936,1.159,4.237,a,.002)
    let img=new Image()
    img.src=canvas.toDataURL('image/png');await img.decode()
    let f=document.createElement('figure')
    f.innerHTML='<div class="pic"></div><figcaption>'+['정면','45°','옆모습'][j]+'</figcaption>'
    f.firstChild.appendChild(img)
    document.querySelector('.shots').appendChild(f)
   }
   await document.fonts.ready
  },bg)
  await page.screenshot({path:'QA/seoul-model.png'})
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
