// Render exactly the same cues as the game in a non-realtime Web Audio context.
const fs=require('fs'),es=require('esbuild')
module.exports=async(page,events,fps,seconds)=>{
 const code=es.buildSync({absWorkingDir:__dirname,entryPoints:['audio.js'],bundle:true,write:false,format:'iife',globalName:'LumiSound',platform:'browser'}).outputFiles[0].text
 await page.addScriptTag({content:code})
 const track=await page.evaluate(async({events,fps,seconds})=>{
  const ctx=new OfflineAudioContext(2,Math.ceil(seconds*44100),44100)
  const out=ctx.createGain();out.connect(ctx.destination);out.gain.value=.99
  const cue=(sound,start)=>LumiSound.voice(ctx,out,sound,start)
  const list={tab:'tab',color:'paint',scene:'paint',frame:'paint',pose:'tab',mood:'paint',pick:'wear',gear:'wear',save:'save',capture:'shutter',runway:'roll',set:'roll',stage:'paint',random:'roll'}
  for(let [i,cmds] of Object.entries(events)){
   let at=i/fps,key=cmds.at(-1).split(':')[0]
   cue(key==='submit'?(at<8.5?'score':'goal'):(list[key]||'tap'),at)
   if(key==='runway'){
    for(let j=1;j<=7;j++)cue('step',at+j*60/108)
    cue('turn',at+5.45);cue('shutter',at+4.38);cue('shutter',at+7.96)
   }
  }
  const rendered=await ctx.startRendering(),n=rendered.length
  const output=new Int16Array(n*2)
  for(let channel=0;channel<2;channel++){
   const samples=rendered.getChannelData(channel)
   for(let j=0;j<n;j++)output[j*2+channel]=Math.round(Math.max(-1,Math.min(1,samples[j]))*32766)
  }
  const array=new Uint8Array(output.buffer),pieces=[]
  for(let n=0;n<array.length;n+=49152)pieces.push(btoa(String.fromCharCode(...array.subarray(n,n+49152))))
  return pieces.join('')
 },{events,fps,seconds})
 fs.writeFileSync('cues.pcm',Buffer.from(track,'base64'))
}
