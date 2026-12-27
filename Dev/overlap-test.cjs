// The tool buttons must not cover the model. Counts drawn pixels under each button.
// node overlap-test.cjs [html]
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path')
const file=path.resolve(process.argv[2]||'../Lumi Closet.html')
const sizes=[[915,867],[1000,1000],[1100,1000],[860,1000],[1024,768],[1280,720],[1440,900],[1920,1080],[768,1024],[820,1180],[390,844],[360,640],[412,915],[844,390],[1180,820]]
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
 let bad=0
 async function run(list){
  const p=await b.newPage({viewport:{width:915,height:867}});p.setDefaultTimeout(60000)
  p.on('pageerror',e=>{console.log(e.message);bad++})
  await p.goto(pathToFileURL(file).href);await p.waitForSelector('#loading',{state:'detached'})
  const act=a=>p.locator('[data-act="'+a+'"]:visible').last().click()
  for(const [w,h] of list){
   await p.setViewportSize({width:w,height:h})
   for(const form of [2,1,0]){
    await act('avatar');await act('form:'+form)
    await p.waitForFunction(n=>(JSON.parse(localStorage.getItem('lumi.closet.v1'))?.state.avatar??2)===n,form)
    await act('tab:3');
    for(const hair of [0,7]){
     await act('pick:'+hair);await p.waitForTimeout(420)
     const hit=await p.evaluate(()=>{
      const out=[]
      const layers=[...document.querySelectorAll('#stage canvas')].filter(c=>c.id!=='sparkles'&&c.width>50&&c.checkVisibility({opacityProperty:true}))
      for(const t of document.querySelectorAll('#tools button')){
       const r=t.getBoundingClientRect();if(!r.width)continue
       let n=0
       for(const c of layers){
        const q=c.getBoundingClientRect(),k=c.width/q.width,g=document.createElement('canvas');g.width=Math.ceil(r.width);g.height=Math.ceil(r.height)
        const x=g.getContext('2d');x.drawImage(c,(r.x-q.x)*k,(r.y-q.y)*k,r.width*k,r.height*k,0,0,g.width,g.height)
        const d=x.getImageData(0,0,g.width,g.height).data;let m=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)m++
        n=Math.max(n,m/(d.length/4))
       }
       out.push(Math.round(n*100))
      }
      return {out,layers:layers.length}
     })
     if(!hit.layers||hit.out.length<4)throw Error('nothing measured '+[w,h,form])
     if(hit.out.some(x=>x>2)){bad++;console.log('OVER',w+'x'+h,['doll','3D','photo'][form],'hair'+hair,hit.out.join('/'))}
    }
   }
  }
  await p.close()
 }
 await Promise.all([0,1,2].map(i=>run(sizes.filter((_,j)=>j%3===i))))
 await b.close();console.log(bad?'FAIL '+bad:'PASS tools clear of the model at '+sizes.length+' sizes');process.exit(bad?1:0)
})().catch(e=>{console.error(e);process.exit(1)})
