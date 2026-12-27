import {star} from './sky.js'
// Full-page mission result. Scoring and records stay in main.js. This file only
// plays the reveal, so nothing about the outcome is on the page before its turn.
const time={judge:1050,morph:3000,glitter:1700,score:1500,pause:320,stamp:760}
const still=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=v=>Math.min(1,Math.max(0,v))
const smooth=v=>v*v*(3-2*v)
const glitter=['#fffdf4','#f7dfae','#edbfc4','#ffffff']
const petals=['#a33a55','#e3a4ae','#f1d3a2','#fff6ea','#c9667c']

export function resultPage(root,{icon,play,report,settled}){
 root.innerHTML='<div class="resultBody"><div class="resultShow">'+
  '<div class="resultHead"><small></small><h2 role="status" tabindex="-1"></h2></div>'+
  '<div class="look"><div class="shots"><img class="before" alt=""><img class="after" alt=""><i class="beam"></i><i class="flash"></i></div><span class="tag"></span><b class="stamp" hidden></b></div>'+
  '<div class="score"><strong><b>0</b><small> / 100점</small></strong><div class="stars">'+('<span>'+icon('star',true)+'</span>').repeat(3)+'</div></div>'+
  '</div><div class="resultReport" hidden></div></div>'+
  '<button type="button" class="skip" data-act="skip" hidden>건너뛰기</button><canvas aria-hidden="true"></canvas>'
 const $=s=>root.querySelector(s)
 const look=$('.look'),before=$('.before'),after=$('.after'),beam=$('.beam'),flash=$('.flash')
 const stamp=$('.stamp'),tag=$('.tag'),title=$('h2'),number=$('.score b'),stars=[...root.querySelectorAll('.score .stars span')]
 const panel=$('.resultReport'),canvas=$('canvas'),g=canvas.getContext('2d'),skipper=$('.skip')
 let data=null,plan=[],index=0,from=0,frame=0,last=0,dust=[],turn=0,replaying=false,lit=0

 function stage(name){root.dataset.step=name}
 function size(){
  const d=Math.min(1.5,devicePixelRatio||1)
  canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d)
  g.setTransform(d,0,0,d,0,0)
 }
 function blank(){
  cancelAnimationFrame(frame);frame=0;dust=[];g.clearRect(0,0,innerWidth,innerHeight)
  root.classList.remove('calm','win','lose');replaying=false
  panel.hidden=true;panel.replaceChildren();stamp.hidden=true;stamp.textContent=''
  look.dataset.view='';flash.style.opacity=0;beam.style.opacity=0
  before.style.transform=after.style.transform=''
  number.textContent='0';stars.forEach(s=>s.classList.remove('lit'));lit=0
  tag.textContent='';skipper.hidden=true
 }
 function cover(p){
  // p = 0 shows the first outfit, p = 1 the submitted one.
  if(still.matches){after.style.clipPath='none';after.style.opacity=p;return}
  after.style.opacity=1
  after.style.clipPath=p>=1?'none':'inset(0 0 '+(100-100*p)+'% 0)'
 }
 function spark(x,y,big=1){
  dust.push({kind:'star',x,y,vx:(Math.random()-.5)*110,vy:25+Math.random()*115,r:(4+Math.random()*11)*big,a:Math.random()*6,va:(Math.random()-.5)*5,t:0,life:.55+Math.random()*.7,color:glitter[Math.floor(Math.random()*4)]})
 }
 function celebrate(){
  if(still.matches)return
  const n=data.pass?Math.min(120,50+innerWidth/14):16
  for(let i=0;i<n;i++)dust.push(data.pass?
   {kind:'petal',x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.55,vx:(Math.random()-.5)*70,vy:150+Math.random()*170,r:5+Math.random()*7,a:Math.random()*6,va:(Math.random()-.5)*6,t:0,life:5,color:petals[i%5]}:
   {kind:'mote',x:Math.random()*innerWidth,y:innerHeight*(.1+.6*Math.random()),vx:(Math.random()-.5)*14,vy:16+Math.random()*16,r:2+Math.random()*3,a:0,va:0,t:0,life:2.2+Math.random(),color:'#b99c90'})
 }
 function drawDust(dt){
  g.clearRect(0,0,innerWidth,innerHeight)
  for(const d of dust){
   d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt
   const f=d.t/d.life
   if(f>=1)continue
   if(d.kind==='star'){
    g.globalAlpha=Math.sin(Math.PI*f);star(g,d.x,d.y,d.r,d.a,d.color,4,.2)
   }else if(d.kind==='petal'){
    g.globalAlpha=clamp((1-f)*4)
    g.save();g.translate(d.x+Math.sin(d.t*2.4+d.a)*12,d.y);g.rotate(d.a);g.scale(1,.45+.55*Math.abs(Math.cos(d.a*1.3)))
    g.fillStyle=d.color;g.beginPath();g.ellipse(0,0,d.r,d.r*.62,0,0,7);g.fill();g.restore()
   }else{
    g.globalAlpha=Math.sin(Math.PI*f)*.5;g.fillStyle=d.color;g.beginPath();g.arc(d.x,d.y,d.r,0,7);g.fill()
   }
  }
  g.globalAlpha=1
  dust=dust.filter(d=>d.t<d.life&&d.y<innerHeight+30)
 }
 const steps={
  judge:{enter(){title.textContent='코디 심사 중…';tag.textContent=data.same?'내 코디':'비포';cover(data.same?1:0)}},
  morph:{
   enter(){title.textContent=data.same?'반짝반짝 ✦':'샤라락, 변신!';play('roll')},
   draw(p,dt){
    if(still.matches){cover(data.same?1:smooth(p));return}
    const r=look.getBoundingClientRect(),end=clamp((p-.84)/.16)
    if(data.same){
     cover(1);turn+=dt*34
     for(;turn>1;turn--)spark(r.x+r.width*(.1+.8*Math.random()),r.y+r.height*(.06+.8*Math.random()),1.1)
    }else{
     const sweep=smooth(clamp((p-.14)/.68)),early=clamp(p/.14)
     before.style.transform=p<.14?'translateX('+Math.sin(p*230)*.45*early+'%)':''
     cover(sweep)
     beam.style.top=sweep*100+'%'
     beam.style.opacity=Math.min(early,clamp((.86-p)/.05))
     if(p>.12&&p<.84){
      turn+=dt*78
      for(;turn>1;turn--)spark(r.x+r.width*Math.random(),r.y+r.height*sweep+(Math.random()-.5)*18)
     }
    }
    flash.style.opacity=Math.sin(Math.PI*end)*.86
    after.style.transform=end>0&&end<1?'scale('+(1+.034*Math.sin(Math.PI*end))+')':''
    if(!data.same)tag.textContent=p>.5?'애프터':'비포'
   },
   leave(){cover(1);flash.style.opacity=beam.style.opacity=0;before.style.transform=after.style.transform='';if(!data.same)tag.textContent='애프터'}
  },
  score:{
   enter(){title.textContent='점수 공개'},
   draw(p){
    number.textContent=Math.round(data.points*(1-(1-p)**3))
    const n=Math.min(data.stars,Math.floor(p*3.6))
    for(;lit<n;lit++){stars[lit].classList.add('lit');play('tab')}
   },
   leave(){number.textContent=data.points;stars.forEach((s,i)=>s.classList.toggle('lit',i<data.stars))}
  },
  pause:{},
  stamp:{enter(){
   verdict();play(data.pass?'goal':'score');celebrate()
   if(!still.matches)look.animate([{transform:'none'},{transform:'none',offset:.42},{transform:'translate(-.7%,.5%) rotate(-.5deg)',offset:.52},{transform:'translate(.5%,-.3%) rotate(.3deg)',offset:.72},{transform:'none'}],{duration:620})
  }},
  final:{enter(){finish()}}
 }
 function verdict(){
  root.classList.add(data.pass?'win':'lose')
  title.textContent=data.title;stamp.textContent=data.pass?'성공':'실패';stamp.hidden=false
 }
 function finish(calm=false){
  const old=look.getBoundingClientRect()
  if(calm||replaying)root.classList.add('calm')
  replaying=false
  skipper.hidden=true
  panel.innerHTML=report(data)
  for(const im of panel.querySelectorAll('[data-shot]'))im.src=data[im.dataset.shot]
  panel.hidden=false;stage('final');root.scrollTop=0
  const now=look.getBoundingClientRect()
  if(!calm&&!still.matches&&now.width)look.animate([{transformOrigin:'0 0',transform:'translate('+(old.x-now.x)+'px,'+(old.y-now.y)+'px) scale('+old.width/now.width+')'},{transformOrigin:'0 0',transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.75,.25,1)'})
  title.focus({preventScroll:true})
  settled(data)
 }
 function enter(){
  const [name]=plan[index]
  stage(name);steps[name].enter?.()
 }
 function loop(now){
  const dt=Math.min(.05,Math.max(0,now-last)*.001);last=now
  while(plan[index]&&plan[index][0]!=='final'){
   const [name,length]=plan[index],p=clamp((now-from)/length)
   steps[name].draw?.(p,dt)
   if(p<1)break
   steps[name].leave?.()
   from+=length;index++;enter()
  }
  drawDust(dt)
  frame=root.dataset.step!=='final'||dust.length?requestAnimationFrame(loop):0
 }
 function run(names){
  plan=names;index=0;from=last=performance.now();turn=0
  skipper.hidden=false
  enter();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)
 }
 const morphing=()=>['morph',still.matches?700:data.same?time.glitter:time.morph]
 root.addEventListener('click',()=>api.skip())
 window.addEventListener('resize',()=>{if(!root.hidden)size()})
 const api={
  get open(){return !root.hidden},
  get settled(){return !root.hidden&&root.dataset.step==='final'},
  get data(){return data},
  wait(label){
   data=null;blank();root.hidden=false;size();root.scrollTop=0
   before.removeAttribute('src');after.removeAttribute('src')
   $('.resultHead small').textContent=label;title.textContent='코디 심사 중…'
   stage('wait');title.focus({preventScroll:true})
  },
  // Both pictures are decoded before the first frame of the transformation.
  async show(next,done=false){
   before.src=next.before;after.src=next.after
   await Promise.all([before.decode(),after.decode()])
   if(root.hidden)return
   data=next
   if(done){
    steps.morph.leave();steps.score.leave();verdict();finish(true);return
   }
   run([['judge',time.judge],morphing(),['score',still.matches?400:time.score],['pause',time.pause],['stamp',time.stamp],['final',0]])
  },
  skip(){
   if(!data||root.hidden||root.dataset.step==='final')return
   const loud=!replaying&&stamp.hidden
   steps.morph.leave();steps.score.leave();verdict()
   index=plan.length-1
   dust=[]
   if(loud){play(data.pass?'goal':'score');celebrate()}
   finish()
  },
  replay(){
   if(!api.settled)return
   const old=data
   blank();data=old;replaying=true
   run([['judge',350],morphing(),['score',1],['pause',1],['recall',1],['final',0]])
  },
  compare(side){
   look.dataset.view=side?'':'before'
   tag.textContent=side?'애프터':'비포'
   panel.querySelectorAll('.compare [aria-pressed]').forEach((b,i)=>b.setAttribute('aria-pressed',i===side))
  },
  hide(){blank();root.hidden=true;data=null}
 }
 steps.recall={enter:verdict}
 return api
}
