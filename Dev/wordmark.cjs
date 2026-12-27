const {chromium}=require('playwright-core'),fs=require('fs')
process.chdir(__dirname)
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage()
  const art=await page.evaluate(()=>{
   const c=document.createElement('canvas')
   c.width=1170;c.height=525
   const g=c.getContext('2d')
   g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round'
   const ink='#45232b'
   function letters(txt,font,spacing,x,y,color){
    g.font=font;g.letterSpacing=spacing+'px'
    g.strokeStyle='#fffbf4cd';g.lineWidth=txt.length===4?8:5
    g.strokeText(txt,x+spacing/2,y);g.fillStyle=color;g.fillText(txt,x+spacing/2,y)
   }
   g.translate(585,0);g.scale(1.15,1)
   letters('Lumi','italic 480px "Times New Roman"',-31,-18,361,ink)
   g.setTransform(1,0,0,1,0,0)
   g.fillStyle='#863a43';g.beginPath();g.moveTo(1021,39)
   for(let n=0;n<4;n++){
    const a=n*Math.PI/2-Math.PI/2,b=a+Math.PI/2
    g.quadraticCurveTo(1021+(Math.cos(a)+Math.cos(b))*6,99+(Math.sin(a)+Math.sin(b))*6,1021+Math.cos(b)*58,99+Math.sin(b)*60)
   }
   g.closePath();g.lineWidth=5;g.stroke();g.fill()
   letters('CLOSET    SEOUL','600 50px Arial',21,579,472,ink)
   return c.toDataURL('image/webp',.982)
  })
  fs.writeFileSync("Artwork/seoul-logo.webp",Buffer.from(art.split(',')[1],'base64'))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
