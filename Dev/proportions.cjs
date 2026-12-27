// Check the native, unscaled model before the scene shadows and effects.
// A change of top must leave the face, hair, eyes, mouth and chin unchanged.
// Covering the shin with a boot is allowed; modifying bare skin is not.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
process.chdir(__dirname)
const channel=process.env.BROWSER||'chrome'
async function main(){
 const b=await chromium.launch({channel,headless:true,args:['--no-first-run']})
 try{
  const p=await b.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('test.html').href)
  await p.waitForFunction(()=>window.imageFor)
  const report=await p.evaluate(()=>{
   const styles=Array.from({length:10},(_,i)=>i),checks=[]
   const pixels=(s)=>{let c=imageFor(0,s);return {bytes:new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer),width:c.width}}
   function diff(a,b,what,pair,x0,y0,x1,y1,valid=()=>true){
    let modified=0,compared=0,first
    for(let y=Math.ceil(y0*1.44);y<y1*1.44;y++)for(let x=Math.ceil(x0*1.44);x<x1*1.44;x++){
     if(!valid(x/1.44,y/1.44))continue
     const j=y*a.width+x
     compared++
     if(a.bytes[j]!==b.bytes[j]){
      if(!modified)first=[x/1.44,y/1.44,a.bytes[j].toString(16),b.bytes[j].toString(16)]
      modified++
     }
    }
    checks.push({what,pair,compared,modified,first})
   }
   for(let hair of styles){
    const outfit=i=>({pick:[i,0,1,hair,0,0],tone:hair%4,expression:hair%4})
    const ref=pixels(outfit(0))
    for(let i of styles.slice(1)){
     const t=pixels(outfit(i))
     diff(ref,t,'face',[hair,i],210,0,430,197,(x,y)=>y<161||Math.abs(x-320)<(y<186?27:12))
    }
   }
   for(let tone=0;tone<4;tone++){
    const outfit=i=>({pick:[2,0,i,8,0,0],tone,colors:[6,6,[0,1,5,7][tone],1,0,0]})
    const ref=pixels(outfit(8))
    const ends=[1035,1076,1037,852,1035,1076,955,1076,1076,948]
    for(let i of styles.filter(i=>i!==8)){
     const t=pixels(outfit(i))
     diff(ref,t,'legs',[tone,i],210,745,430,ends[i])
    }
   }
   const headgear=[]
   for(let hair of styles)for(let hat of [3,4,5,7]){
    const fit=pixels({pick:[2,0,1,hair,hat,0]})
    const base=pixels({pick:[2,0,1,hair,0,0]})
    let visible=0,top=0,eye=0
    for(let y=0;y<240;y++)for(let x=290;x<625;x++){
     const j=y*fit.width+x
     if(fit.bytes[j]!==base.bytes[j])visible++
     if(y===0&&(fit.bytes[j]>>>24)>72)top++
     if(y>169&&y<184&&Math.abs(x-461)<62&&(fit.bytes[j]>>>24)<128)eye++
    }
    headgear.push({hair,hat,visible,top,eye})
   }
   return {checks,headgear}
  })
  const failures=report.checks.filter(r=>r.modified)
  console.log(channel,'checked',report.checks.length,'paired model renders,',report.headgear.length,'hair and headwear pairs')
  if(failures.length)console.log('mismatches',failures.length,failures.slice(0,3))
  const clipped=report.headgear.filter(r=>r.top>2||r.visible<200||r.eye>0)
  if(clipped.length)console.log('headwear problems',clipped)
  fs.writeFileSync('QA/proportions-'+channel+'.json',JSON.stringify({...report,errors},null,2))
  assert.equal(failures.length,0)
  assert.equal(clipped.length,0)
  assert.deepEqual(errors,[])
  console.log('PASS',report.checks.reduce((a,v)=>a+v.compared,0),'pixels, unchanged facial landmarks and exposed leg regions')
 }finally{await b.close()}
}
main().catch(e=>{console.error(e.message.slice(0,410));process.exitCode=1})
