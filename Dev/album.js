import {order,missions} from './missions.js'
import {background,logo,star} from './sky.js'
import {stages} from './data.js'

// Keeps the final postcard independent of viewport shape and display pixel density.
export async function printTravelAlbum(travel,charms){
 await document.fonts.ready
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1920;c.height=1440
 const count=travel.filter(Boolean).length
 const perfect=travel.filter(x=>x?.points===100).length
 const load=async src=>{const img=new Image();img.src=src;await img.decode();return img}
 const photos=await Promise.all(order.map(i=>load(travel[i]?.thumb||background(missions[i].stage))))
 const pins=await Promise.all(order.map(i=>load(charms[i])))
 function box(x,y,w,h,r,fill,stroke=null,lw=2){
  g.beginPath();g.roundRect(x,y,w,h,r)
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
 }
 function text(x,y,str,font,color,align='center'){
  g.save();g.font=font;g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y);g.restore()
 }
 const wine='#702338',ink='#302928'
 g.fillStyle='#f7f3ee';g.fillRect(0,0,c.width,c.height)
 g.drawImage(logo,77,43,238,106)
 text(960,58,'L U M I     /     S E O U L      E D I T I O N','500 20px Georgia','#806c62')
 text(960,119,'서울에서 입은 여덟 가지 룩','740 53px P',ink)
 text(1834,95,perfect===8?'★   24 / 24':count===8?'8곳 모두 합격':count+' / 8곳 합격','740 32px P',wine,'right')
 g.fillStyle='#baa598';g.fillRect(77,165,1756,1)
 for(let j=0;j<8;j++){
  const i=order[j],m=missions[i],ok=!!travel[i],img=photos[j],pin=pins[j]
  const x=76+449*(j%4),y=193+602*Math.floor(j/4)
  g.save();g.translate(x,y)
  g.shadowColor='#32211f15';g.shadowBlur=14;g.shadowOffsetY=6
  box(0,0,420,577,7,'#fffefa','#e5ddd7',1.1)
  g.shadowColor='transparent'
  g.save()
  box(10,10,400,500,3,'#f0eae5')
  g.clip()
  g.imageSmoothingQuality='high'
  if(ok)g.drawImage(img,10,10,400,500)
  else {
   g.drawImage(img,-40,10,500,500)
   g.fillStyle='#3924457d';g.fillRect(10,10,400,500)
   g.drawImage(pin,136,154,148,148)
   text(210,342,'다음 여행지','780 28px P','#fffdf3')
  }
  g.restore()
  text(24,545,'0'+(j+1),'500 26px Georgia',wine,'left')
  text(77,544,stages[m.stage],'750 28px P',ink,'left')
  if(ok){
   const full=travel[i].points===100
   text(395,545,travel[i].points+'점','660 24px P',full?wine:'#3a7060','right')
   for(let k=0;k<3;k++)star(g,255+22*k,544,10,0,full||k<2?'#bd8855':'#e5dbd2',5,.52)
  }
  g.restore()
 }
 return c.toDataURL('image/png')
}
