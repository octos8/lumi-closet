// Render the Seoul wordmark, launcher monogram and a live fashion plate.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),fs=require('fs')
const {execFileSync}=require('child_process')
process.chdir(__dirname)
const folder='Store'
fs.mkdirSync(folder,{recursive:true})
async function buildArt(){
 const app=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run']})
 try{
 const p=await app.newPage()
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(pathToFileURL('test.html').href);await p.waitForFunction(()=>window.imageFor)
 const src=k=>'data:image/webp;base64,'+fs.readFileSync('Artwork/'+k+'.webp').toString('base64')
 const buffers=await p.evaluate(async (urls)=>{
  const [logo,set]=await Promise.all(urls.map(async src=>{const a=new Image();a.src=src;await a.decode();return a}))
  const files={}
  const scene=(w,h)=>{
   let c=document.createElement('canvas');c.width=w;c.height=h
   let g=c.getContext('2d');g.imageSmoothingQuality='high'
   return g
  }
  for(const n of [512,1024]){
   const g=scene(n,n)
   g.scale(n/1024,n/1024)
   const wine=g.createLinearGradient(98,0,866,1068)
   ;['#9c4d5d','#782a40','#621f36','#461428'].forEach((c,j)=>wine.addColorStop(j/3,c))
   g.fillStyle=wine;g.fillRect(0,0,1024,1024)
   const silk=g.createLinearGradient(189,187,828,856)
   ;['#f7cf9a','#fffbea','#ecc68d','#ffe3bd','#ffd9ae'].forEach((c,j)=>silk.addColorStop(j/4,c))
   g.lineJoin='round';g.lineCap='round';g.strokeStyle=silk;g.lineWidth=29
   const hanger=new Path2D('M446 283C444 195 578 189 578 276 C578 335 515 327 515 391 Q516 402 541 415 L809 565 C851 588 835 639 793 639 H241 C198 639 177 588 219 563 L470 422')
   g.stroke(hanger)
   g.save();g.textAlign='center';g.font='italic 605px "Times New Roman"'
   g.scale(1.07,1)
   g.strokeStyle='#6a263b';g.lineWidth=43;g.strokeText('L',463,807)
   g.shadowColor='#210f1b39';g.shadowOffsetY=9;g.shadowBlur=22
   g.fillStyle='#fff9ed';g.fillText('L',463,807)
   g.restore()
   g.fillStyle=silk
   g.fill(new Path2D('M744 248 Q748 336 831 343 Q750 353 744 434 Q733 352 652 343 Q735 336 744 248'))
   files['icon-'+n]=g.canvas.toDataURL()
  }
  const g=scene(2048,1000);g.scale(2,2)
  g.drawImage(set,0,set.height*.046,set.width,set.height*.82,374,0,702,500)
  const shade=g.createLinearGradient(0,0,633,0)
  ;[[0,'#f5ede2'],[.44,'#fbf6ef'],[.627,'#fbf6ef'],[.838,'#f9efe3a4'],[1,'#faf3e700']].forEach(([k,c])=>shade.addColorStop(k,c))
  g.fillStyle=shade;g.fillRect(0,0,1024,500)
  const character=imageFor(0,{pick:[0,4,0,8,0,3],colors:[3,3,2,0,0,2]})
  const put=(x,y,w)=>{g.save();g.translate(x,y);g.drawImage(character,-w/2,0,w,w*1260/640);g.restore()}
  put(737,18,617)
  g.drawImage(logo,81,122,333,149.4)
  g.fillStyle='#61383a';g.textAlign='center';g.font='italic 32px Georgia'
  g.fillText('Seoul Style Diary',244,337)
  g.beginPath();g.moveTo(217,292);g.lineTo(270,292);g.strokeStyle='#a78a78';g.lineWidth=1;g.stroke()
  const out=scene(1024,500);out.drawImage(g.canvas,0,0,1024,500);files['feature-1024x500']=out.canvas.toDataURL()
  return files
 },[src('seoul-logo'),src('seongsu')])
 for(const [id,src] of Object.entries(buffers)){
  const png=Buffer.from(src.split(',')[1],'base64')
  const data=id==='icon-512'?png:execFileSync('ffmpeg',['-v','error','-i','pipe:0','-vframes','1','-pix_fmt','rgb24','-c:v','png','-f','image2pipe','pipe:1'],{input:png,maxBuffer:6*1024*1024,windowsHide:true})
  const dst=folder+'/'+id+'.png'
  fs.writeFileSync(dst,data)
  if(id==='icon-512')for(const n of [64,180])execFileSync('ffmpeg',['-y','-v','error','-i',dst,'-vf','scale='+n+':'+n+':flags=lanczos','-vframes','1','-pix_fmt','rgb24','Artwork/lumi-'+n+'.png'],{windowsHide:true})
  console.log(id,data.length,data.readUInt32BE(16),data.readUInt32BE(20),data[25]===6?'rgba':'rgb')
 }
 }finally{await app.close()}
}
buildArt().catch(e=>{console.error(e);process.exitCode=1})
