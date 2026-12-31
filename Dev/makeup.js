import {makeup} from './data.js'
// Make-up follows the photographed face: lips are found by their own colour, and the
// skin and lashes underneath stay visible. Units are those of the 640 x 1260 figure.
let S=1.44
export const makeupScale=s=>{S=s}
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),clip=v=>Math.max(0,Math.min(1,v))
const luma=(r,g,b)=>r*.255+g*.624+b*.121
const soft=(v,a,b)=>{const t=clip((v-a)/(b-a));return t*t*(3-2*t)}
function area(g,x,y,w,h){
 const l=Math.round(x*S),t=Math.round(y*S),W=Math.round(w*S),H=Math.round(h*S)
 return {l,t,W,H,img:g.getImageData(l,t,W,H)}
}
// Read before the skin tone is changed, so darker skin gets the same outline.
export function lipMask(g,{x,y},pick){
 if(!pick?.[0])return null
 const a=area(g,x-29,y+36,58,32),{W,H,l,t}=a,d=a.img.data,hue=new Float32Array(W*H),out=new Float32Array(W*H)
 const skin=[]
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const k=(j*W+i)*4,n=d[k]+d[k+1]+d[k+2]+1
  hue[j*W+i]=(d[k]-d[k+1])/n
  const u=(l+i)/S-x,v=(t+j)/S-y
  if(Math.abs(u)>9&&Math.abs(u)<20&&v>60&&v<66)skin.push(hue[j*W+i])
 }
 skin.sort((p,q)=>p-q)
 const base=skin[skin.length>>1]??.1
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=(l+i)/S-x-.6,v=(t+j)/S-y-49
  const near=1-soft(Math.hypot(u/24,v/12.5),.82,1.02)
  const k=(j*W+i)*4,v0=luma(d[k],d[k+1],d[k+2])
  out[j*W+i]=near*soft(hue[j*W+i]-base,.028,.066)*soft(v0,44,84)
 }
 // A light blur closes the small gaps between pixels and lets the edge melt into the skin.
 let m=out
 for(let pass=0;pass<Math.round(S*1.4);pass++){
  const from=m;m=new Float32Array(W*H)
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
   let s=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)s+=from[(j+q)*W+i+p]*(p&&q?1:p||q?2:4)
   m[j*W+i]=s/16
  }
 }
 return {...a,m}
}
// The edge of the upper lid from the inner to the outer corner, measured on the portraits: open, lowered, winking, smiling shut.
// Liner and lashes both grow from this line, so neither can drift away from the eye.
const lids={
 open:[[13.2,2.6],[15,.2],[17.7,-2.4],[21.6,-3.3],[25,-2.7],[28,-1.6],[30.6,-.4],[33.2,.6]],
 wide:[[13.2,2.6],[15.4,.2],[18.4,-2.4],[22.8,-3.4],[26.6,-2.9],[29.900,-1.7],[32.800,-.5],[35.300,.4]],
 low:[[13,2.4],[17,.4],[21,-.6],[25,-.5],[29,.2],[32,.9],[34.500,1.3]],
 wink:[[14,2.9],[18,2.3],[23.8,2.1],[29,2.4],[33.8,2.9]],
 shut:[[14,3.1],[19,3.9],[24,4.1],[29,3.6],[34,2.3]]
}
function along(line,k){
 const n=line.length-1,q=Math.min(n-1,Math.floor(k*n)),f=k*n-q,at=i=>line[Math.max(0,Math.min(n,i))]
 const [a,b,c,d]=[at(q-1),at(q),at(q+1),at(q+2)]
 return [0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f**3))
}
function liner(line,kind,wing){
 const thick=[0,.62,1,1.25][kind],path=new Path2D(),n=28,end=line.at(-1)
 for(let i=0;i<=n;i++)path.lineTo(...along(line,i/n).map((v,q)=>v+q*.3))
 // The wing carries on where the lower lid would lead, and its upper edge joins the lid well before the corner.
 const tip=[end[0]+[0,1.1,4.1,2][kind],end[1]-[0,.2,2.7,.7][kind]*wing]
 path.quadraticCurveTo(end[0]+(tip[0]-end[0])*.55,end[1]+(tip[1]-end[1])*.34,...tip)
 for(let i=n;i>=0;i--){
  const k=i/n,[x,y]=along(line,k),grow=.1+.9*k**1.4
  if(i===n){const u=along(line,.86),h=thick*.92;path.quadraticCurveTo(end[0]+.3,end[1]-h*1.05,u[0],u[1]-h);continue}
  if(k>.86)continue
  path.lineTo(x,y-thick*grow)
 }
 path.closePath()
 return path
}
// [how many, length, width, lashes in a tuft, length of the lower ones]
const lashSets=[0,[15,2.5,.3,1,0],[19,3.7,.32,1,0],[30,3.2,.4,1,1],[9,4,.38,3,1.5]]
function lashes(line,kind,closed){
 const [n,long,wide,tuft,under]=lashSets[kind],path=new Path2D()
 const hair=(x,y,dx,dy,len,w,bend)=>{
  const l=Math.hypot(dx,dy);dx/=l;dy/=l
  const mx=x+dx*len*.55+bend*.3,my=y+dy*len*.5,tx=x+dx*len+bend,ty=y+dy*len-(closed?-1:1)*len*.12
  path.moveTo(x-w/2,y+.2);path.quadraticCurveTo(mx-w*.3,my,tx,ty);path.quadraticCurveTo(mx+w*.4,my,x+w/2,y+.2);path.closePath()
 }
 for(let i=0;i<n;i++){
  const k=.24+.74*(i+.5)/n,[x,y]=along(line,k),lean=-.6+1.75*k,odd=Math.sin(i*12.9898)*43758.5453,jit=odd-Math.floor(odd)
  // Short at the inner corner, longest just before the outer one.
  const len=long*(.42+.68*Math.sin(Math.PI*Math.min(1,k*.78+.02))**1.5)*(.86+.28*jit)
  for(let t=0;t<tuft;t++){const o=t-(tuft-1)/2;hair(x+o*.42,y,lean+o*.14,closed?1:-1,len*(1-Math.abs(o)*.24),wide,(k-.42)*1.500+(jit-.5)*.5)}
 }
 if(under&&!closed)for(let i=0;i<11;i++){
  const k=i/10,x=20.500+12*k,y=3.7-.2*k-2.100*k*k
  hair(x,y,.1+.7*k,1.1,under*(.7+.3*Math.sin(i*2.3)),wide*.6,.15)
 }
 return path
}
export function makeUp(g,face,s,lips){
 const pick=s.makeup
 if(!pick||!pick.some(Boolean))return
 const {x,y}=face,shut=k=>s.expression===2||s.expression===1&&k>0
 // When she is hurt she lowers her eyes: how far the lash line has come down.
 const low=s.expression===5?.2:0
 const colour=c=>rgb(makeup[c].colors[pick[c]])
 const a=area(g,x-62,y-26,124,100),{l,t,W,H}=a,d=a.img.data
 const at=(u,v)=>{const k=(Math.round((y+v)*S-t)*W+Math.round((x+u)*S-l))*4;return [d[k],d[k+1],d[k+2]]}
 const bare=[at(-8,60),at(8,60),at(0,-14)],tint=[0,1,2].map(q=>(bare[0][q]+bare[1][q]+bare[2][q])/3)
 const skin=luma(...tint),deep=s.tone>1
 // Powder is a thin veil: it filters the skin's own light, so pores, shine and shadows stay. Hair is left alone.
 const powder=(k,c,m)=>{
  const v=luma(d[k],d[k+1],d[k+2]);m*=soft(v,skin*.42,skin*.66)
  for(let q=0;q<3;q++)d[k+q]*=1-m*(1-Math.min(1.12,c[q]/tint[q]))
 }
 const cheek=pick[1]&&colour(1),lid=pick[2]&&colour(2).map((v,q)=>v*.78+tint[q]*.22)
 if(cheek||lid)for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=(l+i)/S-x,v=(t+j)/S-y,side=u<0?-1:1,w=Math.abs(u),k=(j*W+i)*4
  if(d[k+3]<160)continue
  if(cheek){
   const p=w-35.5,q=v-20+p*.42,m=Math.exp(-((p/14.5)**2)-((q/9)**2))*soft(v,7,13)
   if(m>.01)powder(k,cheek,m*(deep?.26:.155))
  }
  if(lid&&v<9&&v>-17){
   const p=w-24.5,closed=shut(side)
   const top=-14+low+p*p*.018-Math.max(0,p)*.12,edge=closed?4.6-p*p*.012:low?low-1+p*p*.008:-3.6+p*p*.021
   const over=soft(v,top,edge+1)*(.55+.45*soft(v,edge-5,edge))*(1-soft(v,edge,edge+1.6))*(1-soft(Math.abs(p+.5),9.5,16))
   const under=closed?0:.3*Math.exp(-(((v-5.8+p*.05)/1.7)**2)-((p/9.5)**2))
   const m=Math.max(over,under)
   if(m>.01)powder(k,lid,m*(deep?.52:pick[2]===4?.36:pick[2]===2?.32:.4))
  }
 }
 g.putImageData(a.img,l,t)
 if(pick[3]||pick[4]){
  const bareEye=d.slice()
  // How far this portrait's lid lies from the measured one: the darkest point of each column near the outer half.
  const drift=(side,line)=>{
   const all=[]
   for(let k=.6;k<.9;k+=.05){
    const [u,v]=along(line,k);let best=skin*.5,found=null
    for(let q=-1.300;q<=1.300;q+=.5/S){const t=luma(...at(side*u,v+q));if(t<best){best=t;found=q}}
    if(found!==null)all.push(found)
   }
   all.sort((p,q)=>p-q)
   return all.length>2?all[all.length>>1]*.8:0
  }
  g.save()
  for(const side of [-1,1]){
   const closed=shut(side),name=closed?s.expression===1?'wink':'shut':low?'low':s.expression===3?'wide':'open',line=lids[name]
   g.save();g.translate(x,y+(closed?0:drift(side,line)));g.scale(side,1)
   if(pick[3]){
    const kind=pick[3];g.fillStyle='#'+makeup[3].colors[kind]
    g.filter='blur('+.2*S+'px)';g.globalAlpha=[0,.62,.84,.8][kind]
    g.fill(liner(line,kind,name==='shut'?.55:low?.6:1))
    if(kind===3&&!closed&&!low){g.filter='blur('+.5*S+'px)';g.globalAlpha=.26;g.fill(new Path2D('M23 4Q29 4.100 33.200 1Q29.500 5 23 4.700Z'))}
   }
   if(pick[4]){
    g.filter='blur('+.07*S+'px)';g.globalAlpha=.78;g.fillStyle='#'+makeup[4].colors[pick[4]]
    const set=lashes(line,pick[4],closed);g.fill(set)
   }
   g.restore()
  }
  g.restore()
  // Locks that fall beside the eye stay in front. The shade at the corner of the eye itself is not hair.
  const done=g.getImageData(l,t,W,H),e=done.data
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const w=Math.abs((l+i)/S-x),k=(j*W+i)*4
   if(w<35.5||w>44)continue
   const b=soft(w,35.5,37.5)*(1-soft(luma(bareEye[k],bareEye[k+1],bareEye[k+2]),skin*.36,skin*.56))
   if(b)for(let q=0;q<3;q++)e[k+q]+=(bareEye[k+q]-e[k+q])*b
  }
  g.putImageData(done,l,t)
 }
 if(lips){
  const q=g.getImageData(lips.l,lips.t,lips.W,lips.H),p=q.data,own=[0,0,0]
  let sum=0,n=0
  lips.m.forEach((m,i)=>{if(m>.5){for(let j=0;j<3;j++)own[j]+=p[i*4+j];sum+=luma(p[i*4],p[i*4+1],p[i*4+2]);n++}})
  // Part of her own lip colour stays in every shade, which keeps bright ones from glowing.
  const c=colour(0).map((v,j)=>v*.64+own[j]/(n||1)*.36),cl=luma(...c)
  // A stain, not paint: her own lip lines and shine show through, fuller in the middle than at the rim.
  const mean=sum/(n||1),goal=mean*.54+cl*(deep?.32:.38)
  lips.m.forEach((m,i)=>{
   if(m<.01)return
   const k=i*4,v=luma(p[k],p[k+1],p[k+2])/mean,light=goal/cl*(1+(v-1)*1.08),a=.6*m**1.5
   for(let j=0;j<3;j++)p[k+j]=p[k+j]*(1-a)+a*Math.min(255,c[j]*light+Math.max(0,v-1.1)*70)
  })
  g.putImageData(q,lips.l,lips.t)
 }
}
