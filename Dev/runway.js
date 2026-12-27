export function catwalk(el){
 const g=el.getContext('2d'),w=el.width,h=el.height,c=w/2
 function gradient(y,d,...colors){const m=g.createLinearGradient(0,y,0,y+d);colors.forEach((v,i)=>m.addColorStop(i/(colors.length-1),v));return m}
 function poly(fill,...pts){
  g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.closePath();g.fillStyle=fill;g.fill()
 }
 function glow(x,y,r,a){
  const m=g.createRadialGradient(x,y,0,x,y,r)
  m.addColorStop(0,a);m.addColorStop(1,a.slice(0,7)+'00')
  g.fillStyle=m;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function disc(x,y,d,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,d,0,Math.PI*2);g.fill()}
 g.fillStyle=gradient(0,h,'#1a1149','#4e3185','#a862bd','#28144a');g.fillRect(0,0,w,h)
 glow(c,.519*h,.645*h,'#fe87debb')
 for(let x=-150;x<150;x++)for(let y=0;y<28;y++){
  disc(c+x*h*.028,y*h*.026,h*.0019,'#ffffff33')
 }
 const rad=Math.min(.432*h,.49*w)
 for(let i=0;i<4;i++){
  let r=rad*(1-.045*i)
  g.beginPath();g.arc(c,h*.55,r,Math.PI,Math.PI*2);g.strokeStyle=i%2?'#f677db99':'#fbf2ff88';g.lineWidth=h*.004;g.stroke()
 }
 g.save()
 g.font='700 '+Math.min(w*.316,h*.412)+'px F'
 g.translate(c,.47*h);g.rotate(-.073);g.textAlign='center';g.lineWidth=h*.004;g.strokeStyle='#fff5ffba'
 g.strokeText('Lumi',0,0);g.fillStyle='#ffffff24';g.fillText('Lumi',0,0);g.restore()
 for(let s of [-1,1]){
  glow(c+s*.39*w,h*.041,h*.23,'#d8c2ff96')
  for(let j=0;j<4;j++){
   let i=j+1,x=c+s*i*w*.099
   for(let k=0;k<5;k++){
    let y=h*.55+k*h*.028
    g.fillStyle='#322058';g.fillRect(x-w*.047,y,w*.094,h*.027)
    g.fillStyle='#e58afd';g.fillRect(x-w*.047,y,w*.094,h*.004)
   }
  }
 }
 g.fillStyle=gradient(.68*h,.32*h,'#4f308b','#271750','#221c38');g.fillRect(0,h*.68,w,h*.32)
 const near=Math.min(w*.521,h*.87),far=Math.min(w*.241,h*.312)
 poly(gradient(.61*h,.39*h,'#faa7df','#896fe3','#503c94'),c-far,.61*h,c+far,.61*h,c+near,h,c-near,h)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let a=c+far*s*(1-j*.077),b=c+near*s*(1-j*.077)
   poly(j===0?'#fffaff':'#ffc6fb86',a,.61*h,a+h*.005,.61*h,b+h*.013,h,b,h)
  }
  for(let i=0;i<21;i++){
   let x=c+s*(far+i*(w/2-far)/18),y=h*(.67-.06*Math.sin(i*.19))
   glow(x,y,h*.043,i%2?'#c486ffc9':'#fed0ffcc');disc(x,y,h*.0055,'#fff8f9')
  }
 }
 for(let i=0;i<16;i++){
  let p=i*i/256,y=(.61+.39*p)*h,r=far+(near-far)*p
  g.fillStyle='#ffe6ff3b';g.fillRect(c-r,y,r*2,1.5)
 }
 let seed=419
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<180;i++){
  let x=w*rand(),y=.68*h*rand(),d=h*(.001+.005*rand())
  disc(x,y,d*1.05,'#ffeab99b')
  if(i%5===0){
   glow(x,y,d*10,'#fffabaad')
   poly('#fffde4',x-d*3,y,x-d*.35,y-d*.43,x,y-d*4,x+d*.35,y-d*.43,x+d*3,y,x+d*.35,y+d*.43,x,y+d*4,x-d*.35,y+d*.43)
  }
 }
}
