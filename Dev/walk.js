// Moves a standing cutout: she and 도윤 only exist as front-view pictures, so the picture itself is bent.
// Legs lift in turn, the arms swing against them, the hips sway and the chest breathes. The head is never bent.
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v))
const canvasOf=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
export function puppet(source){
 const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height,q=Math.min(1,1400/sh),w=Math.round(sw*q),h=Math.round(sh*q)
 const base=canvasOf(w,h),out=canvasOf(w,h),mid=canvasOf(w,h),g=out.getContext('2d'),m=mid.getContext('2d'),b=base.getContext('2d')
 b.imageSmoothingQuality='high';b.drawImage(source,0,0,w,h)
 // Head, feet and the line between the legs are read from the picture.
 const e=5,c=canvasOf(Math.ceil(w/e),Math.ceil(h/e)),t=c.getContext('2d',{willReadFrequently:true});t.drawImage(base,0,0,c.width,c.height)
 const d=t.getImageData(0,0,c.width,c.height).data
 let top=c.height,bottom=0,left=c.width,right=0
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>120){top=Math.min(top,y);bottom=y}
 for(let y=Math.round(bottom-(bottom-top)*.05);y<=bottom;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>120){left=Math.min(left,x);right=Math.max(right,x)}
 top*=e;const foot=Math.min(h,(bottom+1)*e),tall=foot-top,axis=(left+right+1)/2*e,neck=Math.round(top+tall*.165),hip=Math.round(top+tall*.48)
 function draw({l=0,r=0,arm=0,sway=0,breath=0}){
  let from=base
  if(l||r||arm){
   m.clearRect(0,0,w,h);m.drawImage(base,0,0,w,neck,0,0,w,neck);from=mid
   for(let x=0;x<w;x+=2){
    const u=(x+1-axis)/tall,k=smooth(u/.05+.5),lift=(l+(r-l)*k)*tall,hand=arm*tall*Math.max(-1,Math.min(1,u/.1)),y=hip+hand
    m.drawImage(base,x,neck,2,hip-neck,x,neck,2,y-neck)
    m.drawImage(base,x,hip,2,h-hip,x,y,2,h+lift-y)
   }
  }
  g.clearRect(0,0,w,h);g.drawImage(from,0,0,w,neck,0,0,w,neck)
  for(let y=neck;y<h;y+=2){
   const k=clamp((y-neck)/(foot-neck)),dx=sway*tall*Math.sin(Math.PI*k),wide=1+breath*.007*Math.sin(Math.PI*clamp(k/.42))
   g.drawImage(from,0,y,w,2,axis*(1-wide)+dx,y,w*wide,2)
  }
 }
 draw({})
 return {canvas:out,draw}
}
// One foot over a full stride: it swings forward through the air, then slides back under her on the ground.
const step=c=>(c-=Math.floor(c),c<.5?-.042*Math.sin(c*2*Math.PI)-.006*(1-c*2):-.006*(c*2-1))
// t seconds after it began. dir is the direction of the other person. Distances are parts of the figure's height.
const moods={
 none:()=>({}),
 calm:()=>({}),
 wow:(t,dir)=>({y:t<.42?-.014*Math.sin(Math.PI*t/.42):0,r:-1.3*dir*smooth(t/.22),arm:.012*smooth(t/.2)}),
 joy:(t,dir)=>({y:t<1.2?-.02*Math.abs(Math.sin(Math.PI*t/.4)):0,arm:t<1.2?.018*Math.sin(t*15):0,r:dir*1.4*smooth((t-1.2)/.4)+(t>1.2?.7*Math.sin((t-1.2)*3.2):0),sway:t>1.2?.008*Math.sin((t-1.2)*3.2):0}),
 warm:(t,dir)=>({r:dir*1.4*smooth(t/.5)+.5*Math.sin(t*2.6),sway:.007*Math.sin(t*2.6),y:-.004*Math.abs(Math.sin(t*2.6))}),
 puzzled:(t,dir)=>({r:2.3*dir*smooth(t/.45)+.35*Math.sin(t*1.8),sway:-.01*dir*smooth(t/.45)}),
 flustered:(t,dir)=>({x:.006*Math.sin(t*24)*Math.exp(-t*2)-.02*dir*smooth((t-.3)/.45),r:-1.5*dir*smooth(t/.5),...t>.3&&t<.75?{[dir>0?'l':'rr']:-.028*Math.sin(Math.PI*(t-.3)/.45)}:{}}),
 sad:(t,dir)=>({r:-1.1*dir*smooth(t/.6)+.3*Math.sin(t*1.5),y:.004*smooth(t/.6),sway:.008*dir*smooth(t/.6),arm:-.006*smooth(t/.6)}),
 talk:t=>({y:t<.7?-.005*Math.abs(Math.sin(Math.PI*t/.35)):0,sway:t<1.4?.006*Math.sin(t*4.5)*(1-t/1.4):0,arm:t<1.4?.007*Math.sin(t*4.5)*(1-t/1.4):0})
}
// dir: 1 when the other person stands to the right, -1 when to the left.
export function actor(figure,source,dir){
 let doll,photo,at={x:0,y:0,s:1},path=null,mood='none',since=0,drawn=0,near=0
 const phase=dir>0?0:1.9
 function dress(next){
  doll=puppet(next)
  if(next.tagName==='IMG'){
   // The faces lie over his photograph, so it stays in the layout and only its moving copy is seen.
   photo=next;next.style.visibility='hidden';doll.canvas.className='moving';next.after(doll.canvas)
  }else{
   const old=figure.querySelector('canvas');old?old.replaceWith(doll.canvas):figure.prepend(doll.canvas)
  }
 }
 dress(source)
 const api={
  dress,near:false,
  get x(){return path?path.to.x:at.x},
  place(p){path=null;at={x:0,y:0,s:1,...p}},
  walk(to,length,steps,delay=0){path={from:{...at},to:{x:0,y:0,s:1,...to},length,steps,start:performance.now()+delay}},
  react(name){mood=name;since=performance.now()},
  settle(){if(path){at={...path.to};path=null}},
  tick(now){
   const t=now*.001+phase
   let {x,y,s}=at,r=.3*Math.sin(t*.8),pose={breath:Math.sin(t*2),sway:.0035*Math.sin(t*.8)},busy=mood!=='none'&&now-since<2600
   if(path){
    const k=clamp((now-path.start)/path.length)
    if(k>0){
     // The feet follow the distance covered, so they do not slide.
     const e=k<1?1-(1-k)**1.35:1,p=path.steps*Math.PI*e,on=Math.min(1,k*7,(1-k)*path.steps*1.1)
     at={x:path.from.x+(path.to.x-path.from.x)*e,y:path.from.y+(path.to.y-path.from.y)*e,s:path.from.s+(path.to.s-path.from.s)*e};({x,y,s}=at)
     const c=p/(2*Math.PI)
     pose={breath:pose.breath,l:step(c)*on,r:step(c+.5)*on,arm:.015*Math.cos(p)*on,sway:pose.sway*(1-on)+.0125*Math.sin(p)*on}
     y-=.0025*Math.abs(Math.sin(p))*on*s;r+=.7*Math.sin(p)*on;busy=true
     if(k===1)path=null
    }
   }
   const f=moods[mood](Math.max(0,(now-since)*.001),dir)
   x+=f.x||0;y+=f.y||0;r+=f.r||0;pose.arm=(pose.arm||0)+(f.arm||0);pose.sway+=f.sway||0;pose.l=(pose.l||0)+(f.l||0);pose.r=(pose.r||0)+(f.rr||0)
   // Seen close up, a tilt turns about the face, so the face stays in the picture.
   near+=((api.near?.86:0)-near)*.12;x-=near*Math.sin(r*Math.PI/180)
   figure.style.transform='translate(calc(-50% + var(--fig)*'+x.toFixed(4)+'),calc(var(--fig)*'+y.toFixed(4)+')) rotate('+r.toFixed(3)+'deg) scale('+s.toFixed(4)+')'
   // Standing still needs fewer drawings.
   if(busy||now-drawn>48){doll.draw(pose);drawn=now}
  },
  free(){figure.style.transform='';if(photo)photo.style.visibility=''}
 }
 return api
}
