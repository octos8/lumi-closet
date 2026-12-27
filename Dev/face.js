// Lumi | custom shoujo face decal. Work in local face space at 1/512 model units.
import * as T from 'three'
const maps=new Map()
export function face(expression=0,closed=false){
 const key=expression+':'+closed
 if(maps.has(key))return maps.get(key)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536
 const g=canvas.getContext('2d')
 g.setTransform(1.5,0,0,1.5,768,768)
 function oval(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);g.fill()}
 function p(d,c,w=0){let path=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(path)}else{g.fillStyle=c;g.fill(path)}}
 function grad(a,b,...cs){let v=g.createLinearGradient(0,a,0,b);cs.forEach((c,i)=>v.addColorStop(i/(cs.length-1),c));return v}
 function blush(x,y,w,h,c){g.save();g.translate(x,y);g.scale(w,h);let v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');oval(0,0,1,1,v);g.restore()}
 function spark(x,y,w,c){g.save();g.translate(x,y);g.scale(w,w);p('M0 -1.24 Q.16 -.12 .97 0 Q.15 .13 0 1.21 Q-.17 .18 -.98 0 Q-.13 -.2 0 -1.24',c);g.restore()}
 g.lineCap=g.lineJoin='round'
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  blush(209,127,128,77,'#ff5489b8')
  blush(192,132,71,34,'#ff76ac85')
  for(let i=0;i<4;i++)p('M'+(176+i*17)+' '+(127+3*Math.cos(i*2))+'l-8 13','#ffdfcc8f',3.5)
  oval(251,121,5,3,'#fff2eb')
  oval(238,129,2,2,'#ffe9cd')
  p('M72 -86 Q136 -139 238 -100 C151 -120 130 -96 88 -78 Q73 -75 72 -86','#603443')
  g.translate(159,14)
  if((expression===1&&s>0)||closed||expression===2){
   blush(3,-4,125,61,'#d75b8759')
   p('M-88 25 Q-13 -58 87 11 Q102 16 119 2 Q115 22 93 24 Q103 31 117 25 Q103 42 75 31 Q-10 -18 -88 37Z','#31172b')
   p('M60 38q19 6 30 0','#8e4b51',4)
  }else{
   blush(4,-11,150,126,'#cf395e6b')
   p('M-95 8 Q-82 -103 23 -91 Q98 -80 96 -1 Q92 104 6 98 Q-95 104 -95 8',grad(-87,78,'#ae8aa8','#fff8fc','#fffefa'))
   g.save()
   g.translate(-4,2);g.rotate(.046)
   oval(0,-1,79,98,grad(-90,95,'#180e23','#341238','#81244c','#b64d58'))
   oval(0,0,71,91,grad(-76,93,'#170e31','#492052','#ad3467','#f97d69','#ffe994'))
   g.save();g.beginPath();g.ellipse(0,0,70,91,0,0,Math.PI*2);g.clip()
   for(let j=0;j<38;j++){
    let a=j*2.399963,n=54+Math.sin(j*14.5)*13,x=Math.cos(a),y=Math.sin(a)
    p('M'+(n*x)+' '+(1.24*n*y)+' L'+(77*x)+' '+(97*y),y>.12?'#fff6a94a':'#fbb5fc24',1.5+(j%4))
   }
   oval(0,57,55,27,'#ffab6069')
   oval(0,-19,53,70,'#391130')
   oval(0,-21,45,63,grad(-55,43,'#130c23','#271028','#6e264d'))
   blush(0,76,39,37,'#ffec8fd9')
   p('M-70 -25 Q-52 -100 16 -101 Q65 -98 82 -39 Q30 -62 12 -38 Q-29 -12 -70 -25','#8066a27d')
   p('M-59 39 Q-39 79 -4 76 Q-44 84 -59 39','#fff7ba')
   g.restore()
   for(let [x,y,a] of [[-50,-13,4],[-35,48,3],[52,52,4],[12,65,5],[-17,-63,5],[30,-69,3]])oval(x,y,a,a,'#fff7d6')
   spark(28*s,33,13,'#fff2b9')
   oval(-31*s,-44,23,24,'#fffdfb',-.18)
   oval(-36*s,-49,14,11,'#ffffff')
   oval(44*s,-24,8,10,'#fff8ff')
   oval(-52*s,30,9,6,'#ffead2',1)
   blush(-34*s,-43,34,28,'#ffffffa8')
   g.restore()
   p('M-98 9 C-91 -75 -21 -108 24 -103 C78 -99 77 -64 117 -95 Q117 -78 98 -66 Q119 -57 137 -76 Q135 -47 109 -41 Q119 -34 134 -42 Q125 -23 104 -22 Q101 12 85 33 Q97 -64 17 -81 Q-56 -95 -98 9Z','#280f26')
   p('M-85 -52Q-42 -120 35 -113','#91424f',3.2)
   p('M92 -43Q74 -85 36 -92','#703250',4)
   p('M26 94Q68 88 86 56M76 71q14 1 21 -9M64 83q13 4 20 -1','#723749',4)
   spark(-67,-57,5,'#ffedba')
  }
  g.restore()
 }
 blush(0,114,34,22,'#fe755874')
 blush(0,181,71,39,'#ff59818f')
 if(expression==3){oval(0,185,21,26,'#722036');oval(0,197,14,11,'#ff9790')}
 else if(expression===2||expression===1){
  p('M-52 162 Q0 177 52 162 C38 230 -38 230 -52 162','#80273c')
  p('M-36 194 Q0 178 36 194 Q0 233 -36 194','#ff838a')
  p('M-44 166 Q0 178 44 166 Q16 187 -44 166','#fff8f1')
 }else{
  p('M-40 171 Q-5 199 40 171 Q-2 211 -40 171','#a4314d')
  p('M-42 173 Q-40 170 -34 173 Q-4 193 37 171','#80213d',5)
  p('M-12 201 Q0 205 10 200','#fff0e5ef',5)
 }
 let t=new T.CanvasTexture(canvas);t.anisotropy=4;maps.set(key,t);return t
}
