// UV atlases for the new editorial character.
// The four expressions use the same 3D head. All lighting follows the animated head.
import * as T from 'three'
let face,frames
export let roots,sideView
const maps=new Map()
async function decode(id){
 const payload=document.getElementById(id)
 const a=new Image()
 a.src='data:image/webp;base64,'+payload.textContent.trim()
 await a.decode()
 payload.remove()
 return a
}
function sample(im){
 const tex=new T.Texture(im)
 tex.needsUpdate=true;tex.anisotropy=4
 return tex
}
export async function preparePortrait(){
 if(face)return
 ;[face,frames]=await Promise.all([decode('modelPortrait'),decode('expressions')])
 roots=sample(face)
 sideView=sample(frames)
}
export function portrait(mood=0,blink=false){
 if(mood===2)blink=false
 const key=mood+4*blink
 if(maps.has(key))return maps.get(key)
 const dim=1024,c=document.createElement('canvas')
 c.width=c.height=dim
 const g=c.getContext('2d')
 g.imageSmoothingQuality='high'
 function project(k){
  const im=k===0?face:frames,w=im.width/(k?2:1),h=im.height/(k?2:1)
  const dx=[266.8,270.8,271.4,271.7][k],dy=[222.76,231.4,232.2,226.8][k]
  const fx=[.004843,.004767,.004708,.004724][k]*dim/2,fy=[.004163,.004132,.00413,.004047][k]*dim/2
  g.drawImage(im,k?(k-1)%2*w:0,k===3?h:0,w,h,dim/2-dx*fx,dim*(.5-(3.75-3.643)*.5)-dy*fy,512*fx,512*fy)
 }
 project(mood)
 if(blink){
  g.save();g.beginPath();g.rect(0,dim*.367,dim,dim*.161);g.clip()
  project(2);g.restore()
 }
 // Retain the hairline. Feather only the jaw margin and lateral temples into skin.
 g.globalCompositeOperation='destination-in'
 for(const flip of [false,true]){
  const a=g.createLinearGradient(0,0,flip?0:dim,flip?dim:0)
  const stops=flip?[[0,1],[.724,1],[.778,.52],[.82,0]]:[[0,0],[.229,0],[.263,.47],[.299,1],[.701,1],[.743,.49],[.77,0],[1,0]]
  for(let [pos,opacity] of stops)a.addColorStop(pos,'rgba(255,255,255,'+opacity+')')
  g.fillStyle=a;g.fillRect(0,0,dim,dim)
 }
 const tex=new T.CanvasTexture(c)
 tex.anisotropy=4
 maps.set(key,tex)
 return tex
}
