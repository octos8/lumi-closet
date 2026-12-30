import {people,intro,chapters,following,askSlot,outfitLove} from './tale.js'
import {missions} from './missions.js'
import {stages} from './data.js'
import {scenePlace} from './sky.js'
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
export function storyPage(root,{icon,play,love,picks,choose}){
 const heart='<span class="love" role="img">'+icon('heart')+'<b></b><em aria-hidden="true"></em></span>'
 root.innerHTML='<div class="talk"><div class="phone"><div class="caller"><span class="face"></span><div><strong></strong><small></small></div>'+heart+'</div>'+
  '<div class="log" role="log" aria-live="polite" tabindex="0"></div><div class="reply"><button type="button" class="primary" data-story="next"></button><div class="options" role="group" aria-label="답장 고르기"></div></div></div></div>'+
  '<div class="meet"><canvas aria-hidden="true"></canvas><div class="cast"><div class="figure him"></div><div class="figure her"></div></div><div class="place"><small></small><strong></strong>'+heart+'</div>'+
  '<div class="speech"><b></b><p aria-live="polite" tabindex="-1"></p><button type="button" class="primary" data-story="next"></button><div class="options" role="group" aria-label="대답 고르기"></div></div></div>'+
  '<button type="button" class="leave" data-story="skip">건너뛰기</button>'
 const $=s=>root.querySelector(s)
 const log=$('.log'),speech=$('.speech'),line=$('.speech p'),him=$('.him'),her=$('.her'),bg=$('canvas')
 const chatButton=$('.reply button'),sceneButton=$('.speech button')
 let steps=[],at=-1,timer=0,done=null,place=-1,info=null,asking=null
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
 function note(words){
  const n=document.createElement('div');n.className='chatNote';n.textContent=words;log.append(n)
 }
 function ask(s){
  const part=s.kind,slot=askSlot(info.i,part),box=root.querySelector(part==='chat'?'.reply .options':'.speech .options')
  asking={part,slot,options:s.line[1],from:love()}
  root.dataset.asking=part
  box.replaceChildren(...asking.options.map(([,say],k)=>{
   const b=document.createElement('button');b.type='button';b.dataset.pick=k
   const t=document.createElement('span');t.textContent=say;b.append(t)
   if(picks()[slot]===k){const m=document.createElement('small');m.textContent='지난번 답';b.append(m)}
   return b
  }))
  log.scrollTop=log.scrollHeight
  if(root.contains(document.activeElement)||document.activeElement===document.body)box.firstChild.focus({preventScroll:true,focusVisible:false})
 }
 function answer(k){
  const a=asking,o=a?.options[k]
  if(!o)return
  asking=null;delete root.dataset.asking
  choose(a.slot,k)
  // In person she has just said it by choosing, so he reacts at once.
  steps.splice(at+1,0,...(a.part==='chat'?[['l',o[1]],o[2]]:[o[2]]).map(line=>({kind:a.part,line})))
  play('tap');advance()
  const b=a.part==='chat'?chatButton:sceneButton;b.focus({preventScroll:true,focusVisible:false})
  hearts(love()-a.from)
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
  him.replaceChildren();her.replaceChildren()
  if(man>=0)him.append(portrait(man).cloneNode())
  if(lumi&&info.lumi)her.append(info.lumi)
  $('.cast').classList.toggle('single',man<0||!lumi||!info.lumi)
  if(!still.matches)$('.cast').animate([{opacity:0,transform:'translateY(1.2%)'},{opacity:1,transform:'none'}],{duration:560,easing:'ease-out'})
 }
 function show(){
  const s=steps[at],last=at===steps.length-1
  root.dataset.part=s.kind==='chat'?'talk':'meet'
  if(s.line[0]==='ask'){typing(false);ask(s);return}
  if(s.kind==='chat'){
   typing(false);bubble(s.line)
   const more=steps[at+1]?.kind==='chat'
   chatButton.classList.toggle('quiet',more)
   label(chatButton,more?'다음':last?info.end:'만나러 가기')
   pace();return
  }
  if(s.place!==undefined){go(s.place,s.when);cast(s.man,s.lumi)}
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
  if(root.hidden||asking)return
  if(steps[at+1]?.kind==='ending'){
   const [,lines,words]=steps[at+1].endings.find(e=>love()>=e[0])
   steps.splice(at+1,1,...lines.map(line=>({kind:'scene',line})),{kind:'scene',line:['',words]})
  }
  if(at>=steps.length-1){finish();return}
  at++;show()
  if(asking)return
  const b=root.dataset.part==='talk'?chatButton:sceneButton
  if(root.contains(document.activeElement)&&document.activeElement!==b&&document.activeElement!==log&&!document.activeElement.matches('.leave'))b.focus({preventScroll:true})
 }
 function finish(){
  const f=done;api.hide();f?.()
 }
 root.addEventListener('click',e=>{
  const pick=e.target.closest('[data-pick]')
  if(pick){answer(+pick.dataset.pick);return}
  const b=e.target.closest('[data-story]')
  if(b?.dataset.story==='skip'){play('tap');finish()}
  else if(b||root.dataset.part==='meet')advance()
  else if(e.target.closest('.log')&&steps[at+1]?.kind==='chat')advance()
 })
 window.addEventListener('resize',()=>{if(!root.hidden)paintPlace()})
 const api={
  get open(){return !root.hidden},
  // i < 0 is the opening. look is a finished drawing of the outfit from that date.
  async start(i,{photo='',lumi=null,perfect=false,again=false,seen=false,all=false}={},then){
   const c=i<0?intro:chapters[i],to=i<0?undefined:following(i)
   const friend=c.with||'d'
   info={photo,lumi,friend,i,end:again?'목록으로':c.end||(to===undefined||all?'합격 앨범 보기':'코디하러 가기')}
   const talk=[...c.chat]
   if(perfect)talk.splice(c.praise,0,c.perfect)
   steps=talk.filter(l=>l[0]!=='photo'||photo).map(line=>({kind:'chat',line}))
   if(c.scene){
    steps.push(...c.scene.lines.map((line,k)=>k?{kind:'scene',line}:{kind:'scene',line,place:missions[i].stage,when:c.scene.when,man:c.scene.man,lumi:true}))
    if(c.finale)steps.push({kind:'ending',endings:c.finale,line:['']})
    if(c.then)steps.push({kind:'scene',line:[c.then.by||'d',c.then.line],place:missions[to].stage,when:c.then.when,man:c.then.man,lumi:false})
   }
   done=then;at=-1;asking=null;delete root.dataset.asking;clearTimeout(timer);log.replaceChildren();place=-1
   if(perfect&&!again&&!seen)note('코디 100점! 도윤의 호감도 +'+outfitLove)
   face(friend)
   $('.caller strong').textContent=people[friend];$('.caller small').textContent=c.sub
   root.setAttribute('aria-label',c.title)
   root.hidden=false;root.dataset.part='talk';hearts()
   for(const s of steps)if(s.man>=0)portrait(s.man).decode().catch(()=>{})
   advance();chatButton.focus({preventScroll:true,focusVisible:false})
  },
  next:advance,skip:finish,answer,
  hide(){clearTimeout(timer);asking=null;delete root.dataset.asking;root.hidden=true;steps=[];at=-1;done=null;him.replaceChildren();her.replaceChildren()}
 }
 return api
}
