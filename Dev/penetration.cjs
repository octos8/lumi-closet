const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
process.chdir(__dirname)
const [file='measure',...opts]=process.argv.slice(2),out='QA/Walk/'+file
async function check(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 const report=[]
 try{
  const p=await b.newPage({viewport:{width:302,height:422}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,210))})
  await p.goto(pathToFileURL('test.html').href)
  await p.waitForFunction(()=>window.m)
  const run=async frames=>{
   const rows=await p.evaluate(frames=>frames.map(group=>{
    const {avatar=1,bottom=0,hair=8,hat=4,shoe=1,pose=0,time,angle=-.14,mode}=group
    Object.assign(st,{avatar,pose,pick:[2,bottom,shoe,hair,hat,0],more:{}})
    m.wear()
    if(time!==undefined)m.runAsset(time);else m.fitAsset(angle)
    const head=mode==='cap'||mode==='hair'||mode==='crown'
    const probe=m.probe(mode,head?368:348,head?264:488,head?(avatar?[1.06,4.265]:[2.545,4.047]):null,group.debug)
    return {...group,...probe}
   }),frames)
   for(const row of rows){
    if(row.image){fs.writeFileSync(out+'-'+report.length+'.png',Buffer.from(row.image.split(',')[1],'base64'));delete row.image}
    if(!row.area)throw Error('empty '+JSON.stringify(row))
    row.id=report.length;report.push(row)
   }
   if(errors.length)throw Error(errors.join(' ').slice(0,420))
  }
  const ten=Array.from({length:10},(_,i)=>i),all=opts.includes('full'),debug=opts.includes('debug')
  if(opts.includes('spot')){
   for(const mode of ['cap','crown','hair'])for(const angle of [2.06,-2.06])await run(ten.map(hair=>({mode,hat:4,angle,hair,debug})))
   for(const bottom of [1,8])await run([1.65,2.16,2.267,2.71,3.12,3.31].map(time=>({mode:'skirt',bottom,time,shoe:6,debug})))
  }
  if(opts.includes('caps')||all){
   for(const hat of [4,3]){
    for(const angle of all?[0,-.58,1.12,-1.47,2.06,2.68,3.14]:[0,1.14,2.43,3.14])await run(ten.map(hair=>({mode:'cap',hat,angle,hair,debug})))
   }
  }
  if(opts.includes('doll')||all)for(const hat of [4,3])for(const angle of [0,1.47,2.715])await run(ten.map(hair=>({mode:'cap',hat,angle,hair,avatar:0,debug})))
  if(opts.includes('skirts')||all)for(const bottom of opts.includes('new')?[11,13]:[0,1,3,5,6,8,9,11,13]){
   const list=all?[.11,1.4,1.65,1.94,2.16,2.267,2.44,2.71,2.89,3.12,3.31,3.72,4.29,5.5,5.861,5.972,6.061,6.26,6.39,6.56,6.82,7.16,8.23,9.43]:[1.68,2.03,2.267,2.69,3.08,4.51,5.94,6.27,6.79,8.27]
   for(const shoe of all?[1,3,6]:[1])await run(list.map(time=>({mode:'skirt',bottom,time,shoe,debug})))
   if(all||opts.includes('poses'))for(const angle of [-.15,1.119,3.06])await run([0,1,2,3,4].map(pose=>({mode:'pose',angle,bottom,pose,debug})))
  }
  // At an open rim the near temple / shin legitimately hides the far
  // lip. A true crossing has a shallow depth gap at its boundary. Keep
  // all raw overlap in the JSON. Flag every substantial projected patch
  // as well as small patches if the two surfaces are close.
  for(const row of report)row.needsReview=row.max>3||!!row.inner&&row.depth[0]<.25
  for(const mode of ['cap','crown','hair','skirt','pose'])for(const v of [1,0]){
   const r=report.filter(x=>x.mode===mode&&(x.avatar??1)===v).sort((a,b)=>b.inner-a.inner)
   if(r.length)console.log(mode,v,'frames',r.length,'edge overlaps',r.filter(x=>x.inner).length,'flagged',r.filter(x=>x.needsReview).length,'max',Math.max(...r.map(x=>x.max)),r.filter(x=>x.needsReview).slice(0,2))
  }
  fs.writeFileSync(out+'.json',JSON.stringify(report,null,2))
  if(opts.includes('strict')&&report.some(r=>r.needsReview))throw Error('Visible overlap detected.')
 }finally{await b.close()}
}
check().catch(e=>{console.error(e.stack?.slice(0,600));process.exitCode=1})
