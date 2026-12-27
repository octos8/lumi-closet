const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
process.chdir(__dirname)
const run=async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
try{
const page=await browser.newPage({viewport:{width:720,height:910}})
page.on('pageerror',e=>console.log('error',e))
page.on('console',msg=>console.log(msg.text().slice(0,500)))
await page.goto(pathToFileURL('test.html').href)
await page.waitForFunction(()=>window.m)
await page.screenshot({path:'model.png'})
if(process.argv.includes('authoring')){
 const {model,joints,faces}=await page.evaluate(()=>window.authoring())
 fs.mkdirSync('Human',{recursive:true})
 fs.writeFileSync('Human/model.json',JSON.stringify({model,joints}))
 faces.forEach((url,j)=>fs.writeFileSync('Human/face'+j+'.png',Buffer.from(url.split(',')[1],'base64')))
 console.log('Rest mesh, 4 expressions and',Object.keys(joints).length,'joint positions')
}
if(process.argv.includes('faces'))(await page.evaluate(()=>window.exportFaces())).forEach((uri,i)=>fs.writeFileSync('decal'+i+'.png',Buffer.from(uri.split(',')[1],'base64')))
if(process.argv.includes('thumbs')){
 const dict={}
 await page.exposeFunction('saveThumb',(n,data)=>dict[n]=data)
 await page.evaluate(()=>m.thumbs(saveThumb))
 if(Object.keys(dict).length!==70||Object.values(dict).some(x=>x.length!==8))throw Error('Missing preview')
 fs.writeFileSync('thumbs.json',JSON.stringify(dict))
 console.log('464 previews');await page.evaluate(()=>m.resize(innerWidth,innerHeight,1))
}
if(process.argv.includes('shape')){
 const rows=[[0,0,0,1,1,4],[6,6,7,2,8,7],[1,1,1,1,0,0],[8,7,2,6,5,3]]
 for(let j=0;j<rows.length;j++){
  for(let k=0;k<5;k++){
   await page.evaluate(([r,k,j])=>{st.pose=k;st.expression=k%4;show(r,j===3?.58:-.132);for(let t=0;t<9;t++)m.render(.048,true)},[rows[j],k,j])
   await page.screenshot({path:'shape'+(5*j+k)+'.png'})
  }
 }
 await page.evaluate(()=>{st.pose=st.expression=0;show([0,0,0,1,1,4],-.165);for(let t=0;t<12;t++)m.render(.047,true)})
}
if(process.argv.includes('fit')){
 for(let [i,hair] of [1,0,4,7,8,2,5,9].entries()){
  await page.evaluate(i=>{st.pick[3]=i;st.colors[3]=[0,0,3,1,4,0,7,6][[1,0,4,7,8,2,5,9].indexOf(i)];m.wear();m.setAngle(-.165);for(let k=0;k<7;k++)m.render(.04,true)},hair)
  await page.screenshot({path:'fit'+i+'.png'})
 }
 await page.evaluate(()=>{st.pick[3]=1;st.colors[3]=0;m.wear();m.zoom(.99);for(let k=0;k<15;k++)m.render(.04,true)})
 await page.screenshot({path:'head.png'})
 await page.evaluate(()=>{m.zoom(-1);for(let k=0;k<15;k++)m.render(.04,true)})
}
if(process.argv.includes('gestures')){
 const icons=await page.evaluate(async()=>[await m.gestures(0),await m.gestures(1)])
 if(icons.some(o=>Object.keys(o).length!==9))throw Error('Mood or pose missing')
 fs.writeFileSync('stickers.json',JSON.stringify(icons))
}
if(process.argv.includes('all')){await page.evaluate(()=>{st.pose=0;st.expression=0;m.resize(innerWidth,innerHeight,1);for(let i=0;i<10;i++)m.render(.04,true)})
 for(let i=0;i<=8;i++){
 await page.evaluate(i=>show([i,i,i,i%9,i,i]),i)
 await page.screenshot({path:'look'+i+'.png'})
 }
 for(let i=0;i<=3;i++){
 await page.evaluate(i=>show([0,0,0,0,1,4],i*1.42),i)
 await page.screenshot({path:'rot'+i+'.png'})
 }
}
}finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
