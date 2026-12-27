const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
process.chdir(__dirname)
const args=process.argv.slice(2)
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 try{
  const p=await b.newPage({viewport:{width:720,height:910}})
  p.on('pageerror',console.error)
  p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,1500))})
  await p.goto(pathToFileURL('test.html').href)
  await p.waitForFunction(()=>window.m)
  const fresh=await p.evaluate(()=>JSON.parse(JSON.stringify(st)))
  fresh.avatar=1
  const take=async(n,data,angle=0,height=.987,mid=4.24,w=590,h=w,down=.019)=>{
   let dataUrl=await p.evaluate(async([s,a,e,f,w,h,d])=>{
    Object.assign(st,s)
    m.portraitAsset(w,h,e,f,a,d)
    return document.querySelector('canvas').toDataURL()
   },[{...fresh,...data},angle,height,mid,w,h,down])
   fs.writeFileSync(n+'.png',Buffer.from(dataUrl.split(',')[1],'base64'))
  }
  if(args.includes('fitted')){
   let index=0
   for(const hair of [7,1])for(const a of [-.11,.64,1.37,-1.73])await take('seEar'+index++,{pick:[0,0,8,hair,6,4],colors:[3,1,5,1,3,1]},a,1.46,4.23,640,680)
   for(const [i,a] of [-.14,.73,-.85,1.564,2.61,3.15].entries())await take('seBag'+i,{pick:[0,0,8,7,6,4],colors:[3,1,5,1,3,1]},a,5.14,2.376,620,960,.081)
  }
  if(args.includes('face'))for(let [i,a] of [-.115,.41,-.765,1.437,-1.873,3.02].entries())await take('seFace'+i,{},a)
  if(args.includes('tone'))for(let i=0;i<4;i++)await take('tone'+i,{expression:i,tone:i},-.108)
  if(args.includes('hair'))for(let i=0;i<10;i++)await take('seHair'+i,{pick:[0,4,0,i,0,0],colors:[1,3,2,[7,0,3,1,7,2,0,5,0,3][i],0,0]},-.19,1.38,4.23,620)
  if(args.includes('view'))for(let [i,a] of [-.159,.562,1.371,3.096,-1.289,-.764].entries())await take('seView'+i,{},a,5.14,2.376,720,1140,.081)
  if(args.includes('pose'))for(let i=0;i<5;i++)await take('sePose'+i,{pose:i},-.23,5.24,2.41,820,1140,.078)
  if(args.includes('start'))await take('seStart',{},-.16,5.09,2.395,790,1270,.081)
  for(let [s,cat,h,mid] of [['top',0,2.67,3.23],['bottom',1,3.24,1.492],['shoes',2,1.67,.714],['hat',4,1.31,4.32],['acc',5,2.83,3.245]]){
   if(!args.includes(s))continue
   for(let i=0;i<10;i++){
    await p.evaluate(([cat,i])=>show([0,4,0,1,0,0].map((j,c)=>c===cat?i:j)),[cat,i])
    const current=await p.evaluate(()=>JSON.parse(JSON.stringify(st)))
    const close=cat===5&&[1,3,6,7].includes(i)
    await take('se'+s+i,current,cat===2?-.566:i===8&&cat===5?2.829:-.195,close?1.321:h,close?4.137:mid,680,720,cat===2?.218:.059)
   }
  }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
