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
// The upper lash line, measured on the portrait from the inner to the outer corner. The liner lies on it,
// grows thicker outwards and leaves the eye in the direction of the last lashes.
const lash=[[13.4,2.3],[14.9,.5],[17.7,-2.3],[21.6,-3.7],[25.6,-3.4],[29,-1.9],[32.2,-.4]]
function liner(kind){
 const thick=[0,.75,1.05,1.45][kind],tip=[0,[34.6,.2],[38,-2.5],[35.8,-.7]][kind],n=lash.length-1
 const path=new Path2D(),curve=pts=>{
  for(let i=1;i<pts.length-1;i++){const [x,y]=pts[i],[u,v]=pts[i+1];path.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)}
  path.lineTo(...pts.at(-1))
 }
 const over=lash.map(([x,y],i)=>[x,y-thick*(.12+.88*(i/n)**1.2)]).reverse()
 path.moveTo(...lash[0])
 curve(lash.map(([x,y])=>[x,y+.35]))
 path.quadraticCurveTo(33.6,.2,...tip)
 path.quadraticCurveTo(33.4,over[0][1]-.05,...over[0])
 curve(over)
 path.closePath()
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
   const p=w-35,q=v-27+p*.4,m=Math.exp(-((p/15)**2)-((q/10.5)**2))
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
 if(pick[3]){
  const kind=pick[3],c=makeup[3].colors[kind],bareEye=d.slice()
  g.save();g.fillStyle='#'+c;g.filter='blur('+.42*S+'px)'
  for(const side of [-1,1]){
   g.save();g.translate(x,y);g.scale(side,1);g.globalAlpha=kind===1?.5:kind===2?.72:.7
   if(shut(side)){
    // A closed lid carries the line along the lashes.
    const w=kind===1?.5:1
    g.fill(new Path2D(`M13 3.300Q23 7.200 33 3.200L${kind===2?'38 .2':'34.500 2.400'}Q31 ${4.4+w} 23 ${5.4+w}Q17 ${5+w} 13 3.300Z`))
   }else if(low){
    const w=kind===1?.3:kind===2?.6:.9
    g.translate(0,low)
    g.fill(new Path2D(`M12 2.300Q16 .1 22 -.5Q28 -.6 33 .5L${kind===2?'38 -2.600':'35 0'}Q31 ${-1.400-w} 23 ${-1.300-w}Q16 ${-.8-w*.6} 12 2.300Z`))
   }else{
    g.fill(liner(kind))
    if(kind===3){g.globalAlpha=.24;g.fill(new Path2D('M20 4.600Q28 5.300 33 .2Q28 6.600 20 5.600Z'))}
   }
   g.restore()
  }
  g.restore()
  // Locks that fall beside the eye stay in front of the wing.
  const done=g.getImageData(l,t,W,H),e=done.data
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const w=Math.abs((l+i)/S-x),k=(j*W+i)*4
   if(w<31||w>42)continue
   const b=soft(w,31,33.5)*(1-soft(luma(bareEye[k],bareEye[k+1],bareEye[k+2]),skin*.5,skin*.72))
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
