import './soft.js'
import {bare,itemName,chooseAccessory,categories,titles,names,dyes,hairDyes,hairNames,dyeNames,defaults,fresh,makeup,id,reward,toneColors,moods,stages} from './data.js'
import {readProfile,importFile,exportFile,refitPictures,retired} from './profile.js'
import {icon} from './icons.js'
import {printTravelAlbum} from './album.js'
import {fittingRoom} from './room.js'
import {looks,capLook,wearLook,stepLook} from './fashion.js'
import {prepareArt,background,logo,drawTheatre as catwalk} from './sky.js'
import {drawSky} from './sky.js'
import {scenery,atmosphere} from './effects.js'
import {decorate,charm} from './frames.js'
import {missions,score,judge,order,weights,suggestion,nextMission,passLine,offered,tidy} from './missions.js'
import {resultPage} from './result.js'
import {storyPage} from './story.js'
import {titleScreen} from './title.js'
import {dateScene} from './date.js'
import {intro,chapters,chapterOf,following,affection,closeness,freshStory} from './tale.js'
import {unlock,play,volume,volumes} from './audio.js'
const $=s=>document.querySelector(s),get=id=>document.getElementById(id),html=(id,v)=>get(id).innerHTML=v
const stickers=JSON.parse(get('stickers').textContent)
const thumbs=JSON.parse(get('previews').textContent)
get('stickers').remove();get('previews').remove()
const stage=get('stage'),doll=get('doll'),dialog=get('modal'),sky=get('sky')
const fx=scenery(stage,doll)
const key='lumi.closet.v1'
let saved={},disk=true,plain=false
try{
 const raw=JSON.parse(localStorage.getItem(key)||'{}')
 saved=readProfile(raw)
 // Players who never changed the former first outfit also begin with the plain look.
 plain=!!raw.edition&&!raw.plainStart&&JSON.stringify([saved.state.pick,saved.state.colors,saved.state.more])==='[[0,4,0,0,0,0],[1,3,2,0,0,0],{}]'
}catch{disk=false}
const state=Object.assign(fresh(),saved.state)
if(plain)Object.assign(state,{pick:fresh().pick,colors:fresh().colors})
let history=[],future=[],cat=0,screen='closet',book=saved.book||[]
let records=missions.map((_,i)=>saved.records?.[i]??0)
let best=missions.map((_,i)=>saved.best?.[i]??0)
const travel=missions.map((_,i)=>saved.travel?.[i]||null)
let mission=saved.edition===3&&(saved.mission===-1||missions[saved.mission])?saved.mission:saved.mission>=0&&missions[saved.mission]?saved.mission:order[0]
const tale=saved.story
let advice=-1,lastMission=saved.lastMission??order[0]
if(mission>=0){state.stage=missions[mission].stage;lastMission=mission}
if(saved.season!=='seoul'&&retired.has(saved.state)){
 history.push(copyState(saved.state))
 Object.assign(state,fresh(),{tone:saved.state.tone??0,stage:mission>=0?missions[mission].stage:saved.state.stage})
}
// The outfit worn when the current mission began is the "before" picture.
const startKey='lumi.closet.start',resultKey='lumi.closet.result'
const readLook=s=>readProfile({edition:3,state:s}).state
let start=null,lastResult=null,released=null,leaving=null
try{
 const s=JSON.parse(localStorage.getItem(startKey))
 if(s&&s.mission===mission)start={mission,look:readLook(s.look)}
}catch{}
function rememberStart(look=state){
 start=mission<0?null:{mission,look:structuredClone(look)}
 try{if(start)localStorage.setItem(startKey,JSON.stringify(start))}catch{}
}
if(mission>=0&&(!start||plain))rememberStart()
function copyState(s){return structuredClone(s)}
state.frame??=0
Object.assign(volumes,saved.volumes)
const copy=x=>structuredClone(x)
const clock=()=>performance.now()
let renderer,toastTimer,drag=null,closeup=false,photoData=''
let dialogFocus=null
const charms=missions.map((_,i)=>charm(i+1))
const prize=[3,1,2,5,4,0]
const bonus=()=>reward
const earned=c=>records[prize.indexOf(c)]===3
const bonusName=i=>i<6?names[prize[i]][bonus(prize[i])]:missions[i].frame+' 프레임'
let focused=0
let runway=-1,paused=false
const runtime=9.6
function showtime(t){
 runway=t;paused=false;closeup=false;document.body.classList.remove('closer');fx.clear()
 get('toast').classList.remove('show')
 renderer.show(t)
 document.body.classList.toggle('showtime',t>=0)
 heads();resize()
 if(t>=0){
  play('roll')
  get('showPause').textContent='일시 정지'
 }else renderer.reset()
 lightStage()
}
// The stage behind moves less than the model, so a close-up still has depth.
function lightStage(){
 const z=runway>=0?renderer.view.zoom||1:1,sh=get('contact')
 sh.style.bottom=(97-100*renderer.view.base)+'%'
 sh.style.transform='translateX(-50%) scale('+z+')'
 sky.style.transform=z<=1?'':'scale('+(1+(z-1)*.22).toFixed(4)+')'
}
function updateRunway(dt){
 if(runway<0||paused)return
 let old=runway
 runway=Math.min(runtime,runway+dt)
 renderer.show(runway)
 for(let t of [2.0,4.1,6.15,8.65]){
  if(old<t&&runway>=t){
   play('shutter');sparkle(true)
   get('flash').animate([{opacity:.61},{opacity:0}],{duration:330})
  }
 }
 lightStage()
 get('timeline').style.transform='scaleX('+(runway/runtime)+')'
 if(runway>=runtime){paused=true;get('showPause').textContent='다시 보기'}
}
const current=()=>({edition:3,plainStart:1,fitVersion:3,season:"seoul",state,book,records,volumes,mission,best,travel,lastMission,story:tale})
function save(){
 try{localStorage.setItem(key,JSON.stringify(current()));disk=true}
 catch{disk=false;toast('자동 저장에 실패했어요. 코디북에서 기록을 백업해 주세요.')}
}
function toast(t){clearTimeout(toastTimer);get('toast').textContent=t;get('toast').classList.add('show');toastTimer=setTimeout(()=>get('toast').classList.remove('show'),Math.max(2200,800+t.length*65))}
function button(a,i,t='',cl='bubble',label='',options=''){
 return '<button type="button" class="'+cl+'" data-act="'+a+'" aria-label="'+(label||t)+'" '+(label?'title="'+label+'" ':'')+options+'>'+(i?icon(i):'')+(t?'<span>'+t+'</span>':'')+'</button>'
}
function circle(a,i,label,on=false){return button(a,i,'','bubble'+(on?' on':''),label)}
function pill(a,i,t,on=false){return button(a,i,t,'pill'+(on?' on':''))}
function main(a,i,t,sec=false,dis=false){return button(a,i,t,sec?'secondary':'primary','',dis?'disabled':'')}
function line(title,content){return '<div class="section"><h3>'+title+'</h3>'+content+'</div>'}
function text(t){return '<p>'+t+'</p>'}
function popDialog(title,body,wide=false){
 if(!dialog.open)dialogFocus=document.activeElement
 dialog.className=wide?'wide':''
 dialog.innerHTML='<div class="row titlebar"><h2 id="dlgTitle">'+title+'</h2>'+button('close','close','','square','닫기')+'</div>'+body
 dialog.setAttribute('aria-labelledby','dlgTitle')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function close(){dialog.close();if(dialogFocus?.isConnected)dialogFocus.focus({preventScroll:true})}
dialog.addEventListener('click',e=>{
 if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
})
function sparkle(big=false,dyed=false){fx.burst(big?6:cat===6?focused:cat===5&&[1,3,6].includes(state.pick[5])?7:cat,dyed)}
function edit(fn,sound='wear',animated=false){
 let old=copy(state);fn();setVenue()
 if(JSON.stringify(state)===JSON.stringify(old)){play('tap');return}
 if(history.length>=60)history.shift()
 history.push(old);future=[]
 sync(sound,animated,old)
}
function setVenue(){
 if(mission>=0&&screen==='closet')state.stage=missions[mission].stage
}
function sync(sound,animated=false,old){
 setVenue();renderer.wear()
 if(animated)sparkle(sound==='roll')
 else if(sound==='paint'&&old?.colors.some((v,i)=>v!==state.colors[i]))sparkle(false,true)
 play(sound);paint();save()
}
function undo(re=false){
 let a=re?future:history,b=re?history:future
 if(!a.length)return
 b.push(copy(state));Object.assign(state,a.pop());sync('pop')
}
function backdrop(){
 let r=stage.getBoundingClientRect(),cr=doll.getBoundingClientRect(),w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1)
 const near=closeup||screen==='beauty',stamp=[w,h,d,runway>=0,near,state.stage,r.x,r.width,cr.width,cr.height].join(',')
 if(sky.dataset.view===stamp)return
 const change=sky.dataset.room!==undefined&&sky.dataset.room!==String(runway>=0?4:state.stage)
 sky.dataset.room=runway>=0?4:state.stage
 sky.dataset.view=stamp
 if(change&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  sky.getAnimations().forEach(a=>a.cancel())
  sky.animate([{opacity:.56,transform:'scale(1.029)'},{opacity:1,transform:'scale(1)'}],{duration:449,easing:'cubic-bezier(.14,.63,.32,1)'})
 }
 sky.width=Math.round(w*d);sky.height=Math.round(h*d)
 if(runway>=0){catwalk(sky);return}
 let base=(cr.y+cr.height*(.5+2.386/Math.max(5.78,3.27*cr.height/cr.width)))/h
 drawSky(sky,state.stage,w/h,(r.x+r.width/2)/w,near?1.36:base,Math.min(r.width*.958,cr.height*.912)/w)
 document.body.classList.toggle('night',[1,4,6].includes(state.stage))
}
function crop(){
 const {width:w,height:h}=stage.getBoundingClientRect()
 const narrow=w>innerWidth*.92
 const unit=parseFloat(getComputedStyle(document.documentElement).fontSize)
 const H=Math.min(narrow?(w-7.96*unit)*1.25:w*1.003,h*(narrow?.783:.844))
 stage.style.setProperty('--cropH',H+'px')
 stage.style.setProperty('--cropY',(h*(narrow?.539:.463)-H*.5)+'px')
}
function viewfinder(){
 if(screen!=='photo'||runway>=0)return
 let art=get('studioSky'),mat=get('frameView')
 const r=mat.getBoundingClientRect(),scale=Math.min(2,1.15*1440/Math.max(1,r.width))
 const w=Math.round(r.width*scale),h=Math.round(r.height*scale)
 if(!w||!h)return
 let stamp=[w,h,state.stage,state.frame,state.pick[3],state.pick[4],closeup].join()
 if(mat.dataset.config===stamp)return
 mat.dataset.config=stamp
 for(let el of [art,mat]){el.width=w;el.height=h}
 const hs=(state.pick[4]===4?.38:state.pick[3]===2||[6,7].includes(state.pick[4])?.19:0)*.68
 drawSky(art,state.stage,.8,.5,closeup?1.28:.02+.946*(.5+(2.386+hs*.411)*.99649/(5.78+hs)),.922,true)
 const g=mat.getContext('2d')
 sign(g,w,h);decorate(g,w,h,state.frame)
}
function sign(g,w,h){
 g.save();g.shadowColor='#fffaf0dc';g.shadowBlur=.004*w;g.shadowOffsetY=w*.0009
 if([1,4,6].includes(state.stage)){g.filter='brightness(0) invert(1)';g.shadowColor='#140c1087'}
 g.drawImage(logo,w*.412,h*.909,w*.176,w*.079);g.restore()
}
function resize(){
 if(screen==='photo')crop()
 let r=doll.getBoundingClientRect()
 if(renderer)renderer.resize(r.width,r.height,Math.min(3,Math.max(1.75,devicePixelRatio),1800/r.height))
 backdrop();fx.resize();viewfinder()
}
const starRow=n=>'<div class="stars">'+[1,2,3].map(i=>'<span class="'+(i<=n?'lit':'')+'">'+icon('star',true)+'</span>').join('')+'</div>'
function heads(){
 document.body.classList.toggle('challenge',mission>=0&&screen==='closet')
 $('nav').innerHTML=circle('home','home','첫 페이지')+pill('missions','trophy','미션',mission>=0)+pill('book','album','코디북')+circle('sound',volumes.mute?'mute':'sound','사운드 설정')+circle('help','help','도움말')
 html('tools',screen==='closet'?circle('random','dice','랜덤 코디')+circle('studio','face','표정 · 피부 톤')+circle('stage','bg',mission>=0?'다른 장소 미션':'배경 바꾸기')+circle('zoom',closeup?'minus':'zoom',closeup?'전체 보기':'확대하기'):screen==='beauty'?'':circle('zoom',closeup?'minus':'zoom',closeup?'전체 보기':'확대하기')+circle('front','reset','정면 보기'))
 html('rotator',circle('left','left','이전 추천 코디')+circle('right','right','다음 추천 코디'))
 html('actions',pill('lookbook','album','서울 룩북')+(screen==='closet'?pill('photo','camera','촬영'):'')+pill('runway','spark','화보 쇼'))
 let chip=get('missionChip')
 if(mission>=0&&screen==='closet'){
  const m=missions[mission]
  chip.innerHTML='<button data-act="brief" aria-label="'+m.name+' 미션 조건 보기"><img src="'+charms[mission]+'" alt=""><div><small>미션 0'+(order.indexOf(mission)+1)+' · 조건 보기 '+icon('right')+'</small><strong>'+m.name+'</strong><span>'+m.hint+'</span></div></button>'
 }else chip.innerHTML=''
}
function header(label,ico='hanger'){
 $('h1').innerHTML=icon(ico)+label
 html('history',button('undo','undo','','square','실행 취소 (Ctrl+Z)',history.length?'':'disabled')+button('redo','redo','','square','다시 실행 (Ctrl+Y)',future.length?'':'disabled')+button('reset','reset','','square','처음부터 다시 (첫 채팅부터)'))
}
function swatches(colors,sel,act,labels,off=false){
 return '<div class="row swatches">'+colors.map((d,i)=>'<button data-act="'+act+':'+i+'" class="swatch '+(i===sel&&!off?'active':'')+'" style="--dye:#'+d+'" title="'+labels[i]+'" aria-label="'+labels[i]+'" aria-pressed="'+(i===sel&&!off)+'" '+(off?'disabled':'')+'>'+(i===sel&&!off?icon('check'):'')+'</button>').join('')+'</div>'
}
function thumbnail(c,i){
 const handle=thumbs[id(c,i)]
 const chosen=state.pick[c]===i?state.colors[c]:(c===5?state.more[i]:undefined)??defaults[c][i]
 return Array.isArray(handle)?handle[chosen]:handle
}
// Ready-made outfits that suit the date. Without a mission all of them.
const suited=look=>[0,1,2].every(c=>offered(mission,c,look[2][c]))
function openEditorial(){
 const [title,description,picks]=capLook
 const on=picks.every((n,c)=>n===state.pick[c]&&state.colors[c]===defaults[c][n])&&!Object.keys(state.more||{}).length
 const items=[4,1,2].map(c=>{
  const n=picks[c],images=thumbs[id(c,n)]
  return '<img alt="" src="'+(Array.isArray(images)?images[defaults[c][n]]:images)+'">'
 }).join('')
 const feature='<button type="button" class="capLook" data-act="capLook" aria-pressed="'+on+'"><span class="capItems">'+items+'</span><span class="capName"><b>'+title+'</b><small>'+description+'</small></span><span class="capAction">'+(on?'착용 중'+icon('check'):'입어 보기'+icon('right'))+'</span></button>'
 popDialog('서울 룩북',(mission>=0?text('지금은 '+stages[missions[mission].stage]+'에 어울리는 룩만 보여요. 합격 조건에 맞는지는 직접 확인해 주세요.'):'')+(suited(capLook)?feature:'')+'<div class="fashionGrid">'+looks.map(([name,note],ix)=>!suited(looks[ix])?'':
  '<button class="preset '+(state.pick.slice(0,3).every((q,j)=>q===looks[ix][2][j])?'worn':'')+'" data-act="look:'+ix+'"><img src="'+stickers['look'+ix]+'" alt="'+note+'"><b>'+name+'</b><small>'+note+'</small></button>').join('')+'</div>',true)
 dialog.classList.add('presetDialog')
}
function chooseLook(look){
 close();front()
 edit(()=>{wearLook(state,look,defaults);tidy(state,mission)},'wear',true)
 toast(look===capLook?'볼캡 코디를 입었어요. 화보 쇼에서 가까이 볼 수 있어요.':look[0]+' · '+look[1]+(mission>=0?'. 실행 취소로 되돌릴 수 있어요.':''))
}
function wardrobe(){
 const count=records.slice(0,6).filter(x=>x===3).length
 const bonusActive=cat<6&&state.pick[cat]===bonus(cat)
 header(cat===6?'오비트 컬렉션 <small>'+count+' / 6</small>':cat===5?'소품 <small>한 번 더 눌러 빼기</small>':bonusActive?'나의 옷장 <small>★ '+names[cat][bonus(cat)]+' 착용 중</small>':mission>=0?'나의 옷장 <small>'+stages[missions[mission].stage]+'에 어울리는 옷</small>':'나의 옷장',cat===6?'spark':'hanger')
 html('tabs',[...categories,'treasure'].map((c,i)=>button('tab:'+i,c,titles[i]||'보상','tab'+(cat===i?' active':''),'','aria-pressed="'+(i===cat)+'"')).join(''))
 if(cat===6){
  const tiles=categories.map((k,c)=>{
   let i=bonus(c),on=earned(c),sel=state.pick[c]===i
   let tag=on?names[c][i]:'미션 0'+(order.indexOf(prize.indexOf(c))+1)
   return '<button class="tile reward '+(on?'':'unearned ')+(sel?'active ':'')+'" data-act="gear:'+c+'" aria-label="'+names[c][i]+' '+tag+'"><img alt="" src="'+thumbnail(c,i)+'"><b>'+tag+'</b>'+(sel?'<div class="tick">'+icon('check')+'</div>':!on?'<div class="tick">'+icon('trophy')+'</div>':'')+'</button>'
  }).join('')
  html('items',tiles+'<div class="bundle">'+(count===6?'오비트 컬렉션 완성!':'표시된 미션에서 100점을 받으면 열려요.')+button(count?'set':'missions','spark',count?'모은 아이템 입기':'미션 보러 가기','secondary')+'</div>')
  const on=state.pick[focused]===bonus(focused)
  html('palette',swatches(focused===3?hairDyes:dyes,state.colors[focused],'color',focused===3?hairNames:dyeNames,!on))
  get('items').children[focused].classList.toggle('focusDye',on)
 }else{
 html('items',names[cat].map((name,i)=>{
  // A reward hangs with the other clothes once it is won, so it can be seen and taken off here too.
  if(i===reward?!earned(cat):!offered(mission,cat,i))return ''
  let img=thumbnail(cat,i),focus=state.pick[cat]===i&&(cat!==5||i>0),sel=focus||cat===5&&i in state.more
  if(cat===5&&!i)name='모두 벗기'
  const pick=advice>=0&&mission>=0?missions[mission].rules[advice]:null
  const recommended=pick?.cat===cat&&pick.ids.includes(i)
  return '<button aria-pressed="'+sel+'" aria-label="'+name+'" data-act="pick:'+i+'" class="tile '+(focus?'active ':sel?'equipped ':'')+(img?'':'off')+(recommended?' suggested':'')+'">'+(recommended?'<span class="reco">추천</span>':'')+(img?'<img alt="" draggable="false" src="'+img+'">':icon('no'))+'<b>'+name+'</b>'+(sel?'<div class="tick">'+icon('check')+'</div>':i===reward?'<div class="tick won">'+icon('trophy')+'</div>':'')+'</button>'
 }).join(''))
 revealTile()
 html('palette',swatches(cat===3?hairDyes:dyes,state.colors[cat],'color',cat===3?hairNames:dyeNames,cat>3?state.pick[cat]===0:state.pick[cat]===bare))
 }
 html('bottomActions',main('save','heart','코디 저장',true)+main('beauty','lip','화장하러 가기'))
}
// Before the mirror on a date: name what is still as she got out of bed. She may go like that; it changes no score.
const undone=['상의','하의','신발','머리']
function remind(){
 const left=mission<0?[]:undone.map((_,i)=>i).filter(i=>state.pick[i]===bare)
 if(!left.length)return false
 const first=left[0]
 popDialog('이대로 데이트하러 갈까요?',text(first===3?'머리를 아직 안 골랐어요. 이대로 가면 자다 깬 머리로 데이트와 사진에 나와요.':'아직 안 고른 것이 있어요: <strong>'+left.map(i=>undone[i]).join(', ')+'</strong>'+(left[0]<2?'<br>지금 보이는 회색 '+(left.includes(0)?left.includes(1)?'나시와 바지는':'나시는':'바지는')+' 잠옷이에요.':'')+'<br>이대로 가면 일어난 모습 그대로 데이트와 사진에 나와요.')+
  '<div class="row foot">'+main('anyway','lip','이대로 가기',true)+main('dress:'+first,categories[first],undone[first]+' 고르기')+'</div>')
 return true
}
// Step two, at the mirror. Nothing here counts for a mission.
let brush=0
const lash=i=>'<span class="lash"><svg viewBox="0 0 48 30" aria-hidden="true"><path fill="#fff" stroke="#8d736b" d="M6 18Q22 3 40 16 24 27 6 18Z"/><circle cx="23.500" cy="15.500" r="5.600" fill="#5c4038"/><path fill="none" stroke="#241918" stroke-linecap="round" stroke-width="'+[0,1.5,2.3,3.2][i]+'" d="M6 18Q22 3 40 16'+(i===2?'L46.500 8':i===3?'L43 14.500M27 22.500Q34 21 40 16':'')+'"/></svg></span>'
const beautyTabs=[...makeup.map((m,i)=>[m.title,['lip','cheek','shadow','liner','lash'][i]])]
const fringe=i=>'<span class="lash"><svg viewBox="0 0 48 30" aria-hidden="true"><path fill="none" stroke="#241918" stroke-linecap="round" stroke-width="1.6" d="M6 10Q24 28 42 10"/><path fill="none" stroke="#241918" stroke-linecap="round" stroke-width="'+[0,1,1.1,1.7,1.4][i]+'" d="'+Array.from({length:[0,7,8,13,6][i]},(_,j,n=[0,7,8,13,6][i])=>{const k=(j+.5)/n,x=6+36*k,y=10+36*k*(1-k),l=[0,4.5,8,6,8][i],f=(k-.5)*1.7;return (i===4?[-1.5,0,1.5]:[0]).map(o=>'M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(f*l*.7+o).toFixed(1)+' '+(l*(1-Math.abs(o)*.12)).toFixed(1)).join('')}).join('')+'"/></svg></span>'
function mirror(){
 header('화장 <small>화장은 점수에 들어가지 않아요</small>','lip')
 html('tabs',beautyTabs.map(([t,k],i)=>button('brush:'+i,k,t,'tab'+(brush===i?' active':''),'','aria-pressed="'+(i===brush)+'"')).join(''))
 const tile=(cmd,label,on,art)=>'<button aria-pressed="'+on+'" aria-label="'+beautyTabs[brush][0]+' '+label+'" data-act="'+cmd+'" class="tile shade'+(on?' active':'')+'">'+art+'<b>'+label+'</b>'+(on?'<div class="tick">'+icon('check')+'</div>':'')+'</button>'
 html('items',makeup[brush].names.map((n,i)=>tile('shade:'+i,n,state.makeup[brush]===i,i?brush===3?lash(i):brush===4?fringe(i):'<i class="k'+brush+'" style="--dye:#'+makeup[brush].colors[i]+'"></i>':icon('no'))).join(''))
 // The heading is hidden on phones, so the note also stands under the shades.
 html('palette','<p class="note">화장은 점수에 들어가지 않아요</p>')
 html('bottomActions',main('closet','left','옷 다시 고르기',true)+(mission<0?main('photo','camera','촬영하러 가기'):main('submit','heart','데이트하러 가기')))
}
// Long shelves scroll. Follow the chosen garment, or the first suggestion,
// only when it changes so the player's own scrolling is left alone.
let shelf='',shelfCat=-1
function revealTile(){
 const panel=get('items'),key=[cat,state.pick[cat],advice].join('/')
 if(shelf===key)return
 if(shelfCat!==cat)panel.scrollTop=0
 shelf=key;shelfCat=cat
 const el=panel.querySelector('.suggested.active')||panel.querySelector('.suggested')||panel.querySelector('.active')
 if(!el||panel.scrollHeight<=panel.clientHeight+1)return
 const box=panel.getBoundingClientRect(),r=el.getBoundingClientRect(),pad=r.height*.12
 if(r.top<box.top)panel.scrollTop-=box.top-r.top+(panel.scrollTop>r.height?pad:r.height)
 else if(r.bottom>box.bottom)panel.scrollTop+=r.bottom-box.bottom+pad
}
function choices(arr,sel,act){
 return '<div class="choices '+act+'">'+arr.map((t,i)=>'<button type="button" class="choice '+(i===sel?'on':'')+'" data-act="'+act+':'+i+'" aria-pressed="'+(i===sel)+'"><img src="'+stickers[act+i]+'" alt=""><span>'+t+'</span></button>').join('')+'</div>'
}
function backgrounds(){
 return '<div class="bgs">'+stages.map((n,i)=>'<button class="scene s'+i+(state.stage===i?' on':'')+'" aria-pressed="'+(state.stage===i)+'" data-act="scene:'+i+'"><span style="background-image:url('+background(i)+')">'+(state.stage===i?icon('check'):'')+'</span>'+n+'</button>').join('')+'</div>'
}
function studio(){
 header(screen==='photo'?'포토 스튜디오':'루미 꾸미기',screen==='photo'?'camera':'spark')
 html('tabs','');html('palette','')
 const frames='<div class="choices frames">'+['기본',...missions.map(m=>m.frame)].map((t,i)=>{
  const locked=i&&records[i-1]<3
  return '<button data-act="frame:'+i+'" title="'+t+' 프레임" aria-label="'+t+' 프레임'+(locked?' 잠김':'')+'" aria-pressed="'+(state.frame===i)+'" class="choice frame '+(state.frame===i?'on ':'')+(locked?'locked':'')+'">'+(i?'<img src="'+charms[i-1]+'" alt="">':icon('no'))+'<span>'+t+'</span>'+(locked?'<i>'+icon('trophy')+'</i>':'')+'</button>'
 }).join('')+'</div>'
 const panel=get('items'),y=panel.scrollTop
 panel.innerHTML=line('표정',choices(moods,state.expression,'mood'))+line('피부 톤','<div class="tones">'+swatches(toneColors,state.tone,'tone',['살구','허니','브론즈','코코아'])+'</div>')+line('스튜디오 배경',backgrounds())+(screen==='photo'?line('사진 프레임 <small class="currentFrame">'+(state.frame?missions[state.frame-1].frame:'기본')+'</small>',frames):'')
 panel.scrollTop=y
 html('bottomActions',main('closet','left','옷장으로',true)+(screen==='photo'?main('capture','camera','사진 찍기'):main('photo','camera','포토 모드')))
}
function paint(){
 const keep=document.activeElement?.dataset?.act
 document.body.classList.toggle('wardrobe',screen==='closet')
 document.body.classList.toggle('photoMode',screen==='photo')
 document.body.classList.toggle('inStudio',screen!=='closet'&&screen!=='beauty')
 document.body.classList.toggle('beauty',screen==='beauty')
 document.body.classList.toggle('accessories',cat===5&&screen==='closet')
 heads();if(screen==='closet')wardrobe();else if(screen==='beauty')mirror();else studio()
 backdrop();viewfinder()
 if(keep&&!dialog.open&&document.body.matches(':focus-within')===false&&document.activeElement===document.body&&keyboard)document.querySelector('[data-act="'+keep+'"]')?.focus({preventScroll:true})
}
function changeScreen(to){
 const changed=screen!==to
 if(to==='beauty'&&closeup)front()
 screen=to;setVenue();document.body.classList.toggle('closer',to==='beauty'||closeup);renderer.face(to==='beauty');shelf='';paint();get('items').scrollTop=0
 if(changed)resize()
}
function randomize(){
 let r=n=>Math.floor(Math.random()*n)
 edit(()=>{
  let a=r(8),b=[5,6,1,4,0][r(5)]
  if(a===b)b=(a+4)%8
  state.more={};state.pick=names.map((x,c)=>{const open=x.map((_,i)=>i).filter(i=>(i!==reward||earned(c))&&offered(mission,c,i));return open[r(open.length)]})
  state.colors=[a,b,[b,5,a][r(3)],r(8),a,[a,b][r(2)]]
 },'roll',true)
}
function missionMenu(){
 const cleared=best.filter(p=>p>=passLine).length,total=records.reduce((n,x)=>n+x,0)
 const rows=order.map((i,j)=>{
  const m=missions[i],here=mission===i,shut=!isOpen(i)
  if(shut)return '<button class="mission venue locked" disabled><em style="background-image:url('+background(m.stage)+')"></em><strong><small>0'+(j+1)+' · '+stages[m.stage]+'</small>'+m.name+'</strong><div class="marks"><span>앞 데이트를 성공하면 열려요</span></div>'+icon('lock')+'</button>'
  return '<button class="mission venue '+(here?'active':'')+'" data-act="mission:'+i+'"><em style="background-image:url('+background(m.stage)+')"><img src="'+charms[i]+'" alt=""></em><strong><small>0'+(j+1)+' · '+stages[m.stage]+'</small>'+m.name+'</strong><div class="marks"><span>'+(best[i]>=passLine?'합격 · '+best[i]+'점':here?'진행 중':best[i]?'최고 '+best[i]+'점':'도전하기')+'</span>'+starRow(records[i])+'</div>'+icon('right')+'</button>'
 }).join('')
 popDialog('도윤과의 데이트','<div class="trip"><b>합격 '+cleared+' / 8</b><em><i style="width:'+cleared*12.5+'%"></i></em><b>★ '+total+' / 24</b>'+button('chapters','heart','채팅','openTour openTale','도윤과의 채팅과 이야기 다시 보기')+button('travel','album','합격 앨범','openTour')+'</div>'+(tale.seen.slice(1).some(Boolean)?loveBar():'')+'<div class="missionList towns">'+rows+'</div><div class="row foot">'+(mission>=0?main('free','hanger','자유 코디',true):main('close','left','옷장으로',true))+main('mission:'+(mission>=0?mission:lastMission),'spark',mission>=0?'현재 미션 보기':'이어서 도전')+'</div>',true)
 dialog.classList.add('trips')
}
function travelBook(){
 const count=travel.filter(Boolean).length,perfect=travel.filter(a=>a?.points===100).length
 const intro=perfect===8?'여덟 곳 모두 100점이에요!':count===8?'모든 장소에서 합격했어요!':count?'장소별 최고점 코디를 모았어요.':'미션에 합격하면 여기에 코디가 남아요.'
 const grid=order.map((i,j)=>{
  const b=travel[i],m=missions[i]
  const inner=b?'<img class="shotMini" src="'+b.thumb+'" alt="">':'<div class="blankLook" style="background-image:linear-gradient(#38123459,#36123193),url('+background(m.stage)+')"><img alt="" src="'+charms[i]+'"></div>'
  const score=b?'<b>'+b.points+'점</b>':''
  return '<button class="tourItem" '+(b||isOpen(i)?'':'disabled ')+'data-act="'+(b?'revisit:':'mission:')+i+'">'+inner+score+'<span>'+stages[m.stage]+'</span></button>'
 }).join('')
 popDialog('합격 앨범','<div class="tourTop"><strong>'+intro+'</strong><span>'+count+' / 8</span></div><div class="tourGrid">'+grid+'</div><div class="row foot">'+main('missions','left','장소 선택',true)+main('tourPrint','download','앨범 저장',false,!count)+'</div>',true)
 dialog.classList.add('tour')
}
function revisit(i){
 const b=travel[i]
 if(!b)return
 const look=b.state,namesOn=look.pick.map((k,c)=>itemName(c,k)).concat(Object.keys(look.more||{}).map(j=>names[5][j])).filter(t=>t!=='벗기')
 popDialog(missions[i].name+' · '+b.points+'점','<img class="shot sm" alt="최고점 코디" src="'+b.thumb+'">'+text(namesOn.join(' · '))+'<div class="row foot">'+main('travel','left','앨범으로',true)+main('wearBest:'+i,'hanger','다시 입기')+'</div>')
}
function exportError(){
 popDialog('파일을 저장할 수 없어요',text('기기에 남은 공간을 확인하고 다시 시도해 주세요. 기존 기록은 유지됩니다.')+main('close','check','닫기',true))
}
// On a phone app the share sheet says it already. In a browser the file goes to the downloads without a word.
function savedNote(){
 if(window.LumiNative||!dialog.open)return
 const b=dialog.querySelector('[data-act="download"],[data-act="tourPrint"]'),row=b?.closest('.foot')
 if(!row)return
 b.innerHTML=icon('check')+'<span>저장했어요</span>'
 if(!dialog.querySelector('.savedNote')){
  const p=document.createElement('p');p.className='savedNote';p.setAttribute('role','status');row.before(p)
  p.textContent='사진을 저장했어요. 내려받은 파일에서 볼 수 있어요.'
 }
 play('save')
}
function downloadImage(data,prefix){
 if(window.LumiNative)return window.LumiNative.deliver(prefix,data).catch(exportError)
 // A large picture is handed over as a file at once. As a long address the browser takes its time with it.
 const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:data.slice(5,data.indexOf(';'))}))
 const link=document.createElement('a');link.href=url;link.download=prefix+'-'+Date.now()+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
// What pays how much and which clothes suit stay behind the hint until she asks, or has tried once.
const hints=new Set()
const hinted=i=>hints.has(i)||best[i]>0
function ruleList(i,hits,active,look=state){
 if(!hits&&!hinted(i))return '<div class="criteria plain">'+missions[i].rules.map((r,j)=>{
  const tag=active?'button':'div'
  return '<'+tag+' class="rule" '+(active?'data-act="dress:'+r.cat+'"':'')+'><b>'+icon(categories[r.cat])+'</b><span><strong>'+r.title+(j===0?'<small>필수</small>':'')+'</strong></span>'+(active?icon('right'):'')+'</'+tag+'>'
 }).join('')+'</div>'+main('hint:'+i,'spark','힌트 보기',true)
 return '<div class="criteria">'+missions[i].rules.map((r,j)=>{
  const fit=hits?.[j],options=suggestion(r,earned(r.cat),i)
  let label=r.why
  if(fit){
   const matched=r.ids.find(k=>look.pick[r.cat]===k||r.cat===5&&k in look.more)
   label=names[r.cat][matched]+' · '+r.why
  }else if(hits){
   label=(look.pick[r.cat]===0&&r.cat>=4?'미착용':itemName(r.cat,look.pick[r.cat]))+' → '+options.slice(0,3).join(' / ')
  }
  const jump=active&&!fit
  const group=jump?'button':'div'
  return '<'+group+' class="rule '+(fit?'yes':hits?'miss':'')+'" '+(jump?'data-act="suggest:'+j+'"':'')+'><b>'+(fit?'+'+weights[j]:hits?'0':weights[j])+'점</b><span><strong>'+r.title+(j===0?'<small>필수</small>':'')+'</strong><small>'+label+'</small></span>'+(jump?(!hits?'<em>추천</em>':'')+icon('right'):fit?icon('check'):'')+'</'+group+'>'
 }).join('')+'</div>'
}
const isOpen=i=>order.indexOf(i)<=tale.open||best[i]>0||i===mission
const love=()=>affection(tale.picks,best)
const story=storyPage(get('story'),{pictures:{hat3:thumbs.hat3[defaults[4][3]],hat4:thumbs.hat4[defaults[4][4]],hat5:thumbs.hat5[defaults[4][5]]},icon,play,love,picks:()=>tale.picks,choose:(slot,k)=>{tale.picks[slot]=k;save()},keep:data=>{downloadImage(data,'Lumi');return !window.LumiNative}})
function loveBar(){
 const n=love()
 return '<div class="loveBar">'+icon('heart')+'<span><strong>도윤의 호감도 '+n+'</strong><small>'+closeness(n)+'</small></span><em><i style="width:'+n+'%"></i></em></div>'
}
// Chapters that follow a success, in order. The messages of the place just passed come every time, also when they
// were read before. The ending waits for all eight places.
function due(i){
 const list=[]
 if(best[i]<passLine)return list
 for(let j=order.indexOf(i);j<order.length&&best[order[j]]>=passLine;j++){
  const k=order[j]
  if(j===order.length-1&&!best.every(p=>p>=passLine))break
  if(k===i||!tale.seen[j+1])list.push(k)
 }
 return list
}
// A chapter is open once its place is passed, also when she went on dressing without reading it.
const opened=i=>tale.seen[chapterOf(i)]||i>=0&&best[i]>=passLine&&(following(i)!==undefined||best.every(p=>p>=passLine))
const unread=i=>opened(i)&&!tale.seen[chapterOf(i)]
function remindTale(i){
 if(unread(i))toast('못 본 도윤과의 이야기는 미션 → 채팅에서 볼 수 있어요.')
}
// Her outfit for the dates in motion. Bags wait beside them, so that both hands are free.
// skates: only a pair of black skates, which 도윤 borrows at the rink.
function partner(look,expression,skates){
 const s={...copy(look),tone:look.tone,expression}
 if(skates)return {...s,pick:[22,-1,4,7,0,0],colors:[0,0,6,0,0,0],more:{},tone:0}
 s.pick=[...s.pick];s.more={...s.more};if([4,5,8].includes(s.pick[5]))s.pick[5]=0;for(const k of [4,5,8])delete s.more[k]
 return s
}
function tell(i,then,again=false,loose=false){
 const look=lastResult?.mission===i&&lastResult.pass&&!again?lastResult.look:travel[i]?.state
 const lumi=i<0||!look?null:renderer.figure({...copy(look),tone:look.tone,expression:0})
 $('main').inert=true
 get('toast').classList.remove('show')
 story.start(i,{lumi,pose:look&&(expression=>renderer.figure({...copy(look),tone:look.tone,expression})),layers:look&&((expression,skates)=>renderer.layers(partner(look,expression,skates))),photo:travel[i]?.thumb,perfect:i>=0&&records[i]===3,again,loose,seen:tale.seen[chapterOf(i)],all:best.every(p=>p>=passLine)},()=>{
  $('main').inert=false;stepBack('story')
  if(!tale.seen[chapterOf(i)]){tale.seen[chapterOf(i)]=true;save()}
  then()
 })
 markStory()
}
// The browser's back button closes the story and stays in the game. Browsers skip a step made before the player has
// touched the page, so the very first messages get theirs with the first tap.
async function markStory(){
 await leaving
 if(!story.open||location.hash==='#story')return
 if(navigator.userActivation&&!navigator.userActivation.hasBeenActive){
  for(const type of ['click','keydown'])window.addEventListener(type,markStory,{once:true})
  return
 }
 try{window.history.pushState({lumi:'story'},'','#story')}catch{}
}
function tellDue(i){
 const list=due(i),to=nextMission(i,best),all=best.every(p=>p>=passLine)
 // After an earlier place is passed again, the place his story leads to is done already. Then she chooses herself.
 const loose=!all&&list.length>0&&following(list.at(-1))!==to
 const step=()=>{
  if(list.length){const k=list.shift();tell(k,step,false,loose&&!list.length);return}
  if(all){travelBook();return}
  if(loose){missionMenu();return}
  begin(to);brief(to)
 }
 step()
}
// The back button never skips a date without asking.
function backFromStory(){
 if(!story.unseen){story.leave();return}
 story.hold(true)
 popDialog('데이트를 그만 볼까요?',text('지금 나가면 남은 데이트 장면과 함께 찍는 사진을 건너뛰어요. 나중에 미션 → 채팅에서 다시 볼 수 있어요.')+'<div class="row foot">'+main('quitStory','','나가기',true)+main('close','heart','계속 보기')+'</div>')
}
dialog.addEventListener('close',()=>{if(story.held&&!dialog.open){story.hold(false);markStory()}})
function chapterList(){
 const all=[-1,...order]
 const rows=all.map((i,j)=>{
  const c=i<0?intro:chapters[i],on=opened(i)
  return '<button type="button" data-act="retell:'+i+'" '+(on?'':'disabled')+'><b>'+(j||'♡')+'</b><span>'+(on?c.title:'아직 열리지 않은 이야기')+'<small>'+(i<0?'프롤로그':stages[missions[i].stage])+(unread(i)?' · <em>아직 못 본 이야기</em>':'')+'</small></span>'+icon(on?'right':'lock')+'</button>'
 }).join('')
 popDialog('첫눈 오는 날까지',loveBar()+text('이야기를 다시 보면 답장도 새로 고를 수 있어요.')+'<div class="chapters">'+rows+'</div><div class="row foot">'+main('missions','left','장소 선택',true)+'</div>',true)
}
function brief(i){
 const m=missions[i],active=mission===i
 const scene='<div class="missionBanner" style="background-image:linear-gradient(90deg,#281132d9,#33112f4d),url('+background(m.stage)+')"><img src="'+charms[i]+'" alt=""><div><strong>'+stages[m.stage]+'</strong><small>'+m.desc+'</small></div></div>'
 const title='<div class="briefTop"><strong>75점부터 합격</strong><span>100점 보상 · '+(i<6?bonusName(i)+' + ':'')+m.frame+' 프레임</span></div>'
 popDialog(m.name,scene+title+ruleList(i,null,active)+'<div class="row foot">'+main('missions','left','장소 선택',true)+main('start:'+i,'hanger',active?'계속 코디하기':'미션 시작')+'</div>',true)
 dialog.classList.add('details')
}
function begin(i,hint=-1){
 if(i<0||!missions[i])return
 const moved=mission!==i
 if(moved){history=[];future=[];front()}
 mission=lastMission=i;advice=hint
 if(moved)rememberStart()
 // Every date has its own wardrobe. What does not suit the new place goes back on the hanger.
 const before=[...state.pick],off=moved?tidy(state,i):0
 if(off)renderer.wear()
 if(hint>=0)cat=missions[i].rules[hint].cat
 else if(moved||cat===6)cat=0
 state.stage=missions[i].stage
 close();changeScreen('closet');save()
 if(off)toast(stages[missions[i].stage]+'에 어울리는 옷만 남겼어요.'+[['상의',0],['하의',1]].filter(([,c])=>before[c]!==state.pick[c]).map(x=>x[0]).join('와 ').replace(/.+/,'$&는 새로 골라 주세요.').replace(/^/,' ').trimEnd()+(before[2]!==state.pick[2]?' 신발은 임시로 신겼으니 직접 골라 보세요.':''))
}
const page=resultPage(get('result'),{icon,play,report:resultReport,settled(r){if(!r.seen){r.seen=true;keepResult(r)}}})
const missionLabel=i=>'미션 0'+(order.indexOf(i)+1)+' · '+missions[i].name
const sameLook=(a,b)=>['pick','colors','more','makeup'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]))
// Face, skin tone, place and framing all come from the submission. Only the clothes differ.
function resultShots(from){
 const now=copy(state),after=capture(false,960,1200)
 if(sameLook(from,now))return {before:after,after,same:true}
 try{
  Object.assign(state,{pick:[...from.pick],colors:[...from.colors],more:{...from.more},makeup:[...from.makeup]})
  renderer.wear()
  return {before:capture(false,960,1200),after,same:false}
 }finally{Object.assign(state,now);renderer.wear();resize()}
}
function grade(i){
 const {points,pass,stars,hits}=judge(state,i),old=records[i]
 // The first date starts from the morning she got up: undershirt, shorts and bed hair.
 const from=i===order[0]?{...copy(state),...fresh(),tone:state.tone,stage:state.stage}:start?.mission===i?start.look:state
 const thumb=capture(),shots=resultShots(from)
 const wasComplete=travel.every(Boolean)
 if(pass&&points>=(travel[i]?.points??0))travel[i]={points,state:copy(state),thumb}
 const complete=travel.every(Boolean)
 records[i]=Math.max(stars,old);best[i]=Math.max(points,best[i])
 if(pass)tale.open=Math.max(tale.open,Math.min(order.length-1,order.indexOf(i)+1))
 save()
 const victory=pass&&complete&&!wasComplete
 return {mission:i,look:copy(state),from:copy(from),points,pass,stars,hits,first:stars===3&&old<3,complete,next:nextMission(i,best),
  title:victory?'여덟 곳 모두 성공!':pass?'미션 성공!':'아쉬워요!',...shots,seen:false}
}
function keepResult(r){
 lastResult=r
 try{sessionStorage.setItem(resultKey,JSON.stringify(r))}catch{}
}
function readResult(){
 try{
  const r=JSON.parse(sessionStorage.getItem(resultKey))
  const picture=/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*$/
  if(!r||!missions[r.mission]||!missions[r.next]||!Array.isArray(r.hits)||r.hits.length!==4||!picture.test(r.before)||!picture.test(r.after))return null
  return {...r,look:readLook(r.look),from:readLook(r.from),points:Number(r.points),stars:Number(r.stars)}
 }catch{return null}
}
function openResult(i){
 if(dialog.open)dialog.close()
 if(runway>=0)showtime(-1)
 get('toast').classList.remove('show')
 $('main').inert=true;page.wait(missionLabel(i))
}
function closeResult(){
 page.hide();$('main').inert=false
 $('[data-act="beauty"]')?.focus({preventScroll:true})
}
function showResult(r,done){
 let scene=null
 // Without the meeting the page still shows the change of clothes and the score.
 if(!done)try{scene={...dateScene(r),her:renderer.figure({...copy(r.look),expression:0}),face:renderer.figure({...copy(r.look),expression:r.pass?4:5})}}catch(e){console.error(e)}
 return page.show(r,done,scene).catch(()=>{leaveResult();toast('결과 사진을 불러오지 못했어요. 다시 제출해 주세요.')})
}
async function submit(){
 if(mission<0||page.open)return
 const i=mission
 openResult(i);changeScreen('closet')
 // Let the page paint, and let a pending step back finish, before the photo shoot.
 await Promise.all([leaving,new Promise(r=>setTimeout(r,60))])
 let r
 try{r=grade(i)}catch(e){
  console.error(e);closeResult();toast('결과 사진을 만들지 못했어요. 다시 제출해 주세요.');return
 }
 keepResult(r)
 hints.add(i)
 try{window.history.pushState({lumi:'result'},'','#result')}catch{}
 await showResult(r,false)
}
function leaveResult(){
 closeResult();stepBack('result')
}
// Leaving with a button also takes the page out of the way of the browser's back button.
function stepBack(name){
 if(location.hash!=='#'+name)return
 if(window.history.state?.lumi===name){
  leaving=new Promise(done=>{released=()=>{released=null;done()};setTimeout(()=>released?.(),700)})
  window.history.back()
 }else window.history.replaceState(null,'',location.href.split('#')[0])
}
window.addEventListener('popstate',()=>{
 if(released){released();return}
 if(story.open){if(location.hash!=='#story')story.held?story.leave():backFromStory();return}
 if(location.hash==='#story')window.history.replaceState(null,'',location.href.split('#')[0])
 if(location.hash==='#result'&&lastResult&&renderer){
  if(!page.open){openResult(lastResult.mission);showResult(lastResult,lastResult.seen)}
 }else if(page.open){const r=page.data;closeResult();if(r)remindTale(r.mission)}
})
function wearSubmitted(r){
 if(mission!==r.mission){begin(r.mission);rememberStart(r.from)}
 if(JSON.stringify(readLook(state))!==JSON.stringify(readLook(r.look)))edit(()=>Object.assign(state,copy(r.look)))
}
function resultReport(r){
 const i=r.mission,m=missions[i],{pass,hits}=r,ready=r.stars===3,fix=hits.findIndex(k=>!k)
 const line=r.first?(i<6?bonusName(i)+' 아이템과 ':'')+m.frame+' 프레임을 얻었어요!':ready?'네 가지 조건을 모두 완성했어요.':pass?'합격했어요. 남은 한 가지도 맞추면 보상을 얻어요.':'약속 시간까지 조금 남았어요. '+m.rules[fix].why
 const gifts=r.first?'<div class="gifts">'+(i<6?'<img alt="'+bonusName(i)+'" src="'+thumbnail(prize[i],bonus(prize[i]))+'">':'')+'<img alt="보상 프레임" src="'+charms[i]+'"></div>':''
 const shot=(n,k,t)=>'<button type="button" data-act="compare:'+n+'" aria-pressed="'+(n===1)+'"><img data-shot="'+k+'" alt=""><span>'+t+'</span></button>'
 const compare='<div class="compare">'+(r.same?'<p>시작할 때와 같은 코디예요.</p>':shot(0,'before','비포')+shot(1,'after','애프터'))+main('replay','rotate','변신 다시 보기',true)+'</div>'
 const head='<div class="briefTop"><strong>코디 평가</strong><span>'+(pass?'합격 기준 75점':!hits[0]?'필수 조건을 먼저 맞춰 주세요.':'합격까지 '+(passLine-r.points)+'점이 더 필요해요.')+'</span></div>'
 const go=pass&&due(i).length?main('tale:'+i,'heart',following(i)===undefined?'마지막 이야기':'다음 이야기'):pass&&r.complete?main('travel','album','합격 앨범'):pass?main('next:'+r.next,'right','다음 장소'):main('suggest:'+fix,'spark',titles[m.rules[fix].cat]+' 추천 보기')
 return '<div class="resultScroll"><div class="resultNote"><p>'+line+'</p>'+gifts+'</div>'+compare+head+ruleList(i,hits,true,r.look)+'</div>'+
  '<div class="row foot">'+main('retry','hanger','다시 코디',true)+(ready?main('reward','camera','기념 촬영',true):'')+go+'</div>'
}
function soundMenu(){
 const slider=(title,k)=>'<label class="slider"><b>'+title+'</b><input type="range" aria-label="'+title+'" data-sound="'+k+'" min="0" max="100" value="'+Math.round(volumes[k]*100)+'"><span>'+Math.round(volumes[k]*100)+'%</span></label>'
 popDialog('사운드',text('♫  Soda Satellite  ·  Lumi Closet')+slider('배경음','music')+slider('효과음','fx')+'<div class="row foot">'+main('mute',volumes.mute?'sound':'mute',volumes.mute?'소리 켜기':'모두 끄기',true)+main('close','check','완료')+'</div>')
}
dialog.addEventListener('input',e=>{
 const k=e.target.dataset.sound
 if(!k)return
 volumes[k]=Number(e.target.value)/100;volume();save()
 e.target.nextElementSibling.textContent=e.target.value+'%'
})
dialog.addEventListener('change',e=>{if(e.target.dataset.sound==='fx')play('wear')})
function help(){
 popDialog('루미 클로젯',text('도윤과의 데이트에 입고 갈 옷을 고르고, 화장을 마치면 데이트하러 가기를 눌러 보세요. 도윤의 반응으로 결과를 알 수 있어요. 75점부터 합격이고, 합격하면 이야기와 다음 장소가 열려요. 도윤에게 보낼 답장을 고르거나 100점 코디를 입으면 호감도가 올라가요.')+line('둘러보기',text('화보 모델은 좌우로 밀어 추천 코디를 바꿔요. 휠이나 돋보기로 확대하고, 두 번 눌러 전체 모습을 확인해요.'))+line('코디하기',text('옷을 선택하고 아래 색상표를 눌러 물들여요. 소품은 부위별로 겹쳐 쓸 수 있어요. 가방은 백팩까지 한 번에 하나만 착용해요. 선택한 소품을 한 번 더 눌러 빼세요. 화보 쇼에서 신발부터 얼굴까지 가까이 볼 수 있어요. 주사위로 랜덤 코디, 얼굴 버튼으로 피부 톤과 표정을 바꿀 수 있어요.'))+line('미션과 사진',text('화면의 장소 이름을 눌러 조건을 보세요. 어려우면 힌트 보기로 점수와 추천을 확인할 수 있어요. 35점짜리 필수 조건과 나머지 두 가지를 맞추면 합격해요. 100점을 받으면 보상 사진 프레임이 열려요. 6개 미션에서는 오비트 아이템도 받아요. 미션 목록에서 자유 코디로 전환할 수 있어요. 합격 앨범에는 장소별 최고점 코디가 자동으로 남아요. 동점이면 가장 최근 코디가 남아요.'))+line('저장과 단축키',text('코디북에 12개까지 저장할 수 있어요. 파일을 옮기기 전 코디북에서 기록을 백업하세요. ← → 룩 전환 · 1~7 카테고리 · R 랜덤 · Ctrl+Z / Y 취소와 다시 실행'))+line('개인정보',text('이름이나 연락처를 묻지 않아요. 코디, 점수, 이야기 기록은 이 기기 안에만 저장되고 밖으로 보내지 않아요. 앱이나 브라우저의 데이터를 지우면 기록도 함께 지워져요.'))+'<div class="row foot">'+main('credits','music','제작 정보',true)+main('close','check','확인')+'</div>')
}
function capture(full=false,w=full?1440:448,h=full?1800:560){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d')
 const detail=full&&closeup
 const sh=detail?h:Math.round(h*.946),y=detail?0:.02*h
 renderer.snapshot(w,sh,!full)
 drawSky(c,state.stage,w/h,.5,detail?1.28:y/h+renderer.view.base*sh/h,.922,true)
 atmosphere(g,w,h,state.stage,fx.time,false,true)
 g.drawImage(doll,0,y,w,sh)
 atmosphere(g,w,h,state.stage,fx.time,true,true)
 if(full){
  sign(g,w,h)
 }
 if(full)decorate(g,w,h,state.frame)
 resize()
 return c.toDataURL(full?'image/png':'image/webp',.915)
}
function refitSavedPhotos(){
 const list=[...book,...travel].filter(v=>v&&refitPictures.has(v))
 if(!list.length)return
 const prev=copy(state)
 try{
  for(const item of list){
   Object.assign(state,copy(item.state))
   renderer.wear();item.thumb=capture();refitPictures.delete(item)
  }
 }finally{Object.assign(state,prev);renderer.wear();resize()}
}
function photo(){
 play('shutter')
 photoData=capture(true)
 popDialog('오늘의 루미','<img class="shot" alt="촬영한 루미" src="'+photoData+'">'+text('1440 × 1800 px · PNG')+'<div class="row foot">'+main('close','camera','다시 찍기',true)+main('download','download','사진 저장')+'</div>',false)
}
function addLook(replace=-1){
 if(book.length===12&&replace<0){showBook(true);return}
 const data={state:copy(state),thumb:capture(),time:new Date().toLocaleDateString('ko-KR')}
 if(replace<0)book.unshift(data);else book[replace]=data
 save();if(disk)toast('코디북에 저장했어요 ♡')
 play('save');sparkle(true);heads()
}
function showBook(replacing=false){
 const grid=book.map((b,i)=>'<button class="look" data-act="'+(replacing?'replace':'view')+':'+i+'"><img alt="코디 '+(i+1)+'" src="'+b.thumb+'"><span>'+b.time+'</span></button>').join('')
 popDialog('코디북  ·  '+book.length+' / 12',text(replacing?'가득 찼어요. 덮어쓸 코디를 골라 주세요.':book.length?'마음에 드는 코디를 골라 다시 입어 보세요.':'아직 코디가 없어요. 첫 코디를 저장해 볼까요?')+'<div class="album">'+grid+'</div>'+(replacing?'':'<div class="row foot">'+main('backup','save','기록 백업',true)+main('save','heart','현재 코디 저장')+'</div>'),true)
 dialog.classList.add('lookBook')
}
let proposed=null,previousProfile=null,reading=0
function profileStats(data,label){
 const left=data.book.length,passed=data.travel.filter(Boolean).length,stars=data.records.reduce((a,b)=>a+b,0)
 return '<div class="transferStats"><strong>'+label+'</strong><div><span>코디 <b>'+left+'</b>개</span><span>합격 <b>'+passed+'</b>곳</span><span>별 <b>'+stars+'</b>개</span></div></div>'
}
function backupMenu(){
 proposed=null
 popDialog('기록 백업 · 복원',profileStats(current(),'내 기록')+
  text('지금 입은 옷과 코디북, 합격 앨범, 미션 점수, 보상과 사운드 설정을 파일 하나에 담아요.')+
  (disk?'':text('브라우저 자동 저장을 쓸 수 없어요. 창을 닫기 전에 파일을 저장하세요.'))+
  '<div class="row foot">'+main('exportProfile','download','백업 저장')+main('importProfile','upload','파일 열기',true)+'</div>'+
  '<input id="pickBackup" type="file" accept=".json,application/json" hidden>'+
  text('파일을 열면 복원할 기록을 미리 볼 수 있어요. 다른 브라우저에서도 같은 게임으로 불러오세요.')+
  '<div class="row foot">'+main('book','left','코디북',true)+(previousProfile?main('checkPrevious','undo','복원 되돌리기',true):'')+'</div>')
 dialog.classList.add('backup')
 const file=get('pickBackup')
 file.addEventListener('change',async()=>{
  if(!file.files[0])return
  const n=++reading
  const here=()=>dialog.open&&file.isConnected&&reading===n
  dialog.querySelector('[data-act="importProfile"]').disabled=true
  try{
   const loaded=await importFile(file.files[0])
   if(here())reviewProfile(loaded)
  }catch{
   if(here())popDialog('파일을 확인해 주세요',text('루미 클로젯에서 저장한 백업 파일을 선택하세요. 파일을 읽지 못해 내 기록은 그대로 두었어요.')+main('backup','left','다시 선택하기',true))
  }
 })
}
function reviewProfile(profile,undo=false){
 if(!profile)return
 proposed=profile
 const label=undo?'복원 전 기록':'파일 속 기록'
 popDialog(undo?'복원을 되돌릴까요?':'이 기록을 불러올까요?',profileStats(current(),'내 기록')+profileStats(profile,label)+
  text('현재 기록 전체가 바뀝니다. 창을 새로 열기 전까지 한 단계 되돌릴 수 있어요.')+
  main('exportProfile','download','먼저 내 기록 백업하기',true)+
  '<div class="row foot">'+main('backup','left','취소',true)+main('applyProfile','check',undo?'되돌리기':'복원하기')+'</div>')
 dialog.classList.add('backup')
}
async function applyProfile(){
 const p=proposed
 if(!p)return
 // Commit with one write. A quota error leaves the original state untouched.
 try{localStorage.setItem(key,JSON.stringify(p))}catch{
  popDialog('저장 공간을 확인해 주세요',text('브라우저에 기록을 저장할 수 없어 복원을 취소했어요. 내 기록은 그대로 남아 있어요.')+main('backup','left','돌아가기',true))
  return
 }
 previousProfile=copy(current());proposed=null
 Object.assign(state,p.state);book=p.book;records=p.records;best=p.best
 travel.splice(0,travel.length,...p.travel)
 mission=p.mission;lastMission=p.lastMission
 Object.assign(tale,p.story)
 Object.assign(volumes,p.volumes);volume()
 rememberStart();lastResult=null
 try{sessionStorage.removeItem(resultKey)}catch{}
 disk=true;history=[];future=[];advice=-1;focused=0;cat=0
 close();front();renderer.wear();changeScreen('closet');resize();refitSavedPhotos();save()
 toast('기록을 불러왔어요. 코디북에서 되돌릴 수 있어요.')
}
// A saved look can hold rewards from before starting over. They have to be won again.
function lockRewards(){
 let n=0
 for(let c=0;c<6;c++)if(state.pick[c]===reward&&!earned(c)){state.pick[c]=c<2?bare:0;state.colors[c]=0;n++}
 if(reward in state.more&&!earned(5)){delete state.more[reward];n++}
 return n
}
function askRestart(){
 popDialog('처음부터 다시 할까요?',text('점수와 별, 합격 앨범, 도윤과의 이야기와 호감도가 모두 지워지고 첫 채팅부터 시작해요. 지운 기록은 되돌릴 수 없어요.')+text('코디북에 저장한 코디는 그대로 남아요.')+'<div class="row foot">'+main('close','','취소',true)+main('restart','reset','처음부터')+'</div>')
}
function restart(){
 Object.assign(state,fresh(),{frame:0,stage:missions[order[0]].stage})
 records.fill(0);best.fill(0);travel.fill(null);Object.assign(tale,freshStory())
 mission=lastMission=order[0]
 rememberStart();lastResult=null
 try{sessionStorage.removeItem(resultKey)}catch{}
 history=[];future=[];advice=-1;focused=0;cat=0;hints.clear()
 close();front();renderer.wear();changeScreen('closet');save()
 tell(-1,()=>{});title.leave()
}
function viewLook(i){
 const b=book[i]
 popDialog('저장한 코디','<img class="shot sm" src="'+b.thumb+'" alt="저장한 코디">'+text(b.state.pick.map((k,c)=>itemName(c,k)).concat(Object.keys(b.state.more||{}).map(j=>names[5][j])).filter(t=>t!=='벗기').join(' · '))+'<div class="row foot">'+main('book','left','목록',true)+main('remove:'+i,'trash','삭제',true)+main('load:'+i,'hanger','입기')+'</div>')
}
function confirmAction(question,a,t){
 popDialog(question,'<div class="row foot">'+main('close','','취소',true)+main(a,'check',t)+'</div>')
}
function magnify(on){
 closeup=on
 const refresh=document.body.classList.contains('closer')!==on
 document.body.classList.toggle('closer',on||screen==='beauty')
 heads();if(refresh)resize()
}
function front(){
 renderer.reset();magnify(false)
}
function equip(c){
 let i=bonus(c)
 if(c===5){if(state.pick[c]!==i)chooseAccessory(state,i)}
 else state.pick[c]=i
 state.colors[c]=defaults[c][i]
}
async function act(cmd){
 const [a,index]=cmd.split(':'),i=Number(index)
 if(!['submit','skip','replay','capture','random','save','pick','color','tab','brush','shade','tone','mood','scene','undo','redo','zoom'].includes(a))play('tap')
 if(page.open&&!['submit','skip','replay','compare'].includes(a)){
  if(!page.settled)return
  const r=page.data
  leaveResult()
  if(['retry','suggest','reward'].includes(a))wearSubmitted(r)
  if(a==='retry')remindTale(r.mission)
 }
 switch(a){
 case 'lookbook':openEditorial();break
 case 'capLook':chooseLook(capLook);break
 case 'look':chooseLook(looks[i]);break
 case 'runway':showtime(0);break
 case 'endShow':showtime(-1);break
 case 'endPhoto':showtime(-1);changeScreen('photo');break
 case 'pause':
  if(runway>=runtime){showtime(0);break}
  paused=!paused;get('showPause').textContent=paused?'계속 보기':'일시 정지';break
 case 'tab':if(advice>=0&&missions[mission]?.rules[advice]?.cat!==i)advice=-1;cat=i;play('tab');paint()
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
   Array.from(get('items').children).forEach((el,j)=>el.animate([{opacity:.48,translate:'0 5%'},{opacity:1,translate:'0 0'}],{duration:184,delay:j*12,easing:'ease-out',fill:'backwards'}))
  break
 case 'gear':{
  if(!earned(i)){brief(prize.indexOf(i));break}
  focused=i
  if(state.pick[i]===bonus(i)){
   if(i===5&&cat===6&&get('items').children[i].classList.contains('focusDye'))edit(()=>chooseAccessory(state,bonus(i)),'wear')
   else{paint();play('tab')}
  }else edit(()=>equip(i),'wear',true)
  break
 }
 case 'set':edit(()=>{for(let j=0;j<6;j++)if(earned(j)){equip(j);focused=j}},'roll',true);break
 case 'pick':edit(()=>{if(cat===5){chooseAccessory(state,i);return}if(state.pick[cat]===i)return;state.pick[cat]=i;state.colors[cat]=defaults[cat][i]},'wear',true);break
 case 'color':edit(()=>state.colors[cat===6?focused:cat]=i,'paint');break
 case 'undo':undo();break
 case 'redo':undo(true);break
 // Back to the very beginning: undressed, the first date, the first messages, no scores. Only the lookbook and the sound stay.
 case 'reset':askRestart();break
 case 'restart':restart();break
 case 'quitStory':dialog.close();story.leave();break
 case 'home':save();close();front();title.show();break
 // The curtain opens onto the closet, or onto the first messages for a new player.
 case 'begin':if(title.open&&!title.leaving){play('goal');if(!tale.seen[0])tell(-1,()=>{});title.leave()}break
 case 'random':if(screen!=='beauty')randomize();break
 case 'beauty':if(!remind())changeScreen('beauty');break
 case 'anyway':close();changeScreen('beauty');break
 case 'dress':close();cat=i;advice=-1;paint();save();break
 case 'brush':brush=i;play('tab');paint();get('items').scrollTop=0;break
 case 'shade':edit(()=>state.makeup[brush]=i,'paint');break
 case 'studio':changeScreen('studio');break
 case 'closet':changeScreen('closet');break
 case 'photo':changeScreen('photo');break
 case 'stage':if(mission>=0){missionMenu();break}edit(()=>state.stage=(state.stage+1)%stages.length,'paint');toast(stages[state.stage]);break
 case 'scene':edit(()=>state.stage=i,'paint');break
 case 'mood':edit(()=>state.expression=i,'paint');break
 case 'tone':edit(()=>state.tone=i,'paint');break
 case 'frame':
  if(i&&records[i-1]<3){toast('「'+missions[i-1].name+'」 미션에서 별 3개를 모아 보세요.');break}
  edit(()=>state.frame=i,'paint');toast(i?missions[i-1].frame+' 프레임 적용':'기본 프레임 적용');break
 case 'capture':photo();break
 case 'download':downloadImage(photoData,'Lumi');savedNote();break
 case 'travel':travelBook();break
 case 'revisit':revisit(i);break
 case 'wearBest':{
  if(!travel[i])break
  begin(i);front();edit(()=>Object.assign(state,copy(travel[i].state)),'wear',true)
  toast(stages[missions[i].stage]+'에서 입었던 최고점 코디예요.')
  break
 }
 case 'tourPrint':{
  const target=dialog.querySelector('[data-act="tourPrint"]')
  if(!target||target.disabled)break
  target.disabled=true;target.querySelector('span').textContent='만드는 중…'
  await new Promise(r=>setTimeout(r,40))
  try{const sheet=await printTravelAlbum(travel,charms);downloadImage(sheet,'Lumi-Album');if(window.LumiNative)play('save');else savedNote()}
  catch{popDialog('앨범 저장',text('사진을 불러오지 못했어요. 앨범을 다시 열어 주세요.')+main('travel','left','앨범으로'))}
  finally{target.disabled=false;if(target.textContent==='만드는 중…')target.querySelector('span').textContent='앨범 저장'}
  break
 }
 case 'left':case 'right':
  if(screen==='beauty')break
  chooseLook(stepLook(state,a==='left'?-1:1,looks.filter(suited)))
  break
 case 'front':front();break
 case 'zoom':magnify(renderer.zoom()>1);play('tab');break
 case 'missions':missionMenu();break
 case 'mission':if(isOpen(i))brief(i);break
 case 'brief':brief(mission);break
 case 'hint':hints.add(i);brief(i);dialog.querySelector('.rule')?.focus?.();break
 case 'free':mission=-1;advice=-1;close();changeScreen('closet');save();break
 case 'start':begin(i);break
 case 'next':begin(i);brief(i);break
 case 'tale':tellDue(i);break
 case 'chapters':chapterList();break
 case 'retell':close();tell(i,chapterList,true);break
 case 'suggest':if(mission>=0)begin(mission,i);break
 case 'submit':submit();break
 case 'skip':page.skip();break
 case 'replay':page.replay();break
 case 'compare':page.compare(i);break
 case 'reward':close();state.frame=mission+1;advice=-1;changeScreen('photo');save();break
 case 'help':help();break
 case 'credits':popDialog('제작 정보',text('Lumi Closet · Seoul Edition · 오리지널 화보 모델과 의상')+text('오리지널 BGM 〈Soda Satellite〉 · 효과음 Web Audio')+text('글꼴  Pretendard · Fredoka')+'<details><summary>오픈소스 라이선스</summary><pre></pre></details>'+main('help','left','도움말',true));dialog.querySelector('pre').textContent=get('licenses').textContent;break
 case 'sound':soundMenu();break
 case 'mute':volumes.mute=!volumes.mute;volume();soundMenu();save();heads();break
 case 'book':showBook();break
 case 'backup':backupMenu();break
 case 'exportProfile':try{await exportFile(current())}catch{exportError()}break
 case 'importProfile':get('pickBackup').click();break
 case 'checkPrevious':reviewProfile(previousProfile,true);break
 case 'applyProfile':applyProfile();break
 case 'save':close();addLook();break
 case 'replace':confirmAction('이 코디를 덮어쓸까요?','overwrite:'+i,'덮어쓰기');break
 case 'overwrite':close();addLook(i);break
 case 'view':viewLook(i);break
 case 'load':close();front();{let off=0,locked=0;edit(()=>{Object.assign(state,{more:{}},copy(book[i].state));locked=lockRewards();off=tidy(state,mission)},'wear',true);if(locked)toast('아직 얻지 않은 보상은 빼고 입었어요.');else if(off)toast('이 데이트에 어울리는 옷만 입었어요.')}break
 case 'remove':confirmAction('이 코디를 삭제할까요?','delete:'+i,'삭제');break
 case 'delete':book.splice(i,1);save();showBook();break
 case 'close':close();break
 }
}
let keyboard=false
const going=()=>{
 if(!tale.seen[0])return {}
 const to=best.every(p=>p>=passLine)?-1:mission>=0&&best[mission]<passLine?mission:nextMission(mission>=0?mission:order.at(-1),best)
 return {going:true,next:to<0?'여덟 곳 모두 합격':missionLabel(to)}
}
const title=titleScreen(get('title'),JSON.parse(get('openingArt').textContent),{facts:going,blocked:()=>story.open||page.open})
async function init(){
 await prepareArt()
 title.step(70,'서울 룩북을 펼치는 중…')
 renderer=await fittingRoom(doll,state)
 resize()
 refitSavedPhotos()
 paint()
 lastResult=readResult()
 if(location.hash==='#result'){
  if(lastResult){openResult(lastResult.mission);await showResult(lastResult,lastResult.seen)}
  else window.history.replaceState(null,'',location.href.split('#')[0])
 }else if(location.hash==='#story')window.history.replaceState(null,'',location.href.split('#')[0])
 let last=clock()
 function loop(now){
  if(!document.hidden&&now-last>14){
   const dt=Math.min(.115,(now-last)*.001)
   updateRunway(dt)
   if(!page.open&&!story.open&&(!title.open||title.leaving)&&(runway<0||!paused)){renderer.render(dt);fx.draw(dt,runway>=0?6:state.stage,renderer.view)}
   last=now
  }
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
 window.addEventListener('resize',resize)
 window.addEventListener('lumi:nativeback',event=>{
  if(title.open){if(!dialog.open)return;close()}
  else if(story.open){if(dialog.open)close();else backFromStory()}
  else if(dialog.open)close()
  else if(page.open){if(page.settled)act('retry');else page.skip()}
  else if(runway>=0)showtime(-1)
  else if(closeup)front()
  else if(screen!=='closet')changeScreen('closet')
  else if(cat!==0){cat=0;advice=-1;paint()}
  else return
  event.preventDefault()
 })
 document.addEventListener('pointerdown',()=>{keyboard=false;unlock()})
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]')
  if(b&&!b.disabled)act(b.dataset.act)
 })
 document.addEventListener('keydown',e=>{
  keyboard=true
  unlock()
  if(title.open)return
  if(story.open&&!dialog.open){
   if(e.key==='Escape'){e.preventDefault();backFromStory()}
   else if(/^[1-3]$/.test(e.key))story.answer(e.key-1)
   else if([' ','Enter','ArrowRight'].includes(e.key)&&!e.target.closest('button')){e.preventDefault();story.next()}
   return
  }
  if(dialog.open)return
  if(page.open){if(e.key==='Escape'){if(page.settled)act('retry');else page.skip()}return}
  let key=e.key.toLowerCase(),a=''
  if(runway>=0){if(key==='escape')act('endShow');else if(key===' '){e.preventDefault();act('pause')}return}
  if(e.metaKey||e.ctrlKey){
   if(key==='z')a=e.shiftKey?'redo':'undo'
   if(key==='y')a='redo'
  }else if(key==='arrowleft'||key==='arrowright')a=key.slice(5)
  else if(key==='escape')a='closet'
  else if(!e.repeat&&key==='r')a='random'
  else if(/^[1-7]$/.test(key)&&screen==='closet')a='tab:'+(Number(key)-1)
  if(a){e.preventDefault();act(a)}
 })
 doll.addEventListener('pointerdown',e=>{
  if(runway>=0||screen==='beauty'||!e.isPrimary)return
  doll.setPointerCapture(e.pointerId);drag={origin:e.clientX}
 })
 doll.addEventListener('pointermove',e=>{
  if(!drag||!e.isPrimary)return
   if(Math.abs(e.clientX-drag.origin)>45){act(e.clientX>drag.origin?'left':'right');drag=null}
 })
 doll.addEventListener('lostpointercapture',()=>drag=null)
 doll.addEventListener('wheel',e=>{
  if(runway>=0||screen==='beauty')return
  e.preventDefault();let prev=closeup;closeup=renderer.zoom(e.deltaY>0?-.16:.16)>1
  if(prev!==closeup)magnify(closeup)
 },{passive:false})
 doll.addEventListener('dblclick',()=>{if(runway<0&&screen!=='beauty')front()})
 if(page.open)title.hide()
 else title.ready()
}
init().catch(err=>{
 console.error(err)
 title.hide();get('title').hidden=false;get('title').querySelector('.openFoot').innerHTML='<div id="loading"><small>화면을 열지 못했어요. Chrome 또는 Edge에서 다시 열어 주세요.</small><button type="button">다시 열기</button></div>'
 get('title').querySelector('button').onclick=()=>location.reload()
})
