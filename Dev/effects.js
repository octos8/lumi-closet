import {aura,star} from './sky.js'
const tau=Math.PI*2,s=Math.sin,c=Math.cos
const fract=n=>n-Math.floor(n)
const random=i=>fract(Math.sin(i*12.9898+1.132)*43758.5453)
const clamp=n=>Math.max(0,Math.min(n,1))
const hues=['#fff1b6','#adebff','#fff9ac','#ffd68a','#b1f6ff','#ffb5c4','#ffb7f6','#d3e9ff']
const tiles=new Map()
function brush(type,color){
 const id=type+color
 if(tiles.has(id))return tiles.get(id)
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const g=tile.getContext('2d')
 g.translate(64,64)
 if(type==='beam'){
  aura(g,0,0,64,64,color,.84)
  aura(g,0,0,43,43,'#fffff7',.85)
  star(g,0,0,59,0,'#fffef2',4,.139)
  star(g,0,0,22,Math.PI/4,'#ffffffdf',4,.12)
 }else if(type==='light'){
  aura(g,0,0,64,64,color,.69)
  aura(g,0,0,24,24,color,.89)
  aura(g,0,0,11,11,'#fffefa',1)
 }else if(type==='lens'){
  aura(g,0,0,64,64,color,.58)
  let v=g.createRadialGradient(0,0,1,0,0,54)
  v.addColorStop(0,color+'05');v.addColorStop(.79,color+'43');v.addColorStop(.907,color+'73');v.addColorStop(1,color+'00')
  g.fillStyle=v;g.fillRect(-56,-56,112,112)
 }else if(type==='star'){
  aura(g,0,0,64,64,color,.71)
  star(g,0,0,45,0,'#fffaf6',5,.58);star(g,0,0,37,0,color,5,.59)
  star(g,-3,-3,19,0,'#fffdefb8',5,.45)
 }else{
  const leaf=type==='leaf'
  const v=g.createLinearGradient(-18,-43,20,46)
  v.addColorStop(0,leaf?'#f2ffd6':'#fff3e5')
  v.addColorStop(.38,color);v.addColorStop(1,leaf?'#408d54':'#dc346f')
  g.shadowBlur=12;g.shadowColor=leaf?'#5a932964':'#c7375e60'
  g.fillStyle=v
  g.fill(new Path2D(leaf?'M-39 44 Q-35 -52 48 -45 Q44 27 -39 44':'M-2 46 C-86 3 -27 -69 3 -30 C52 -65 56 11 -2 46'))
  g.shadowBlur=0
  g.fillStyle='#ffffff73'
  g.fill(new Path2D(leaf?'M-38 43Q10 -17 48 -45Q30 -40 -38 43':'M-2 46Q-26 -3 3 -30Q-8 -10 -2 46'))
 }
 tiles.set(id,tile);return tile
}
function stamp(g,type,x,y,r,color,alpha=1,angle=0,squash=1){
 if(alpha<.008||r<.27)return
 g.save();g.globalAlpha*=clamp(alpha);g.translate(x,y)
 if(angle)g.rotate(angle)
 g.drawImage(brush(type,color),-r*squash,-r,2*r*squash,2*r);g.restore()
}
// A soft-edged gobo built once per lamp colour. The ground wash follows the beam.
function flood(g,w,h,side,t,secondary){
 const color=secondary?'#bff1ff':side<0?'#ffb0ec':'#fff1bf'
 let key='spot'+color
 if(!tiles.has(key)){
  let beam=document.createElement('canvas');beam.width=192;beam.height=400
  let b=beam.getContext('2d')
  for(let j=0;j<400;j++){
   let y=j/400,r=7+y*87
   let grad=b.createLinearGradient(96-r,0,96+r,0)
   for(let [k,a] of [[0,'00'],[.152,'10'],[.32,'78'],[.5,'e0'],[.68,'78'],[.848,'10'],[1,'00']])grad.addColorStop(k,color+a)
   b.fillStyle=grad;b.globalAlpha=(1-y)**1.33;b.fillRect(0,j,192,1)
  }
  tiles.set(key,beam)
 }
 const beat=t*Math.PI*.9,a=side*.741+(secondary?3.2:0)
 const x=w*(.5+side*(secondary?.244:.374)),y=-h*.055
 const target=w*(.5+side*(.193+.248*c(.65*beat+a))),floor=h*(.83+.04*s(beat+a))
 let distance=Math.hypot(target-x,floor-y),width=h*(secondary?.285:.583)
 g.save();g.translate(x,y);g.rotate(-Math.atan2(target-x,floor-y))
 g.globalAlpha=(secondary?.591:.914)*(.87+.128*c(beat*2-a))
 g.drawImage(tiles.get(key),-width/2,0,width,distance*1.121)
 g.restore()
 aura(g,target,floor,width*.413,width*.050,color,secondary?.124:.179)
 aura(g,x-w*.024*side,0,h*.116,h*.156,color,secondary?.126:.211)
}
export function atmosphere(g,w,h,room,time,front=false,print=false){
 if(room===0){
  if(front)return
  g.save()
  for(let j=0;j<17;j++){
   const a=j*2.65+time*.221
   g.fillStyle='rgba(255,250,232,'+(.248+.143*Math.sin(a*2))+')'
   g.beginPath();g.arc(w*(.072+(j*.142%1)*.876+Math.sin(a)*.02),h*(.053+((11+j*.336-time*.017)%1)*.843),h*(.00094+.00061*Math.cos(a)),0,Math.PI*2);g.fill()
  }
  g.restore();return
 }
 const show=room===6,night=room===1,glow=hues[room]
 let size=Math.min(w,h),t=time
 const count=show?47:night?32:20
 g.save()
 g.globalCompositeOperation='lighter'
 if(show&&!front){
  for(let j of [-1,1]){
   flood(g,w,h,j,t,false);flood(g,w,h,j,t,true)
   for(let k=0;k<16;k++){
    const x=w*(.5+j*(.156+.366*random(351+k*4+j)))
    const y=h*(.53+random(358+k*11)*.044+Math.abs(.5-x/w)*.174)
    const f=clamp(1.-6.4*fract(t*.45+random(k+31*j)))
    if(f>.05)stamp(g,'beam',x,y,size*f*.049,'#def8ff',.83*f)
   }
  }
 }
 for(let i=0;i<count;i++){
  if((i%4===0)!==front)continue
  const seed=random(i*7),seed2=random(i+157)
  const a=t*(.51+seed*.33)+tau*seed2
  const x=(.02+random(i+77)*.96)*w+size*.023*s(a)
  const y=h*(.045+fract(seed2*5.3-t*(.003+seed*.022))*.88)+size*.027*c(a*.6)
  if(front&&Math.abs(x/w-.5)<.255)continue
  const flicker=.5+.5*c(a*3+i)
  const soft=i%5===0
  let r=(.0023+.0076*seed)*size
  if(soft)stamp(g,'lens',x,y,r*2.9,glow,.081+.107*flicker)
  else if(i%3===0)stamp(g,'beam',x,y,r*(.418+flicker*1.12),glow,.101+.53*flicker**3,.071*s(a))
  else stamp(g,'light',x,y,r,glow,.148+.548*flicker)
 }
 if(night&&!front){
  const q=fract(t*.131+.463)
  if(q<.174){
   let p=q/.174,x=(.963-p*.451)*w,y=(.03+.191*p)*h
   g.globalAlpha=.91*s(p*Math.PI)
   const m=g.createLinearGradient(x,y,x+.18*w,y-.078*h)
   m.addColorStop(0,'#fffbd9');m.addColorStop(1,'#97eeff00')
   g.beginPath();g.moveTo(x,y-.0016*h);g.lineTo(x+.18*w,y-.078*h);g.lineTo(x,y+.0016*h)
   g.fillStyle=m;g.fill();stamp(g,'beam',x,y,.022*size,glow)
  }
 }
 g.restore()
 if(room===0||room===2||room===5){
  const leaf=room===2
  for(let i=0;i<11;i++){
   if((i%3===0)!==front)continue
   let seed=random(i+123),f=t*(.69+.25*seed)+i*3.1
   let y=fract(random(i+718)+t*(.036+.048*seed))
   let x=(i%2?.77:.23)+.188*s(i*41)+.059*s(f+.38*c(3*y))
   if(front&&Math.abs(x-.5)<.236)continue
   let alpha=Math.min(1,Math.max(0,Math.min(y,1-y)*17))*(print?.77:1)
   stamp(g,leaf?'leaf':'petal',x*w,y*h,(.005+seed*.009)*(front?1.49:1)*size,leaf?'#c4e980':i%2?'#ffabc7':'#ffced3',alpha*(front?.51:.413),f*.8+1.2*s(f),.075+.925*Math.abs(c(f*1.74)))
  }
 }
 if(room===7){
  for(let i=0;i<74;i++){
   if((i%6===0)!==front)continue
   let q=random(i+36),a=t*.98+i*4
   let f=fract(random(i*1.87)+t*(.047+.076*q)),x=fract(random(i+1)+.044*s(a*.68)+t*.022)*w
   if(front&&Math.abs(x/w-.5)<.126)continue
   let r=(.0011+.0034*q)*size*(front?1.62:.99)
   g.save();g.globalAlpha=(.47+.48*q)*clamp(11*(1-f));g.fillStyle='#fffaff'
   g.beginPath();g.arc(x,f*h,r,0,tau);g.fill();g.restore()
  }
 }
 if(show){
  g.save()
  for(let i=0;i<39;i++){
   if((i%3===0)!==front)continue
   const seed=random(i+52),f=t*(1+seed)+i*7.35
   const t1=fract(random(i)*7+t*(.104+seed*.14))
   const x=fract(.4+random(i+71)+.081*s(f))*w,y=h*(t1*1.15-.075)
   if(front&&Math.abs(x/w-.5)<.168)continue
   let r=size*(.004+seed*.005)*(front?1.214:.75)
   g.save();g.translate(x,y);g.rotate(f*1.7);g.scale(c(f*2.6),1)
   g.globalAlpha=(front?.943:.68)*clamp((1-t1)*7)
   g.fillStyle=['#f6e7c4','#edcfda','#f3faef','#ddbda4','#faf6ee'][i%5]
   g.fillRect(-r*.55,-r,r*1.1,r*2);g.fillStyle='#ffffff98';g.fillRect(-r*.55,-r,r*1.1,.52*r)
   g.restore()
  }
  g.restore()
 }
}


// Two planes allow a light ribbon to pass behind the clothes on every second half-turn.
const targets=[
 [2.34,1.42,1.114],[1.55,1.31,1.01],[.436,.887,.861],[3.71,1.52,1.736],
 [4.11,.935,1.36],[2.29,1.32,1.161],[2.35,4.53,1.763],[3.56,1.161,1.3]
]
const tailored=[
 [3.107,1.6,1.066],[2.05,1.619,1.062],[.492,1.14,.797],[4.255,1.13,.904],
 [4.548,.774,.715],[3.06,1.428,.975],[2.41,4.589,1.541],[4.168,.832,.694]
]
function shower(g,back,x,y,u,e,zones){
 const [_,extent,r]=zones[e.k],big=e.k===6
 let t=e.t/(e.dyed?.528:big?1.233:.834)
 const w=r*u,h=extent*u,fade=s(Math.PI*clamp(t*1.29))**.72
 const tone=e.dyed?'#f4beaf':big?'#fff8e5':'#f4d3a1'
 g.save()
 if(back)aura(g,x,y,w*1.244,h*.66,tone,fade*.52)
 if(t<.748&&!e.dyed){
  let lead=t/.748*2.169,tail=Math.max(0,lead-.492)
  function p(j){
   let a=tau*j-.5
   return [x+w*(1.039-.09*c(j*4))*s(a),y+h*(.54-.5*j)+w*.136*c(a),c(a)]
  }
  for(let pass=0;pass<3;pass++){
   g.lineCap='round'
   g.strokeStyle=[tone,'#fff0b8','#fffdf6'][pass]
   for(let k=0;k<38;k++){
    const q=k/38,j=tail+q*(lead-tail)
    let A=p(j),B=p(j+(lead-tail)/38)
    if((A[2]<0)!==back)continue
    g.lineWidth=Math.max(.42,u*[.125,.037,.017][pass]*(.081+.91*q))
    g.globalAlpha=fade*q**.653*[.187,.781,1][pass]
    g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()
   }
  }
  g.globalAlpha=1
  let A=p(lead)
  if((A[2]<0)===back)stamp(g,'beam',A[0],A[1],u*.278,tone,fade,-1.22*t)
 }
 for(let i=0,n=big?37:e.dyed?13:23;i<n;i++){
  if((i%4===3)!==back)continue
  const q=random(i+64),a=tau*(i/n+.047*q),phase=clamp((t-q*.206)/(.794-random(i-12)*.19))
  if(phase<=0||phase>=1)continue
  let stretch=.356+(1-(1-phase)**2)*(.617+.326*random(i+86))
  let u1=x+w*stretch*c(a+.246*phase)
  let v1=y+h*.61*stretch*s(a)-u*.46*phase**2
  if(!back&&(e.k===3||e.k===4||e.k===6||e.k===7)&&Math.abs(u1-x)<(zones===tailored?.336:.71)*u)continue
  let f=s(phase*Math.PI)**.699
  let b=i%6===0?'star':i%3===1?'light':'beam'
  stamp(g,b,u1,v1,u*(.032+.134*q)*f*(big?1.33:1),['#edd6a5',tone,'#fbe5da','#fff5e1'][i%4],f,b==='star'?a+t*2.48:(q-.5)*1.2*s(t*8))
 }
 g.restore()
}
export function scenery(stage,doll){
 const rear=document.querySelector('#air'),front=document.querySelector('#sparkles')
 const layers=[rear.getContext('2d'),front.getContext('2d')]
 let t=0,w=1,h=1,offset=0,H=1,d=1,events=[],skip=0
 function resize(){
  let a=rear.getBoundingClientRect(),b=doll.getBoundingClientRect()
  d=Math.min(devicePixelRatio||1,1.8,1920/a.height)
  w=a.width;h=a.height;offset=b.y-a.y;H=b.height
  for(const g of layers){
   const cw=Math.round(w*d),ch=Math.round(h*d)
   if(g.canvas.width!==cw||g.canvas.height!==ch){
    g.canvas.width=cw;g.canvas.height=ch;g.setTransform(d,0,0,d,0,0)
   }
  }
  skip=1
 }
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 function draw(dt,room,view){
  if(!reduced.matches)t+=dt
  events.forEach(e=>e.t+=dt)
  events=events.filter(e=>e.t<(e.dyed?.53:e.k===6?1.245:.85))
  skip+=dt
  if(!events.length&&skip<.032)return
  skip=0
  for(let i=0;i<2;i++){
   const g=layers[i]
   g.clearRect(-1,-1,w+2,h+2)
   atmosphere(g,w,h,room,t,!!i)
   const u=view.scale*H
   for(const e of events){
    const zones=view.adult?tailored:targets
    const y=offset+view.floor*H-zones[e.k][0]*u
    shower(g,!i,w/2+view.x*H,y,u,e,zones)
   }
  }
 }
 return {draw,resize,burst(k=6,dyed=false){
  if(reduced.matches)return
  if(events.length>=2)events.shift()
  events.push({k,dyed,t:0})
 },clear(){events=[]},get time(){return t}}
}
