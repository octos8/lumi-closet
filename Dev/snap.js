import {scenePlace} from './sky.js'
// The picture the two take together on a date, printed as an instant photo.
// her: 루미's expression, his: 도윤's, tilt: how far each leans, say: his words when he sees it.
export const poses=[
 {name:'다정하게',her:4,his:'warm',tilt:[1.7,-1.9],near:.118,say:'잘 나왔어요. 이건 꼭 간직할게요.'},
 {name:'활짝 웃기',her:2,his:'joy',tilt:[1,-1],near:.128,say:'루미 씨가 웃으니까 저도 따라 웃었네요.'},
 {name:'윙크 장난',her:1,his:'wow',tilt:[-1.1,-2.8],near:.128,say:'잠깐만요, 저만 놀란 얼굴이잖아요!'}
]
export function printPhoto({place,man,face,lumi,pose,title}){
 const W=1000,H=1240,m=64,w=W-2*m,h=970,c=Object.assign(document.createElement('canvas'),{width:W,height:H}),g=c.getContext('2d')
 g.imageSmoothingQuality='high';g.fillStyle='#fffdf8';g.fillRect(0,0,W,H)
 const room=Object.assign(document.createElement('canvas'),{width:w,height:h});scenePlace(room,place)
 g.save();g.beginPath();g.rect(m,m,w,h);g.clip()
 // The place is a little closer and softer than on the stage, as behind two people in a real picture.
 g.filter='blur(2.5px)';g.drawImage(room,m-w*.16,m-h*.1,w*1.32,h*1.32);g.filter='none'
 const tall=h/.64,feet=m+h*.125+tall
 const stand=(x,size,turn,draw)=>{
  g.save();g.translate(m+w/2+x,feet);g.rotate(turn*Math.PI/180);g.shadowColor='#2a191455';g.shadowBlur=26;g.shadowOffsetY=8;draw(tall*size);g.restore()
 }
 stand(-pose.near*tall,1.05,pose.tilt[0],t=>{
  const s=t*man.naturalWidth/man.naturalHeight
  g.drawImage(man,-s/2,-t,s,t);g.shadowColor='#0000'
  if(face)g.drawImage(face,-s/2+s*.39574,-t+t*.04677,s*.21277,t*.08548)
 })
 stand(pose.near*tall,1,pose.tilt[1],t=>{const s=t*lumi.width/lumi.height;g.drawImage(lumi,-s/2,-t,s,t)})
 // A touch of evening-out, darker towards the corners.
 const v=g.createRadialGradient(W/2,m+h*.42,h*.3,W/2,m+h*.5,h*.82);v.addColorStop(0,'#fff0');v.addColorStop(1,'#2a16104d');g.fillStyle=v;g.fillRect(m,m,w,h)
 g.fillStyle='#ffe9c814';g.fillRect(m,m,w,h);g.restore()
 g.strokeStyle='#3a241c22';g.lineWidth=2;g.strokeRect(m,m,w,h)
 g.textAlign='center';g.fillStyle='#6d2036';g.font='700 46px P,sans-serif';g.fillText('루미 ♥ 도윤',W/2,m+h+82)
 g.fillStyle='#7d6a62';g.font='560 30px P,sans-serif';const d=new Date();g.fillText(title+' · '+d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'.',W/2,m+h+136,w)
 return c
}
