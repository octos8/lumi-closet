// iPhones draw on a canvas without filter. There the game has to look the same: soft shadows, no grey copies of the cloth.
// Also follows the dye into the locks beside the face, which once stayed black.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),path=require('path')
process.chdir(__dirname)
const key='lumi.closet.v1',url=pathToFileURL('../Lumi Closet.html').href
const looks=[{pick:[2,0,1,5,0,0],colors:[0,0,0,6,0,0]},{pick:[1,15,3,8,0,0],colors:[0,2,0,6,0,0]},{pick:[2,12,2,1,0,0],colors:[0,0,0,6,0,0]}]
;(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
 const shots={}
 await Promise.all([false,true].map(async bare=>{
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}),errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message))
  if(bare)await p.addInitScript(()=>{delete CanvasRenderingContext2D.prototype.filter})
  await p.emulateMedia({reducedMotion:'reduce'});await require('./story-open.cjs')(p,true);await p.goto(url);await p.waitForSelector('#loading',{state:'detached'})
  shots[bare]=[]
  // Any change of clothes writes the first record.
  await p.evaluate(()=>document.querySelector('[data-act="random"]').click());await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.state,key)
  for(const [i,l] of looks.entries()){
   await p.evaluate(([k,l])=>{const s=JSON.parse(localStorage.getItem(k));Object.assign(s.state,l);localStorage.setItem(k,JSON.stringify(s))},[key,l])
   await p.reload();await p.waitForSelector('#loading',{state:'detached'});await p.waitForTimeout(1500)
   await p.screenshot({path:process.env.SHOTS?path.join(process.env.SHOTS,`soft-${bare?'bare':'full'}-${i}.png`):undefined})
   shots[bare].push(await p.evaluate(()=>{const d=document.querySelector('#doll'),c=document.createElement('canvas');c.width=d.width/2|0;c.height=d.height/2|0;const g=c.getContext('2d');g.drawImage(d,0,0,c.width,c.height);return [...g.getImageData(0,0,c.width,c.height).data]}))
  }
  assert.deepEqual(errors,[]);await p.close()
 }))
 for(const i of looks.keys()){const a=shots[false][i],c=shots[true][i];assert.equal(a.length,c.length);let far=0,ink=0;for(let k=0;k<a.length;k+=4){if(a[k+3]<200)continue;ink++;if(Math.abs(a[k]-c[k])+Math.abs(a[k+1]-c[k+1])+Math.abs(a[k+2]-c[k+2])>45)far++}
  console.log('look',i,'points',ink,'different',far);assert.ok(ink>5000&&far<ink*.004)}
 console.log('PASS the same look without canvas filter')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
