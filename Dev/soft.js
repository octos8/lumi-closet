// Safari on iPhone and iPad has no filter for drawing on a canvas. Without it a soft shadow becomes a hard grey copy
// of the cloth. Where the filter is missing, the few that the game uses are drawn here with what every browser has.
const proto=CanvasRenderingContext2D.prototype
const works=()=>{
 const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 g.filter='brightness(0)';g.fillStyle='#fff';g.fillRect(0,0,2,2);return g.getImageData(0,0,1,1).data[0]<9
}
const need=!('filter' in proto)||!works()
if(need){
 const state=new WeakMap(),of=g=>{let s=state.get(g);if(!s)state.set(g,s={now:'none',saved:[]});return s}
 const plain=Object.fromEntries(['save','restore','drawImage','fill','fillRect','stroke'].map(k=>[k,proto[k]]))
 Object.defineProperty(proto,'filter',{configurable:true,get(){return of(this).now},set(v){of(this).now=String(v||'none')}})
 proto.save=function(){const s=of(this);s.saved.push(s.now);plain.save.call(this)}
 proto.restore=function(){const s=of(this);if(s.saved.length)s.now=s.saved.pop();plain.restore.call(this)}
 const sheets=[]
 const sheet=(i,w,h)=>{
  const c=sheets[i]??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const g=c.getContext('2d',{willReadFrequently:!i});g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);return g
 }
 const read=text=>{
  const f={blur:0,steps:[]}
  for(const [,name,number,unit] of text.matchAll(/([a-z]+)\(([\d.e-]+)(%|px)?\)/g)){const v=unit==='%'?number/100:+number;if(name==='blur')f.blur=v;else f.steps.push([name,v])}
  f.flat=f.steps[0]?.[0]==='brightness'&&!f.steps[0][1]?f.steps[1]?.[0]==='invert'&&f.steps[1][1]===1?'#fff':'#000':null
  return f
 }
 // Brightness and saturation, point by point.
 function tone(g,steps,w,h){
  const px=g.getImageData(0,0,w,h),d=px.data
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   let r=d[i],v=d[i+1],b=d[i+2]
   for(const [name,k] of steps){
    if(name==='brightness'){r*=k;v*=k;b*=k}
    else if(name==='saturate'){const l=.213*r+.715*v+.072*b;r=l+(r-l)*k;v=l+(v-l)*k;b=l+(b-l)*k}
   }
   d[i]=r;d[i+1]=v;d[i+2]=b
  }
  g.putImageData(px,0,0)
 }
 // A true blur of a picture: made small enough first, then the weighted sum of nine shifted copies each way.
 function soften(from,sigma,w,h){
  const k=Math.max(1,sigma/2),W=Math.ceil(w/k),H=Math.ceil(h/k),s=sigma/k;let src=from
  for(const [n,dx,dy] of [[1,1,0],[2,0,1]]){
   const g=sheet(n,W,H),weights=[];let sum=0
   for(let i=-4;i<=4;i++){const q=Math.exp(-i*i*.5/(s*s||.001));weights.push([i,q]);sum+=q}
   g.globalCompositeOperation='lighter';g.imageSmoothingQuality='high'
   for(const [i,q] of weights){if(q/sum<.003)continue;g.globalAlpha=q/sum;plain.drawImage.call(g,src,0,0,src.width,src.height,i*dx,i*dy,W,H)}
   src=g.canvas
  }
  return src
 }
 for(const name of ['drawImage','fill','fillRect','stroke'])proto[name]=function(...a){
  const text=of(this).now
  if(text==='none')return plain[name].apply(this,a)
  const f=read(text),w=this.canvas.width,h=this.canvas.height
  // One colour all over: the shadow of the shape, without the shape. What only rubs out needs no colour.
  const paint=name==='stroke'?this.strokeStyle:this.fillStyle
  const ink=f.flat??(this.globalCompositeOperation==='destination-out'?'#000':name!=='drawImage'&&!f.steps.length&&typeof paint==='string'?paint:null)
  plain.save.call(this)
  if(ink&&f.blur){
   const m=this.getTransform();this.setTransform(m.a,m.b,m.c,m.d,m.e-w-64,m.f)
   this.shadowColor=ink.replace(/rgba\((.+),[^,]+\)/,'rgb($1)');this.shadowBlur=f.blur*2;this.shadowOffsetX=w+64;this.shadowOffsetY=0
   plain[name].apply(this,a)
  }else{
   const t=sheet(0,w,h)
   t.setTransform(this.getTransform())
   for(const k of ['fillStyle','strokeStyle','lineWidth','lineCap','lineJoin','imageSmoothingEnabled','imageSmoothingQuality'])t[k]=this[k]
   plain[name].apply(t,a);t.setTransform(1,0,0,1,0,0);this.setTransform(1,0,0,1,0,0)
   if(f.flat){t.globalCompositeOperation='source-in';t.fillStyle=f.flat;plain.fillRect.call(t,0,0,w,h)}
   else if(f.steps.length)tone(t,f.steps,w,h)
   plain.drawImage.call(this,f.blur?soften(t.canvas,f.blur,w,h):t.canvas,0,0,w,h)
  }
  plain.restore.call(this)
 }
}
