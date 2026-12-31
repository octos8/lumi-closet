const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
process.chdir(__dirname)
const switches=process.argv.slice(2)
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const page=await browser.newPage({viewport:{width:720,height:1014}})
  page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
  page.on('pageerror',console.error)
  await page.goto(pathToFileURL('test.html').href)
  await page.waitForFunction(()=>window.imageFor)
  async function sheet(name,shots,cols=5,w=254,h=500,fr=[0,0,640,1260]){
   let url=await page.evaluate(([rows,cols,w,h,frame])=>{
    const c=document.createElement('canvas')
    c.width=cols*w;c.height=h*Math.ceil(rows.length/cols)
    const g=c.getContext('2d')
    g.imageSmoothingQuality='high'
    for(let [i,[ix,state]] of rows.entries()){
     const t=imageFor(ix,state),dx=i%cols*w,dy=Math.floor(i/cols)*h
     g.fillStyle=(i+Math.floor(i/cols))%2?'#dbd5cf':'#f6f2ef';g.fillRect(dx,dy,w,h)
     g.drawImage(t,...frame.map((x,j)=>x*(j%2?t.height/1260:t.width/640)),dx,dy,w,h)
    }
    return c.toDataURL('image/png')
   },[shots,cols,w,h,fr])
   fs.writeFileSync('QA/'+name+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(name)
  }
  const ten=Array.from({length:10},(_,j)=>j)
  const row=(c,i,base=[0,4,0,0,0,0])=>[0,{pick:base.map((v,j)=>j===c?i:v)}]
  if(switches.includes('catalog')){
    const dict={}
    await page.exposeFunction('saveEntry',(name,values)=>{dict[name]=values})
    const labels=await page.evaluate(()=>window.buildCatalog())
    if(Object.keys(dict).length!==108||Object.values(dict).some(a=>a.length!==8)||Object.keys(labels).length!==13)throw Error('invalid catalogue')
    fs.writeFileSync("styleThumbs.json",JSON.stringify(dict))
    fs.writeFileSync("fashionStickers.json",JSON.stringify(labels))
    console.log('Catalogue ready')
  }
  for(const prefix of ['drift','locked'])if(switches.includes(prefix)){
   await sheet(prefix+'Head',ten.map(i=>[0,{pick:[i,0,1,0,0,0]}]),5,223,238,[183,0,274,292])
   await sheet(prefix+'Wave',ten.map(i=>[0,{pick:[i,0,1,8,0,0]}]),5,223,238,[183,0,274,292])
   await sheet(prefix+'Legs',ten.map(i=>[0,{pick:[2,0,i,8,0,0]}]),5,188,423,[190,663,260,585])
   await sheet(prefix+'Trim',[3,4,5,7].map(i=>[0,{pick:[2,0,2,8,i,0]}]),4,279,294,[166,0,308,325])
   await sheet(prefix+'Calf',ten.map(i=>[0,{pick:[2,0,i,8,0,0]}]),5,242,350,[194,881,252,365])
  }
  if(switches.includes('fitCaps')){
   await sheet('neckRange',ten.map(i=>[0,{tone:2,pick:[i,0,1,0,0,0]}]),5,245,244,[218,110,204,203])
   await sheet('capRange',[3,4,5,7].flatMap(hat=>[0,2,7,8,9].map(i=>[0,{pick:[2,0,1,i,hat,0]}])),5,215,228,[166,0,308,325])
   await sheet('detailFace',[0,3,6].map(i=>[0,{pick:[i,0,1,0,0,0]}]),3,390,455,[203,0,234,273])
   await sheet('detailSkin',[0,3,6].map(i=>[0,{tone:2,pick:[i,0,1,0,0,0]}]),3,390,455,[203,0,234,273])
   await sheet('detailBand',[3,4,5,7].map(i=>[0,{pick:[2,0,1,8,i,0]}]),4,320,352,[184,0,272,299])
  }
  if(switches.includes('accessory')){
   await sheet('backpackTops',ten.map(i=>[0,{pick:[i,i===6?6:4,7,i,0,8]}]),5,230,231,[117,102,406,408])
   await sheet('soloBags',[5,8,4].map(i=>[6,{pick:[6,6,7,0,8,i],more:{1:6,2:2}}]),3,321,632)
   await sheet('bagDetails',[0,6,8].map(i=>[0,{pick:[i,0,0,0,0,8]}]),3,427,408,[125,130,390,373])
   await sheet('hanbokStable',[0,1,2,4,5,8].map(i=>[6,{pick:[6,6,7,0,8,i],more:i<2?{}:i===2?{1:6}:{1:6,2:2}}]),3,329,648)
   await sheet('hanbokZoom',[[6,{pick:[6,6,7,0,8,2],more:{1:6}}],[0,{pick:[0,0,8,7,6,1],more:{2:1}}]],2,473,567,[135,0,370,444])
  }
  if(switches.includes('base'))await sheet('seoulBase',[...ten.slice(0,9).map(i=>[i,{}]),[0,{pick:[9,9,9,9,0,0]}]])
  if(switches.includes('all'))for(let [i,name] of ['Tops','Bottoms','Shoes','Hair','Hats','Accessories'].entries()){
   const fr=[[80,380,480,414],[0,0,640,1260],[122,856,396,403],[138,0,364,344],[138,0,364,344],[48,0,544,575]][i]
   await sheet('seoul'+name,ten.map(j=>row(i,j,[0,i===2?0:4,0,0,0,0])),5,280,Math.floor(280*fr[3]/fr[2]),fr)
  }
  if(switches.includes('mix'))for(let i=0;i<10;i++)await sheet('mix'+i,ten.map(j=>[0,{pick:[i,j,(j+1)%9,0,0,0]}]),5,224,441)
  if(switches.includes('tone'))await sheet('footTones',ten.map(j=>[0,{tone:3,pick:[0,0,j,7,6,4]}]),5,187,308,[189,811,262,433])
  if(switches.includes('tone'))await sheet('seoulTone',ten.slice(0,8).map((j)=>[0,{expression:j%4,tone:j>>1,pick:[j,0,1,j>3?j:0,0,0]}]),4,292,316,[176,0,288,312])
  const user={pick:[0,0,8,7,6,4],colors:[3,1,5,1,3,1]}
  if(switches.includes('example')||switches.includes('before')){
   await sheet(switches.includes('before')?'attachmentBefore':'attachmentFit',[[0,user]],1,438,861)
   await sheet('fitsHands',ten.map(i=>[0,{pick:[i,0,8,7,6,4],colors:[3,1,5,1,3,1]}]),5,243,338,[319,542,296,411])
   await sheet('fitsEars',ten.map(i=>[0,{pick:[0,0,8,i,6,4],colors:[3,1,5,1,3,1]}]),5,248,233,[175,0,292,274])
   await sheet('fitsFeet',ten.map(i=>[0,{pick:[0,0,i,7,6,4],colors:[3,1,5,1,3,1]}]),5,207,324,[184,835,276,432])
  }
  if(switches.includes('grip')){
   for(let b of [4,5,8])await sheet('hand'+b,ten.map(i=>[0,{pick:[i,i%9,8,7,6,b]}]),5,213,355,[300,555,320,532])
   await sheet('extraFit',ten.slice(0,9).map(i=>[0,{pick:[i,[4,0,2,7,1,3,6,5,8][i],[0,1,2,2,5,4,7,3,8][i],i,[6,2,9][i%3],[4,5,8][i%3]]}]),3,278,548)
  }
  if(switches.includes('hero'))await sheet('seoulHero',[[0,{}]],1,575,1132)
  if(switches.includes('color'))await sheet('seoulColors',ten.slice(0,8).map(j=>[0,{pick:[j,0,1,j,0,4],colors:Array(6).fill(j)}]),4,255,502)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
