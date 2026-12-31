import {star,scenePlace} from './sky.js'
import {stages} from './data.js'
import {portrait,feeling} from './story.js'
import {actor,stroller} from './walk.js'
// Full-page mission result. Scoring and records stay in main.js. This file only
// plays the reveal, so nothing about the outcome is on the page before its turn.
const time={judge:1050,morph:3000,glitter:1700,walk:3700,score:1500,pause:320,stamp:760,meet:2700,away:1500,notice:1250,wow:1350,feel:2700,verdict:1500,hold:1300}
const drop='<svg viewBox="0 0 24 24"><path d="M12 2.500C15.500 8 18 11.500 18 15a6 6 0 0 1-12 0c0-3.500 2.500-7 6-12.500Z"/></svg>'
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
  '<div class="date meet" hidden><div class="set"><canvas aria-hidden="true"></canvas><div class="cast"><div class="figure him"></div><div class="figure her"></div></div></div>'+
  '<div class="place"><small></small><strong></strong></div>'+
  '<div class="speech"><b class="stamp" hidden></b><b>도윤</b><p aria-live="polite"></p><div class="score"><strong><b>0</b><small> / 100점</small></strong><div class="stars">'+('<span>'+icon('star',true)+'</span>').repeat(3)+'</div></div></div></div>'+
  '<button type="button" class="skip" data-act="skip" hidden>건너뛰기</button><canvas class="dust" aria-hidden="true"></canvas>'
 const $=s=>root.querySelector(s)
 const look=$('.look'),before=$('.before'),after=$('.after'),beam=$('.beam'),flash=$('.flash')
 const stamp=$('.stamp'),tag=$('.tag'),title=$('h2'),numbers=root.querySelectorAll('.score strong b'),rows=[...root.querySelectorAll('.stars')].map(r=>[...r.children])
 const panel=$('.resultReport'),canvas=$('.dust'),g=canvas.getContext('2d'),skipper=$('.skip')
 const date=$('.date'),set=$('.set'),bg=$('.set canvas'),cast=$('.cast'),him=$('.him'),her=$('.her'),speech=$('.speech'),line=$('.speech p'),verdictStamp=$('.date .stamp')
 let scene=null,room=0,watching=false,he=null,she=null,stroll=null
 let data=null,plan=[],index=0,from=0,frame=0,last=0,dust=[],turn=0,replaying=false,lit=0
 const count=v=>numbers.forEach(n=>n.textContent=v),light=(i,on)=>rows.forEach(r=>r[i].classList.toggle('lit',on))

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
  count(0);[0,1,2].forEach(i=>light(i,false));lit=0;closeDate()
  tag.textContent='';skipper.hidden=true
 }
 // The date. The place and both people are the ones from the story.
 function closeDate(){
  date.hidden=true;scene=null;watching=false;stroll?.free();stroll=null;he?.free();she?.free();he=she=null;him.replaceChildren();her.replaceChildren();speech.classList.remove('on');line.textContent='';verdictStamp.hidden=true
  set.style.transform='';date.getAnimations({subtree:true}).forEach(a=>a.cancel())
 }
 function paintRoom(){
  if(date.hidden)return
  const d=Math.min(2,devicePixelRatio||1)
  bg.width=Math.round(innerWidth*d);bg.height=Math.round(innerHeight*d);scenePlace(bg,room);camera()
 }
 function go(to,when,dark=false){
  room=to;$('.place small').textContent=when;$('.place strong').textContent=stages[to];set.classList.toggle('dusk',dark);paintRoom()
 }
 // Watching: his face fills the free space above the words. Otherwise the whole couple.
 function camera(){
  if(he)he.near=watching
  if(!watching){set.style.transform='';return}
  // A picture beside his head comes into view with him.
  const h=him.offsetHeight,w=him.offsetWidth,sent=him.querySelector('.sent'),x=him.offsetLeft+(he?.x||0)*cast.offsetHeight+(sent?w*.17:0),y=cast.offsetTop+him.offsetTop+h*.105,W=innerWidth,H=innerHeight
  const top=speech.offsetTop,z=Math.max(1,Math.min(Math.min(top*.44,W*.5)/(h*.0855),sent?W/(w*.66):99)),fit=(v,size)=>Math.min(0,Math.max(size-z*size,v))
  set.style.transform='translate('+fit(W/2-z*x,W)+'px,'+fit(top*.58-z*y,H)+'px) scale('+z+')'
 }
 function fade(el,length=520){if(!still.matches)el.animate([{opacity:0},{opacity:1}],{duration:length,easing:'ease-out'})}
 function mood(name){
  him.querySelectorAll('[data-mood]').forEach(im=>im.classList.toggle('on',im.dataset.mood===name))
  him.querySelector('.signs')?.remove()
  if(name==='calm')return
  const s=document.createElement('div');s.className='signs '+name;s.setAttribute('aria-hidden','true')
  s.innerHTML={wow:'<b>!</b>',puzzled:'<b>?</b>',joy:icon('heart',true).repeat(3),warm:icon('heart',true),flustered:drop}[name]
  him.append(s)
 }
 async function setDate(s){
  scene=s
  him.replaceChildren(portrait(s.man).cloneNode(),...[...new Set(['calm',...s.moods])].map(m=>feeling(s.man,m)))
  her.replaceChildren(s.her)
  await Promise.all([...him.querySelectorAll('img')].map(im=>im.decode()))
  if(!still.matches){he=actor(him,him.firstChild,1);she=actor(her,s.her,-1)}
  mood('calm')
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
  // First she is alone, on her way there. Only then the two of them meet.
  walk:{
   enter(){
    title.textContent='도윤을 만나러 가는 길'
    date.hidden=false;cast.classList.add('single');him.hidden=true;her.hidden=false
    go(scene.place,scene.when);play('turn')
    for(const el of her.children)el.hidden=true
    if(still.matches){her.append(scene.walk);return}
    stroll=stroller(her,scene.walk,time.walk,scene.skates);stroll.tick(performance.now())
    date.animate([{opacity:0},{opacity:1}],{duration:460,easing:'ease-out'})
    bg.animate([{transform:'none'},{transform:'scale(1.09)'}],{duration:time.walk+400,easing:'linear'})
   },
   leave(){
    stroll?.free();stroll=null;scene.walk.remove()
    for(const el of her.children)el.hidden=false
   }
  },
  meet:{enter(){
   title.textContent='도윤을 만나러 왔어요'
   const came=!date.hidden
   date.hidden=false;cast.classList.toggle('single',!!scene.apart);him.hidden=!!scene.apart;her.hidden=false
   go(scene.place,scene.when);play('turn')
   if(still.matches)return
   bg.getAnimations().forEach(a=>a.cancel())
   if(came)fade(cast,520)
   else date.animate([{opacity:0},{opacity:1}],{duration:460,easing:'ease-out'})
   // She is already there when the place comes into view, and comes a little closer to him.
   bg.animate([{transform:came?'scale(1.09)':'scale(1.12) translate(-3%,1%)'},{transform:'none'}],{duration:3600,easing:'cubic-bezier(.3,.1,.3,1)'})
   her.animate([{opacity:0},{opacity:1}],{duration:420,delay:120,fill:'backwards'})
   if(scene.apart){she.place({y:-.012,s:.95});she.approach({},2000,100);return}
   she.place({x:.075,y:-.006,s:.98});she.approach({},1500,250)
   he.approach({x:.035},1100,700)
  }},
  away:{enter(){
   him.hidden=false;her.hidden=true;she?.settle();go(scene.apart.place,scene.apart.when,scene.apart.dark);fade(set);play('turn')
   if(scene.apart.photo){const box=document.createElement('div'),im=new Image();box.className='sent';im.src=data.after;im.alt='';box.append(im);him.append(box)}
  }},
  notice:{enter(){he?.settle();she?.settle();watching=true;camera()}},
  wow:{enter(){mood('wow');he?.react('wow');play('pop')}},
  feel:{enter(){
   mood(scene.moods.at(-1));he?.react(scene.moods.at(-1));line.textContent=scene.line;speech.classList.add('on');play(data.pass?'paint':'tab')
  }},
  score:{
   enter(){title.textContent='점수 공개'},
   draw(p){
    count(Math.round(data.points*(1-(1-p)**3)))
    const n=Math.min(data.stars,Math.floor(p*3.6))
    for(;lit<n;lit++){light(lit,true);play('tab')}
   },
   leave(){count(data.points);[0,1,2].forEach(i=>light(i,i<data.stars))}
  },
  pause:{},
  stamp:{enter(){
   verdict();play(data.pass?'goal':'score');celebrate()
   if(scene){
    watching=false;camera()
    if(scene.face)she?she.dress(scene.face):her.replaceChildren(scene.face)
    if(he&&!scene.apart){
     // Close together when it went well, half a step apart when it did not.
     he.approach({x:data.pass?.06:.015},900);she.approach({x:data.pass?-.045:.02},900)
     he.react(scene.moods.at(-1));she.react(data.pass?'joy':'sad')
    }
    return
   }
   if(!still.matches)look.animate([{transform:'none'},{transform:'none',offset:.42},{transform:'translate(-.7%,.5%) rotate(-.5deg)',offset:.52},{transform:'translate(.5%,-.3%) rotate(.3deg)',offset:.72},{transform:'none'}],{duration:620})
  }},
  final:{enter(){finish()}}
 }
 function verdict(){
  root.classList.add(data.pass?'win':'lose')
  title.textContent=data.title;stamp.textContent=data.pass?'성공':'실패';stamp.hidden=false
  verdictStamp.textContent=stamp.textContent;verdictStamp.hidden=false
 }
 function finish(calm=false){
  const old=look.getBoundingClientRect()
  if(calm||replaying)root.classList.add('calm')
  replaying=false;title.textContent=data.title
  skipper.hidden=true
  panel.innerHTML=report(data)
  for(const im of panel.querySelectorAll('[data-shot]'))im.src=data[im.dataset.shot]
  panel.hidden=false;stage('final');root.scrollTop=0
  const now=look.getBoundingClientRect()
  if(!calm&&!still.matches&&now.width)look.animate([{transformOrigin:'0 0',transform:'translate('+(old.x-now.x)+'px,'+(old.y-now.y)+'px) scale('+old.width/now.width+')'},{transformOrigin:'0 0',transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.75,.25,1)'})
  title.focus({preventScroll:true})
  if(!date.hidden){
   const old=scene
   if(calm||still.matches)closeDate()
   else date.animate([{opacity:1},{opacity:0}],{duration:460,easing:'ease-in',fill:'forwards'}).finished.then(()=>{if(scene===old)closeDate()},()=>{})
  }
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
  if(!date.hidden){he?.tick(now);stroll?stroll.tick(now):her.hidden||she?.tick(now)}
  drawDust(dt)
  frame=root.dataset.step!=='final'||dust.length?requestAnimationFrame(loop):0
 }
 function run(names){
  plan=names;index=0;from=last=performance.now();turn=0
  skipper.hidden=false
  enter();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)
 }
 const morphing=()=>['morph',still.matches?700:data.same?time.glitter:time.morph]
 // A tap moves on by one beat. Only the button leaves out the date.
 root.addEventListener('click',e=>{if(e.target.closest('.skip')||!scene)api.skip();else api.next()})
 window.addEventListener('resize',()=>{if(!root.hidden){size();paintRoom()}})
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
  async show(next,done=false,meeting=null){
   before.src=next.before;after.src=next.after
   await Promise.all([before.decode(),after.decode()])
   if(root.hidden)return
   if(meeting)try{await setDate(meeting)}catch(e){console.error(e);scene=null}
   if(root.hidden)return
   data=next
   if(done){
    steps.morph.leave();steps.score.leave();verdict();finish(true);return
   }
   if(scene){
    const s=scene
    run([['judge',time.judge],morphing(),...s.walk?[['walk',still.matches?1100:time.walk]]:[],['meet',s.apart?1900:time.meet],...s.apart?[['away',time.away]]:[],['notice',time.notice],...s.moods.length>1?[['wow',time.wow]]:[],['feel',time.feel],['stamp',time.verdict],['score',still.matches?400:time.score],['pause',time.hold],['final',0]])
    return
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
  next(){
   const now=performance.now()
   if(!data||!plan[index]||plan[index][0]==='final'||now-from<260)return
   from=Math.min(from,now-plan[index][1])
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
