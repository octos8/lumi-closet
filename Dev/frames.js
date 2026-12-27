import {star,aura} from './sky.js'
const pi=Math.PI,tau=pi*2,co=Math.cos,si=Math.sin
const ivory='#fffdf1',gold='#ffda77'
const inks=[
 ['#743570','#eb65a4','#ffd987','#ffa84e'],
 ['#aa3458','#f15d87','#ffcad7','#de365c'],
 ['#3753a8','#62b6fa','#affbff','#a36bef'],
 ['#247775','#84cd8a','#f5ffcc','#f18297'],
 ['#391f69','#fe57ce','#61ffff','#a653ff'],
 ['#98445e','#ff8565','#ffe683','#e95351'],
 ['#8e2b5d','#f96b9e','#ffe3af','#f69ec2'],
 ['#37498a','#6294ee','#c9f2ff','#d59dfa']
]
const paint=(g,x,y,X,Y,...colors)=>{
 let grad=g.createLinearGradient(x,y,X,Y)
 colors.forEach((a,i)=>grad.addColorStop(i/(colors.length-1),a))
 return grad
}
function line(g,d,ink,fill=null,t=2){
 let p=typeof d==='string'?new Path2D(d):d
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(ink){g.strokeStyle=ink;g.lineWidth=t;g.stroke(p)}
 return p
}
function round(g,x,y,r,fill,edge=null,width=2){
 let p=new Path2D();p.arc(x,y,r,0,tau);line(g,p,edge,fill,width)
}
function pearl(g,x,y,r=5,color=ivory){
 let grad=g.createRadialGradient(x-r*.38,y-r*.46,r*.021,x,y,r)
 ;[ivory,color,'#e5a6a3'].forEach((v,i)=>grad.addColorStop(i/2,v))
 round(g,x,y,r,grad,'#cd7f5c',.79)
 round(g,x-r*.34,y-r*.39,r*.26,'white')
}
function gleam(g,x,y,r,c=gold){
 aura(g,x,y,r*1.77,r*1.77,c,.72)
 star(g,x,y,r,.07,ivory,4,.176)
 star(g,x,y,r*.54,.81,'white',4,.113)
}
function jewel(g,f){
 const [dark,mid,light,accent]=inks[f-1]
 if(f===1){
  for(let j of [-1,1]){
   g.save();g.scale(j,1)
   line(g,'M2 -4C42 -38 64 -25 57 5C54 21 46 22 7 11L27 44 11 40 2 49Z',ivory,paint(g,0,-26,0,43,'#ffd5fa','#ed65bc','#af3287'),4)
   line(g,'M4 4 Q38 -18 43 0Q34 7 4 4',null,'#b52d77')
   g.restore()
  }
  star(g,0,0,54,0,ivory,5,.568)
  star(g,0,0,49,0,dark,5,.548)
  star(g,0,0,46,0,paint(g,-16,-42,15,47,'#fffed2','#ffce40','#f5833d'),5,.547)
  star(g,0,0,33,0,'#fff69f',5,.58);star(g,0,0,29,0,'#ffbb29',5,.56)
  pearl(g,0,0,10,'#ffe8a5')
  gleam(g,-16,-17,22)
 }else if(f===2){
  let berry='M0 -28 C61 -47 49 28 4 47C-18 52 -57 1 -38 -19Q-24 -39 0 -28'
  line(g,berry,ivory,paint(g,-20,-28,30,40,'#ffacb5','#ff466a','#c82a4e'),7)
  line(g,berry,dark,null,2)
  for(let y=-13;y<=29;y+=13)for(let x=-30;x<=30;x+=16){
   const a=x+(y%2?6:0)
   if(Math.abs(a)>32-y*.48)continue
   g.fillStyle='#fff0b6';g.beginPath();g.ellipse(a,y,1.9,3.65,-.12,0,tau);g.fill()
  }
  line(g,'M1 -31Q-1 -48 5 -51Q14 -54 9 -32Q28 -44 39 -31L20 -20 24 -8Q9 -9 1 -19Q-9 -8 -19 -8L-15 -21 -37 -23Q-24 -41 1 -31',ivory,paint(g,-23,-35,15,-8,'#c9ed9c','#68b982','#48896b'),3.3)
  gleam(g,-26,-10,16)
 }else if(f===3){
  round(g,0,0,44,dark,ivory,6)
  g.save()
  let edge=new Path2D();edge.arc(0,0,42,0,tau);g.clip(edge)
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
   let x=i*11,y=j*11+si(i*.6)*4
   const col=['#c6fafa','#85a3ff','#f4c1ff','#75efff','#987de7','#fffdf0','#bce2ee'][Math.abs(i*11+j*12+i*j)%7]
   g.fillStyle=col;g.fillRect(x,y,9.92,9.99)
  }
  g.restore()
  aura(g,-17,-23,30,28,'#ffffff',.91);gleam(g,-22,-20,32)
  line(g,'M28 -21V-54L61 -61V-33',ivory,null,12)
  line(g,'M28 -21V-54L61 -61V-33','#ae55b3',null,7)
  for(let [x,y] of [[22,-19],[54,-31]])round(g,x,y,10,accent,ivory,3)
 }else if(f===4){
  for(let j of [-1,1]){
   g.save();g.scale(j,1)
   line(g,'M6 6Q16 -48 74 -24Q57 6 6 6',ivory,paint(g,8,-30,60,5,'#e8f7a8','#8bc074','#4d9375'),4)
   line(g,'M18 1Q28 -9 67 -22','#ffe8a6',null,2.2)
   g.restore()
  }
  for(let i=0;i<5;i++){
   g.save();g.rotate(i*tau/5)
   line(g,'M0 4C-29 -8 -27 -57 -1 -43C26 -54 27 -12 0 4',ivory,paint(g,0,-48,0,5,'#fffbdf','#ffb6c2','#f06489'),3.4)
   line(g,'M0 -10Q-5 -16 1 -29','#fff7d6',null,2)
   g.restore()
  }
  pearl(g,0,0,13,'#ffcb52');gleam(g,-27,-21,16)
 }else if(f===5){
  aura(g,0,0,94,94,light,.58)
  const path='M-9 -46L-33 6 0 6 -19 53 42 -16 12 -16 35 -46Z'
  line(g,path,'#80faff',dark,15);line(g,path,'#4a2882',paint(g,0,-46,14,47,'#fff68f','#ff8adc','#db35ed'),6);line(g,path,ivory,null,2)
  gleam(g,-9,-33,24,'#77f9ff')
 }else if(f===7){
  const silver=paint(g,-36,-44,16,43,'#a69d98','#fffcf6','#988c8a','#e6dfd9')
  line(g,'M-41 -25H-23L-14 -37H17L24 -25H43Q52 -25 52 -16V27Q52 35 44 35H-42Q-51 35 -51 27V-16Q-51 -25 -41 -25Z','#fffaf3',silver,4)
  line(g,'M-50 -11H51V24H-50Z','#382f32','#4a3e42',2)
  round(g,0,5,29,'#faf5ed','#5a494b',3)
  round(g,0,5,23,'#50464b','#b2a79c',3)
  round(g,0,5,15,'#211c21','#938886',3)
  round(g,-6,-1,5,'#fffcf4')
  round(g,39,-17,4,'#a8434e')
  gleam(g,31,-28,16,'#fffdf4')
 }else if(f===8){
  aura(g,0,0,67,67,'#b0ecff',.89)
  for(let j=0;j<6;j++){
   g.save();g.rotate(j*tau/6)
   const d='M0 0V-49M0 -25L-13 -34M0 -25L13 -34'
   line(g,d,dark,null,10);line(g,d,ivory,null,7);line(g,d,'#95edff',null,3)
   pearl(g,0,-49,5,ivory);g.restore()
  }
  pearl(g,0,0,13,light);gleam(g,-4,-4,22)
 }else{
  for(let j=0;j<12;j++){
   g.save();g.rotate(j*pi/6);line(g,'M-4 -40 0 -54 4 -40Z',ivory,light,2.4);g.restore()
  }
  round(g,0,0,35,paint(g,-20,-40,19,40,'#ffffae','#ffcd43','#ff7354'),ivory,4)
  line(g,'M-47 27Q-43 9 -27 13 Q-23 -3 -7 0 Q9 0 13 14 Q38 4 37 28 Q52 21 58 34 Q9 45 -46 34 Q-54 33 -47 27',ivory,paint(g,0,4,0,36,'#ffffff','#fff4db','#ffb6b0'),4)
  gleam(g,-21,-22,17)
 }
}


// One shared design space for the viewfinder, album and high-resolution picture.
export function decorate(g,w,h,frame){
 if(!frame||frame<1||frame>8)return
 g.save();g.scale(w/1000,h/1250)
 const paper='#fffdf6',ink='#37282a',foil=paint(g,0,80,990,1200,'#f6d6a2','#fffbea','#e9bb8e','#fff9e4')
 const chrome=paint(g,0,0,960,1180,'#c3e0ff','#fdf7ff','#cbd2f8','#f7dec9','#ffffff')
 g.lineJoin='round';g.lineCap='round'
 const corners=fn=>{for(const x of [0,1000])for(const y of [0,1250]){
  g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1);fn(x,y);g.restore()
 }}
 function txt(label,x,y,align='left',font='500 19px Arial',fill=paper){
  g.save();g.fillStyle=fill;g.font=font;g.textAlign=align;g.textBaseline='middle'
  g.shadowColor='#191319a6';g.shadowBlur=.003*w;g.shadowOffsetY=.001*w
  g.fillText(label,x,y);g.restore()
 }
 function rail(d,t,stroke,r=0){
  let p=new Path2D();p.roundRect(d,d,1000-2*d,1250-2*d,r);line(g,p,stroke,null,t)
 }
 if(frame===1){
  rail(9,19,'#1c171a');rail(22,1.7,foil)
  corners(()=>{line(g,'M38 134V38H134',foil,null,2);star(g,55,55,14,.01,foil)})
  g.save();g.translate(59,599);g.rotate(-pi/2)
  txt('C O L L E C T I O N      /      N °  0 8',0,0,'center','500 16px Arial',foil);g.restore()
  txt('Runway',75,112,'left','italic 56px Georgia',foil)
  txt('S E O U L     F I N A L E',81,158,'left','500 15px Arial',paper)
  txt('LOOK   08',912,1177,'right','500 18px Arial',foil)
 }else if(frame===2){
  rail(10,20,paper);rail(26,12,'#fff3df')
  g.save()
  for(let n=0;n<100;n++){
   g.fillStyle=n%2?'#d56c7940':'#d56c7917'
   for(const x of [20,968])g.fillRect(x,n*13,12,13)
   for(const y of [20,1218])g.fillRect(n*13,y,13,12)
  }
  g.restore()
  for(let i of [0,1]){
   g.save();g.translate(i?904:97,i?1168:84);g.rotate(i?-.13:-.21)
   g.scale(.68,.68);jewel(g,2);g.restore()
  }
  txt('Picnic',68,1153,'left','italic 48px Georgia')
  txt('S U N D A Y    /    0 2',72,1194,'left','500 15px Arial')
 }else if(frame===3){
  rail(11,22,'#241d32');rail(25,3,chrome)
  corners(()=>{line(g,'M55 110V55H110',paper,null,4);line(g,'M51 50H108','#f38dba',null,2)})
  round(g,91,95,10,'#ff5748')
  txt('REC',112,96,'left','700 25px monospace')
  txt('Hi8   SP',906,96,'right','600 23px monospace')
  txt('PLAY  ▶',92,1159,'left','600 23px monospace')
  txt('00:04:19',908,1159,'right','600 23px monospace')
 }else if(frame===4){
  rail(8,16,'#f4ede0');rail(22,2.8,foil);rail(30,1.1,paper)
  corners((x,y)=>{
   line(g,'M46 151V78H78V46H151M46 66V46H66',foil,null,3)
   if(x===y||x&&y){
    line(g,'M43 228Q40 93 217 57Q122 97 100 164',foil,null,2)
    for(let [a,b,r] of [[56,172,16],[88,128,23],[132,96,14],[161,81,18],[111,149,11]]){
     g.save();g.translate(a,b);g.rotate(a)
     for(let n=0;n<5;n++){
      g.beginPath();g.ellipse(0,-r*.615,r*.335,r*.56,0,0,tau)
      g.fillStyle=paint(g,0,0,0,-r,'#ed9f9c','#fff6ea');g.fill();g.rotate(tau/5)
     }
     round(g,0,0,r*.2,foil);g.restore()
    }
   }
  })
  g.fillStyle='#9b3b33';g.fillRect(863,77,46,106)
  for(let i=0;i<3;i++)txt(['서','울','春'][i],886,100+30*i,'center','500 24px P')
  txt('Bukchon',79,1163,'left','italic 39px Georgia')
 }else if(frame===5){
  rail(23,2.4,chrome,14)
  corners(()=>{line(g,'M23 98V41Q23 23 41 23H98',chrome,null,6)})
  for(let j=0;j<2;j++)for(let a=0;a<19;a++){
   const length=7+33*Math.abs(si(a*.52)*co(a*.93))
   const p=new Path2D(),x=j?930-a*8:70+a*8,y=j?1165:81
   p.moveTo(x,y-length/2);p.lineTo(x,y+length/2);line(g,p,chrome,null,3.4)
  }
  txt('SEOUL   FM',71,128,'left','600 22px Arial')
  txt('108   BPM',928,1119,'right','500 19px monospace',chrome)
  round(g,891,95,36,null,chrome,2.1);round(g,891,95,28,null,chrome,1.15)
  round(g,891,95,8,chrome)
 }else if(frame===6){
  rail(14,28,'#fff1da');rail(33,1.9,'#ffedc8')
  g.save();g.translate(871,120);g.rotate(.21)
  round(g,0,0,72,null,'#fff4dc',2.7);round(g,0,0,66,null,'#fff4dc',1.2)
  for(let j=-1;j<=1;j++){
   g.save();g.translate(-68,j*13);line(g,'M0 0Q-39 10 -69 0T-140 0','#fff4dc',null,2.1);g.restore()
  }
  txt('SEOUL',0,-22,'center','600 22px Georgia','#fff4dc')
  line(g,'M-44 0H44','#fff4dc',null,1.1);txt('18  /  47',0,20,'center','500 18px Arial','#fff4dc');g.restore()
  txt('Wish you were here',69,1167,'left','italic 36px Georgia','#fff4dc')
 }else if(frame===7){
  g.lineCap='square';g.shadowColor='#21192266';g.shadowBlur=.004*w
  corners(()=>{line(g,'M40 111V40H111',paper,null,4);line(g,'M50 74V50H74','#dbd6cc',null,1.4)})
  txt('LUMI   /   SEOUL',69,1173);txt('35 mm    F 2.8',931,1173,'right')
  g.fillStyle='#f5d7d1';g.fillRect(77,76,13,13);txt('STUDIO    01',106,83)
 }else{
  rail(8,16,'#edf6ffce');rail(24,2.4,chrome,22)
  corners(()=>{
   for(let [x,y,r] of [[72,72,38],[134,41,13],[44,151,18],[242,37,7],[45,221,9]]){
    g.save();g.translate(x,y);g.scale(r/46,r/46);g.rotate(x*.06)
    aura(g,0,0,80,80,'#dcf8ff',.43)
    for(let j=0;j<6;j++){
     line(g,'M0 0V-47M-12 -36L0 -25 12 -36M-9 -45L0 -37 9 -45',paper,null,2.65)
     g.rotate(tau/6)
    }
    g.restore()
   }
  })
  txt('First snow',144,102,'left','italic 41px Georgia',paper)
  txt('37° 34′ N    126° 59′ E',862,1150,'right','500 17px Arial')
 }
 g.restore()
}
export function charm(f){
 const tile=document.createElement('canvas');tile.width=tile.height=128
 const g=tile.getContext('2d');g.translate(64,66);g.scale(.916,.916)
 jewel(g,f);return tile.toDataURL('image/webp',.93)
}
