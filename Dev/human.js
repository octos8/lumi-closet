// Sculpted figure for the grown-up 3D model: tailored garments, neck and hands formed on a real
// anatomical base mesh (Figure/*.py). It moves with the same joints as every other outfit.
import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {fragmentShader} from './silk.js'
import {bodyY,frame,spine} from './tailor.js'
const f=x=>x.toFixed(5)
const [ex,ey]=frame(.541,2.914,true),knee=bodyY(1.015),ankle=bodyY(.288)
const vertexShader=`
attribute vec2 photo;
attribute vec3 blend;
varying vec4 course;
varying vec3 N,P,L;
varying float ao;
varying vec2 at;
varying float front;
uniform mat4 armL,armR,legL,legR;
uniform vec4 bendL,bendR;
uniform vec2 stepL,stepR;
uniform float kindOf,breeze,seconds,relax;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 pos=position,n=normal;
 at=photo;front=blend.x;ao=blend.z;course=vec4(0.);L=position*.73;
 float w=blend.y*2.-1.;
 if(kindOf==1.){
  // One leg of the slacks: ankle, knee, then an eased seat.
  bool right=w>0.;
  vec2 st=right?stepR:stepL;
  float k=1.-smoothstep(${f(knee-.26)},${f(knee+.26)},pos.y);
  float a=st.x*k,h=st.y*(1.-smoothstep(.30,.62,pos.y))*.55;
  pos.yz=turn(h)*(pos.yz-vec2(${f(ankle)},0.))+vec2(${f(ankle)},0.);
  pos.yz=turn(a)*(pos.yz-vec2(${f(knee)},.01476))+vec2(${f(knee)},.01476);
  n.yz=turn(a+h)*n.yz;
  float fall=1.-smoothstep(.2,2.1,position.y);
  pos.z+=.05*breeze*fall*fall*sin(seconds*4.1+position.y*2.6+w);
  mat4 M=right?legR:legL;
  float seat=smoothstep(1.93,2.46,position.y);
  pos=mix((M*vec4(pos,1.)).xyz,pos,seat);
  n=mix(mat3(M)*n,n,seat);
 }else if(kindOf!=2.){
  // Sleeve and hand: palm, wrist and elbow, then the shoulder.
  float s=position.x<0.?-1.:1.,share=clamp(w,0.,1.);
  vec4 b=s>0.?bendR:bendL;
  vec3 q=pos,m=n;
  if(kindOf==3.){
   vec3 grip=vec3(s*.655,2.48,.19);
   float a=-s*b.z*(1.-smoothstep(2.30,2.52,q.y));
   q.xz=turn(a)*(q.xz-grip.xz)+grip.xz;m.xz=turn(a)*m.xz;
  }
  vec3 joint=vec3(${f(ex)}*s,${f(ey)},${f(.054+spine(2.914,true))});
  float fall=1.-smoothstep(2.74,3.12,q.y);
  mat2 Z=turn(s*b.y*fall),X=turn(b.x*fall);
  q.xy=Z*(q.xy-joint.xy)+joint.xy;q.yz=X*(q.yz-joint.yz)+joint.yz;
  m.xy=Z*m.xy;m.yz=X*m.yz;
  mat4 M=s>0.?armR:armL;
  pos=mix(pos,(M*vec4(q,1.)).xyz,share);
  n=mix(n,mat3(M)*m,share);
 }
 vec4 p=modelViewMatrix*vec4(pos,1.);
 N=normalize(normalMatrix*n);P=p.xyz;
 gl_Position=projectionMatrix*p;
}`
const from=fragmentShader.indexOf(' float fold=1.;'),to=fragmentShader.indexOf(' if(seamless>.5&&hair<.5&&pattern!=10.)warm=')
// Same light as the rest of the wardrobe. Only the cloth sampling is different.
const pixel=('varying vec2 at;varying float front;\n'+fragmentShader.slice(0,from)+`
 float fold=1.;
 if(clothMix>0.){
  float seen=texture2D(fabricMap,vec2(at.x,1.-at.y)).g*2.;
  float grain=.018*(mist(vec2(L.x+L.z,L.y)*vec2(190.,150.))-.5);
  fold=mix(1.+grain,seen,clothMix*smoothstep(.12,.72,front));
  cool=mix(cool,vec3(dot(cool,vec3(.3,.59,.11)))*vec3(1.01,1.,1.),.7);
  base*=fold;
 }
`+fragmentShader.slice(to))
export function figure(texture,root,shared){
 const el=document.getElementById('figure')
 if(!el)return null
 const packed=Uint8Array.from(atob(el.textContent.trim()),x=>x.charCodeAt(0));el.remove()
 const bytes=unzlibSync(packed),buf=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
 const size=new DataView(buf).getUint32(0,true),info=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,size)))
 const same={armL:new T.Matrix4(),armR:new T.Matrix4(),legL:new T.Matrix4(),legR:new T.Matrix4(),bendL:new T.Vector4(),bendR:new T.Vector4(),stepL:new T.Vector2(),stepR:new T.Vector2()}
 const joints=Object.fromEntries(Object.entries(same).map(([k,value])=>[k,{value}]))
 const zero={muffler:0,metal:0,hair:0,isFace:0,fabric:0,pattern:0,kind:1,lens:0,cloth:0,bareFrom:0,hem:0,rootLayer:0,headgear:0,cover:0,styleHair:-1,eye:0,clothSide:0,relax:0}
 const parts={}
 let start=4+size
 for(const [name,n,ic,length] of info.parts){
  let o=start;const take=(C,k)=>{const a=new C(buf,o,k);o+=k*C.BYTES_PER_ELEMENT;return a}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(take(Int16Array,n*3),x=>x/6000),3))
  geo.setAttribute('photo',new T.BufferAttribute(take(Uint16Array,n*2),2,true))
  geo.setIndex(new T.BufferAttribute(take(Uint16Array,ic),1))
  geo.setAttribute('normal',new T.BufferAttribute(take(Int8Array,n*3),3,true))
  geo.setAttribute('blend',new T.BufferAttribute(take(Uint8Array,n*3),3,true))
  start+=length
  const flesh=name==='neck'||name==='hand'
  const own={...zero,kindOf:{jacket:0,slacks:1,neck:2,hand:3}[name],skin:+flesh,zone:flesh?5:0,seamless:+!flesh,gloss:flesh?0:.06,clothMix:flesh?0:1,col:new T.Vector3(1,1,1),fabricMap:texture}
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({vertexShader,fragmentShader:pixel,side:T.DoubleSide,uniforms:{...Object.fromEntries(Object.entries(own).map(([k,value])=>[k,{value}])),...shared,...joints}}))
  mesh.frustumCulled=false;mesh.visible=false
  root.add(mesh);parts[name]=mesh
 }
 const back=new T.Matrix4(),shift=new T.Matrix4()
 return {parts,tone:{top10:info.tone[0],bottom12:info.tone[1]},
  // Express each joint in the rest space of the figure, which hangs from the root bone.
  follow(bones,pivots){
   const home=pivots.root
   for(const m of Object.values(parts))m.position.set(-home[0],-home[1],-home[2])
   bones.root.updateMatrix()
   for(const s of [-1,1]){
    const side=s<0?'L':'R',arm=bones['arm'+s],leg=bones['leg'+s]
    arm.updateMatrix();leg.updateMatrix()
    same['arm'+side].makeTranslation(...home).multiply(arm.matrix).multiply(shift.makeTranslation(...pivots['arm'+s].map(x=>-x)))
    same['leg'+side].makeTranslation(...home).multiply(back.copy(bones.root.matrix).invert()).multiply(leg.matrix).multiply(shift.makeTranslation(...pivots['leg'+s].map(x=>-x)))
    const u=arm.children.find(o=>o.material).material.uniforms,v=leg.children.find(o=>o.material).material.uniforms
    same['bend'+side].set(u.elbow.value,u.wrist.value,u.palm.value,u.curl.value)
    same['step'+side].set(v.knee.value,v.ankle.value)
   }
  }}
}
