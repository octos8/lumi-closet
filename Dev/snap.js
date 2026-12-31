import {scenePlace} from './sky.js'
import {puppet} from './walk.js'
// The picture the two take together on a date, printed as an instant photo.
// Both only exist as front-view cutouts, so a pose is made of the framing, the distance, a lean and bent legs.
// her: 루미's expression, his: 도윤's, say: his words when he sees it. hold: where they stand while the camera counts.
// frame: how much of a figure fits the height, and where the ground of the picture is below its top edge.
// x and y are parts of a figure's height, turn is in degrees about the hips, up is the height of a jump.
export const poses=[
 {name:'다정하게',her:4,his:'warm',say:'잘 나왔어요. 이건 꼭 간직할게요.',
  frame:.47,head:.1,man:{x:-.066,s:1.04,turn:2.6},lumi:{x:.082,s:1,turn:-4.4},hold:[{x:.09},{x:-.09}]},
 {name:'폴짝 점프',her:2,his:'joy',say:'하나, 둘, 셋! 우리 진짜 동시에 뛰었어요.',
  frame:1.34,head:.135,man:{x:-.21,s:1.03,turn:-5,l:-.1,r:-.055,arm:-.02,up:.1},lumi:{x:.21,s:1,turn:6,l:-.05,r:-.105,arm:-.02,up:.125},hold:[{x:-.02},{x:.02}]},
 {name:'셀카 장난',her:1,his:'wow',say:'잠깐만요, 저만 놀란 얼굴이잖아요!',
  frame:.52,head:.25,man:{x:-.154,s:1.02,turn:5.5,y:-.03},lumi:{x:.143,s:1.62,turn:-5,y:.55},hold:[{x:.12,s:.98},{x:-.03,y:.03,s:1.06}]}
]
// Draws the two into a frame of w by h.
function couple(g,w,h,{place,man,face,lumi,pose},soft){
 // The whole-body picture needs floor down to its lower edge, which only the wide drawing of a place has.
 const tall=h/pose.frame,wide=pose.frame>1,k=wide?1.29:1.32
 const room=Object.assign(document.createElement('canvas'),{width:Math.round(wide?w*k:w),height:Math.round(wide?w*k*.88:h)});scenePlace(room,place)
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.imageSmoothingQuality='high'
 // Behind a close picture the place is nearer and softer.
 if(soft&&!wide)g.filter='blur('+w*.0029+'px)'
 g.drawImage(room,w*(1-k)/2,wide?h-w*k*.88:-h*.1,w*k,wide?w*k*.88:h*k);g.filter='none'
 const feet=h*pose.head+tall
 // The face is finer than the photograph it lies on, so both meet on a larger canvas.
 const fine=soft?2.4:1,him=document.createElement('canvas');him.width=Math.round(man.naturalWidth*fine);him.height=Math.round(man.naturalHeight*fine)
 const m=him.getContext('2d');m.imageSmoothingQuality='high';m.drawImage(man,0,0,him.width,him.height)
 if(face)m.drawImage(face,him.width*.39574,him.height*.04677,him.width*.21277,him.height*.08548)
 const stand=(source,p)=>{
  const x=w/2+p.x*tall,t=tall*p.s,up=(p.up||0)*tall
  let from=source
  if(p.l||p.r){const doll=puppet(source);doll.draw(p);from=doll.canvas}
  if(up){
   // In the air the shadow stays on the ground.
   g.save();g.translate(x,feet+tall*.012);g.scale(1,.16);const r=tall*.15,s=g.createRadialGradient(0,0,0,0,0,r);s.addColorStop(0,'#2a191480');s.addColorStop(1,'#2a191400');g.fillStyle=s;g.fillRect(-r,-r,2*r,2*r);g.restore()
  }
  // A lean turns about the hips, so the bodies stay together and the heads move.
  const pivot=t*.52
  g.save();g.translate(x,feet-up+(p.y||0)*tall-pivot);g.rotate(p.turn*Math.PI/180);g.shadowColor='#2a191455';g.shadowBlur=w*.03;g.shadowOffsetY=w*.009
  const s=t*from.width/from.height;g.drawImage(from,-s/2,pivot-t,s,t);g.restore()
 }
 stand(him,pose.man);stand(lumi,pose.lumi)
 // A touch of evening-out, darker towards the corners.
 const v=g.createRadialGradient(w/2,h*.42,h*.3,w/2,h*.5,h*.82);v.addColorStop(0,'#fff0');v.addColorStop(1,'#2a16104d');g.fillStyle=v;g.fillRect(0,0,w,h)
 g.fillStyle='#ffe9c814';g.fillRect(0,0,w,h);g.restore()
}
export function printPhoto(o){
 const W=1000,H=1240,m=64,w=W-2*m,h=970,c=Object.assign(document.createElement('canvas'),{width:W,height:H}),g=c.getContext('2d')
 g.fillStyle='#fffdf8';g.fillRect(0,0,W,H)
 g.save();g.translate(m,m);couple(g,w,h,o,true);g.restore()
 g.strokeStyle='#3a241c22';g.lineWidth=2;g.strokeRect(m,m,w,h)
 g.textAlign='center';g.fillStyle='#6d2036';g.font='700 46px P,sans-serif';g.fillText('루미 ♥ 도윤',W/2,m+h+82)
 g.fillStyle='#7d6a62';g.font='560 30px P,sans-serif';const d=new Date();g.fillText(o.title+' · '+d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'.',W/2,m+h+136,w)
 return c
}
// The same picture, small, for the button of a pose.
export function preview(o){
 const c=Object.assign(document.createElement('canvas'),{width:234,height:260})
 couple(c.getContext('2d'),234,260,o,false);c.setAttribute('aria-hidden','true');return c
}
