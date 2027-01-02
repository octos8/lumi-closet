const rooms=[],mini=[]
export let logo
export async function prepareArt(){
 const source=document.querySelector('#artwork'),data=JSON.parse(source.textContent)
 data.push(document.getElementById('coverLogo').src)
 source.remove()
 await Promise.all(data.map(async(src,i)=>{
  const a=new Image();a.src=src;await a.decode()
  if(i===8){logo=a;document.querySelectorAll('.brand,.showName').forEach(el=>{el.replaceChildren(a.cloneNode())})}
  else {
   rooms[i]=a
   if(i<8){
    const c=document.createElement('canvas');c.width=324;c.height=324
    const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,(a.width-a.height)/2,0,a.height,a.height,0,0,324,324)
    mini[i]=c.toDataURL('image/webp',.9)
   }
  }
 }))
}
export const background=i=>mini[i]
export const roomPicture=i=>rooms[i]
export const roomInk=i=>inks[i]
// The place behind the two people of the story. The floor always reaches past their feet.
export function scenePlace(el,i){
 const img=rooms[i],g=el.getContext('2d'),w=el.width,h=el.height,tall=h>w*.9
 const size=Math.max(w,h*(tall?.86:1.04)),bottom=tall?h*.86:Math.max(h*1.02,Math.min(h*1.14,size))
 g.fillStyle=inks[i];g.fillRect(0,0,w,h);g.imageSmoothingQuality='high'
 g.filter='blur('+(size*.0016).toFixed(2)+'px)'
 g.drawImage(img,(w-size)/2,bottom-size,size,size);g.filter='none'
 if(bottom<h){
  const f=g.createLinearGradient(0,bottom-size*.05,0,bottom);f.addColorStop(0,inks[i]+'00');f.addColorStop(1,inks[i])
  g.fillStyle=f;g.fillRect(0,bottom-size*.05,w,h)
 }
}
const inks=['#62534b','#1e203b','#7c8268','#9e654e','#493668','#ab927e','#4f3538','#65718a']
const lamps=['#fff7e8','#c3dfff','#fffbc7','#ffbc74','#87e9ff','#ffdf92','#ff83ed','#f2deff']
export function aura(g,x,y,w,h,col,alpha){
 g.save();g.translate(x,y);g.scale(w,h)
 const m=g.createRadialGradient(0,0,0,0,0,1)
 m.addColorStop(0,col);m.addColorStop(.46,col+'96');m.addColorStop(1,col+'00')
 g.globalAlpha*=alpha;g.fillStyle=m;g.fillRect(-1,-1,2,2);g.restore()
}
export function star(g,x,y,w,r=0,c='#fffdf4',n=4,b=.28){
 g.save();g.translate(x,y);g.rotate(r);g.fillStyle=c;g.beginPath()
 for(let i=0;i<2*n;i++){
  let a=i*Math.PI/n,d=w*(i%2?b:1)
  g.lineTo(Math.sin(a)*d*(n===4?.735:1),-Math.cos(a)*d)
 }
 g.closePath();g.fill();g.restore()
}
function roomImage(g,img,x,y,w,h,r){
 g.save();g.imageSmoothingQuality='high'
 if(r)g.filter='blur('+r+'px)'
 g.drawImage(img,x,y,w,h);g.restore()
}
function vignette(g,x,y,w,h,col){
 g.save();g.translate(x,y);g.scale(w,h)
 const grad=g.createRadialGradient(0,0,.3,0,0,1.33)
 grad.addColorStop(0,'#35204300');grad.addColorStop(.59,col+'15');grad.addColorStop(1,col+'be')
 g.fillStyle=grad;g.fillRect(-4,-4,8,8);g.restore()
}
export function drawSky(el,i,ratio,xFrac=.5,base=.898,wide=.64,photo=false){
 const img=rooms[i],g=el.getContext('2d'),w=el.width,h=el.height
 const mobile=!photo&&xFrac>.47
 const X=w*xFrac,Y=h*base,H=mobile?h*.53:h
 const W=photo?h*.986:mobile?Math.max(w,H*.86):Math.max(wide*w*1.035,Math.min(2*X,H*1.22),H*.789)
 const left=X-W/2,ink=inks[i]
 g.save()
 g.fillStyle=ink;g.fillRect(0,0,w,h)
 // Paint contiguous side walls into the same buffer before defocusing the room.
 // The architectural lines then stay continuous on portrait and ultra-wide screens.
 const wall=document.createElement('canvas')
 wall.width=w;wall.height=Math.ceil(H*1.027)
 const b=wall.getContext('2d',{alpha:false});b.imageSmoothingQuality='high'
 for(let tile=Math.floor(-left/W);tile<=Math.floor((w-left)/W);tile++){
  b.save()
  const flipped=tile%2!==0
  b.translate(left+(tile+(flipped?1:0))*W,0)
  if(flipped)b.scale(-1,1)
  b.drawImage(img,(img.width-img.height)/2,0,img.height,img.height,-.75,-.012*H,W+1.5,H*1.04)
  b.restore()
 }
 roomImage(g,wall,-.002*w,-.002*H,w*1.004,wall.height*1.003,(photo?.00103:.00146)*H)
 if(!photo&&!mobile){
  const fade=g.createLinearGradient(left+W*.751,0,left+W*1.528,0)
  fade.addColorStop(0,ink+'00');fade.addColorStop(.49,ink+'60');fade.addColorStop(1,ink+'ad')
  g.fillStyle=fade;g.fillRect(0,0,w,h)
 }
 const cool=i===1||i===4||i===6
 vignette(g,X,H*.42,W*.67,H*.706,cool?'#110f21':'#483729')
 aura(g,X-W*.184,H*.215,W*.418,H*.537,i===0?'#fff7e8':lamps[i],cool?.065:.119)
 const r=Math.min(wide*w*.346,H*.299)
 aura(g,X+H*.029,Y,r*1.037,r*.147,cool?'#252134':'#38271d',.137)
 aura(g,X,Y,r*.643,r*.072,cool?'#100e22':'#382c23',.249)
 g.restore()
}
export function drawTheatre(el){
 const g=el.getContext('2d'),w=el.width,h=el.height,img=rooms[6]
 let W=Math.max(h*1.393,w*1.02),H=h*1.04
 roomImage(g,img,(w-W)/2,-h*.018,W,H,h*.00241)
 g.fillStyle='#13090736';g.fillRect(0,0,w,h)
 aura(g,w/2,h*.49,h*.44,h*.46,'#552f32',.21)
 vignette(g,w/2,h*.5,w*.538,h*.61,'#24161a')
}

