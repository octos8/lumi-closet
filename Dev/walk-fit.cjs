const {chromium}=require('playwright-core'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
process.chdir(__dirname)
const [prefix='new',...args]=process.argv.slice(2),channel=process.env.BROWSER||'chrome'
async function run(){
 const b=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const p=await b.newPage({viewport:{width:512,height:808}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,1100));errors.push(e.text().slice(0,128))}})
  await p.goto(pathToFileURL('test.html').href)
  await p.waitForFunction(()=>window.m)
  const ten=Array.from({length:10},(_,i)=>i)
  async function sheet(file,frames,cols,w,h,rect=[0,0,1,1],size=[570,906]){
   const result=await p.evaluate(({frames,cols,w,h,rect,size})=>{
    const pic=document.querySelector('canvas'),c=document.createElement('canvas')
    c.width=cols*w;c.height=Math.ceil(frames.length/cols)*h
    const g=c.getContext('2d');g.imageSmoothingQuality='high'
    const base=JSON.parse(JSON.stringify(st))
    m.show(-1);let run=false
    for(let [i,o] of frames.entries()){
     const {hair=8,hat=4,top=2,bottom=0,shoe=1,acc=0,avatar=1,pose=0,angle=0,mid=4.17,hh=1.28,tilt=.065,stage=0,colors,more={},tone=0}=o
     const pick=[top,bottom,shoe,hair,hat,acc]
     const defaults=[[1,2,6,1,4,7,1,6,0,2],[6,1,3,6,3,0,4,6,5,6],[2,6,0,6,7,7,6,5,6,2],[0,0,0,7,7,1,0,7,1,5],[0,2,2,6,6,7,1,2,5,6],[0,6,2,2,0,6,6,2,6,7]]
     Object.assign(st,{pick,colors:colors||pick.map((j,k)=>defaults[k][j]),avatar,pose,stage,more,tone})
     if('t' in o){
      if(!run){m.show(-1);m.resize(...size,1);run=true}
      m.wear()
      if(typeof m.runAsset==='function')m.runAsset(o.t)
      else{
       m.show(o.t);m.render(.033,true,true)
      }
     }else{
      if(run){m.show(-1);run=false}
      m.portraitAsset(...size,hh,mid,angle,tilt)
     }
     const dx=w*(i%cols),dy=h*Math.floor(i/cols)
     g.fillStyle=['#ecded2','#dbd2cb'][(i+Math.floor(i/cols))%2];g.fillRect(dx,dy,w,h)
     const [x,y,sw,sh]=rect
     g.drawImage(pic,Math.round(pic.width*x),Math.round(pic.height*y),Math.round(pic.width*sw),Math.round(pic.height*sh),dx,dy,w,h)
    }
    Object.assign(st,base)
    return c.toDataURL()
   },{frames,cols,w,h,rect,size})
   fs.writeFileSync('QA/Walk/'+prefix+file+'.png',Buffer.from(result.split(',')[1],'base64'))
   console.log(file,frames.length)
   if(errors.length)throw Error(errors.join(' ').slice(0,380))
  }
  if(args.includes('user')){
   await sheet('Walk',[.28,1.16,1.67,2.22,2.79,3.32,4.04,4.57,6.28,7.8].map(t=>({t})),5,281,476,[.05,0,.90,1],[620,945])
   await sheet('Hair',[1,4,5,8,0].map(hair=>({hair,t:2.27})),5,294,504,[.036,0,.928,1],[620,989])
   await sheet('Head',[0,.53,1.22,1.65,2.28,3.13].map(angle=>({angle})),3,400,382,[0,0,1,1],[680,650])
   await sheet('Front',[{angle:0},{angle:-.54},{angle:1.56}].map(v=>({...v,hh:5.08,mid:2.3})),3,365,790,[0,0,1,1],[513,1110])
  }
  if(args.includes('caps')){
   for(let hat of [4,3,5,7,6,0])await sheet('Caps'+hat,ten.map(hair=>({hair,hat,hh:1.33,mid:4.18,angle:-.14})),5,247,260,[0,0,1,1],[460,484])
  }
  if(args.includes('side'))for(let hat of [3,4,5,7])await sheet('Side'+hat,ten.map(hair=>({hair,hat,hh:1.56,mid:4.24,angle:1.32})),5,258,248,[0,0,1,1],[470,452])
  if(args.includes('hem'))for(let bottom of [0,1,3,5,6,8,9])await sheet('Skirt'+bottom,[1.68,1.883,2.18,2.396,2.68,2.819,3.064,3.28,3.49,3.69].map(t=>({bottom,t})),5,230,360,[.24,.375,.52,.61],[720,960])
  if(args.includes('body'))for(let k=0;k<2;k++)await sheet('Set'+k,ten.slice(k*5,k*5+5).map(i=>({top:i,bottom:[4,0,2,7,1,3,6,5,8,9][i],shoe:[0,1,2,2,5,4,7,3,8,9][i],hat:[0,3,4,3,5,7,8,1,4,9][i],hair:i,t:2.72})),5,283,567,[.125,0,.75,1],[640,962])
  if(args.includes('extras')){
   for(let acc of [1,2,4,5,6,8])await sheet('Acc'+acc,[0,2,3,6,7].flatMap((top,j)=>[2.26,5.943].map(t=>({top,bottom:top===6?6:0,t,acc,hat:[4,3,6,8,5][j],hair:[8,0,4,2,1][j]}))),5,259,348,[.186,.015,.628,.584],[696,1001])
  }
  if(args.includes('turn'))await sheet('Orbit',[5.24,5.57,5.83,5.98,6.11,6.26,6.44,6.66,6.82,7.08].map(t=>({t})),5,300,548,[.13,0,.74,1],[690,930])
  if(args.includes('poses')){
   for(let bottom of [0,3,5,1,8,9])await sheet('Pose'+bottom,ten.map(i=>({pose:i%5,bottom,hh:5.3,mid:2.305,angle:i>4?1.16:-.19})),5,236,392,[0,0,1,1],[526,874])
  }
  if(args.includes('shoes'))for(let k of [0,1])await sheet('Shoe'+k,ten.slice(5*k,5*k+5).flatMap(shoe=>[2.56,5.93].map(t=>({shoe,t}))),5,272,254,[.26,.658,.48,.306],[760,1110])
  if(args.includes('detail'))await sheet('Slim',[0,3,4,5,7,6].map(hat=>({hat,hh:1.633,mid:3.996,tilt:.018})),3,371,415,[0,0,1,1],[742,830])
  if(args.includes('spot')){
   await sheet('Close',[0,2,8,9,7].flatMap(hair=>[2.06,-2.06].map(angle=>({angle,hair,mid:4.183,hh:1.168,tilt:.04}))),5,316,333,[0,0,1,1],[632,666])
   await sheet('Boots',[1,8].flatMap(bottom=>[1.65,2.16,2.267,2.71,3.31].map(t=>({bottom,t,shoe:6}))),5,288,364,[.254,.465,.492,.438],[826,1172])
  }
  if(args.includes('rear'))for(const bottom of [1,8,9])await sheet('Rear'+bottom,ten.map(j=>({bottom,pose:j%5,angle:j<5?3.06:1.119,hh:3.1,mid:1.6,tilt:.052})),5,243,375,[0,0,1,1],[378,584])
  if(args.includes('doll'))await sheet('Doll',ten.map(hair=>({hair,hat:hair%2===0?3:4,avatar:0,t:3.936})),5,250,313,[0,0,1,1],[576,722])
 }finally{await b.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,1120));process.exitCode=1})
