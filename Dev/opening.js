// The moving picture behind the title: four places of the story, one after another, with what floats in the air there.
const still=matchMedia('(prefers-reduced-motion:reduce)')
export function openScene(k,[place,pair],on=false){
 const d=document.createElement('div'),b=document.createElement('i'),im=new Image();d.className='openScene'+(on?' on':'');d.dataset.k=k
 b.className='openBack';b.style.backgroundImage='url("'+place+'")';im.className='openPair';im.alt='';im.src=pair;d.append(b,im);return d
}
export function openingArt(root,art){
 const box=root.querySelector('.openArt'),air=root.querySelector('#openAir'),g=air.getContext('2d')
 let frame=0,timer=0,last=0,bits=[]
 art.forEach((a,k)=>box.append(openScene(k+1,a)))
 const count=box.children.length,now=()=>+(box.querySelector('.on')?.dataset.k||0)
 const go=async()=>{
  const k=(now()+1)%count,next=box.querySelector('[data-k="'+k+'"]')
  await next.querySelector('img').decode().catch(()=>{})
  if(!timer)return
  for(const s of box.children)s.classList.toggle('on',s===next)
 }
 function loop(t){
  frame=requestAnimationFrame(loop);if(document.hidden||t-last<14)return
  const dt=Math.min(.05,(t-last)/1000),D=Math.min(1.5,devicePixelRatio||1),w=Math.round(innerWidth*D),h=Math.round(innerHeight*D),k=now();last=t
  if(air.width!==w||air.height!==h){air.width=w;air.height=h}
  g.clearRect(0,0,w,h)
  while(bits.length<46)bits.push({x:Math.random(),y:Math.random(),v:.6+Math.random(),a:Math.random()*6,s:.6+Math.random()})
  for(const b of bits){
   const up=k===1||k===2;b.y+=dt*b.v*(up?-.035:k===3?.07:.055);b.x+=dt*.02*Math.sin(t/900+b.a);b.a+=dt*.8
   if(b.y>1.04)b.y=-.04;if(b.y<-.04)b.y=1.04
   const x=b.x*w,y=b.y*h,r=b.s*D
   g.globalAlpha=k===0?.85:k===3?.85:.5+.4*Math.sin(t/500+b.a*3);g.fillStyle=['#ffd6df','#ff9fe0','#ffe0a3','#ffffff'][k];g.beginPath()
   if(k===0){g.save();g.translate(x,y);g.rotate(b.a);g.scale(1,.5);g.arc(0,0,r*5,0,7);g.restore()}else g.arc(x,y,r*(k===3?2.4:1.9),0,7)
   g.fill()
  }
 }
 return {
  now,
  play(){if(timer)return;timer=setInterval(go,6200);if(!still.matches)frame=requestAnimationFrame(loop)},
  stop(){clearInterval(timer);timer=0;cancelAnimationFrame(frame);g.clearRect(0,0,air.width,air.height)}
 }
}
