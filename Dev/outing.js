import {rigStage,partArms,hand,holdHands} from './rig.js'
import {roomPicture,roomInk,aura,star} from './sky.js'
import {outings} from './outings.js'
// The two of them doing something together, a different thing at every place. Nothing here touches the score.
const still=matchMedia('(prefers-reduced-motion:reduce)')
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>x*x*(3-2*x),{PI,sin,cos,abs,random}=Math
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})
const cell=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.round(w),height:Math.round(h)})
let rig
// A softened copy of a place, made once. Blurring the whole screen for every frame would be far too slow for a phone.
const softened=new Map
function softly(place,r){
 const key=place+':'+r;if(softened.has(key))return softened.get(key)
 const c=cell(760,760),g=c.getContext('2d'),e=r*1.6;g.filter='blur('+r+'px)';g.drawImage(roomPicture(place),-e,-e,760+2*e,760+2*e);softened.clear();softened.set(key,c);return c
}
// Rows of cloth, wood and glass used by more than one place.
function panel(g,x,y,w,h,r,fill){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()}
function grade(g,x0,y0,x1,y1,...stops){const f=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>f.addColorStop(i/(stops.length-1),c));return f}
function heart(g,x,y,r,c,a=1){
 g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(r,r);g.beginPath();g.moveTo(0,.9);g.bezierCurveTo(-1.5,-.1,-.85,-1.05,0,-.35);g.bezierCurveTo(.85,-1.05,1.5,-.1,0,.9)
 g.fillStyle=c;g.fill();g.restore()
}
// The food of the picnic, drawn around its middle at a size of about one.
const food={
 berry(g){
  g.beginPath();g.moveTo(0,.62);g.bezierCurveTo(-.75,.2,-.62,-.5,0,-.36);g.bezierCurveTo(.62,-.5,.75,.2,0,.62)
  const f=g.createRadialGradient(-.16,-.14,.04,0,.05,.72);f.addColorStop(0,'#ff8a80');f.addColorStop(.45,'#e13b41');f.addColorStop(1,'#a81a2c');g.fillStyle=f;g.fill()
  g.fillStyle='#ffe3a0';for(const [x,y] of [[-.25,-.06],[.02,-.14],[.27,-.04],[-.14,.16],[.13,.17],[0,.38],[-.36,.13],[.36,.14]]){g.beginPath();g.ellipse(x,y,.022,.038,0,0,7);g.fill()}
  g.fillStyle='#4d8a3d';for(let i=0;i<5;i++){g.save();g.translate(0,-.36);g.rotate((i-2)*.62);g.beginPath();g.moveTo(-.07,0);g.quadraticCurveTo(0,-.34,.07,0);g.fill();g.restore()}
 },
 sandwich(g){
  g.save();g.rotate(-.06);const tri=(d,c,e)=>{g.beginPath();g.moveTo(-.72,.36-d);g.lineTo(.72,.36-d);g.lineTo(.72,.36-d-e);g.lineTo(-.72,.36-d-e);g.closePath();g.fillStyle=c;g.fill()}
  panel(g,-.74,.17,1.48,.22,.07,'#f3dfb9');panel(g,-.74,.33,1.48,.07,.035,'#c98e4f')
  tri(.19,'#fff6e5',.07);tri(.25,'#f6d15b',.07)
  g.fillStyle='#d84b45';panel(g,-.68,-.05,1.36,.1,.04,'#d84b45')
  g.beginPath();g.moveTo(-.77,-.03);for(let i=0;i<=8;i++)g.quadraticCurveTo(-.77+i*.1925-.096,i%2?.06:-.1,-.77+i*.1925,-.03);g.lineTo(.74,-.15);g.lineTo(-.74,-.15);g.closePath();g.fillStyle='#74a84d';g.fill()
  panel(g,-.74,-.36,1.48,.23,.1,'#f5e2bf');panel(g,-.74,-.4,1.48,.09,.045,'#cf9657');g.restore()
 },
 grapes(g){
  g.strokeStyle='#7a5a37';g.lineWidth=.07;g.lineCap='round';g.beginPath();g.moveTo(0,-.42);g.quadraticCurveTo(.02,-.62,.14,-.7);g.stroke()
  for(const [x,y] of [[-.34,-.3],[0,-.34],[.34,-.3],[-.18,-.06],[.18,-.06],[-.36,.02],[.36,.02],[0,.16],[-.2,.28],[.2,.28],[0,.48]]){const f=g.createRadialGradient(x-.07,y-.08,.01,x,y,.2);f.addColorStop(0,'#d9f0a0');f.addColorStop(.5,'#9cc457');f.addColorStop(1,'#64903a');g.beginPath();g.arc(x,y,.195,0,7);g.fillStyle=f;g.fill()}
 }
}
const walk=(t,a=1)=>({drop:-7*a*abs(sin(t)),lean:1.3*a*sin(t),sway:7*a*sin(t),head:-.9*a*sin(t)})
export function outing(canvas,ui){
 const g=canvas.getContext('2d')
 let on=false,frame=0,last=0,W=0,H=0,D=1,s=null
 const stop=()=>{on=false;cancelAnimationFrame(frame);if(s){s.ended=true;rig?.clear()}s=null}
 const floor=()=>ui.floor()*D
 function measure(){
  D=Math.min(1.75,devicePixelRatio||1);const w=Math.round(innerWidth*D),h=Math.round(innerHeight*D)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  W=w;H=h
 }
 // The picture of the place, moved by a camera. x and y shift it in parts of its size, mirrored on where it ends.
 function room(zoom=1,x=0,y=0,soft=0){
  const img=soft?softly(s.place,soft):roomPicture(s.place),size=Math.max(W,H*.86)*zoom,low=H*.86+Math.max(0,size-H*.94)*.55+(zoom-1)*size*.1+y*size
  g.fillStyle=roomInk(s.place);g.fillRect(0,0,W,H);g.imageSmoothingQuality='high'
  const left=(W-size)/2-x*size
  for(let n=Math.floor(-left/size);n<=Math.floor((W-left)/size);n++){
   g.save();g.translate(left+n*size,low-size);if(n&1){g.translate(size,0);g.scale(-1,1)}g.drawImage(img,0,0,size+1,size);g.restore()
  }
  if(low<H){g.fillStyle=grade(g,0,low-size*.06,0,low,roomInk(s.place)+'00',roomInk(s.place));g.fillRect(0,low-size*.06,W,H)}
 }
 const top=()=>ui.top()*D
 // Where the two stand. near shows them from the hips up.
 function spots(near,apart=near?.27:.36){
  const f=floor(),t=top(),size=near?Math.min((f-t)/.52,W*1.72):Math.min((f-t)/1.09,W*1.18,H*.8),low=near?Math.min(t+size*1.02+Math.max(0,(f-t)-size*.47)*.75,f+size*.56):f
  return {size,y:low,him:W/2-apart*size/2,her:W/2+apart*size/2}
 }
 function shadow(x,y,size,k=1){g.save();g.translate(x,y);g.scale(1,.15);const r=size*.16*k,f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,'#1c101085');f.addColorStop(1,'#1c101000');g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r);g.restore()}
 function people(list){
  if(!s.ready||rig.lost)return
  rig.start(W,H)
  for(const [who,pose,place] of list)rig.draw(s[who],pose,place)
  g.save();g.globalAlpha=clip(s.shown*3);g.drawImage(rig.canvas,0,0);g.restore()
 }
 const say=(line,who='d')=>ui.say(line,who)
 function mood(him,her){
  if(!s.ready)return
  if(him&&s.face!==him&&s.faces[him]){s.face=him;s.him.swap(0,s.faces[him])}
  if(her!==undefined&&s.glad!==her){s.glad=her;s.her.swap(1,s.smiles[her])}
 }
 const spark=(x,y,n,kind='heart',size=1)=>{for(let i=0;i<n;i++)s.bits.push({x,y,vx:(random()-.5)*.34*H*size,vy:-(.12+random()*.3)*H*size,life:1,kind,r:(6+random()*8)*D*size,a:random()*6,c:['#ff7f9d','#ffc2cf','#ffe08a','#ffffff'][i%4]})}
 function bits(dt){
  for(const b of s.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.kind==='petal'?.12:.34)*H*dt;b.vx*=1-dt*.7;b.life-=dt*(b.kind==='paper'?.3:.75);b.a+=dt*4}
  s.bits=s.bits.filter(b=>b.life>0)
  for(const b of s.bits){
   const a=clip(b.life*2)
   if(b.kind==='heart')heart(g,b.x,b.y,b.r,b.c,a)
   else if(b.kind==='star'){g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';aura(g,b.x,b.y,b.r*1.6,b.r*1.6,b.c,.5);star(g,b.x,b.y,b.r*1.3,b.a,b.c);g.restore()}
   else{g.save();g.globalAlpha=a;g.translate(b.x,b.y);g.rotate(b.a);g.scale(1,abs(cos(b.a*1.7))*.8+.2);g.fillStyle=b.kind==='petal'?'#ffd3dd':b.c;b.kind==='petal'?(g.beginPath(),g.ellipse(0,0,b.r*.7,b.r*.42,0,0,7),g.fill()):g.fillRect(-b.r*.4,-b.r*.25,b.r*.8,b.r*.5);g.restore()}
  }
 }
 // One more step done. The last one opens the way on.
 function gain(line,who){
  if(s.done)return
  s.n++;ui.progress(s.n,s.o.steps);ui.play(s.n>=s.o.steps?'goal':'paint')
  if(line)say(line,who)
  if(s.n>=s.o.steps){s.done=true;s.doneAt=s.t;mood(s.o.last||'joy',1);setTimeout(()=>{if(s?.done&&on){say(s.o.end[1],s.o.end[0]);ui.finish()}},still.matches?300:1500)}
 }
 const quiet=()=>still.matches?.2:1
 // ---- the places
 const scenes={
  // 성수: trying hats on him in front of the mirror.
  hats:{
   start(){s.hat=-1;s.seen=new Set;s.pop=0},
   press(i){
    s.hat=i;s.pop=1;ui.mark([i]);const o=s.o.tries[i];mood(o[0],1);ui.play('wear')
    if(s.seen.has(i))say(o[1],o[2]);else{s.seen.add(i);gain(o[1],o[2])}
   },
   draw(dt){
    const q=quiet(),t=s.t,p=spots(true);s.pop=Math.max(0,s.pop-dt*1.6)
    room(1.32+.04*sin(t*.3)*q,.02*sin(t*.23)*q,.05,2.2)
    const hop=sin(s.pop*PI)*20*q,his={lean:-1.2*sin(t*.9)*q+hop*.1,head:(2.5*sin(t*.9)+(s.hat>=0?3*sin(t*2.1)*s.pop:0))*q,sway:5*sin(t*.9)*q,drop:-hop,arm:[[3+2*sin(t)*q,2],[5,2]]}
    const hers={lean:(-2.4-1.4*sin(t*1.1))*q,head:(-3+2*sin(t*1.1+1))*q,sway:-8*q,drop:-sin(s.pop*PI)*9*q,arm:[[6+4*sin(t*1.1)*q,3],[4,2]]}
    const a={x:p.him,y:p.y,size:p.size*1.04},b={x:p.her,y:p.y,size:p.size}
    people([['him',his,a],['her',hers,b]])
    if(s.hat>=0&&s.ready){
     // The hat follows his head.
     const k=a.size/1240,f=s.o.fit[s.hat],r=PI/180,tilt=(his.lean+his.head)*r,hip=[0,570-1236],neck=[sin(his.lean*r)*396,-cos(his.lean*r)*396],up=f[1]
     const X=a.x+(his.sway+neck[0]+sin(tilt)*up)*k,Y=a.y+(hip[1]+his.drop+neck[1]-cos(tilt)*up)*k,w=f[0]*k*(1+.14*sin(s.pop*PI)),im=s.props[s.hat]
     g.save();g.translate(X,Y-sin(s.pop*PI)*16*k);g.rotate(tilt);g.drawImage(im,-w/2,-w*im.height/im.width/2,w,w*im.height/im.width);g.restore()
    }
   }
  },
  // The orangery: sharing what is in the basket.
  picnic:{
   start(){s.fly=null;s.gone=new Set;s.chew=[0,0]},
   press(i){
    if(s.gone.has(i)||s.fly)return
    s.gone.add(i);ui.off(i);s.fly={i,p:0,to:i===1?'her':'him'};ui.play('tap')
   },
   draw(dt){
    const q=quiet(),t=s.t,p=spots(true,.29);room(1.22,.012*sin(t*.2)*q,.03,1.8)
    for(const i of [0,1])s.chew[i]=Math.max(0,s.chew[i]-dt*.7)
    const lean=s.fly?ease(clip(s.fly.p*1.6)):0,him=s.fly?.to==='him'
    const nod=c=>sin(c*PI*7)*4*c*q
    const his={lean:(1.1*sin(t*.8)+(him?4*lean:0))*q,head:(2*sin(t*.8)+(him?3*lean:3))*q,drop:nod(s.chew[0]),arm:[[4,3],[7,-4]]},hers={lean:(-1.1*sin(t*.8+.8)-(s.fly&&!him?4*lean:0))*q,head:(-3+2*sin(t*.9))*q,drop:nod(s.chew[1]),arm:[[7,-4],[4,3]]}
    people([['him',his,{x:p.him,y:p.y,size:p.size*1.04}],['her',hers,{x:p.her,y:p.y,size:p.size}]])
    // The table with its checked cloth.
    const f=floor(),y=Math.min(p.y-p.size*.56,f-p.size*.06),sq=p.size*.034
    shadow(W/2,y,p.size*3.2);g.save();g.beginPath();g.rect(0,y,W,H-y);g.clip();g.fillStyle='#fffaf1';g.fillRect(0,y,W,H-y);g.fillStyle='#d9505d66'
    for(let x=(W/2)%(sq*2)-sq*2;x<W;x+=sq*2)g.fillRect(x,y,sq,H)
    for(let v=y;v<H;v+=sq*2)g.fillRect(0,v,W,sq)
    g.fillStyle=grade(g,0,y,0,y+sq*3.2,'#ffffff90','#ffffff00');g.fillRect(0,y,W,sq*3.2);g.fillStyle=grade(g,0,y,0,H,'#5a2a2000','#5a2a2040');g.fillRect(0,y,W,H);g.restore()
    const kinds=['berry','sandwich','grapes'],r=Math.min(p.size*.062,W*.085),spot=i=>[W/2+(i-1)*Math.min(W*.27,p.size*.2),y+r*.05]
    for(let i=0;i<3;i++){
     const [x,v]=spot(i);g.save();g.translate(x,v+r*.55);g.scale(1,.26);const d=g.createRadialGradient(0,-r*.3,r*.2,0,0,r*1.55);d.addColorStop(0,'#fff');d.addColorStop(.72,'#f6f1ea');d.addColorStop(.8,'#d9cec2');d.addColorStop(1,'#fffdfa');g.shadowColor='#4a251c66';g.shadowBlur=r*.35;g.shadowOffsetY=r*.12;g.fillStyle=d;g.beginPath();g.arc(0,0,r*1.5,0,7);g.fill();g.restore()
     if(s.gone.has(i))continue
     for(const [dx,dy,k] of i===1?[[0,0,1.12]]:[[-.55,.1,.8],[.52,.12,.8],[0,-.1,.98]]){g.save();g.translate(x+dx*r,v+dy*r+r*.12);g.scale(r*k*.98,r*k*.98);food[kinds[i]](g);g.restore()}
    }
    if(s.fly){
     const u=s.fly;u.p+=dt*(still.matches?3:.95);const e=ease(clip(u.p)),[x0,y0]=spot(u.i),x1=u.to==='him'?p.him+p.size*.035*lean:p.her-p.size*.02*lean,y1=p.y-p.size*(u.to==='him'?.925:.862),x=x0+(x1-x0)*e,v=y0+(y1-y0)*e-sin(e*PI)*p.size*.05,k=r*(1-.45*e)*(u.p>1?Math.max(0,1-(u.p-1)*5):1)
     if(k>0){g.save();g.translate(x,v);g.rotate(sin(e*PI)*.3);g.shadowColor='#3a1a1655';g.shadowBlur=r*.3;g.scale(k,k);food[kinds[u.i]](g);g.restore()}
     if(u.p>1.22){s.fly=null;s.chew[u.to==='him'?0:1]=1;spark(x1,y1-p.size*.05,7);const l=s.o.bites[u.i];mood(l[0],1);gain(l[1],l[2])}
    }
   }
  },
  // The Ferris wheel: a cabin that climbs while she leans on him.
  wheel:{
   start(){s.up=0;s.calm=0;s.down=false;s.told=0},
   hold(v){s.down=v;if(v&&!s.done)ui.play('tap')},
   draw(dt){
    const q=quiet(),t=s.t,p=spots(true,.255);if(s.down&&!s.done)s.up=Math.min(1,s.up+dt/(s.hurry||7.5));s.calm+=((s.down||s.done?1:0)-s.calm)*Math.min(1,dt*4)
    const climb=ease(s.up),sway=.016*sin(t*1.15)*q
    // Outside: the park sinks and the evening sky opens.
    const img=softly(s.place,1.6),z=Math.max(W,H*.7)*(2.1-.55*climb),y0=H*.62-z*(.66-.3*climb);g.fillStyle=grade(g,0,0,0,H,'#e58a86','#ffb982','#a9625f');g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.rotate(-sway*.5);g.translate(-W/2,-H/2);g.drawImage(img,W*.5-z*.44,y0,z,z);g.save();g.translate(0,y0);g.scale(1,-1);g.drawImage(img,W*.5-z*.44,-1,z,z);g.restore()
    g.fillStyle=roomInk(s.place);g.fillRect(-W,y0+z-2,W*3,H);g.restore()
    aura(g,W*.5,H*.4,W*.8,H*.35,'#ffd48a',.1+.2*climb)
    g.save();g.translate(W/2,-H*.5);g.rotate(sway);g.translate(-W/2,H*.5)
    const f=floor(),sill=Math.min(p.y-p.size*.6,f-p.size*.03),m=W/2,w=Math.min(W*.485,p.size*.45),head=top()-10*D
    // The far wall of the cabin under the window.
    g.fillStyle=grade(g,0,sill-p.size*.07,0,sill+p.size*.15,'#fff0de','#c98a78');g.fillRect(m-w,sill-p.size*.055,w*2,H)
    const fear=(1-s.calm)*(s.done?0:1),shake=fear*sin(t*23)*1.3*q
    const his={lean:(1.5*sin(t*.8)+s.calm*2.5)*q+shake*.25,head:(4*s.calm-3*fear+sin(t*.8))*q,sway:shake+7*s.calm,drop:5*fear,arm:[[2,2],[2,2]]},hers={lean:(-3.4*s.calm-sin(t*.9))*q,head:(-7*s.calm+1.4*sin(t*.9))*q,sway:-16*s.calm,arm:[[2,2],[3,2]]}
    people([['him',his,{x:p.him,y:p.y,size:p.size*1.04}],['her',hers,{x:p.her,y:p.y,size:p.size}]])
    // The evening sun on both of them and the near side of the cabin.
    g.save();g.globalCompositeOperation='soft-light';g.fillStyle=grade(g,0,0,W,0,'#ffb26a55','#ff8a6a22');g.fillRect(0,0,W,H);g.restore()
    const post=grade(g,m-w-16*D,0,m-w+14*D,0,'#8e4a4a','#fff3e4','#d89a86'),bar=(x,k)=>{g.save();g.translate(x,0);g.scale(k,1);g.fillStyle=post;g.translate(-(m-w),0);g.fillRect(m-w-11*D,head,22*D,H);g.restore()}
    g.strokeStyle='#8e4a4a';g.lineWidth=26*D;g.beginPath();g.moveTo(m-w,head+w*.4);g.quadraticCurveTo(m,head-w*.42,m+w,head+w*.4);g.stroke();g.strokeStyle='#fff0e0';g.lineWidth=17*D;g.stroke()
    bar(m-w,1);bar(m+w,-1)
    g.fillStyle=grade(g,0,sill,0,sill+p.size*.3,'#fff4e6','#e7ae96','#a55d57');g.fillRect(m-w-14*D,sill,w*2+28*D,H);g.fillStyle='#8e4a4a';g.fillRect(m-w-18*D,sill-3*D,w*2+36*D,4*D);panel(g,m-w-20*D,sill-13*D,w*2+40*D,13*D,6*D,grade(g,0,sill-13*D,0,sill,'#fffaf2','#d8a08a'))
    for(let n=-3;n<=3;n++){g.fillStyle='#8e4a4a88';g.beginPath();g.arc(m+n*w*.29,sill+12*D,2.4*D,0,7);g.fill()}
    g.restore()
    if(s.calm>.6&&!s.done&&random()<dt*2.2)spark(W/2+(random()-.5)*p.size*.1,p.y-p.size*.97,1,'heart',.6)
    const at=[.3,.62,1][s.told];if(at!==undefined&&s.up>=at){const l=s.o.rises[s.told++];mood(l[0],s.told>1?1:0);gain(l[1],l[2])}
    else if(!s.down&&!s.done&&s.told<2&&s.face!=='flustered'&&s.calm<.1)mood('flustered')
   }
  },
  // The rink: left, right, left, right, hand in hand.
  skate:{
   start(){s.push=[9,9];s.next=-1;s.v=0;s.run=0;s.wob=0},
   press(i){
    if(s.done)return
    if(i===s.next||s.next<0){s.push[i]=0;s.next=1-i;s.v=Math.min(1,s.v+.2);ui.play('step');ui.hint(s.next);const l=s.o.words[s.n];mood(l?l[0]:0,s.n>1?1:0);gain(l?.[1],l?.[2])}
    else{s.wob=1;ui.play('score');mood('wow');say('어, 어…! 반대 발이에요!','d')}
   },
   draw(dt){
    const q=quiet(),p=spots(false);for(const i of [0,1])s.push[i]+=dt/1.05;s.wob=Math.max(0,s.wob-dt*.8)
    if(s.done){s.v=1;const n=Math.floor((s.t-s.doneAt)/.95);if(s.auto!==n){s.auto=n;s.push[n%2]=0}}else s.v=Math.max(s.n?.12:0,s.v-dt*.09)
    s.run+=dt*s.v*.34*q
    room(1.12+.05*sin(s.run*3),s.run,0,1.3)
    // Spots of the mirror ball wander over the floor and the wall.
    g.save();g.globalCompositeOperation='screen';for(let n=0;n<26;n++){const x=((n*.137+s.t*.03*q+s.run*.7)%1.1-.05)*W,y=H*(.08+(n*.379%1)*.72),r=(5+n%4*3)*D;aura(g,x,y,r*2.1,r*1.3,['#ff8fd6','#8fe9ff','#fff2b0'][n%3],.2+.16*sin(s.t*2+n))}g.restore()
    const P=s.push.map(v=>v<1?sin(PI*ease(v)):0),k=(P[0]-P[1])*q,w=s.wob*sin(s.t*15)*q,bend=14+9*Math.max(...P)
    const legs=[[3+14*P[0]*q,2*P[0],36*P[0]*q],[3+14*P[1]*q,2*P[1],36*P[1]*q]],roll=k*.9
    const his={lean:3.4*k+w*5,head:-2.2*k-w*4,drop:bend,sway:16*k,leg:legs,arm:[[17+6*k+abs(w)*16,8],[19-2*k,4]]},hers={lean:3.1*k-w*2,head:-2*k,drop:bend-2,sway:15*k,leg:legs,arm:[[18+2*k,5],[19-6*k+abs(w)*9,9]]}
    const bob=sin(s.t*1.7)*s.v*.006*p.size*q,a={x:p.him+roll*8*D,y:p.y+bob,size:p.size*1.07},b={x:p.her+roll*8*D,y:p.y+bob,size:p.size}
    join(his,hers,a,b,'skater')
    for(const [x,z] of [[a.x,a],[b.x,b]])shadow(x,p.y,z.size,1.15)
    // The lights lie on the floor as streaks that pass by.
    people([['him',his,a],['her',hers,b]])
    if(s.v>.3&&!still.matches){g.save();g.globalCompositeOperation='screen';g.lineCap='round';for(let n=0;n<9;n++){const x=((n*.23-s.run*(2.2+n%3*.5))%1+1)%1*W*1.3-W*.15,y=p.y-p.size*(.1+n*.109%.8);g.strokeStyle=['#ff9fe0','#a5f0ff','#cdb2ff'][n%3];g.globalAlpha=(s.v-.3)*.34;g.lineWidth=(1+n%3)*D;g.beginPath();g.moveTo(x,y);g.lineTo(x+W*.13*s.v,y);g.stroke()}g.restore()}
   }
  },
  // The hanok: he pushes, she stands on the swing.
  swing:{
   start(){s.amp=.16;s.ph=-PI/2;s.give=0;s.miss=0},
   press(){
    if(s.done)return
    if(sin(s.ph)<-.35){s.give=1;s.amp=Math.min(1,s.amp+.19);ui.play('turn');const p=spots(false);for(let n=0;n<8;n++)spark(W*random(),H*.15+random()*H*.1,1,'petal');const l=s.o.words[s.n];mood(l[0],s.n>0?1:0);gain(l[1],l[2])}
    else{s.miss=1;ui.play('tab');say('아직이에요. 저한테 다시 돌아오면 밀어 줘요!','l')}
   },
   draw(dt){
    const q=still.matches?.35:1,p=spots(false);s.ph+=dt*2.35;s.give=Math.max(0,s.give-dt*1.5)
    const a=s.amp*q,z=sin(s.ph)*a,v=cos(s.ph)*a
    room(1.06+.05*-z,0,.012*z,.6)
    const size=p.size*(.84+.17*z),x=W*.5+p.size*.12,y=p.y-p.size*(.075+.05*a+.075*abs(z))+p.size*.05*z
    const back={lean:(1.3+3*s.give)*q+.8*sin(s.t*1.1)*q,head:(2+1.4*sin(s.t*1.1))*q,sway:10*s.give,drop:5*s.give,arm:[[3,2],[9+27*s.give,6+10*s.give]]},me={x:x-p.size*.36,y:p.y-p.size*.025,size:p.size*.98}
    shadow(me.x,me.y,me.size);g.save();g.globalAlpha=.75-.35*abs(z);shadow(x,p.y-p.size*.03,size,1.2);g.restore()
    people([['him',back,me]])
    // The seat and the two ropes she holds.
    const hers={lean:-v*1.6,head:v*1.5,drop:3*abs(v),leg:[[1.5-v*1.5,v*2.5],[1.5-v*1.5,v*2.5]]},k=size/1260,L=hand('lumi',hers,0),R=hand('lumi',hers,1),rope=[L,R].map(h=>[x+(h[0]-320)*k,y+(h[1]-1240)*k]),seat=y+size*.004,wide=size*.155
    const line=(x0,y0,x1,y1)=>{g.lineCap='round';g.strokeStyle='#6e4a2c';g.lineWidth=7*k*1.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='#d8b27c';g.lineWidth=4.6*k*1.5;g.stroke();g.strokeStyle='#8f653c';g.lineWidth=1.3*k*1.5;g.setLineDash([5*k,6*k]);g.stroke();g.setLineDash([])}
    const upX=i=>x+(i?1:-1)*p.size*.15,draw=i=>{line(upX(i),-20,rope[i][0],rope[i][1]);line(rope[i][0],rope[i][1],x+(i?1:-1)*wide*.94,seat)}
    draw(0);draw(1)
    panel(g,x-wide,seat-size*.006,wide*2,size*.026,4*k,grade(g,0,seat,0,seat+size*.022,'#c98f55','#8a5630'))
    people([['her',hers,{x,y,size}]])
    // The fists close around the ropes: the rope in front of the palm stays hidden.
    for(const i of [0,1]){g.save();g.beginPath();g.rect(0,0,W,rope[i][1]-size*.05);g.clip();line(upX(i),-20,rope[i][0],rope[i][1]);g.restore()}
    for(let n=0;n<16;n++){const u=(n*.173+s.t*(.035+n%4*.008)*q)%1,X=(n*.317%1)*W+sin(s.t*.8+n)*18*D+v*20*D,Y=u*p.y;g.save();g.translate(X,Y);g.rotate(s.t*(.6+n%3*.3)+n);g.scale(1,.55);g.fillStyle=['#ffdbe4','#ffc6d5','#fff0f3'][n%3];g.beginPath();g.ellipse(0,0,(4+n%3)*D,(2.8+n%3*.6)*D,0,0,7);g.fill();g.restore()}
    ui.now(sin(s.ph)<-.35&&!s.done)
   }
  },
  // The terrace: the last song, mixed together.
  mix:{
   start(){s.pads=[false,false,false,false];s.clock=0;s.step=0;s.hit=0},
   press(i){
    const first=!s.seen?.has(i);(s.seen??=new Set).add(i);s.pads[i]=s.done?true:!s.pads[i];ui.mark(s.pads.flatMap((v,k)=>v?[k]:[]))
    if(s.pads[i])ui.beat(i,s.step)
    if(first){const l=s.o.words[s.n];mood(l[0],s.n>1?1:0);gain(l[1],l[2])}
   },
   draw(dt){
    const q=quiet(),p=spots(true,.285),many=s.pads.filter(Boolean).length,bpm=108;s.clock+=dt*bpm/60*2
    while(s.clock>=1){s.clock--;s.step++;const n=s.step;if(s.pads[0]&&n%2===0){ui.beat(0,n>>1);s.hit=1}if(s.pads[1]&&n%4!==0)ui.beat(1,n>>1);if(s.pads[2]&&n%4===2)ui.beat(2,n>>2);if(s.pads[3]&&n%2)ui.beat(3,n>>1);if(!s.pads[0]&&n%2===0)s.hit=.4}
    s.hit=Math.max(0,s.hit-dt*3.4);const e=(.3+.7*many/4)*q,t=(s.step+s.clock)*PI/2
    room(1.3+.015*s.hit*e,.01*sin(t/4)*q,.03,2)
    g.save();g.globalCompositeOperation='screen';for(let n=0;n<4;n++){if(!s.pads[n])continue;const r=sin(s.t*.9+n*1.7)*.5,x=W*(.14+n*.24);g.save();g.translate(x,-20);g.rotate(r);g.fillStyle=grade(g,0,0,0,H*.75,['#ff5fc8','#6fd8ff','#b98aff','#ffd36b'][n]+'70',['#ff5fc8','#6fd8ff','#b98aff','#ffd36b'][n]+'00');g.beginPath();g.moveTo(-6*D,0);g.lineTo(-W*.13,H*.75);g.lineTo(W*.13,H*.75);g.lineTo(6*D,0);g.fill();g.restore()}g.restore()
    const bob=abs(sin(t/2)),his={drop:11*bob*e,lean:3.2*sin(t/2)*e,head:(4*sin(t/2+.5)+2)*e,sway:10*sin(t/2)*e,arm:[[5+9*bob*e,4],[6+4*bob*e,2]]},hers={drop:12*bob*e,lean:-3.4*sin(t/2)*e,head:(-5*sin(t/2+.4)-1)*e,sway:-11*sin(t/2)*e,arm:[[6+5*bob*e,2],[6+11*bob*e,5]]}
    people([['him',his,{x:p.him,y:p.y,size:p.size*1.04}],['her',hers,{x:p.her,y:p.y,size:p.size}]])
    // The desk: two records, a mixer and a row of lights.
    const f=floor(),y=Math.min(p.y-p.size*.575,f-p.size*.045),h=p.size*.05;shadow(W/2,y,p.size*3)
    g.fillStyle=grade(g,0,y,0,y+h,'#4a4058','#221b2e');g.fillRect(0,y,W,h);g.fillStyle='#0000002a';g.fillRect(0,y+h*.94,W,h*.08);g.fillStyle=grade(g,0,y+h,0,H,'#1a1424','#0c0912');g.fillRect(0,y+h,W,H)
    for(const d of [-1,1]){const x=W/2+d*Math.min(W*.31,p.size*.24),r=Math.min(W*.14,p.size*.105);g.save();g.translate(x,y+h*.45);g.scale(1,.2);g.fillStyle='#0b0910';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='#ffffff1f';g.lineWidth=D;for(let n=.45;n<.95;n+=.12){g.beginPath();g.arc(0,0,r*n,0,7);g.stroke()}g.rotate(s.t*3.4*q*(many?1:.2));g.fillStyle='#ffffff26';g.beginPath();g.moveTo(0,0);g.arc(0,0,r*.95,-.2,.2);g.fill();g.beginPath();g.moveTo(0,0);g.arc(0,0,r*.95,PI-.2,PI+.2);g.fill();g.fillStyle=d<0?'#ff6fb5':'#74d7ff';g.beginPath();g.arc(0,0,r*.34,0,7);g.fill();g.restore()}
    for(let n=0;n<8;n++){const v=clip(.25+e*(.5+.5*sin(t*1.3+n*1.1)));g.fillStyle=n<4?'#ff7cc0':'#7fdcff';g.globalAlpha=.35+.65*v;const bw=p.size*.008;g.fillRect(W/2+(n-3.5)*bw*1.6-bw/2,y+h*.86-h*.7*v,bw,h*.7*v);g.globalAlpha=1}
    g.fillStyle=grade(g,0,0,W,0,'#ff5fb8','#9b7bff','#55d5ff');g.globalAlpha=.5+.5*s.hit;g.fillRect(0,y+h,W,3*D);g.globalAlpha=1
    if(s.done&&random()<dt*7)spark(W*random(),H*.5,1,'star',.9)
   }
  },
  // The snowy village: a walk hand in hand while the first snow falls.
  snow:{
   start(){s.walk=0;s.flakes=Array.from({length:7},(_,n)=>({x:(n*.61803+.12)%1,y:-.1-n*.17,v:.07+n%3*.014,big:true}));s.fall=Array.from({length:70},(_,n)=>[(n*.7549)%1,(n*.5698)%1,1+n%3]);s.catch=[]},
   take(f){
    f.y=-.15-random()*.25;f.x=.1+random()*.8
    const l=s.o.words[s.n];mood(l[0],s.n>0?1:0);gain(l[1],l[2])
   },
   tap(x,y){
    if(s.done)return;let best=null,d=62*D
    for(const f of s.flakes){const q=Math.hypot(this.at(f)[0]-x,f.y*H-y);if(q<d){d=q;best=f}}
    if(best){const [X]=this.at(best);spark(X,best.y*H,8,'star',.75);this.take(best)}
   },
   at:f=>[(f.x+.03*sin(s.t*.9+f.x*9))*W],
   press(){
    if(s.done)return
    const low=s.flakes.filter(f=>f.y>.02&&f.y*H<floor()-20*D).sort((a,b)=>b.y-a.y)[0]
    if(low){spark(this.at(low)[0],low.y*H,8,'star',.75);this.take(low)}else ui.play('tab')
   },
   draw(dt){
    const q=quiet(),p=spots(true,.25);s.walk+=dt*3.3*q;const far=clip(s.t/38);room(1.22+.42*far*q,.012*sin(s.t*.21)*q,.06*far,1.6)
    const a=walk(s.walk),b=walk(s.walk+.35),his={...a,lean:a.lean+1.2,head:a.head+2.5+1.5*sin(s.t*.5)*q},hers={...b,lean:b.lean-1.4,head:b.head-3.5+1.5*sin(s.t*.6)*q}
    const snow=(near)=>{g.fillStyle='#fff';for(const f of s.fall){if((f[2]===3)!==near)continue;const y=((f[1]+s.t*(.035+.022*f[2])*(still.matches?.3:1))%1.05)*H,x=((f[0]+.02*sin(s.t*.7+f[1]*20))%1)*W;g.globalAlpha=near?.85:.6;g.beginPath();g.arc(x,y,(near?2.9:f[2]*.9)*D,0,7);g.fill()}g.globalAlpha=1}
    snow(false);people([['him',his,{x:p.him,y:p.y,size:p.size*1.04}],['her',hers,{x:p.her,y:p.y,size:p.size}]]);snow(true)
    // Their breath in the cold.
    for(const [x,y,o] of [[p.him,p.y-p.size*.925,0],[p.her,p.y-p.size*.855,1.6]]){const u=((s.t+o)%3.2)/1.5;if(u<1)aura(g,x+p.size*.012,y+p.size*.005-u*p.size*.02,p.size*(.02+.05*u),p.size*(.014+.03*u),'#ffffff',.42*sin(u*PI)*q)}
    for(const f of s.flakes){
     f.y+=f.v*dt*(still.matches?.5:1)*1.35;if(f.y*H>floor()){f.y=-.08;f.x=.08+random()*.84}
     if(s.done)continue
     const [x]=this.at(f),y=f.y*H,r=15*D;aura(g,x,y,r*2.3,r*2.3,'#ffffff',.5);g.save();g.translate(x,y);g.rotate(s.t*.5+f.x*6);g.strokeStyle='#fff';g.shadowColor='#5a78b5';g.shadowBlur=5*D;g.lineWidth=2.1*D;g.lineCap='round'
     for(let n=0;n<6;n++){g.rotate(PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(0,-r*.55);g.lineTo(r*.27,-r*.84);g.moveTo(0,-r*.55);g.lineTo(-r*.27,-r*.84);g.stroke()}g.restore()
    }
   }
  },
  // The stage: an encore for two.
  encore:{
   start(){s.used=new Set;s.beam=0;s.fx=[0,0,0]},
   press(i){
    if(s.used.has(i)){s.fx[i]=1;ui.play('paint');if(i===1)this.rain();return}
    s.used.add(i);s.fx[i]=1;ui.mark([...s.used]);if(i===1)this.rain()
    const l=s.o.words[i];mood(l[0],1);gain(l[1],l[2])
   },
   rain(){for(let n=0;n<46;n++)s.bits.push({x:W*random(),y:-random()*H*.25,vx:(random()-.5)*W*.1,vy:H*(.05+random()*.1),life:1.1+random()*.5,kind:'paper',r:(7+random()*7)*D,a:random()*6,c:['#ff8fa8','#ffd873','#9fe3ff','#fff','#c9a6ff'][n%5]})},
   draw(dt){
    const q=quiet(),p=spots(false),n=s.n,t=s.t*1.5;for(let i=0;i<3;i++)s.fx[i]=Math.max(0,s.fx[i]-dt*.45);s.beam+=((s.used.has(0)?1:0)-s.beam)*Math.min(1,dt*3)
    room(1.08+.02*sin(s.t*.4)*q,0,0,.6);g.fillStyle='rgba(10,4,8,'+(.34-.2*s.beam)+')';g.fillRect(0,0,W,H)
    g.save();g.globalCompositeOperation='screen';for(const d of [-1,1]){const x=W/2+d*W*.34,to=W/2+d*p.size*.06+sin(s.t*.6+d)*p.size*.03*q;g.fillStyle=grade(g,0,0,0,p.y,'#fff3cf'+'a0','#ffdf9f20');g.globalAlpha=.25+.55*s.beam;g.beginPath();g.moveTo(x-8*D,-10);g.lineTo(x+8*D,-10);g.lineTo(to+p.size*.27,p.y);g.lineTo(to-p.size*.27,p.y);g.fill()}g.restore()
    aura(g,W/2,p.y,p.size*.5,p.size*.075,'#ffe9b8',.3+.55*s.beam)
    // They sway together. For the encore their joined hands go up.
    const k=sin(t)*q,e=s.done?ease(clip((s.t-s.doneAt)/1.1)):0,lift=abs(k)
    const legs=[[2+3*Math.max(0,k),1,9*Math.max(0,k)],[2+3*Math.max(0,-k),1,9*Math.max(0,-k)]],his={lean:2.6*k,head:-1.6*k+2,sway:14*k,drop:4+4*lift,leg:legs,arm:[[6+5*lift+5*e,4+3*e],[13,5]]},hers={lean:2.4*k,head:-1.4*k-2.5,sway:13*k,drop:4+4*lift,leg:legs,arm:[[13,5],[5+5*lift+4*e,4+3*e]]}
    const a={x:p.him,y:p.y,size:p.size*1.05},b={x:p.her,y:p.y,size:p.size};join(his,hers,a,b,'doyun')
    shadow(a.x,p.y,a.size);shadow(b.x,p.y,b.size);people([['him',his,a],['her',hers,b]])
    if(s.fx[2]>0||s.done&&random()<dt*2)for(let i=0;i<(s.fx[2]>.94?16:1);i++)if(random()<.5)s.bits.push({x:W*random(),y:H*(.08+random()*.3),vx:0,vy:-H*.02,life:.9,kind:'star',r:(7+random()*12)*D,a:random()*3,c:['#fff6c9','#ffd3e6','#d3ecff'][i%3]})
   }
  }
 }
 const join=(his,hers,a,b,name)=>holdHands({name,pose:his,side:1,place:a},{name:'lumi',pose:hers,side:0,place:b})
 async function prepare(mine,{man,layers,faces}){
  rig??=rigStage();if(!rig)throw Error('no webgl')
  rig.clear()
  const o=mine.o,skates=o.scene==='skate',h=skates?1292:1240,paint=async mood=>{
   const c=cell(470,h),q=c.getContext('2d')
   if(skates){
    // Dark skates from her wardrobe, drawn to his size. The trousers fall over them.
    const k=1.28;for(const [x,d] of [[164,-1],[308,1]])q.drawImage(mine.feet,(320+d*65-60)*1.44,1120*1.44,120*1.44,124*1.44,x-60*k,1288-120*k,120*k,124*k)
    q.drawImage(man,0,0,470,1160,0,0,470,1160)
   }else q.drawImage(man,0,0,470,1240)
   if(mood)q.drawImage(await load(faces[mood]),470*.39574,1240*.04677,470*.21277,1240*.08548)
   return c
  }
  if(man.decode)await man.decode().catch(()=>{})
  const gap=()=>new Promise(r=>setTimeout(r,16)),gone=()=>mine.ended
  const [under,over]=layers(0);await gap();if(gone())return
  if(skates)mine.feet=layers(0,true)[0]
  const glad=layers(2)[1];await gap();if(gone())return
  const name=skates?'skater':'doyun',portrait=await paint(''),pieces=o.arms?partArms(name,portrait,o.man):[portrait];await gap();if(gone())return
  const sheer=o.hers?partArms('lumi',over):[over];await gap();if(gone())return
  const smile=o.hers?partArms('lumi',glad)[0]:glad;mine.smiles=[sheer[0],smile]
  mine.faces={}
  // Only the head of his picture changes with the mood.
  for(const m of ['warm','joy','wow','flustered','puzzled']){const c=cell(470,h),q=c.getContext('2d');q.drawImage(pieces[0],0,0);q.drawImage(await load(faces[m]),470*.39574,1240*.04677,470*.21277,1240*.08548);mine.faces[m]=c}
  mine.props=await Promise.all((o.props||[]).map(k=>load(mine.pictures[k])))
  if(gone())return
  const parts=['top','left','right'];mine.him=rig.actor(name,pieces.map((image,i)=>({image,part:i?parts[i]:'whole'})))
  mine.her=rig.actor('lumi',[{image:under,part:'legs'},...sheer.map((image,i)=>({image,part:parts[i]}))])
  mine.face='';mine.glad=0;mine.ready=true;mine.shown=0;if(o.first)mood(o.first,0)
 }
 function loop(now){
  if(!on)return
  const dt=Math.min(.05,(now-last)/1000||0);last=now;s.t+=dt;if(s.ready)s.shown+=dt
  measure();scenes[s.o.scene].draw(dt);if(s)bits(dt)
  frame=requestAnimationFrame(loop)
 }
 return {
  get running(){return on},
  get finished(){return !!s?.done},
  get ready(){return !!s?.ready},
  start(i,cast){
   stop();const o=outings[i],mine=s={o,place:cast.place,pictures:cast.pictures,t:0,n:0,bits:[],done:false,ready:false,shown:0}
   scenes[o.scene].start();on=true;last=performance.now();loop(last)
   return prepare(mine,cast).then(()=>true).catch(e=>{console.warn('outing',e);return false})
  },
  press(i){if(s?.ready)scenes[s.o.scene].press?.(i)},
  hold(v){if(s?.ready)scenes[s.o.scene].hold?.(v)},
  tap(x,y){if(s?.ready)scenes[s.o.scene].tap?.call(scenes[s.o.scene],x*D,y*D)},
  // For the checks: the climb of the cabin takes a moment instead of seconds.
  hurry(){if(s)s.hurry=.5},
  stop
 }
}
