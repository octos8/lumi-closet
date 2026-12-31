import {names,makeup,fresh,poseCount,moods,stages,toneColors,dyes,slots} from './data.js'
import {freshStory,count as chapters} from './tale.js'
import {missions,recordPoints,order,passLine} from './missions.js'

const count=missions.length
const legacySlot=k=>Number(k)===8?'back':slots[k]
export const refitPictures=new WeakSet()
const valid=test=>{if(!test)throw new Error('invalid profile')}
function id(x,n,min=0){valid(Number.isInteger(x)&&x>=min&&x<n);return x}
function arr(x,n,parse){valid(Array.isArray(x)&&x.length===n);return x.map(parse)}
function row(x){valid(x&&typeof x==='object'&&!Array.isArray(x));return x}
// Pictures of the retired 3D figures are taken again with the photographic model.
export const retired=new WeakSet()
function readState(s,old=false){
 row(s)
 const pick=arr(s.pick,6,(k,i)=>id(old&&i===3&&k===8?9:k,names[i].length,i<4?-1:0))
 const colors=arr(s.colors,6,v=>id(v,dyes.length))
 const more={},taken=new Set([legacySlot(pick[5])])
 for(const [k,v] of Object.entries(row(s.more??{}))){
  valid(/^[1-9]\d?$/.test(k)&&Number(k)<names[5].length&&!!pick[5]&&!taken.has(legacySlot(k)))
  taken.add(legacySlot(k))
  more[k]=id(v,dyes.length)
 }
 // Previously backpack and handbag had different slots. Keep the active
 // bag, or the handbag if an unrelated accessory was the last touched.
 if(pick[5]===8){delete more[4];delete more[5]}
 else if(slots[pick[5]]==='bag'||4 in more||5 in more)delete more[8]
 id(s.pose??0,poseCount)
 const state={pick,colors,tone:id(s.tone??0,toneColors.length),more,makeup:arr(Array.isArray(s.makeup)&&s.makeup.length===4?[...s.makeup,0]:s.makeup??makeup.map(()=>0),makeup.length,(v,i)=>id(v,makeup[i].names.length)),stage:id(s.stage??0,stages.length),pose:0,expression:id(s.expression??0,moods.length),avatar:2,frame:id(s.frame??0,count+1)}
 if(id(s.avatar??(old?0:2),3)!==2)retired.add(state)
 return state
}

function readImage(data){
 valid(typeof data==='string'&&data.length<=1600000&&/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*$/.test(data))
 return data
}
function readLook(o,old){
 row(o)
 const time=o.time??''
 valid(typeof time==='string'&&/^[\d.\s\-/년월일]{0,40}$/.test(time))
 return {state:readState(o.state,old),thumb:readImage(o.thumb),time}
}
function readRecord(o,i){
 if(!o)return null
 row(o)
 const state=readState(o.state),points=id(o.points,101)
 valid(points>=passLine&&recordPoints(state,i,points)&&missions[i].stage===state.stage)
 return {points,state,thumb:readImage(o.thumb)}
}
function readVolume(v,backup){
 if(v==null)return backup
 valid(typeof v==='number'&&v>=0&&v<=1)
 return v
}
// Recognise the old item numbering without ever injecting backup data into markup.
export function readProfile(raw,strict=false){
 const source=row(raw)
 const old=!source.edition
 if(strict){
  valid(source.edition===3&&source.state&&source.volumes&&source.book&&source.records&&source.travel&&source.best)
  for(const k of ['records','best','travel'])valid(Array.isArray(source[k])&&source[k].length===count)
  valid(typeof source.volumes.mute==='boolean')
 }
 const read=(fn,alt)=>{try{return fn()}catch(e){if(strict)throw e;return alt}}
 const state=read(()=>readState(source.state,old),fresh())
 const book=[]
 if(strict)valid(Array.isArray(source.book)&&source.book.length<=12)
 if(Array.isArray(source.book))for(const o of source.book.slice(0,12)){
  const t=read(()=>readLook(o,old),null)
  if(t)book.push(t)
 }
 const records=missions.map((_,i)=>read(()=>id(source.records?.[i],4),0))
 const best=missions.map((_,i)=>read(()=>id(source.best?.[i],101),0))
 const travel=missions.map((_,i)=>read(()=>readRecord(source.travel?.[i],i),null))
 if(strict){
  travel.forEach((t,i)=>{
   if(t)valid(t.points===best[i]&&records[i]===(best[i]===100?3:2))
   else valid(best[i]<passLine)
  })
 }
 const refit=source.season==='seoul'&&source.fitVersion!==3
 for(const item of [...book,...travel])if(item&&(refit||retired.has(item.state)))refitPictures.add(item)
 const v=source.volumes||{}
 const volumes={music:read(()=>readVolume(v.music,.34),.34),fx:read(()=>readVolume(v.fx,.56),.56),mute:v.mute===true}
 const mission=read(()=>id(source.mission,count,source.edition===3?-1:0),order[0])
 const lastMission=read(()=>id(source.lastMission,count),order[0])
 return {edition:3,fitVersion:3,season:source.season==='seoul'?'seoul':'',state,book,records,volumes,mission,best,travel,lastMission,story:readStory(source.story,best,records,strict)}
}
// Places open one after another. Records from before the story keep every place they had reached.
function readStory(raw,best,records,strict){
 if(raw===undefined||raw===null){
  const s=freshStory()
  order.forEach((i,j)=>{if(best[i]>=passLine||records[i]>1)s.open=Math.max(s.open,Math.min(j+1,count-1));else if(best[i])s.open=Math.max(s.open,j)})
  s.seen[0]=[...best,...records].some(Boolean)
  return s
 }
 try{
  row(raw)
  return {open:id(raw.open,count),seen:arr(raw.seen,chapters,v=>{valid(typeof v==='boolean');return v}),
   // Records from before the answers simply have none yet.
   picks:raw.picks===undefined?freshStory().picks:arr(raw.picks,count*2,v=>id(v,3,-1))}
 }catch(e){if(strict)throw e;return readStory(null,best,records)}
}
export function exportFile(profile){
 const blob=new Blob([JSON.stringify({format:'lumi-closet',version:1,profile})],{type:'application/json'})
 if(window.LumiNative)return window.LumiNative.deliver('backup',blob)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download='Lumi-Closet-'+new Date().toISOString().slice(0,10)+'-'+Date.now().toString().slice(-6)+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
export async function importFile(file){
 valid(file&&file.size<7*1024*1024)
 const data=JSON.parse(await file.text())
 valid(data?.format==='lumi-closet'&&data.version===1)
 const profile=readProfile(data.profile,true)
 for(const look of [...profile.travel,...profile.book]){
  if(!look)continue
  const image=new Image()
  image.src=look.thumb
  await image.decode()
  valid(image.naturalWidth>0&&image.naturalWidth<=768&&image.naturalHeight<=960)
 }
 return profile
}
