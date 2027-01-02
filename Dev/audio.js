let ctx,soundtrack,bgm,sfx,started=false
export const volumes={music:.34,fx:.56,mute:false}
export function volume(){
 if(!ctx)return
 bgm.gain.setTargetAtTime(volumes.mute?0:volumes.music*.58,ctx.currentTime,.035)
 sfx.gain.setTargetAtTime(volumes.mute?0:volumes.fx,ctx.currentTime,.018)
}
export async function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext()
  bgm=ctx.createGain();sfx=ctx.createGain()
  bgm.connect(ctx.destination);sfx.connect(ctx.destination);volume()
  let foreground=true
  const visible=()=>{if(document.hidden||!foreground)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})}
  document.addEventListener('visibilitychange',visible)
  window.addEventListener('lumi:active',e=>{foreground=e.detail;visible()})
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(started)return
 started=true
 try{
  const src=document.getElementById('music')
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(src.textContent):Uint8Array.from(atob(src.textContent),s=>s.charCodeAt(0))
  const buffer=await ctx.decodeAudioData(bytes.buffer)
  soundtrack=ctx.createBufferSource()
  soundtrack.buffer=buffer
  soundtrack.loop=true;soundtrack.loopEnd=Math.min(128*60/108,buffer.duration)
  soundtrack.connect(bgm);soundtrack.start();src.remove()
 }catch(e){started=false;console.warn('BGM',e)}
}
const tunes={tap:[83],tab:[79,86],wear:[74,81,86],paint:[81,90],roll:[71,74,78,81,86,90],save:[78,83,86,90],pop:[86,81],goal:[74,78,81,86,90,95],score:[81,78,74],error:[64,59]}
export function play(which){
 if(!ctx||volumes.mute)return
 voice(ctx,sfx,which,ctx.currentTime)
}
export function voice(ctx,sfx,which,t){
 const brushed=['roll','wear','goal','turn'].includes(which)
 if(brushed||which==='step'){
  // Layer a filtered silk swish under the bell motif and a felt tap under each foot.
  const step=which==='step',length=step?.122:which==='wear'?.295:.53
  const b=ctx.createBuffer(1,Math.round(ctx.sampleRate*length),ctx.sampleRate)
  const a=b.getChannelData(0)
  for(let i=0;i<a.length;i++){
   const x=i/a.length,d=x*length
   const env=step?Math.min(1,x*41)*Math.exp(-9*x):Math.sin(x*Math.PI)**1.63
   a[i]=env*(Math.random()-.5)*(step?.241:.102)
   if(step)a[i]+=env*.078*Math.sin(Math.PI*2*217*d)
  }
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner()
  n.buffer=b
  f.type=step?'lowpass':'bandpass'
  f.frequency.setValueAtTime(step?1396:492,t)
  f.frequency.exponentialRampToValueAtTime(step?369:2961,t+length)
  f.Q.setValueAtTime(.76,t)
  pan.pan.setValueAtTime(step?0:-.39,t);pan.pan.linearRampToValueAtTime(step?0:.52,t+length)
  n.connect(f).connect(pan).connect(sfx);n.start(t)
  if(step||which==='turn')return
 }
 if(which==='shutter'){
  let b=ctx.createBuffer(1,Math.round(ctx.sampleRate*.148),ctx.sampleRate),a=b.getChannelData(0)
  for(let j=0;j<a.length;j++){
   let p=j/ctx.sampleRate
   a[j]=(Math.random()*2-1)*(.21*Math.exp(-p*52)+.15*Math.exp(-Math.abs(p-.086)*125))
  }
  let s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  s.buffer=b;f.type='bandpass';f.frequency.value=4185;s.connect(f).connect(sfx);s.start(t);return
 }
 let long=which==='goal'||which==='save'
 ;(tunes[which]||tunes.tap).forEach((n,i)=>{
  const at=t+i*(long?.108:which==='tap'?.021:.044),dur=long?.544:.227
  for(const harmonic of (long?[1,2.003,3.989]:[1,2.003])){
   let o=ctx.createOscillator(),g=ctx.createGain(),f=440*2**((n-69)/12)*harmonic
   o.frequency.setValueAtTime(f*(which==='wear'?.775:.986),at)
   o.frequency.exponentialRampToValueAtTime(f,at+.03)
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime((which==='tap'?.054:.105)/(harmonic**2.8),at+.009)
   g.gain.exponentialRampToValueAtTime(.0001,at+dur)
   o.connect(g).connect(sfx);o.start(at);o.stop(at+dur+.02)
  }
 })
}
// One hit of the little mix on the terrace: a drum, a bass note, a chord or a bell.
export function beat(kind,step=0){
 if(!ctx||volumes.mute||ctx.state!=='running')return
 const t=ctx.currentTime+.01,out=ctx.createGain();out.connect(sfx)
 const tone=(f,to,len,level,type='sine',at=t)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(to,at+len*.5);g.gain.setValueAtTime(level,at);g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g).connect(out);o.start(at);o.stop(at+len+.02)}
 if(kind===0)tone(128,44,.24,.5)
 else if(kind===1)tone([73.4,73.4,87.3,65.4][step%4],[73.4,73.4,87.3,65.4][step%4],.3,.16,'triangle')
 else if(kind===2)for(const f of [[293.7,349.2,440],[261.6,329.6,392]][(step>>1)%2])tone(f,f,.34,.035,'triangle')
 else tone([1174.7,1396.9,1760,1318.5][step%4],[1174.7,1396.9,1760,1318.5][step%4],.3,.045)
}
