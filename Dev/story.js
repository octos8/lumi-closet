import {people,intro,chapters,following,askSlot,outfitLove} from './tale.js'
import {missions} from './missions.js'
import {stages} from './data.js'
import {scenePlace} from './sky.js'
import {stand} from './walk.js'
import {poses,printPhoto,preview} from './snap.js'
import {outing} from './outing.js'
import {outings} from './outings.js'
import {beat} from './audio.js'
// Plays one chapter: messages first, then the couple in person. It never touches scores. Answers are handed to main.js.
const still=matchMedia('(prefers-reduced-motion:reduce)')
const art=new Map()
let sources=null
export const portrait=k=>{
 sources??=JSON.parse(document.getElementById('partner').textContent)
 if(!art.has(k)){
  const img=new Image();img.src=sources[k];img.alt=''
  art.set(k,img)
 }
 return art.get(k)
}
// The same portrait with another expression, cut to the face.
let feelings=null
export const feeling=(k,mood)=>{
 feelings??=JSON.parse(document.getElementById('reactions').textContent)
 const img=new Image();img.src=feelings[k][mood];img.alt='';img.dataset.mood=mood
 return img
}
const signals='<svg viewBox="0 0 66 14" fill="currentColor"><rect x="0" y="8.500" width="3" height="4.500" rx=".9"/><rect x="4.700" y="6" width="3" height="7" rx=".9"/><rect x="9.400" y="3.500" width="3" height="9.500" rx=".9"/><rect x="14.100" y="1" width="3" height="12" rx=".9"/><path d="M29.500 2.200c2.900 0 5.600 1.100 7.600 3l-1.500 1.600a8.800 8.800 0 0 0-12.200 0l-1.500-1.600c2-1.900 4.700-3 7.600-3Zm0 4c1.800 0 3.500.7 4.700 1.900l-1.600 1.600a4.500 4.500 0 0 0-6.200 0l-1.600-1.600a6.700 6.700 0 0 1 4.700-1.900Zm0 3.900c.8 0 1.500.3 2 .8l-2 2.100-2-2.100c.5-.5 1.200-.8 2-.8Z"/><rect x="42.600" y="1.600" width="19.800" height="10.800" rx="3.200" fill="none" stroke="currentColor" stroke-opacity=".4"/><rect x="44.200" y="3.200" width="15" height="7.600" rx="1.900"/><path d="M63.700 5.200v3.600c.8-.3 1.300-1 1.300-1.800s-.5-1.500-1.300-1.800Z" opacity=".45"/></svg>'
export function storyPage(root,{icon,play,love,picks,choose,keep,pictures}){
 const heart='<span class="love" role="img">'+icon('heart')+'<b></b><em aria-hidden="true"></em></span>'
 root.innerHTML='<div class="talk"><div class="phone"><i class="key a"></i><i class="key b"></i><i class="key c"></i><i class="key d"></i><div class="screen"><div class="status" aria-hidden="true"><b></b><i class="island"></i><span>'+signals+'</span></div><div class="caller"><i class="back" aria-hidden="true">'+icon('left')+'</i><span class="face"></span><div><strong></strong><small></small></div>'+heart+'</div>'+
  '<div class="log" role="log" aria-live="polite" tabindex="0"></div><div class="reply"><button type="button" class="primary" data-story="next"></button><div class="options" role="group" aria-label="답장 고르기"></div></div><i class="homeBar" aria-hidden="true"></i></div></div></div>'+
  '<div class="meet"><canvas aria-hidden="true"></canvas><canvas class="outing" aria-hidden="true"></canvas><div class="cast"><div class="figure him"></div><div class="figure her"></div></div><div class="finder" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div><div class="flashlight" aria-hidden="true"></div><div class="print"></div><div class="place"><small></small><strong></strong>'+heart+'</div>'+
  '<div class="speech"><b></b><p aria-live="polite" tabindex="-1"></p><div class="snapTools"><button type="button" data-snap="again">'+icon('camera')+'다시 찍기</button><button type="button" data-snap="keep">'+icon('download')+'사진 저장</button></div><button type="button" class="primary" data-story="next"></button><div class="options" role="group" aria-label="대답 고르기"></div><div class="playTools"><span class="playDots" role="progressbar" aria-label="진행" aria-valuemin="0"></span><div class="playKeys" role="group" aria-label="함께 하기"></div></div></div></div>'+
  '<button type="button" class="leave" data-story="skip">건너뛰기</button>'
 const $=s=>root.querySelector(s)
 const log=$('.log'),speech=$('.speech'),line=$('.speech p'),him=$('.him'),her=$('.her'),bg=$('canvas')
 const chatButton=$('.reply button'),sceneButton=$('.speech>button')
 let steps=[],at=-1,timer=0,done=null,place=-1,info=null,asking=null,shot=null,held=false
 // The part of a date in which they do something together.
 const keys=$('.playKeys'),dots=$('.playDots')
 const out=outing($('.outing'),{
  floor:()=>speech.getBoundingClientRect().top-(innerHeight<626?4:14),top:()=>innerWidth>innerHeight*1.1?10:$('.place').getBoundingClientRect().bottom+10,play,beat,
  say(words,who){root.dataset.speaker=who;$('.speech b').textContent=people[who]||'';line.textContent=words},
  progress(n,all){dots.setAttribute('aria-valuemax',all);dots.setAttribute('aria-valuenow',n);dots.replaceChildren(...Array.from({length:all},(_,k)=>{const i=document.createElement('i');i.classList.toggle('on',k<n);return i}))},
  mark(list){[...keys.children].forEach((b,k)=>{b.classList.toggle('on',list.includes(k));b.setAttribute('aria-pressed',list.includes(k))})},
  off(k){keys.children[k].disabled=true;if(!root.contains(document.activeElement)||document.activeElement===document.body)keys.querySelector('button:not(:disabled)')?.focus({preventScroll:true,focusVisible:false})},
  hint(k){[...keys.children].forEach((b,n)=>b.classList.toggle('next',n===k))},
  now(on){keys.firstChild?.classList.toggle('next',on)},
  finish(){
   root.dataset.play='done';label(sceneButton,at===steps.length-1?info.end:steps[at+1]?.kind==='chat'?'문자 보기':'다음');sceneButton.classList.remove('quiet')
   sceneButton.focus({preventScroll:true,focusVisible:false})
  }
 })
 function endPlay(){if(root.dataset.play){out.stop();delete root.dataset.play;[$('.place small').textContent,$('.place strong').textContent]=info.spot}}
 function startPlay(s){
  const o=outings[info.i],own=info;typing(false);snapStage('')
  info.spot=[$('.place small').textContent,$('.place strong').textContent]
  $('.place small').textContent=o.title;$('.place strong').textContent=stages[missions[info.i].stage]
  root.dataset.play='on'
  keys.replaceChildren(...o.controls.map((t,k)=>{
   const b=document.createElement('button'),n=document.createElement('span');b.type='button';b.dataset.do=k;n.textContent=t
   if(o.icons){const im=new Image();im.src=pictures[o.icons[k]];im.alt='';b.append(im)}
   b.append(n);return b
  }))
  keys.style.setProperty('--n',o.controls.length)
  dots.replaceChildren(...Array.from({length:o.steps},()=>document.createElement('i')));dots.setAttribute('aria-valuemax',o.steps);dots.setAttribute('aria-valuenow',0);root.dataset.speaker=o.open[0];$('.speech b').textContent=people[o.open[0]];line.textContent=o.open[1];speech.classList.remove('closing')
  const tip=document.createElement('small');tip.className='playHelp';tip.textContent=o.help;dots.before(tip);root.querySelectorAll('.playHelp').forEach(e=>{if(e!==tip)e.remove()})
  out.start(info.i,{place:missions[info.i].stage,man:portrait(o.man),layers:info.layers,faces:(feelings??=JSON.parse(document.getElementById('reactions').textContent))[o.man],pictures}).then(ok=>{
   if(info!==own||steps[at]!==s)return
   if(!ok){endPlay();advance()}
  })
  if(root.contains(document.activeElement)||document.activeElement===document.body)keys.firstChild.focus({preventScroll:true,focusVisible:false})
  play('tab')
 }
 // They change places in a soft cut.
 function pair(his,hers){
  stand(him,his);stand(her,hers)
  if(!still.matches)for(const f of [him,her])f.animate([{opacity:.2},{opacity:1}],{duration:320,easing:'ease-out'})
 }
 function clear(){stand(him);stand(her);him.replaceChildren();her.replaceChildren()}
 const label=(b,t)=>{b.innerHTML='<span></span>'+icon('right');b.firstChild.textContent=t}
 function face(who){
  const f=$('.face');f.replaceChildren();f.className='face '+who
  if(who==='d')f.append(portrait(0).cloneNode());else f.textContent=people[who][0]
 }
 // The affection next to his name. gain is shown for a moment.
 function hearts(gain=0){
  const n=love()
  for(const el of root.querySelectorAll('.love')){
   el.hidden=info.friend!=='d'&&!!el.closest('.talk')
   el.setAttribute('aria-label','호감도 '+n);el.querySelector('b').textContent='호감도 '+n
   const up=el.querySelector('em');up.textContent=gain>0?'+'+gain:''
   if(gain>0&&!still.matches){
    up.animate([{opacity:0,transform:'translateY(.5rem)'},{opacity:1,transform:'none',offset:.2},{opacity:1,transform:'none',offset:.75},{opacity:0,transform:'translateY(-.5rem)'}],{duration:1700,fill:'forwards'})
    el.querySelector('svg').animate([{transform:'none'},{transform:'scale(1.45)'},{transform:'none'}],{duration:520,easing:'ease-out'})
   }
  }
 }
 // The top of a conversation shows who it is with, so the first messages do not sit under an empty screen.
 function talkTo(who,when){
  const head=document.createElement('div'),f=document.createElement('span'),b=document.createElement('b'),t=document.createElement('small')
  head.className='chatTop';head.setAttribute('aria-hidden','true');f.className='face '+who
  if(who==='d')f.append(portrait(0).cloneNode());else f.textContent=people[who][0]
  b.textContent=people[who];t.textContent=when;head.append(f,b,t);log.append(head)
 }
 function note(words){
  const n=document.createElement('div');n.className='chatNote';n.textContent=words;log.append(n)
 }
 function ask(s){
  const part=s.kind,slot=s.snap?-1:askSlot(info.i,part),box=root.querySelector(part==='chat'?'.reply .options':'.speech .options')
  asking={part,slot,snap:s.snap,options:s.line[1],from:love()}
  root.dataset.asking=part
  box.replaceChildren(...asking.options.map(([,say],k)=>{
   const b=document.createElement('button');b.type='button';b.dataset.pick=k
   const t=document.createElement('span');t.textContent=say;b.append(t)
   if(slot>=0&&picks()[slot]===k){const m=document.createElement('small');m.textContent='지난번 답';b.append(m)}
   return b
  }))
  log.scrollTop=log.scrollHeight
  if(root.contains(document.activeElement)||document.activeElement===document.body)box.firstChild.focus({preventScroll:true,focusVisible:false})
 }
 function answer(k){
  const a=asking,o=a?.options[k]
  if(!o)return
  asking=null;delete root.dataset.asking
  if(a.snap){play('tap');take(poses[k]);return}
  choose(a.slot,k)
  // In person she has just said it by choosing, so he reacts at once.
  steps.splice(at+1,0,...(a.part==='chat'?[['l',o[1]],o[2]]:[o[2]]).map(line=>({kind:a.part,line})))
  play('tap');advance()
  const b=a.part==='chat'?chatButton:sceneButton;b.focus({preventScroll:true,focusVisible:false})
  hearts(love()-a.from)
 }
 // The picture together: choose a pose, count down, flash, and the print slides in.
 function expressHim(name){
  if(!him.querySelector('img'))return
  if(!him.querySelector('[data-mood]'))him.append(...[...new Set(poses.map(p=>p.his))].map(m=>feeling(info.man,m)))
  him.querySelectorAll('[data-mood]').forEach(im=>im.classList.toggle('on',im.dataset.mood===name))
 }
 function snapStage(on){
  if(on)root.dataset.snap=on;else delete root.dataset.snap
  if(on!=='done')$('.print').replaceChildren()
  if(!on)fitCast(false)
 }
 function ready(){
  snapStage('ready');shot=null
  root.dataset.speaker='';$('.speech b').textContent='사진 찍기';line.textContent='어떤 포즈로 찍을까요?';speech.classList.remove('closing')
  pair({x:.05},{x:-.05})
  ask({kind:'scene',snap:true,line:['ask',poses.map(p=>[0,p.name])]})
  expressHim('');samples();fitCast(true)
 }
 // Small pictures of the poses for their buttons, one after another so the page keeps moving.
 async function samples(){
  const spots=[...speech.querySelectorAll('[data-pick]')].map(b=>{const i=document.createElement('i');i.className='sample';b.prepend(i);return i})
  if(info.samples){spots.forEach((s,k)=>s.append(info.samples[k]));return}
  const own=info,made=[]
  for(const [k,pose] of poses.entries()){
   await pause(k?30:260)
   const man=him.querySelector('img'),mood=him.querySelector('[data-mood='+pose.his+']')
   await Promise.all([man,mood].map(i=>i?.decode().catch(()=>{})))
   if(root.hidden||info!==own||root.dataset.snap!=='ready'||!spots[k].isConnected)return
   try{made.push(preview({place,man,face:mood,lumi:info.pose(pose.her),pose}))}catch(e){console.error(e);return}
   spots[k].append(made[k])
  }
  own.samples=made
 }
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 async function take(pose){
  const now=shot={pose},gone=()=>shot!==now||root.hidden,count=$('.finder b')
  snapStage('count');line.textContent='여기 보세요!'
  if(document.activeElement===document.body||root.contains(document.activeElement))line.focus({preventScroll:true})
  // The first number is on screen before the new expression is drawn.
  for(const n of [3,2,1]){
   count.textContent=n;play('tab')
   if(!still.matches)count.animate([{opacity:0,transform:'scale(1.7)'},{opacity:1,transform:'none',offset:.3},{opacity:1,transform:'none',offset:.75},{opacity:0,transform:'scale(.85)'}],{duration:760,fill:'forwards'})
   if(n===3){
    await pause(60);if(gone())return
    try{now.lumi=info.pose(pose.her)}catch(e){console.error(e);now.lumi=info.lumi}
   }
   if(n===2){
    expressHim(pose.his)
    her.replaceChildren(now.lumi);pair(...pose.hold)
   }
   await pause(still.matches?420:760)
   if(gone())return
  }
  count.textContent='';play('shutter')
  if(!still.matches)$('.flashlight').animate([{opacity:0},{opacity:1,offset:.12},{opacity:0}],{duration:900,easing:'ease-out'})
  const man=him.querySelector('img'),face=him.querySelector('[data-mood].on')
  await Promise.all([face?.decode().catch(()=>{}),document.fonts.load('700 46px P','루미')])
  if(gone())return
  const c=now.print=printPhoto({place,man,face,lumi:now.lumi,pose,title:stages[place]})
  c.setAttribute('role','img');c.setAttribute('aria-label',stages[place]+'에서 루미와 도윤이 함께 찍은 사진')
  snapStage('done');$('.print').replaceChildren(c);root.dataset.speaker='d'
  $('.speech b').textContent=people.d;line.textContent=pose.say;label(sceneButton,at===steps.length-1?info.end:'다음');sceneButton.classList.add('quiet');saved(false);fitPrint()
  if(!still.matches)c.animate([{opacity:0,transform:'translateY(18%) rotate(5deg) scale(.86)',filter:'brightness(1.9) saturate(.15)'},{opacity:1,transform:'rotate(-2deg)',filter:'brightness(1.5) saturate(.35)',offset:.35},{opacity:1,transform:'rotate(-2deg)',filter:'none'}],{duration:1500,easing:'ease-out'})
  sceneButton.focus({preventScroll:true,focusVisible:false})
 }
 function saved(on){
  const b=$('.snapTools [data-snap=keep]');b.classList.toggle('kept',on);b.innerHTML=icon(on?'check':'download')+(on?'저장했어요':'사진 저장')
 }
 // The pose buttons are tall, so the two stand above them, a little smaller where there is no room.
 function fitCast(on){
  const meet=$('.meet');meet.style.removeProperty('--ground');meet.style.removeProperty('--fig')
  if(!on)return
  const box=$('.cast'),low=box.getBoundingClientRect().bottom,floor=Math.min(low,speech.getBoundingClientRect().top-16),tall=box.offsetHeight
  const top=innerWidth>innerHeight*1.1?6:$('.place').getBoundingClientRect().bottom+8
  meet.style.setProperty('--ground',innerHeight-floor+'px');meet.style.setProperty('--fig',Math.min(tall,(floor-top)/1.08)+'px')
 }
 // The print takes the free space above the words.
 function fitPrint(){
  const box=$('.print'),c=box.firstChild
  if(!c)return
  const top=innerWidth>innerHeight*1.1?18:$('.place').getBoundingClientRect().bottom+16,room=speech.getBoundingClientRect().top-top-22
  const h=Math.min(room,(innerWidth-56)/.8065,820)
  box.style.top=top+(room-h)/2+'px';c.style.height=h+'px'
 }
 function bubble([who,words,sender]){
  const b=document.createElement('div')
  if(who==='photo'){
   b.className='bubbleRow '+(sender==='l'?'out':'in')+' snapshot'
   const im=new Image();im.src=info.photo;im.alt=words;b.append(im)
  }else{
   b.className='bubbleRow '+(who==='l'?'out':'in')
   const p=document.createElement('p');p.textContent=words
   const name=document.createElement('span');name.className='hear';name.textContent=people[who]+': '
   p.prepend(name);b.append(p)
  }
  log.append(b)
  log.scrollTo({top:log.scrollHeight,behavior:still.matches?'auto':'smooth'})
  play('tab')
 }
 function typing(on){
  log.querySelector('.typing')?.remove()
  if(!on)return
  const t=document.createElement('div');t.className='bubbleRow in typing';t.setAttribute('aria-hidden','true');t.innerHTML='<p><i></i><i></i><i></i></p>'
  log.append(t);log.scrollTop=log.scrollHeight
 }
 // A pause that suits the length of the message, so the conversation can simply be read.
 function pace(){
  clearTimeout(timer)
  const next=steps[at+1]
  if(steps[at]?.kind!=='chat'||next?.kind!=='chat')return
  const wait=700+Math.min(1500,(steps[at].line[1]?.length||8)*42)
  timer=setTimeout(()=>{
   if(!['l','photo','ask'].includes(next.line[0])&&!still.matches){typing(true);timer=setTimeout(advance,620)}
   else advance()
  },wait)
 }
 function paintPlace(){
  if(place<0||root.dataset.part!=='meet')return
  const d=Math.min(2,devicePixelRatio||1)
  bg.width=Math.round(innerWidth*d);bg.height=Math.round(innerHeight*d)
  scenePlace(bg,place)
 }
 function go(to,when){
  $('.place small').textContent=when;$('.place strong').textContent=stages[to]
  place=to;paintPlace()
  if(!still.matches)for(const el of [bg,$('.place')])el.animate([{opacity:0},{opacity:1}],{duration:620,easing:'ease-out'})
 }
 function cast(man,lumi){
  clear()
  if(man>=0)him.append(portrait(man).cloneNode())
  if(lumi&&info.lumi)her.append(info.lumi)
  $('.cast').classList.toggle('single',man<0||!lumi||!info.lumi)
  if(still.matches)return
  $('.cast').animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})
 }
 function show(){
  const s=steps[at],last=at===steps.length-1
  endPlay()
  root.dataset.part=s.kind==='chat'?'talk':'meet'
  $('.leave').textContent=nextPart()>0?s.kind==='chat'?'채팅 건너뛰기':s.kind==='play'?'이 장면 건너뛰기':steps[nextPart()].kind==='play'?'바로 놀러 가기':'바로 사진 찍기':s.kind==='chat'?'건너뛰기':'나가기'
  if(s.kind==='play'){startPlay(s);return}
  if(s.line[0]==='ask'){typing(false);ask(s);return}
  if(s.kind==='chat'){
   typing(false);bubble(s.line)
   const more=steps[at+1]?.kind==='chat'
   chatButton.classList.toggle('quiet',more)
   label(chatButton,more?'다음':last?info.end:'만나러 가기')
   pace();return
  }
  snapStage('')
  if(s.snap){ready();return}
  if(s.place!==undefined){info.man=s.man;go(s.place,s.when);cast(s.man,s.lumi)}
  const who=s.line[0]
  root.dataset.speaker=who
  $('.speech b').textContent=people[who]||''
  line.textContent=s.line[1]
  speech.classList.toggle('closing',!who)
  if(!still.matches)line.animate([{opacity:0,transform:'translateY(.35rem)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
  label(sceneButton,last?info.end:'다음')
  sceneButton.classList.toggle('quiet',!last)
  play('tab')
 }
 function advance(){
  clearTimeout(timer)
  if(root.hidden||held||asking||root.dataset.snap==='count'||root.dataset.play==='on')return
  if(steps[at+1]?.kind==='ending'){
   const [,lines,words]=steps[at+1].endings.find(e=>love()>=e[0])
   steps.splice(at+1,1,...lines.map(line=>({kind:'scene',line})),{kind:'scene',line:['',words]})
  }
  if(at>=steps.length-1){finish();return}
  at++;show()
  if(asking||root.dataset.play==='on')return
  const b=root.dataset.part==='talk'?chatButton:sceneButton
  if(root.contains(document.activeElement)&&document.activeElement!==b&&document.activeElement!==log&&!document.activeElement.matches('.leave'))b.focus({preventScroll:true})
 }
 // One press skips the messages, the next goes straight to the picture together, and the last one leaves.
 const ahead=test=>steps.findIndex((s,k)=>k>at&&test(s))
 const nextPart=()=>steps[at]?.kind==='chat'?ahead(s=>s.kind!=='chat'):steps[at]?.kind==='play'?ahead(()=>true):ahead(s=>s.snap||s.kind==='play')
 function skip(){
  const to=nextPart()
  if(to<0){finish();return}
  clearTimeout(timer);typing(false);endPlay();asking=null;delete root.dataset.asking
  at=to-1;advance()
 }
 function finish(){
  const f=done;api.hide();f?.()
 }
 root.addEventListener('click',e=>{
  const tool=e.target.closest('[data-snap]:not(#story)')?.dataset.snap
  if(tool){play('tap');if(tool==='again')ready();else if(shot?.print&&keep(shot.print.toDataURL('image/png'))){
   saved(true);root.dataset.speaker='';$('.speech b').textContent='사진 저장';line.textContent='사진을 저장했어요. 내려받은 파일에서 볼 수 있어요.';play('save')
  }return}
  const key=e.target.closest('[data-do]')
  if(key){if(!held&&root.dataset.play==='on'&&!outings[info.i].hold)out.press(+key.dataset.do);return}
  if(root.dataset.play==='on'&&!e.target.closest('[data-story]')){if(!held&&e.target.matches('.outing'))out.tap(e.clientX,e.clientY);return}
  const pick=e.target.closest('[data-pick]')
  if(pick){answer(+pick.dataset.pick);return}
  const b=e.target.closest('[data-story]')
  if(b?.dataset.story==='skip'){play('tap');skip()}
  else if(b||root.dataset.part==='meet')advance()
  else if(e.target.closest('.log')&&steps[at+1]?.kind==='chat')advance()
 })
 // One button is held down, by finger, mouse, space or enter.
 const grip=on=>{if(root.dataset.play==='on'&&outings[info.i].hold&&!held){out.hold(on);keys.firstChild.classList.toggle('on',on)}}
 keys.addEventListener('pointerdown',e=>{if(e.target.closest('button')){if(outings[info.i].hold)e.target.closest('button').setPointerCapture?.(e.pointerId);grip(true)}})
 for(const n of ['pointerup','pointercancel','lostpointercapture'])keys.addEventListener(n,()=>grip(false))
 keys.addEventListener('contextmenu',e=>e.preventDefault())
 keys.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)&&outings[info.i].hold){e.preventDefault();e.stopPropagation();if(!e.repeat)grip(true)}})
 keys.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key)&&outings[info.i].hold){e.preventDefault();grip(false)}})
 keys.addEventListener('blur',()=>grip(false),true)
 window.addEventListener('resize',()=>{if(!root.hidden){paintPlace();fitPrint();if(root.dataset.snap!=='done')fitCast(root.dataset.snap==='ready')}})
 const api={
  get open(){return !root.hidden},
  // Leaving now would miss the date or the picture, and this is not a second look.
  get unseen(){return !root.hidden&&!info.again&&root.dataset.snap!=='done'&&(!!steps[at]?.snap||nextPart()>0)},
  get held(){return held},
  // Waits while a question is open in front of it.
  hold(on){held=on;clearTimeout(timer);if(!on)pace()},
  // i < 0 is the opening. look is a finished drawing of the outfit from that date.
  async start(i,{photo='',lumi=null,pose=null,layers=null,perfect=false,again=false,seen=false,all=false,loose=false}={},then){
   const c=i<0?intro:chapters[i],to=i<0?undefined:following(i)
   const friend=c.with||'d'
   info={photo,lumi,pose,layers,friend,i,again,end:again?'목록으로':loose?'장소 고르러 가기':c.end||(to===undefined||all?'합격 앨범 보기':'코디하러 가기')}
   const talk=[...c.chat]
   if(perfect)talk.splice(c.praise,0,c.perfect)
   steps=talk.filter(l=>l[0]!=='photo'||photo).map(line=>({kind:'chat',line}))
   const talking=steps.length
   if(c.scene){
    steps.push(...c.scene.lines.map((line,k)=>k?{kind:'scene',line}:{kind:'scene',line,place:missions[i].stage,when:c.scene.when,man:c.scene.man,lumi:true}))
    // Something to do together, at a different moment of every date.
    const o=layers&&outings[i],game={kind:'play',line:['']},shoot=lumi&&pose&&c.scene.photo
    if(o?.at==='chat')steps.splice(talking,0,game)
    if(o?.at==='ask')steps.splice(steps.findIndex(s=>s.kind==='scene'&&s.line[0]==='ask')+1,0,game)
    if(o?.at==='end')steps.push(game)
    if(o?.at==='start')steps.unshift(game)
    if(shoot&&o?.photo)steps.unshift({kind:'scene',line:o.photo[1],place:missions[i].stage,when:o.photo[0],man:o.man,lumi:true},{kind:'scene',snap:true,line:['']})
    else if(shoot)steps.push({kind:'scene',line:c.scene.photo},{kind:'scene',snap:true,line:['']})
    if(o?.at==='last')steps.push(game)
    if(c.finale)steps.push({kind:'ending',endings:c.finale,line:['']})
    if(c.then&&!loose)steps.push({kind:'scene',line:[c.then.by||'d',c.then.line],place:missions[to].stage,when:c.then.when,man:c.then.man,lumi:false})
   }
   done=then;at=-1;shot=null;held=false;snapStage('');asking=null;delete root.dataset.asking;clearTimeout(timer);log.replaceChildren();place=-1;talkTo(friend,c.sub)
   if(perfect&&!again&&!seen)note('코디 100점! 도윤의 호감도 +'+outfitLove)
   face(friend)
   $('.caller strong').textContent=people[friend];$('.caller small').textContent=c.sub
   root.setAttribute('aria-label',c.title)
   const clock=new Date();$('.status b').textContent=clock.getHours()+':'+String(clock.getMinutes()).padStart(2,'0')
   root.hidden=false;root.dataset.part='talk';hearts()
   for(const s of steps)if(s.man>=0)portrait(s.man).decode().catch(()=>{})
   advance();(root.dataset.play?keys.firstChild:chatButton).focus({preventScroll:true,focusVisible:false})
  },
  next:advance,skip,leave:finish,answer,
  // For the checks.
  get outing(){return out},
  hide(){clearTimeout(timer);endPlay();shot=null;held=false;snapStage('');asking=null;delete root.dataset.asking;root.hidden=true;steps=[];at=-1;done=null;clear()}
 }
 return api
}
