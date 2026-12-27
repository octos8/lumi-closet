const fs=require('fs')
process.chdir(__dirname)
const data=require('zlib').inflateSync(fs.readFileSync('lumi.bin'))
const size=data.readUInt32LE(0),catalog=JSON.parse(data.subarray(4,4+size).toString('utf8'))
let start=4+size
for(const [p,b,m,n,k] of catalog){
 if(p.startsWith('hair')&&b==='head'&&m==='hair'){
  let keys=[0,.15,.3,.45,.6,.75,.9,1.05,1.2,1.35,1.5,1.62]
  let line=(crown,depth,rx,ry)=>{
   let radii=keys.map(()=>[])
   for(let i=0;i<n;i++){
    let x=Math.abs(data.readInt16LE(start+i*6)/6000),y=data.readInt16LE(start+i*6+2)/6000,z=data.readInt16LE(start+i*6+4)/6000
    let a=Math.atan2(x/rx,(y-3.718)/ry)
    if(Math.abs(z-(depth+(crown-depth)*Math.cos(a)))>.071)continue
    let r=Math.hypot(x/rx,(y-3.718)/ry)
    let index=keys.findIndex(key=>Math.abs(key-a)<.075)
    if(index>=0)radii[index].push(r)
   }
   return radii.map(v=>v.sort((a,b)=>a-b)[Math.floor(.98*v.length)]?.toFixed(3)||'-').join(' ')
  }
  console.log(p,n,'band',line(.272,.004,.834,1.082),'pad',line(-.05,-.05,.87,1.13))
 }
 start+=n*14+k*2
}
