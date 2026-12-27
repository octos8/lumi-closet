import * as T from 'three'
import {bodyY} from './tailor.js'

// Positions in the adult fitting block in tailor.js. Plant the shoe, solve
// the two links, then express the ankle pitch relative to the lower leg.
const hipHeight=bodyY(1.69),kneeHeight=bodyY(1.015),ankleHeight=bodyY(.288)
const kneeOffset=.01476
const thigh=Math.hypot(hipHeight-kneeHeight,kneeOffset)
const calf=Math.hypot(kneeHeight-ankleHeight,kneeOffset)
const thighRest=Math.atan2(kneeOffset,hipHeight-kneeHeight)
const calfRest=Math.atan2(-kneeOffset,kneeHeight-ankleHeight)
const clip=(x,a,b)=>Math.min(b,Math.max(a,x))
export function walkCycle(phase,walk,bottom,turn,pose,spin){
 const long=[1,6,8,11,13].includes(bottom)
 const length=[.373,.217,.368,.318,.333,.361,.214,.332,.261,.363,.333,.268,.332,.217,.333,.368][bottom]
 const compression=.007+.042*walk*Math.cos(phase)**2+.01*turn
 const pivot=spin*Math.PI*4,transfer=Math.sin(pivot)*turn
 const steps={}
 for(const s of [-1,1]){
  const t=phase+(s===1?0:Math.PI)
  const forward=Math.cos(t),passing=Math.sin(t),swing=Math.max(0,-passing)**1.5
  // The swing foot pushes off at the back and rolls onto the heel at contact.
  const pivotLift=Math.max(0,-s*transfer)**1.43
  const roll=.175*pivotLift+walk*(.214*swing*(1.-forward)+.052*Math.max(0,-forward)**3-.04*Math.max(0,forward)**4)
  const rise=(long?.079:.111)*walk*swing+.055*pivotLift
  const dz=length*walk*(forward+.042*passing*swing)+(1-walk)*(s*(.108+.056*pose)*(1.-turn*.761))-.117*turn*Math.cos(pivot)
  const foot=ankleHeight*Math.cos(roll)+(roll>0?.31:-.144)*Math.sin(roll)+rise
  const legZ=s*(-.026-(.023+.014*forward)*walk+(1-walk)*(s>0?-.024:.013))
  const toeOut=s*(.061+.066*(1-walk))+.017*passing*walk+.159*s*turn*Math.cos(pivot-.39)
  const dy=(hipHeight-compression-foot+.055*s*Math.sin(legZ))/Math.cos(legZ)
  const beta=Math.acos(clip((dy*dy+dz*dz-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1))
  const hip=-Math.atan2(dz,dy)-Math.atan2(calf*Math.sin(beta),thigh+calf*Math.cos(beta))+thighRest
  const knee=beta+calfRest-thighRest,ankle=roll-hip-knee
  const counter=Math.cos(t-.25)
  steps[s]={hip,knee,ankle,legZ,toeOut,
   armX:.096+.207*walk*counter+(1-walk)*s*(.053+.049*pose+.092*turn),
   armZ:s*(-.016+.021*walk*passing+.024*(1-walk)*s+.041*turn),
   elbow:-.151-.059*walk*(1.-counter)-.011*s-.038*(1-walk)*pose,
   wrist:-.012-.021*s*(1-walk),palm:-.24+.124*counter*walk}
 }
 return {steps,compression,transfer}
}

// Transform each leg centreline into the space of the skirt. The shader
// uses its cross section as a moving minimum radius for each fabric ring.
export function drapeUniforms(){
 return Object.fromEntries(['hipL','hipR','kneeL','kneeR','ankleL','ankleR'].map(key=>[key,{value:new T.Vector3()}]))
}
const rootInverse=new T.Matrix4(),relative=new T.Matrix4()
export function followLegs(uniforms,bones,pivots,adult,angles,floor,groundY){
 rootInverse.copy(bones.root.matrixWorld).invert()
 for(const s of [-1,1]){
  const side=s<0?'L':'R'
  const leg=bones['leg'+s]
  const {bend,ankle}=angles[s]
  const hy=pivots['leg'+s][1],ky=adult?kneeHeight:1.015,ay=adult?ankleHeight:.288
  const kz=adult?kneeOffset:.018,dx=s*(adult?.056:.107)
  const cb=Math.cos(bend),sb=Math.sin(bend)
  const sy=ay-ky,sz=-kz
  const fy=ky-hy+cb*sy-sb*sz,fz=kz+sb*sy+cb*sz
  relative.multiplyMatrices(rootInverse,leg.matrixWorld)
  relative.elements[13]+=pivots.root[1]
  uniforms['hip'+side].value.set(s*(adult?.017:.007),0,0).applyMatrix4(relative)
  uniforms['knee'+side].value.set(s*(adult?.041:.072),ky-hy,kz).applyMatrix4(relative)
  uniforms['ankle'+side].value.set(dx,fy,fz).applyMatrix4(relative)
  const contact=s<0?floor.left:floor.right
  const pitch=bend+ankle
  contact.set(dx,fy-ay*Math.cos(pitch)-.103*Math.sin(pitch),fz-ay*Math.sin(pitch)+.103*Math.cos(pitch)).applyMatrix4(leg.matrixWorld)
  contact.set(contact.x,contact.z,Math.exp(-Math.max(0,contact.y-groundY)*13.))
 }
}
export const drapeShader=`
uniform vec3 hipL,hipR,kneeL,kneeR,ankleL,ankleR;
vec2 axisAt(vec3 a,vec3 k,vec3 h,float y){
 vec2 lower=mix(a.xz,k.xz,clamp((y-a.y)/max(.08,k.y-a.y),-.23,1.));
 return mix(lower,h.xz,clamp((y-k.y)/max(.08,h.y-k.y),0.,1.));
}
uniform float cloth;
float roundedMax(float a,float b,float r){
 float x=max(0.,r-abs(a-b));
 return max(a,b)+.25*x*x/r;
}
void fitSkirt(inout vec3 p,vec3 rest){
 vec2 left=axisAt(ankleL,kneeL,hipL,p.y);
 vec2 right=axisAt(ankleR,kneeR,hipR,p.y);
 float r=length(p.xz);
 vec2 d=p.xz/max(.0001,r);
 float reach=roundedMax(dot(d,left),dot(d,right),.16);
 float thigh=smoothstep(.945,1.595,rest.y);
 float clearance=(adult>.5?.173:.201)+.07*thigh+.078*(1.-smoothstep(.593,1.03,rest.y));
 float amount=1.-smoothstep(1.56,1.814,rest.y);
 float extra=roundedMax(r,reach+clearance,.124)-r;
 p.xz+=d*amount*extra;
 // Stitching keeps a hair's breadth above cloth that a leg has pushed out.
 if(cloth<.5)p.xz+=d*amount*.009*smoothstep(0.,.03,extra);
}
`

