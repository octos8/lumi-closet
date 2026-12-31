// Compare the released UI and exported photos. Exercise real visible controls,
// the final canvas, camera zoom and the captured PNG in an isolated profile.
const fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
process.chdir(__dirname)
const channel=process.env.BROWSER||'chrome'
async function run(){
 const b=await chromium.launch({channel,headless:true,args:['--no-first-run']})
 const reports=[],errors=[]
 try{
  for(const [width,height,dpr] of [[1440,900,1],[390,844,2]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:dpr===2,hasTouch:dpr===2,reducedMotion:'reduce'})
   await require('./story-open.cjs')(p,true)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   const hit=async a=>p.locator('[data-act="'+a+'"]:visible').last().click({timeout:12000})
   await p.goto(pathToFileURL('../Lumi Closet.html').href)
   await p.waitForSelector('#loading',{state:'detached',timeout:45000})
   await hit('lookbook');await hit('look:2');await hit('tab:3');await hit('pick:8')
   await hit('tab:4');await hit('pick:4');await hit('tab:1');await hit('pick:0')
   // Read a fixed set of landmarks. Keep a buffer between a boot opening
   // and the comparison region to account for the final display downsampling.
   await p.exposeFunction('checkImage',(name,src)=>fs.writeFileSync('QA/'+name+'.png',Buffer.from(src.split(',')[1],'base64')))
   await p.evaluate(()=>{
    const refs={}
    window.measure=async(kind,id,large,photo)=>{
     let canvas=document.querySelector('#doll')
     if(photo){
      const pic=document.querySelector('dialog .shot')
      await pic.decode()
      canvas=document.createElement('canvas')
      canvas.width=pic.naturalWidth;canvas.height=pic.naturalHeight
      if(canvas.width!==1440||canvas.height!==1800)throw Error('invalid export size')
      canvas.getContext('2d').drawImage(pic,0,0)
     }
     const width=canvas.width,height=canvas.height
     const h=photo&&!large?Math.round(.946*height):height
     const zoom=large?2.36:1,unit=Math.min(.87*h,width*1.994)/1260
     const top=(photo&&!large?.02*height:0)+.914*h-1240*unit-(zoom-1)*h*.019
     const s=unit*zoom
     // Read a copy in the same way the game's snapshot code copies the
     // doll canvas. Do not trigger a GPU/software transition in the game.
     const sample=document.createElement('canvas')
     sample.width=width;sample.height=height
     const g=sample.getContext('2d',{willReadFrequently:true})
     g.drawImage(canvas,0,0)
     function read(x,y,w,h){
      const x0=Math.round(width/2+x*s),y0=Math.round(top+y*s),W=Math.round(w*s),H=Math.round(h*s)
      if(x0<0||y0<0||x0+W>width||y0+H>height)throw Error('clipped sample '+JSON.stringify({width,height,x0,y0,W,H}))
      return g.getImageData(x0,y0,W,H).data
     }
     if(kind==='face'&&(id===-1||id===0)&&!photo){
      const view=document.createElement('canvas')
      const head=new ImageData(read(-95,22,190,171),Math.round(190*s),Math.round(171*s))
      view.width=head.width;view.height=head.height
      view.getContext('2d').putImageData(head,0,0)
      await window.checkImage('fit-'+width+'-'+large+'-'+(id<0?'a':'b'),view.toDataURL())
     }
     const stable=kind==='face'?[read(-74,34,148,123),read(-17,157,34,33)]:[read(-80,760,160,84)]
     const changing=kind==='face'?read(-79,278,158,108):read(-86,1135,172,94)
     const key=[kind,large,photo].join('/')
     if(id===-1){
      refs[key]={stable,changing}
      return
     }
     let compared=0,ink=0,different=0,mx=0
     for(const [k,d] of stable.entries()){
      const other=refs[key].stable[k]
      if(d.length!==other.length)throw Error('landmark size changed')
      for(let i=0;i<d.length;i+=4){
       const change=Math.max(...[0,1,2,3].map(j=>Math.abs(d[i+j]-other[i+j])))
       compared++
       if(d[i+3]>220)ink++
       if(change)different++
       mx=Math.max(mx,change)
      }
     }
     let changedItem=0
     const was=refs[key].changing
     for(let i=0;i<changing.length;i+=4)if(Math.abs(was[i]-changing[i])+Math.abs(was[i+1]-changing[i+1])+Math.abs(was[i+2]-changing[i+2])>18)changedItem++
     return {kind,id,large,photo,width,height,compared,different,mx,ink,changedItem}
    }
   })
   async function group(kind,large=false,photo=false){
    const face=kind==='face',item=face?0:2
    await hit('tab:'+item)
    const ref=face?2:8
    const list=photo?(face?[0,3,6,7]:[1,2,3,4]):[0,1,2,3,4,5,6,7,8].filter(i=>i!==ref)
    for(let i of [ref,...list]){
     await hit('pick:'+i)
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
     if(photo){await hit('photo');await hit('capture')}
     const row=await p.evaluate(args=>window.measure(...args),[kind,i===ref?-1:i,large,photo])
     if(row)reports.push({viewport:width,...row})
     if(photo) {await hit('close');await hit('closet')}
    }
   }
   await group('face');await group('legs')
   await hit('zoom');await p.waitForTimeout(1300)
   await group('face',true)
   await hit('pick:2')
   await p.waitForTimeout(740)
   await p.screenshot({path:'QA/actual-'+width+'.png',scale:'css'})
   await hit('zoom');await p.waitForTimeout(1300)
   if(dpr===1){await group('face',false,true);await group('legs',false,true)}
   await p.close()
   console.log('Measured',width,height,'at',dpr+'x')
  }
  const failures=reports.filter(x=>x.different!==0||x.ink<25||x.changedItem<25)
  fs.writeFileSync('QA/screen-fit-'+channel+'.json',JSON.stringify({channel,reports,errors},null,2))
  if(failures.length)console.log('Differences',failures.length,failures.slice(0,3))
  assert.deepEqual(errors,[]);assert.equal(failures.length,0)
  console.log('PASS',channel,reports.length,'comparisons on released game, normal and magnified, desktop, mobile, and captured PNGs')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,630));process.exitCode=1})
