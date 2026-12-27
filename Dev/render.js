import * as T from 'three'
import {probe} from './occlusion-test.js'
import {walkCycle,drapeUniforms,followLegs,drapeShader} from './stride.js'
import {face} from './face.js'
import {armGeometry,sculpt,region,fitJoint,bodyY,fitting} from './tailor.js'
import {portrait,preparePortrait,roots,sideView} from './portrait.js'
import cloth from './fabric.json'
import {dyes,hairDyes,toneColors,categories,id,names,defaults,fresh} from './data.js'
const vertexShader=fitting+drapeShader+`
attribute float occlusion;
attribute vec4 weave;
varying vec4 course;
varying vec3 N,P,L;
varying float ao;
uniform float muffler,carrier,coatRoom,inSock,hairCut,padAllowance,headFit,headgear,wave,phase,knee,ankle,elbow,wrist,hem,breeze,spin,seconds,longhair,tuck,palm,curl,skin;
uniform mat4 hipJoint;
void main(){
 L=position;
 course=weave;
 vec3 pos=position;
 // Fit every hairstyle inside the actual curved opening. The hat keeps
 // its full volume, and the locks continue from under its side and nape.
 if(headFit>.5){
  float sx=adult>.5?1.:1.139,sz=adult>.5?1.:1.075;
  if(headFit==4.||headFit==3.){
  if(adult<.5){sx/=1.131;sz/=1.059;}
  if(adult>.5&&hairCut==0.){sx/=.927;sz/=.934;}

  vec2 radial=vec2(pos.x*sx/.749,(pos.z*sz+.062)/.848);
  float radius=max(.001,length(radial)),c=radial.y/radius;
  float edge=headFit==4.?3.846+.302*c+.032*(2.*c*c-1.):3.825+.187*c+.044*(2.*c*c-1.);
  float t=smoothstep(edge-.588,edge+.013,pos.y);
  float inside=.983-.43*smoothstep(4.113,4.79,pos.y);
  vec2 compressed=radial*min(1.,inside/radius);
  pos.xz=mix(pos.xz,vec2(.749*compressed.x/sx,(.848*compressed.y-.062)/sz),t);
  if(pos.y>4.16)pos.y=4.16+.318*(pos.y-4.16);
  }else if(headFit==7.){
   // A shallow groove underneath the spring of the headband.
   vec2 d=vec2(pos.x/.834,(pos.y-3.718)/1.082);
   float r=max(.001,length(d));
   float distance=pos.z-.004-.353*d.y/r;
   float around=1.-smoothstep(.061,.224,abs(distance));
   float t=around*smoothstep(3.56,3.891,pos.y);
   float bow=clamp(d.y/r,0.,1.);
   float fit=hairCut==0.?.811+.031*sin(3.14159*bow):.909+.074*sin(3.14159*bow)+.073*(1.-bow);
   float pressure=smoothstep(.055,.325,r-.68);
   pos.xy-=vec2(.834,1.082)*d/r*max(0.,r-fit)*t*pressure;
  }
 }
 if(headgear==7.){
  // Spring bends over the bound bun and flares at fuller temples.
  float bow=clamp((pos.y-3.718)/1.082,0.,1.);
  float gathered=hairCut==0.?1.:0.;
  float middle=sin(3.14159*bow);
  vec2 measure=vec2(1.021-.192*gathered+.043*middle,.955-.106*gathered+.087*middle);
  if(adult<.5)measure*=vec2(1.131,1.012);
  pos.xy=vec2(pos.x*measure.x,3.718+(pos.y-3.718)*measure.y);
  pos.z+=.085*bow+.027;
 }
 if(headgear==4.||headgear==3.){
  if(adult<.5){pos.x*=1.131;pos.z*=1.059;}
  else if(hairCut==0.){pos.x*=.927;pos.z*=.934;pos.y-=.046;}
 }
 if(headgear==8.&&hairCut==0.){
  // Hair pins rest on the close bun instead of the older, wider cap.
  if(adult>.5){pos.x*=.845;pos.z*=.95;}else pos.x*=1.02;
 }
 if((headgear==1.||headgear==5.||headgear==8.)&&hairCut>0.&&adult>.5){
  // Clips sit on the hair: closer for tied styles, wider for loose ones.
  float tied=hairCut==2.||hairCut==6.||hairCut==7.||hairCut==9.?1.:0.;
  pos.x*=.915-.06*tied;pos.z*=.965;
 }
 if((headgear==2.||headgear==6.||headgear==9.)&&adult>.5){
  float crest=smoothstep(3.908,4.85,pos.y);
  float gathered=hairCut==0.?1.:0.;
  pos.y-=crest*(.009+.165*gathered);
  pos.x*=1.-crest*(.001+.151*gathered);
  if(headgear==6.)pos.z+=.044*crest;
 }
 if(padAllowance>0.)pos.x+=sign(pos.x)*padAllowance*(1.-smoothstep(3.99,4.69,pos.y))*min(1.,abs(pos.x)/.54);
 float f=clamp((2.86-pos.y),0.,1.3);
 if(muffler>.5){
  // As the scarf trails, its fringes are outside the top and belt.
  float fall=1.-smoothstep(1.68,2.72,L.y),flap=sin(phase*3.17+L.y*2.94);
  pos.x+=wave*fall*flap*.016;
  pos.z+=abs(wave)*fall*(.019+.011*flap);
  pos.z+=smoothstep(.143,.31,L.z)*(.003+coatRoom+.026*fall);
  float inner=smoothstep(2.654,2.893,L.y);
  pos.xz*=1.+inner*(.074+.42*coatRoom);
  pos.y+=inner*(.015+.447*coatRoom);
 }else{
  pos.x+=wave*f*f*sin(phase*2.8+pos.y*3.4)*.117;
  pos.z-=abs(wave)*f*f*(.09+.068*cos(phase*3.1+pos.y*3.2));
 }
 if(carrier>0.){
  float shoulder=smoothstep(2.641,2.821,L.y);
  float lower=1.-smoothstep(2.083,2.396,L.y);
  float front=smoothstep(.056,.156,L.z);
  float back=1.-smoothstep(-.139,-.038,L.z);
  // Fitting allowance for thick padded looks, especially at both straps.
  pos.y+=shoulder*(coatRoom*.584-.046);
  pos.z+=(front-back)*coatRoom*(1.-.512*lower);
  if(carrier==5.)pos.z+=back*(1.-lower)*.068;
  if(carrier==4.||carrier==5.)pos.z+=lower*.026;
  if(carrier==8.)pos.z-=front*.021*(1.-lower);
 }
 if(inSock>0.&&L.y<inSock){
  // The foot and ankle are enclosed by a sock or boot up to its cuff.
  vec2 base=vec2(sign(L.x)*.312,0.);
  pos.xz=mix(pos.xz,base+(pos.xz-base)*.777,1.-smoothstep(inSock-.056,inSock,L.y));
 }
 if(tuck>.5 && L.y>.369){
  // Boots, socks and ribbons fit inside the denim and jogger cuffs.
  vec2 base=vec2(sign(L.x)*.311,0.);
  pos.xz=mix(pos.xz,base+(pos.xz-base)*.468,smoothstep(.37,.488,L.y));
 }
 if(styleHair==8.){
  float weight=1.-smoothstep(2.599,3.534,L.y);
  pos.x+=weight*(.024*sin(seconds*2.18+sign(pos.x)*.66)-.207*spin);
  pos.z+=weight*sign(pos.z)*.013*cos(seconds*3.21+L.x);
 }
 if(longhair>.5){
  float lockFall=1.-smoothstep(2.22,3.223,L.y);
  pos.z-=spin*.068*lockFall;
  pos.x+=.021*lockFall*sin(seconds*1.98+L.x);
 }
 if(hem>0.){
  float fall=1.-smoothstep(hem,1.917,L.y);
  float ripple=sin(8.8*L.x+L.z*2.9+seconds*3.86)*.5+.5*cos(8.*L.z+seconds*2.93);
  pos.xz*=1.+fall*(.166*abs(spin)+.056*breeze*ripple);
  pos.y+=fall*(.076*abs(spin)+.069*breeze*ripple);
  float a=(spin*.69+.024*breeze)*fall;
  mat2 A=mat2(cos(a),sin(a),-sin(a),cos(a));
  pos.xz=A*pos.xz;
 }
 // Joint falloff avoids rigid creases in fabric crossing the knee and elbow.
 vec3 norm=normal;
 bool tailoredArm=adult>.5&&zone==3.;
 bool fittedLeg=adult>.5&&zone==4.;
 if(fittedLeg)pos=fitted(pos,norm);
 float bend=knee*(1.-smoothstep(.86,1.19,L.y))+(tailoredArm?0.:elbow)*(1.-smoothstep(2.14,2.34,L.y));
 float foot=ankle*(1.-smoothstep(.26,.5,L.y));
 if(abs(bend)>.0001 || abs(foot)>.0001){
  mat2 B=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
  mat2 A=mat2(cos(foot),sin(foot),-sin(foot),cos(foot));
  vec2 joint=elbow!=0.?vec2(2.24,.053):vec2(1.015,.018);
  if(fittedLeg)joint=vec2(${bodyY(1.015)},.01476);
  vec2 heel=fittedLeg?vec2(${bodyY(.288)},0.):vec2(.288,0.);
  pos.yz=A*(pos.yz-heel)+heel;
  pos.yz=B*(pos.yz-joint)+joint;
  norm.yz=B*A*norm.yz;
 }
 if(!tailoredArm&&wrist!=0.){
   vec2 joint=vec2(.622,2.238);
   float e=wrist*(1.-smoothstep(2.12,2.38,L.y));
   mat2 W=mat2(cos(e),sin(e),-sin(e),cos(e));
   pos.xy=W*(pos.xy-joint)+joint;
   norm.xy=W*norm.xy;
 }
 if(!fittedLeg)pos=fitted(pos,norm);
 if(hem>0.)fitSkirt(pos,L);
 if(tailoredArm){
   // Rotate local hand and then articulate the elbow in fitted space.
   float s=sign(L.x);
   if(skin>.5&&L.y<1.94){
    vec3 grip=vec3(frame(s*.659,2.347,1.),.183);
    float tip=1.-smoothstep(1.508,1.685,L.y);
    pos.z+=(L.z-.226)*tip*max(-.05,.22-.55*curl);
    pos.x-=s*tip*(.10*(curl-.336));
    pos.y+=.031*tip*curl;
    float a=-s*palm*(1.-smoothstep(1.717,1.92,L.y));
    mat2 twist=mat2(cos(a),sin(a),-sin(a),cos(a));
    pos.xz=twist*(pos.xz-grip.xz)+grip.xz;
    norm.xz=twist*norm.xz;
   }
   vec3 joint=vec3(frame(.541*s,2.914,1.),.054+spine(2.914,1.));
   float fall=1.-smoothstep(2.10,2.37,L.y);
   float rz=s*wrist*fall,rx=elbow*fall;
   mat2 Z=mat2(cos(rz),sin(rz),-sin(rz),cos(rz));
   mat2 X=mat2(cos(rx),sin(rx),-sin(rx),cos(rx));
   pos.xy=Z*(pos.xy-joint.xy)+joint.xy;
   pos.yz=X*(pos.yz-joint.yz)+joint.yz;
   norm.xy=Z*norm.xy;norm.yz=X*norm.yz;
 }
 if(seamless>.5&&zone==4.){
  // Trousers are one piece. Ease the cloth from the thigh joint to the pelvis.
  float seat=smoothstep(1.36,1.79,L.y);
  pos=mix(pos,(hipJoint*vec4(pos,1.)).xyz,seat);
  norm=mix(norm,mat3(hipJoint)*norm,seat);
 }
 vec4 p=modelViewMatrix*vec4(pos,1.);
 N=normalize(normalMatrix*norm);P=p.xyz;
 ao=occlusion;
 gl_Position=projectionMatrix*p;
}`
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {finish} from './finish.js'
import {fragmentShader} from './silk.js'
import {figure} from './human.js'
const illume={...drapeUniforms(),coatRoom:{value:0},hairCut:{value:0},hatWorn:{value:0},adult:{value:1},room:{value:0},seconds:{value:0},pulse:{value:0},spin:{value:0},breeze:{value:0}}
function rgb(h){return new T.Vector3(...h.match(/../g).map(a=>parseInt(a,16)/255))}
const mix=(h,a,t)=>rgb(h).lerp(rgb(a),t)
// Folds and weave of the photographed garment, unrolled by fabric.py, for the matching mesh.
const woven={top2:.85,top5:.8,top7:.7,top8:.5,top10:.9,top11:.95,top12:.95,top13:.9,top14:1,top15:.8,bottom1:.7,bottom2:.8,bottom4:.8,bottom7:.85,bottom10:.95,bottom11:.75,bottom12:.95,bottom13:.9,bottom14:.95,bottom15:.95}
function photoCloth(p,b,m,art){
 const arm=b.startsWith('arm'),n=cloth.tiles.indexOf(p+(arm?'.arm':'')),on=n>=0&&woven[p]&&['main','sheer'].includes(m)
 return {fabricMap:art.fabric,clothTile:new T.Vector4(n%cloth.cols,Math.floor(n/cloth.cols),cloth.cols,cloth.rows),clothSpan:new T.Vector2(),clothMix:on?woven[p]:0,clothSide:arm||cloth.half.includes(p)?1:0}
}
function material(p,m,b,art){
 const metal=['gold','silver','champagne'].includes(m),hair=m==='hair'||m==='glint'
 const skin=['face','skin','nose','blush'].includes(m)
 const id=Number(p.match(/\d*$/)[0]||0),bottom=p.startsWith('bottom'),top=p.startsWith('top'),main=m==='main',trim=m==='trim'
 const shiny=['crystal','ribbon','rose','piping'].includes(m)
 const dyed=main||trim||m==='rib'||m==='shadow'||m==='sheer'
 const leather=m==='leather'||dyed&&['top8','acc4','shoes1','shoes3','shoes5','shoes6','shoes8'].includes(p)
 const gloss=metal?.96:shiny?.66:leather?.427:m==='suede'||m==='rib'?.036:p.startsWith('shoes')?.24:p.startsWith('acc')?.312:p.startsWith('hat')?.141:p==='top3'||p==='top5'?.1:p==='top6'?.2:p==='bottom11'?.16:p==='top12'?.03:.061
 const pattern=leather?12:m==='rib'||m==='sock'?2:main&&bottom&&id===5?1:dyed&&['bottom2','bottom4','bottom13','hat4'].includes(p)?10:dyed&&['top0','top1','top4','top14','top15','hat3','acc2'].includes(p)?11:dyed&&['top3','top5','acc5','acc8','shoes0'].includes(p)?13:dyed&&['top6','bottom1','bottom11'].includes(p)?14:dyed&&['top7','top11','bottom3','bottom0','bottom7','bottom12','bottom15'].includes(p)?15:dyed&&p==='bottom14'?16:dyed&&p==='top12'?17:dyed&&['top10','bottom10'].includes(p)?18:0
 const kind=m==='neon'?3:m==='crystal'?2:!shiny&&!metal?1:0
 const u={muffler:+(p==='acc2'),carrier:['acc4','acc5','acc8'].includes(p)?id:0,inSock:0,swatch:p==='hair8'?art.strands:p==='hat4'?art.objects:null,cloth:+main,styleHair:p.startsWith('hair')?id:-1,padAllowance:0,headFit:0,headgear:p.startsWith('hat')?id:0,roots:hair?roots:null,sideView:hair||b==='head'?sideView:null,rootLayer:+(p.startsWith('hair')&&m==='hair'),tailoredPants:+(bottom&&[2,4,7,10,12,14,15].includes(id)),cover:0,seamless:+((top||bottom)&&id!==9),bareFrom:0,hipJoint:new T.Matrix4(),palm:0,curl:0,zone:region(b,p),eyePart:+(p==='acc1'||p==='acc6'),tuck:0,longhair:+(p==='hair4'||p==='hair1'),lens:+(p==='acc6'&&m==='ink'),...photoCloth(p,b,m,art),col:rgb('ffffff'),gloss,skin:+skin,hair:+hair,isFace:+(m==='face'),metal:+metal,pattern,kind,decal:m==='face'?face():null,phase:0,wave:0,hem:bottom&&b==='root'?[1.365,.496,0,1.339,0,1.291,.443,0,.854,1.298,0,.94,0,.56,0,0][id]:0,knee:0,ankle:0,elbow:0,wrist:0,fabric:+(!hair&&!metal&&!skin)}
 return new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,transparent:u.lens>0,depthWrite:!u.lens,uniforms:{...Object.fromEntries(Object.entries(u).map(([k,value])=>[k,{value}])),...illume}})
}
const constants={sash:'c58c92',leather:'33251f',stitch:'b39c77',rubber:'302d2c',placket:'f6f8fc',rib:'978d7e',lining:'71645d',welt:'786456',suede:'77583f',zip:'8d8884',milk:'f9efd9',shadow:'353338',rose:'cb2362',champagne:'ffe4a1',lace:'fffbf4',plum:'792049',piping:'f582a8',crystal:'ff3d79',neon:'75fcff',base:'292039',white:'faf8f4',sock:'f8f6f1',sole:'e9e5db',silver:'c0c1c6',gold:'c5a367',ink:'242126',blush:'d39983',ribbon:'ef467e'}
export const basePivots={root:[0,1.92,0],head:[0,2.985,0],scarf:[0,2.94,-.24],tag:[-.314,1.924,.294],bag:[.401,2.137,.414]}
for(let s of [-1,1]){
 basePivots['arm'+s]=[s*.408,2.702,0]
 basePivots['leg'+s]=[s*.21,1.69,0]
 basePivots['wing'+s]=[s*.21,2.364,-.312]
 basePivots['tail'+s]=[s*.909,4.079,-.359]
 basePivots['ear'+s]=[s*.597,3.459,.02]
}
function colorPart(p,i,tone){
 const cat=categories.findIndex(k=>p.startsWith(k)),n=Number(p.match(/\d*$/)[0])
 // In its own colour a trend garment takes the shade measured on the photo.
 const h=cat<2&&n>9&&i===defaults[cat][n]?cloth.tone[p]:(cat===3?hairDyes:dyes)[i],trim=mix(h,'ffffff',.071)
 return {...constants,sock:p==='shoes1'?'a09a98':constants.sock,main:h,sheer:mix(h,toneColors[tone],.36),skin:toneColors[tone],face:toneColors[tone],nose:mix(toneColors[tone],'fc8062',.26),trim,light:mix(h,'ffffff',.137),accent:['ee4777','fe617c','ffb350','fa556c','ffcf63','f97296','ffc447','ffca53'][i],hair:h,glint:mix(h,'ffffff',.048),shadow:mix(h,'131313',.281),rib:mix(h,'372f2d',.05),blush:mix(toneColors[tone],'944435',.265)}
}
// Room above the head for hats. A pair of photos shares the larger value to keep one scale.
export const headroom=s=>(s.pick[4]===4?.38:s.pick[3]===2||[6,7].includes(s.pick[4])?.19:0)*(s.avatar?.68:1)
let space
export async function mannequin(canvas,state,fashion){
 await preparePortrait()
 // Reuse decoded atlas images for the albedo of the actual 3D mesh.
 // Sampling takes place in the model's rest coordinates in silk.js.
 const art={}
 for(const name of ['strands','objects','fabric','figure']){
  const tex=new T.Texture(fashion[name])
  tex.anisotropy=4;tex.needsUpdate=true;art[name]=tex
 }
 let pivots=basePivots,adult=false
 const humanPivots=Object.fromEntries(Object.entries(basePivots).map(([b,pt])=>[b,fitJoint(b,pt)]))
 const gl=new T.WebGLRenderer({canvas,antialias:false,alpha:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,52)
 const group=new T.Group();scene.add(group)
 const draw=finish(gl,scene,cam)
 const bones={},parts={}
 const view={floor:.91,base:.91,scale:.175,x:0}
 const floor={turn:0,line:0,shine:.31,left:new T.Vector3(),right:new T.Vector3()}
 for(let [k,p] of Object.entries(pivots)){
  let bone=bones[k]=new T.Group()
  let parent=k.startsWith('ear')||k.startsWith('tail')?'head':k.startsWith('leg')||k==='root'?null:'root'
  ;(parent?bones[parent]:group).add(bone)
  bone.position.set(...p)
  if(parent)bone.position.sub(new T.Vector3(...pivots[parent]))
 }
 const payload=document.getElementById('meshes')
 const main=Uint8Array.fromBase64?Uint8Array.fromBase64(payload.textContent):Uint8Array.from(atob(payload.textContent.trim()),x=>x.charCodeAt(0))
 payload.remove()
 let buf
 try{
  const stream=new Blob([main]).stream().pipeThrough(new DecompressionStream('deflate'))
  buf=await new Response(stream).arrayBuffer()
 }catch{
  const bytes=unzlibSync(main)
  buf=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
 }
 const size=new DataView(buf).getUint32(0,true)
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,size)))
 const raw=buf.slice(4+size)
 let start=0
 function take(cls,n){
  let a=new cls(raw,start,n);start+=n*cls.BYTES_PER_ELEMENT;return a
 }
 for(let [p,b,m,n,ic] of data){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(take(Int16Array,n*3),x=>x/6000),3))
  geo.setAttribute('normal',new T.BufferAttribute(take(Int8Array,n*3),3,true))
  geo.setAttribute('occlusion',new T.BufferAttribute(take(Uint8Array,n),1,true))
  geo.setAttribute('weave',new T.BufferAttribute(take(Int8Array,n*4),4,true))
  geo.setIndex(new T.BufferAttribute(take(Uint16Array,ic),1))
  // Round-head hairstyles share the id, dye and shading of the adult one.
  const round=p.startsWith('doll')
  if(round)p=p.replace('doll','hair')
  const obj=new T.Mesh(geo,material(p,m,b,art))
  obj.position.set(...pivots[b]).negate()
  obj.userData={p,b,m,round}
  bones[b].add(obj)
  ;(parts[p]??=[]).push(obj)
 }
 // The photo runs from the shoulder, or the waistband, to the hem of each part.
 for(const [p,list] of Object.entries(parts)){
  const span={}
  for(const o of list)if(o.material.uniforms.clothMix.value){
   const key=o.userData.b.replace(/-?1$/,''),box=new T.Box3().setFromBufferAttribute(o.geometry.getAttribute('position')),q=p.startsWith('bottom')?'all':key
   ;(span[q]??=[]).push([o,box])
  }
  for(const set of Object.values(span)){
   const low=Math.min(...set.map(x=>x[1].min.y)),high=p.startsWith('top')?2.80:Math.max(...set.map(x=>x[1].max.y))
   for(const [o] of set)o.material.uniforms.clothSpan.value.set(high,low)
  }
 }
 // A hairstyle with its own doll version shows exactly one of the two.
 const fits=o=>!o.userData.p.startsWith('hair')||!parts[o.userData.p].some(x=>x.userData.round)||o.userData.round!==adult
 const human=figure(art.figure,bones.root,illume)
 const legRest=new T.Matrix4(),hipMatrix=new T.Matrix4()
 function joinHips(){
  for(const s of [-1,1]){
   const leg=bones['leg'+s]
   leg.updateMatrix();bones.root.updateMatrix()
   hipMatrix.makeTranslation(...pivots['leg'+s]).multiply(legRest.copy(leg.matrix).invert()).multiply(bones.root.matrix).multiply(legRest.makeTranslation(...pivots.root.map(x=>-x)))
   for(const o of leg.children)if(o.material?.uniforms.seamless.value)o.material.uniforms.hipJoint.value.copy(hipMatrix)
  }
 }
 const skinFace=parts.body.find(x=>x.userData.m==='face')
 const roundHead=skinFace.geometry,modelHead=sculpt()
 const hands=parts.body.filter(o=>o.userData.b.startsWith("arm")&&o.userData.m==="skin").map(o=>({o,doll:o.geometry,human:armGeometry(o.userData.b==="arm1"?1:-1)}))
 function fitMode(enable){
  adult=!!enable
  illume.adult.value=+adult
  skinFace.geometry=adult?modelHead:roundHead
  for(const h of hands)h.o.geometry=adult?h.human:h.doll
  pivots=adult?humanPivots:basePivots
  for(const [k,b] of Object.entries(bones)){
   let parent=k.startsWith('ear')||k.startsWith('tail')?'head':k.startsWith('leg')||k==='root'?null:'root'
   b.position.set(...pivots[k])
   if(parent)b.position.sub(new T.Vector3(...pivots[parent]))
   for(let o of b.children)if(o.isMesh){
    o.position.set(...pivots[k]).negate()
    // The fitted mesh and its limbs move beyond their unscaled CPU bounds in a close-up.
    o.frustumCulled=!adult
   }
  }
  adult?bones.head.scale.set(.915,.775,.865):bones.head.scale.setScalar(.948)
 }
 function paint(p,i){
  let cols=colorPart(p,i,state.tone)
  for(let o of parts[p]||[]){
   let c=cols[o.userData.m]
   o.material.uniforms.col.value=typeof c==='string'?rgb(c):c
  }
 }
 function wear(){
  fitMode(state.avatar!==0)
  illume.hatWorn.value=state.pick[4]
  illume.hairCut.value=state.pick[3]
  illume.coatRoom.value=[.023,.027,0,.097,.018,.042,.036,.053,.065,.063,.060,.086,.062,.018,.056,.036][state.pick[0]]
  let enabled=state.pick.map((i,c)=>id(c,i))
  for(let [p,list] of Object.entries(parts)){
   let idx=enabled.indexOf(p)
   let extra=p.startsWith('acc')?state.more?.[p.substring(3)]:undefined
   let live=p==='body'||idx!==-1||extra!==undefined
   if(live)paint(p,extra??state.colors[idx]??0)
   for(let o of list){
    o.visible=live&&fits(o)&&!(adult&&o.userData.m==='nose')
    const pads=p==='hat2'||p==='hat6'||p==='hat9'
    const volume=[0,1,.075,.72,.895,.84,.156,.056,1,.355][state.pick[3]]
    o.material.uniforms.headFit.value=live&&p.startsWith('hair')&&[3,4,7].includes(state.pick[4])?state.pick[4]:0
    o.material.uniforms.padAllowance.value=pads?(adult?0:.048)+volume*(adult?.123:.195):0
    o.material.uniforms.tuck.value=+(live&&p.startsWith('shoes')&&[4,7,10,12,14].includes(state.pick[1]))
    // Hide covered leg surfaces, including those that move underneath a stationary skirt.
    const hem=state.pick[1],ankle=[4,7,10,12,14].includes(hem)
    const under=p==='body'&&o.userData.b.startsWith('leg')
    o.material.uniforms.inSock.value=under?[.554,.426,.62,1.145,.55,0,.729,0,0,.918][state.pick[2]]:0
    o.material.uniforms.cover.value=under?[1.450,.626,1.117,1.374,.316,1.335,.584,.316,.964,1.434,.316,1.03,.316,.690,.316,1.117][hem]:
     p.startsWith('shoes')?(ankle?.402:hem===6?.626:hem===1?.737:hem===8?1.048:hem===13?.80:0):
     // A padded sleeve covers the shoulder and upper arm.
     p==='body'&&o.userData.m==='skin'&&o.userData.b.startsWith('arm')&&![0,9].includes(state.pick[0])?state.pick[0]===3?1.95:1.84:0
    // Closed necklines hide the chest, so the torso cannot show through cloth.
    if(p==='body'&&o.userData.m==='skin'&&o.userData.b==='root')o.material.uniforms.bareFrom.value=[0,2.69,2.765,2.80,.1,2.79,2.55,2.71,2.71,0,2.48,2.71,2.67,2.56,2.52,2.70][state.pick[0]]
    if(p==='body'&&o.userData.m==='skin'&&o.userData.b.startsWith('arm'))o.material.uniforms.bareFrom.value=state.pick[0]===0?o.userData.b==='arm1'?2.60:2.74:0
   }
  }
  dress()
 }
 // The sculpted figure takes over from the older pieces of the outfits that it has.
 function dress(){
  const coat=adult&&state.pick[0]===10,slacks=coat&&state.pick[1]===12
  human.parts.jacket.visible=human.parts.neck.visible=human.parts.hand.visible=coat
  human.parts.slacks.visible=slacks
  // Her own neck replaces the short one below the chin. The waistband stays under the jacket;
  // with any other top the older slacks keep their own fitted waist.
  skinFace.material.uniforms.bareFrom.value=coat?2.88:0
  human.parts.slacks.material.uniforms.cover.value=coat?2.012:0
  if(coat){
   for(const o of parts.top10)o.visible=false
   // The chain lies over the lapels.
   for(const o of parts.acc7)o.position.z+=.125
   for(const o of parts.body)if(o.userData.m==='skin'&&(o.userData.b==='root'||o.userData.b.startsWith('arm')))o.visible=false
   human.parts.jacket.material.uniforms.col.value=rgb(state.colors[0]===defaults[0][10]?human.tone.top10:dyes[state.colors[0]])
   const tone=rgb(toneColors[state.tone]);human.parts.neck.material.uniforms.col.value=tone;human.parts.hand.material.uniforms.col.value=tone
  }
  if(slacks){
   for(const o of parts.bottom12)o.visible=false
   human.parts.slacks.material.uniforms.col.value=rgb(state.colors[1]===defaults[1][12]?human.tone.bottom12:dyes[state.colors[1]])
  }
 }
 wear()
 let target=-.165,yaw=target,bounce=0,zoom=1,zoomTo=1,clock=0,velocity=0,sway=0,rate=0,prev=0,auto=false,flash=0
 function aim(height,mid,aspect,down=.084){
  cam.left=-height*aspect/2;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top
  cam.position.set(0,mid+down*12,12);cam.lookAt(0,mid,0);cam.updateProjectionMatrix()
 }
 let showTime=-1
 function render(dt=0,still=false,settle=false){
  const showing=showTime>=0
  const rise=(t,a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
  let rt=showTime,progress=rise(rt,-.75,4.22),stride=rt*Math.PI*1.8,walk=showing?1-rise(rt,3.48,4.22):0
  let spin=rise(rt,5.15,7.44),finish=rise(rt,7.32,7.98)
  const runway=showing&&adult
  const hold=rise(rt,3.54,4.42)-rise(rt,5.05,5.69)+finish
  const turn=4*spin*(1-spin)
  const cycle=runway?walkCycle(stride,walk,state.pick[1],turn,hold,spin):null
  const angles={}
  if(showing){
   target=runway?.098-.194*progress-.191*hold+Math.PI*2*spin+.575*finish:-.26+.38*(1-progress)+Math.PI*2*spin+.54*finish
   yaw=target
  }
  dt=Math.min(.05,dt)
  const mix=settle?1:1-Math.exp(-dt*14)
  clock+=dt
  const t=runway?rt:clock
  illume.room.value=showing?4:([0,1,2,3,5,6,4,7][state.stage]??0);illume.seconds.value=t;illume.pulse.value=bounce
  if(auto)target+=dt*.864
  const dif=target-yaw
  yaw+=dif*mix
  zoom+=(zoomTo-zoom)*mix
  flash=Math.max(0,flash-dt)
  bounce=Math.max(0,bounce-dt*2.1)
  velocity=(yaw-prev)/Math.max(dt,.001);prev=yaw
  rate+=dt*(Math.max(-17,Math.min(17,-velocity*2.2))-sway*78-rate*10)
  sway+=rate*dt
  group.rotation.y=yaw
  if(runway)sway=-.129*turn-.017*walk*Math.sin(stride-.286)
  illume.spin.value=sway
  illume.breeze.value=.093+walk*.673+bounce*.368+Math.abs(sway)*1.32
  const pop=Math.sin(bounce*Math.PI)*bounce,breath=Math.sin(t*2.4),beat=Math.sin(t*3.4)
  group.scale.setScalar(showing?.68+progress*.32:1.024)
  group.position.x=showing?.039*Math.sin(stride)*walk:0
  group.position.y=showing?1.05*(1-progress)-group.scale.y*(adult?1.923:1.402)*(1-Math.cos(.31*walk*Math.cos(stride))):.178*pop
  if(runway){
   group.position.y=1.05*(1-progress)-group.scale.y*cycle.compression
   group.position.x=group.scale.x*(.031*walk*Math.sin(stride)+.017*hold+.038*cycle.transfer)
  }
  let pose=runway?0:showing?(rt<4.05?0:rt<5.27?2:rt<7.21?3:state.pose===0?1:state.pose):state.pose
  const rest=adult&&pose===0&&!showing
  const coveredPose=adult&&!showing&&[1,6,8,11,13].includes(state.pick[1])&&[1,3].includes(pose)
  const dressStep=coveredPose?walkCycle(0,0,state.pick[1],0,pose===1?.6:.35,0):null
  bones.root.position.y=pivots.root[1]+.009*breath
  bones.root.position.x=rest?-.04+.013*Math.sin(.91*t):0
  bones.root.rotation.set(.013*Math.sin(t),.037*Math.sin(t*1.67)+.089*walk*Math.cos(stride),.011*breath+.047*walk*Math.sin(stride)+[.014,.064,-.056,.026,0][pose])
  if(rest){bones.root.rotation.y+=.064;bones.root.rotation.z-=.054}
  adult?bones.head.scale.set(.915,.775,.865):bones.head.scale.setScalar(.948)
  bones.head.rotation.set(.03+.023*breath,-.044*Math.cos(t*1.15),-.054+.033*Math.cos(t*1.62)+[0,.145,-.059,.107,.136][pose]+pop*.084)
  if(rest){bones.head.rotation.y+=.076;bones.head.rotation.z+=.035;bones.head.rotation.x-=.04}
  if(runway){
   bones.root.position.x=.013*walk*Math.sin(stride-.11)-.026*hold+.031*cycle.transfer
   bones.root.position.y=pivots.root[1]+.004*breath
   bones.root.rotation.set(-.013+.006*breath,-.052*walk*Math.cos(stride-.074)+.029*hold,.016*walk*Math.sin(stride-.12)-.036*hold-.024*cycle.transfer)
   bones.head.rotation.set(-.012+.01*breath+.012*walk*Math.cos(2*stride-.057),.038*walk*Math.cos(stride)+(.142-.308*finish)*hold+.239*turn,-.019-.02*walk*Math.sin(stride)+(.065-.072*finish)*hold)
  }
  for(let s of [-1,1]){
   const side=s===1,step=cycle?.steps[s]
   let a=bones['arm'+s],leg=bones['leg'+s]
   a.rotation.order='ZXY'
   const gown=state.pick[1]===6
   const open=adult?[rest?(side?.024:-.061):side?.081:.022,side?.685:.012,side?.906+.046*beat:.07,1.726+.108*beat,.074][pose]:[rest?(side?.177:.043):side?.081:.022,side?.594:.066,side?1.09+.037*beat:.06,1.09+.145*beat,.038][pose]
   const phase=stride+(side?0:Math.PI)
   const lift=Math.max(0,-Math.sin(phase))**1.35*walk
   const planted=dressStep?.steps[s]
   const hip=step?step.hip:planted?planted.hip:(-.31*Math.cos(phase)*walk-.136*lift+(rest&&side?-.147:0))*(gown?.661:1)
   const bent=adult&&!gown&&(pose===1&&side||pose===3&&!side)
   const bend=step?step.knee:planted?planted.knee:.729*lift+(rest&&side?.134:bent?pose===3?.873:.756:0)
   const elbowAngle=step?step.elbow:adult?(pose===2&&side?-.174:pose===4?-2.12:rest?(side?-.224:-.104):pose===1&&side?-.259:0):pose===2&&side?-.164:pose===4?-.49:rest?(side?-.145:-.118):0
   for(let o of a.children)if(o.material){
    let u=o.material.uniforms
    if(step){u.elbow.value=step.elbow;u.wrist.value=step.wrist;u.palm.value=step.palm;u.curl.value=.374;continue}
    u.elbow.value+=(elbowAngle-u.elbow.value)*mix
    const wave=pose===2&&side
    const wrist=adult?(wave?1.898+.262*Math.sin(t*7.52):pose===4?-.661:pose===3?.164:rest?-.057:0):wave?1.08+.21*Math.sin(t*8):0
    u.wrist.value+=(wrist-u.wrist.value)*mix
    u.palm.value+=((wave?1.39:pose===4?-.139:pose===1&&side?.794:pose===3?-.921:-.20)-u.palm.value)*mix
    u.curl.value+=((wave||pose===3?.03:pose===4?.822:.336)-u.curl.value)*mix
   }
   const ankle=step?step.ankle:planted?planted.ankle:bent?-.286:-hip-bend+.288*lift+(rest&&side?.015:0)
   angles[s]={bend,ankle}
   for(let o of leg.children)if(o.material){
    let u=o.material.uniforms
    u.knee.value=bend;u.ankle.value=ankle
   }
   if(step){
    a.rotation.set(step.armX,-s*.023,step.armZ,'ZXY')
    leg.rotation.set(step.hip,step.toeOut,step.legZ,'YXZ')
   }else{
   leg.rotation.order='XYZ'
   a.rotation.z+=(s*(open+.033*breath+pop*.54)-a.rotation.z)*mix
   a.rotation.x+=((adult?[rest?(side?.098:-.013):side?-.085:.059,.054,side?-.22:0,-.127,-.265][pose]:[rest?(side?.013:-.047):side?-.096:.035,.08,side?-.82:0,-.26,-.64][pose])-a.rotation.x)*mix-(rest?0:hip)*.91*mix
   a.rotation.y+=(s*([0,.05,side?-.08:0,.03,adult?-.114:-.68][pose])-a.rotation.y)*mix
   if(planted){
    leg.rotation.set(planted.hip,planted.toeOut,planted.legZ,'YXZ')
   }else{
   leg.rotation.x+=((pose===1&&side?(gown?.14:adult?.181:.414):pose===3&&!side?(gown?.163:adult?.283:.539):hip)-leg.rotation.x)*mix
   if(walk>0)leg.rotation.x=hip
   leg.rotation.z+=((pose===3&&!side?-.152:rest?(adult?(side?1:-1)*([4,7,10,12,14].includes(state.pick[1])?.016:.002):side?.122:.011):pose===0&&!showing?(side?.037:.022):0)-leg.rotation.z)*mix
   leg.rotation.y+=((rest?(side?.216:-.114):pose===0&&!showing?(side?.121:-.02):0)-leg.rotation.y)*mix
   }
   }
   bones['ear'+s].rotation.z=.089*Math.sin(3*t+s)+sway*1.97
   let tail=bones['tail'+s]
   if(state.pick[3]===7)tail.position.set(0,(4.36-2.985)*(adult?.465:1),adult?-.296:-.65)
   else tail.position.set(...pivots['tail'+s]).sub(new T.Vector3(...pivots.head))
   for(let obj of parts[id(3,state.pick[3])])if(obj.userData.b==='tail'+s)obj.position.copy(tail.position).negate().sub(new T.Vector3(...pivots.head))
   tail.rotation.z=s*(.048+.045*Math.sin(t*2.4)+pop*.23)+sway*.38+.062*walk*Math.sin(stride+.4)
   tail.rotation.x=.042*Math.sin(t*2.26+s*.9)+walk*.083*Math.sin(2*stride+.681)-.13*pop
   bones['wing'+s].rotation.y=s*(.083*Math.cos(t*3)+.14)
  }
  bones.tag.rotation.z=.095*Math.sin(t*3.4)+sway*1.39+.27*walk*Math.sin(stride)
  bones.bag.rotation.z=.023*Math.cos(t*3.2)+sway*.28+.049*walk*Math.sin(stride)
  bones.scarf.rotation.z=sway*.48+.022*beat+.031*walk*Math.sin(stride)
  for(let obj of [...parts.acc2,...parts.acc9]){
   obj.material.uniforms.phase.value=t
   obj.material.uniforms.wave.value=obj.userData.b==='scarf'?1+Math.abs(sway)*4+walk*.71:0
  }
  const blink=!still&&((t%4.53>4.34&&t%4.53<4.49)||(t%7.83>7.67&&t%7.83<7.79))
  for(let o of parts.body)if(o.userData.m==='face')o.material.uniforms.decal.value=(adult?portrait:face)(!still&&flash>0||showing&&rt>4.21&&rt<4.81?1:state.expression,blink)
  let aspect=canvas.width/canvas.height
  // The adult catwalk has relaxed arms even in the turn. Keep the same
  // framing for every cut and hat. Only the extended cape needs extra width.
  const runwaySpan=state.pick[5]===9||state.more?.[9]!==undefined?3.76:2.344
  const span=adult?showing?runwaySpan:state.pose===3?4.11:3.27:showing?state.pick[3]===0?4.321:state.pick[3]===8?3.871:3.686:3.74
  let sizeFull=Math.max(5.78,span/aspect)
  const hatSpace=space??headroom(state)
  let height=(sizeFull+(adult?0:hatSpace))/zoom
  aim(height,2.386+(adult?0:hatSpace)*.411+(zoom-1)*(adult?1.548:1.19),aspect)
  floor.turn=yaw
  const groundY=showing?1.05*(1-progress):0
  floor.line=.5-(cam.position.y-1.008-groundY)*.99649/height
  view.floor=.5+(cam.position.y-1.008-group.position.y)*.99649/height
  view.scale=group.scale.y/height;view.x=group.position.x/height
  view.base=1-floor.line;view.adult=adult
  floor.shine=showing?.565:state.stage===1?.43:.321
  joinHips()
  if(adult)human.follow(bones,pivots)
  group.updateMatrixWorld()
  followLegs(illume,bones,pivots,adult,angles,floor,groundY)
  draw(floor)
 }
 function resize(w,h,scale){
  gl.setSize(Math.round(w*scale),Math.round(h*scale),false);render()
 }
 async function thumbs(cb){
  fitMode(false);gl.setSize(252,252,false)
  group.position.set(0,0,0)
  group.scale.setScalar(1)
  illume.breeze.value=illume.spin.value=illume.pulse.value=illume.room.value=0
  for(let b of Object.values(bones))b.rotation.set(0,0,0)
  bones.root.position.set(...pivots.root);joinHips()
  for(let os of Object.values(parts)) for(let o of os)o.visible=false
  for(const o of Object.values(human.parts))o.visible=false
  for(let [c,items] of names.entries())for(let i=0;i<items.length;i++){
   const p=id(c,i)
   if(!parts[p])continue
   let box=new T.Box3()
   paint(p,defaults[c][i])
   for(let o of parts[p]){
    if(!fits(o))continue
    o.visible=true
    o.geometry.computeBoundingBox()
    box.union(o.geometry.boundingBox)
   }
   let center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
   let dim=Math.max(size.x,size.y)*1.14
   group.rotation.y=c===2?-.656:-.216
   // Frame a single pin or drop earring so tiny jewellery is legible.
   if(p==='hat1'){center.set(.64,4.132,.522);dim=.657;group.rotation.y=-.398}
   if(p==='acc3'){center.set(.596,3.408,.041);dim=.339;group.rotation.y=-.26}
   center.applyAxisAngle(new T.Vector3(0,1,0),group.rotation.y)
   group.position.set(-center.x,0,-center.z)
   aim(dim,center.y,1,c===2?.315:.138)
   const palette=[]
   for(let dye=0;dye<8;dye++){
    paint(p,dye);draw()
    palette.push(canvas.toDataURL('image/webp',dye===defaults[c][i]?.931:.848))
   }
   await cb(p,palette)
   for(let o of parts[p])o.visible=false
  }
  group.position.set(0,0,0);wear()
 }
 // Offline illustrations for the mood and pose controls.
 async function gestures(avatar=1){
  const icons={}
  const reset=fresh()
  Object.assign(state,reset,{avatar});wear();gl.setSize(176,176,false)
  for(const kind of ['mood','pose']){
   const close=kind==='mood'
   for(let n=0;n<(close?4:5);n++){
    state.pose=close?0:n;state.expression=close?n:0
    if(!close){state.pick[3]=3;state.colors[3]=0;wear()}
    yaw=target=prev=-.056
    for(let j=0;j<9;j++)render(.045,true)
    aim(close?(adult?.841:2.032):5.07,close?(adult?4.276:3.828):2.396,1,close?.013:.083)
    draw()
    icons[kind+n]=canvas.toDataURL('image/webp',.922)
   }
  }
  return icons
 }
 // Verdict portraits and album covers should always show a whole, undistorted outfit.
 function snapshot(w,h,composed,room){
  const keep=[yaw,prev,zoom,bounce,sway,rate,flash]
  if(composed){yaw=prev=-.165;zoom=1;bounce=sway=rate=flash=0}
  gl.setSize(w,h,false);space=room;render(0,true,composed);space=undefined
  ;[yaw,prev,zoom,bounce,sway,rate,flash]=keep
 }
 return {...(__LUMI_ART__?{probe(mode,w,h,view,debug){
  if(view)aim(view[0],view[1],w/h,.04)
  return probe(gl,scene,cam,parts,mode,w,h,debug)
 },fitAsset(angle){
  showTime=-1;target=yaw=prev=angle;sway=bounce=rate=flash=0;render(.033,true,true)
 },runAsset(t){showTime=t;sway=bounce=rate=flash=0;render(.033,true,true)},portraitAsset(w,h,height,mid,angle,down=.018){
  gl.setSize(w,h,false)
  target=yaw=prev=angle
  wear()
  for(let i=0;i<10;i++)render(.05,true)
  aim(height,mid,w/h,down)
  draw()
 }}:{}),snapshot,gestures,view,ground(){return view.base},render,wear,resize,thumbs,show(t){if(showTime<0||t<0){auto=false;zoomTo=zoom=1;target=yaw=prev=-.165;bounce=flash=0;sway=rate=0}showTime=t},spin(d){target+=d;auto=false},reset(){target=Math.round(yaw/(Math.PI*2))*Math.PI*2-.165;zoomTo=1;auto=false},toggle(){return auto=!auto},get turning(){return auto},zoom(d=0){zoomTo=d?Math.min(2,Math.max(1,zoomTo+d)):zoomTo>1.01?1:1.84;return zoomTo},pop(){bounce=1;flash=.41},setAngle(a){target=yaw=prev=a}}
}
