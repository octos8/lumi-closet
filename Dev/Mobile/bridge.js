import {Capacitor} from '@capacitor/core'
import {App} from '@capacitor/app'
import {Filesystem,Directory} from '@capacitor/filesystem'
import {Share} from '@capacitor/share'

const base64=blob=>new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onerror=()=>reject(reader.error)
 reader.onload=()=>resolve(reader.result.split(',')[1])
 reader.readAsDataURL(blob)
})
let busy=false
async function deliver(kind,source){
 if(busy)return
 const path={'Lumi':'Lumi-Picture.png','Lumi-Album':'Lumi-Album.png',backup:'Lumi-Closet.json'}[kind]
 if(!path)throw new Error('Unsupported format')
 busy=true
 try{
  const data=kind==='backup'?await base64(source):source.split(',')[1]
  if(!data)throw new Error('Empty export')
  const {uri}=await Filesystem.writeFile({path:'Lumi/'+path,data,directory:Directory.Cache,recursive:true})
  await Share.share({title:kind==='backup'?'루미 클로젯 백업':'루미의 코디',files:[uri],dialogTitle:'파일 저장 또는 공유'})
 }catch(e){
  if(!/cancel|dismiss|취소/i.test(String(e?.message)))throw e
 }finally{busy=false}
}
if(Capacitor.isNativePlatform()){
 window.LumiNative={deliver}
 if(Capacitor.getPlatform()==='android'){
  App.addListener('backButton',async()=>{
   const action=new Event('lumi:nativeback',{cancelable:true})
   if(window.dispatchEvent(action))await App.minimizeApp()
  })
 }
 App.addListener('appStateChange',({isActive})=>{
  window.dispatchEvent(new CustomEvent('lumi:active',{detail:isActive}))
 })
}

