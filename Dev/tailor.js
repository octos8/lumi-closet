// One set of garment meshes. Their rest positions and their joints share an adult fitting block.
import * as T from 'three'
// The head sits this much higher on a longer neck than the shared mesh.
export const NECK=.085
export function region(bone,p){
 if(p==='acc2'||p==='acc9')return 5
 if(p==='acc7')return 6
 if(bone==='head'||bone.startsWith('ear')||bone.startsWith('tail'))return p.startsWith('hair')?2:1
 if(bone.startsWith('arm'))return 3
 if(bone.startsWith('leg'))return 4
 return 0
}
// Preserve the chin, toes and sleeves. Adjust the rise from the ankle to
// the natural waist on the same curve for body, trousers and skirt.
function ease(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function bodyY(y){return y*1.368-.113*ease(0,.54,y)+.274*ease(.334,1.324,y)*(1-ease(1.528,2.706,y))}
// Slimmer, squarer shoulders and closer arms, measured from the photo model.
// Garments, hands and joints pass through the same map, so layers stay in order.
export function frame(x,y,arm){
 const neck=ease(3.70,3.90,y)
 let k=arm?1.008-.063*ease(2.5,3.2,y)+.19*Math.exp(-(((y-3.70)*4.4)**2)):1-.055*ease(2.8,3.25,y)+.13*Math.exp(-(((y-3.68)*5.5)**2))-.055*Math.exp(-(((y-3.02)*4.6)**2))
 k+=(1-k)*neck
 return [x*k,y+.030*ease(.16,.42,Math.abs(x*k))*ease(3.0,3.36,y)*(1-ease(3.68,3.9,y))+.045*ease(3.10,3.60,y)+(arm?-.026*ease(3.46,3.74,y):(NECK-.045)*ease(3.70,3.98,y))]
}
// The small of the back and the shoulder blades, seen from the side.
export function spine(y,arm){return (arm?0:.024*Math.exp(-(((y-3.02)*5)**2)))-.030*Math.exp(-(((y-3.40)*4.2)**2))}
export function fitJoint(bone,[x,y,z]){
 let cat=region(bone,'')
 if(cat===1)return [x*.399,3.853+NECK+.465*(y-2.985),z*.44]
 const at=[x*(cat===3?.914:cat===4?.88:.92),cat===3?y*1.368-.113:bodyY(y)]
 if(cat===4)return [...at,z*.888]
 const [fx,fy]=frame(...at,cat===3)
 return [fx,fy,z*.888+spine(fy,cat===3)]
}
export const fitting=`
uniform float adult,zone,eyePart,tailoredPants,styleHair,seamless;
vec2 frame(float x,float y,float arm){
 float k=mix(1.-.055*smoothstep(2.8,3.25,y)+.13*exp(-pow(abs((y-3.68)*5.5),2.))-.055*exp(-pow(abs((y-3.02)*4.6),2.)),1.008-.063*smoothstep(2.5,3.2,y)+.19*exp(-pow(abs((y-3.70)*4.4),2.)),arm);
 k=mix(k,1.,smoothstep(3.70,3.90,y));
 return vec2(x*k,y+.030*smoothstep(.16,.42,abs(x*k))*smoothstep(3.0,3.36,y)*(1.-smoothstep(3.68,3.9,y))+.045*smoothstep(3.10,3.60,y)+(1.-arm)*.040*smoothstep(3.70,3.98,y)-arm*.026*smoothstep(3.46,3.74,y));
}
float spine(float y,float arm){return .024*(1.-arm)*exp(-pow(abs((y-3.02)*5.),2.))-.030*exp(-pow(abs((y-3.40)*4.2),2.));}
vec3 fitted(vec3 p,inout vec3 n){
 if(adult<.5){if(zone==2.){p.x*=1.139;p.z*=1.075;}return p;}
 if(zone==1.||zone==2.){
  // A smaller skull, a more tapered jaw and a longer fall behind the shoulders.
  float h=p.y-2.985;
  float low=(1.-smoothstep(2.1,3.35,p.y))*step(1.5,zone);
  float z=p.z*.44;
  float x=p.x*.399;
  float y=3.938+h*.465;
  if(zone==2.){
   float trail=max(0.,3.36-p.y);
   y-=trail*.565*low;
   x+=p.x*low*.136;
   float front=smoothstep(.05,.411,p.z);
   if(styleHair==8.){
    // The collarbone wave rests on the shoulder instead of being pushed
    // forward by the full long-hair clearance.
    x-=p.x*low*.06;
    z+=mix(-.156*low,.102*(1.-smoothstep(2.659,3.137,p.y)),front);
    x*=1.-.052*exp(-pow(abs((p.y-3.6)*3.28),2.));
   }else z+=mix(-.219*low,.135*(1.-smoothstep(2.617,3.137,p.y)),front);
  }
  if(eyePart>.5){y+=.019;x*=.984;z-=.013;}
  n=normalize(n/vec3(.399,.465,.44));
  return vec3(x,y,z);
 }
 float y=p.y*1.368-.113*smoothstep(0.,.54,p.y);
 if(zone!=3.)y+=.274*smoothstep(.334,1.324,p.y)*(1.-smoothstep(1.528,2.706,p.y));
 float waist=exp(-pow(abs((p.y-2.071)*4.1),2.));
 float shoulder=smoothstep(2.14,2.7,p.y);
 float neck=smoothstep(2.735,3.03,p.y);
 float width=.937+.027*shoulder-.115*waist-.316*neck;
 float depth=.861+.058*shoulder-.073*waist-.229*neck;
 float x=p.x*width;
 float z=p.z*depth;
 if(zone==6.){
  y-=.255*smoothstep(2.63,2.994,p.y);
  x*=.909;
  z+=.054*smoothstep(.21,.357,p.z);
 }else if(zone==5.){
  float collar=smoothstep(2.65,2.95,p.y);
  x*=1.-.161*collar;z*=1.-.205*collar;
  y-=collar*.132;
 }else if(zone==3.){
  float reach=1.-smoothstep(1.66,2.681,p.y);
  // Taper sleeve, forearm and hand together around the centre of the limb.
  float below=1.-smoothstep(2.40,2.68,p.y),hand=1.-smoothstep(1.70,1.86,p.y);
  float slim=1.-below*mix(.15,.08,hand);
  float cx=p.y>2.42?mix(.545,.42,(p.y-2.42)/.186):p.y>2.03?mix(.709,.545,(p.y-2.03)/.39):mix(.815,.709,clamp((p.y-1.725)/.305,0.,1.));
  float cz=.212*(1.-smoothstep(1.70,2.52,p.y));
  p.x=sign(p.x)*(cx+(abs(p.x)-cx)*slim);p.z=cz+(p.z-cz)*slim;
  x=p.x*(.875-.084*reach);
  z=p.z*.923;
  width=.846;
  y-=.061*reach;
 }else if(zone==4.){
  float taper=1.-smoothstep(.938,1.719,p.y);
  width=.949-.181*taper;
  depth=.909-.089*taper;
  float outer=smoothstep(-.05,.05,abs(p.x)-.286);
  float calf=exp(-pow(abs((p.y-mix(.755,.815,outer))*5.8),2.));
  float knee=exp(-pow(abs((p.y-1.04)*9.),2.));
  float shin=exp(-pow(abs((p.y-.44)*6.),2.));
  width+=tailoredPants*.052*taper;
  if(seamless>.5){
   // The waistband uses the torso block, then the cut stays wide to the hem.
   float rise=smoothstep(1.36,1.8,p.y);
   width=mix(.949-.036*taper,.937+.027*shoulder-.115*waist,rise);
   depth=mix(depth,.861+.058*shoulder-.073*waist,rise);
  }
  x=p.x*width+(p.x-sign(p.x)*.286)*(.150*calf-.085*knee-.095*shin)*(1.-tailoredPants);
  z=p.z*depth*(1.+(.075*calf-.070*knee-.085*shin)*(1.-tailoredPants));
  float bare=1.-tailoredPants;
  float thigh=smoothstep(1.02,1.42,p.y),feet=1.-smoothstep(.24,.40,p.y);
  x+=bare*(p.x-sign(p.x)*.286)*(.21*thigh-.11*feet);
  z*=1.+bare*.10*thigh;
  x-=bare*sign(p.x)*.075*(1.-smoothstep(.15,1.35,p.y));
  // The calf fills out behind the leg while the shin stays almost straight.
  float behind=1.-smoothstep(-.10,.04,p.z);
  z+=(1.-tailoredPants)*(-.030*calf*(.35+.65*behind)+.016*knee*(1.-behind)-.010*exp(-pow(abs((p.y-1.02)*8.),2.))*behind*-1.);
 }
 if(zone!=4.){vec2 f=frame(x,y,zone==3.?1.:0.);x=f.x;y=f.y;z+=spine(y,zone==3.?1.:0.);}
 // Clothed profile: a soft front, a hollow back and a rounded seat instead of a flat slab.
 if(zone==0.||zone==4.){
  z-=.060*exp(-pow(abs((y-2.44)*3.6),2.))*(1.-smoothstep(-.24,0.,z));
  z+=.032*exp(-pow(abs((y-3.36)*4.2),2.))*smoothstep(.04,.24,z);
 }
 n=normalize(n/vec3(width,1.368,depth));
 return vec3(x,y,z);
}
`
// Frontal stations are in 512-unit source cells. The bridge, lips and under-chin
// depths were fitted from an independent lateral view of this fictional model.
const profile=[
 // y from chin plane, half-frontal width, anterior, posterior, jaw depth at ear
 [2.987, .002,.518,.516,.517],
 [2.993, .056,.565,.437,.513],
 [3.003, .097,.592,.366,.499],
 [3.024, .155,.626,.247,.454],
 [3.054, .208,.632,.159,.391],
 [3.094, .268,.641,.076,.314],
 [3.145, .332,.642,-.027,.242],
 [3.215, .393,.637,-.158,.166],
 [3.306, .451,.637,-.316,.101],
 [3.407, .484,.646,-.467,.052],
 [3.533, .516,.655,-.594,.007],
 [3.654, .535,.643,-.667,-.027],
 [3.756, .537,.627,-.703,-.046],
 [3.87, .533,.659,-.724,-.053],
 [4.026, .536,.657,-.721,-.061],
 [4.192, .528,.625,-.687,-.066],
 [4.336, .498,.537,-.599,-.072],
 [4.457, .413,.407,-.493,-.083],
 [4.563, .292,.242,-.359,-.091],
 [4.621, .163,.091,-.244,-.096],
 [4.645, .002,-.096,-.098,-.097]
]
function sampleRow(rows,k,t){
 const a=rows[Math.max(0,k-1)],b=rows[k],c=rows[k+1],d=rows[Math.min(k+2,rows.length-1)]
 return b.map((x,j)=>x+.5*t*((c[j]-a[j])+t*(2*a[j]-5*x+4*c[j]-d[j]+t*(3*(x-c[j])+d[j]-a[j]))))
}
const sq=x=>x*x
const spot=(x,y,w,h)=>Math.exp(-sq(x/w)-sq(y/h))
function surface(pos,idx,ao){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1))
 g.setAttribute('weave',new T.BufferAttribute(new Int8Array(ao.length*4),4,true))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function sculpt(){
 const N=216,H=(profile.length-1)*10,position=[],index=[],occ=[]
 for(let k=0;k<=H;k++){
  const seg=Math.min(profile.length-2,Math.floor(k/10))
  let [y,w,front,back,side]=sampleRow(profile,seg,k/10-seg)
  for(let j=0;j<N;j++){
   const a=j*Math.PI*2/N,x=w*Math.sin(a),u=Math.abs(x),q=Math.cos(a)
   const edge=q*q*(1-q*q)
   const curvy=.207*spot(y-3.705,0,.426,1)+.072*spot(y-3.272,0,.13,1)
   // A flatter canine fossa with rounded jaw corners and gentle brow plane.
   let z=side+(q>0?(front-side)*q*(1+curvy*(1-q*q)):(side-back)*q)
   let ambient=1
   if(q>0){
    const mask=Math.min(1,q*2.82)
    const socket=spot(u-.247,y-3.746,.157,.086)
    const cheek=spot(u-.292,y-3.59,.166,.119)
    const temple=spot(u-.462,y-3.828,.09,.126)
    let build=.022*cheek-.026*socket-.014*temple
    build+=.032*spot(u-.242,y-3.748,.107,.046)+.018*spot(u-.274,y-3.859,.153,.05)
    build+=.022*spot(u-.201,y-3.692,.091,.024)-.01*spot(u-.243,y-3.79,.106,.014)
    // Dorsum, tip, alar lobules, philtrum and the separation of the lips.
    build+=.026*spot(x,y-3.758,.108,.154)+.085*spot(x,y-3.569,.074,.161)
    build+=.066*spot(x,y-3.477,.094,.067)+.021*spot(x,y-3.445,.036,.039)
    build+=.054*spot(u-.088,y-3.439,.046,.039)-.024*spot(u-.067,y-3.415,.021,.015)
    build+=.011*spot(u-.037,y-3.387,.019,.042)
    build+=.045*spot(x,y-3.294,.166,.107)
    build+=.039*spot(x,y-3.292,.119,.034)+.024*spot(x,y-3.321,.093,.044)
    build-=.018*spot(x,y-3.265,.138,.01)
    build+=.042*spot(x,y-3.231,.114,.031)-.01*spot(x,y-3.187,.136,.021)
    build-=.011*spot(u-.194,y-3.279,.04,.033)
    build+=.014*spot(x,y-3.098,.166,.058)
    z+=build*mask
    ambient=1-.032*socket-.04*spot(x,y-3.398,.126,.02)
   }
   position.push(x,y,z);occ.push(ambient)
   if(k){
    const A=(k-1)*N+j,B=(k-1)*N+(j+1)%N
    index.push(A,B,A+N,A+N,B,B+N)
   }
  }
 }
 return surface(position,index,occ)
}


// The same smoothly sampled cross-sections run through forearm, wrist and palm.
// Separate tapered fingers overlap the knuckle line. An extra thumb lies toward the palm.
export function armGeometry(side){
 const positions=[],indices=[],shading=[],marks=[]
 function layer(points,n,steps,kind=0){
  const base=positions.length/3,segments=(points.length-1)*steps
  for(let j=0;j<=segments;j++){
   let k=Math.min(points.length-2,Math.floor(j/steps)),f=j/steps-k
   let a=points[Math.max(0,k-1)],b=points[k],c=points[k+1],d=points[Math.min(points.length-1,k+2)]
   let [cx,cy,cz,w,h]=b.map((x,m)=>x+.5*f*((c[m]-a[m])+f*(2*a[m]-5*x+4*c[m]-d[m]+f*(3*(x-c[m])+d[m]-a[m]))))
   for(let i=0;i<n;i++){
    let t=i*2*Math.PI/n,dx=Math.sin(t),dz=Math.cos(t)
    const digit=kind>0
    let x=side*cx+Math.max(.001,w)*dx,z=cz+Math.max(.001,h)*dz
    positions.push(x,cy,z)
    shading.push(digit?.79+.176*Math.abs(dx):.966-.086*Math.exp(-((cy-1.671)**2)/.00037))
    const across=kind>1?dx+.35*side:dz
    let nail=digit?.91-26*(j/segments-.80)**2-1.75*across**2:-1
    marks.push((kind>1?dz:side*dx)>.4?nail:-1,0,0,0)
    if(j){
     let A=base+(j-1)*n+i,B=base+(j-1)*n+(i+1)%n
     indices.push(A,A+n,B,A+n,B+n,B)
    }
   }
  }
 }
 layer([
  [.49,2.639,.004,.067,.064],[.512,2.559,.012,.127,.126],
  [.558,2.449,.018,.116,.118],[.61,2.302,.046,.096,.093],
  [.624,2.239,.055,.093,.1],[.66,2.137,.088,.097,.103],
  [.711,2.013,.128,.080,.088],[.759,1.878,.174,.055,.064],
  [.784,1.812,.190,.046,.056],[.797,1.775,.199,.047,.064],
  [.808,1.735,.208,.049,.077],[.816,1.697,.215,.046,.084],
  [.820,1.668,.219,.041,.083],[.820,1.648,.221,.032,.076],[.818,1.636,.221,.008,.050]
 ],28,4)
 // Relaxed fingers. Each joint bends a little more towards the thigh, the little finger most.
 for(let j=0;j<4;j++){
  const e=j-1.5,length=[.168,.206,.224,.204][j],thick=[.88,.97,1,.98][j],lean=.10*(1.5-e)
  let x=.822-.004*e*e,y=1.672-.005*e*e,z=.220+.0405*e
  const row=[[x-.004,y+.030,z,.026*thick,.021*thick]]
  const parts=[[0,.12,.0275],[.20,.20,.0245],[.24,.42,.0222],[.08,.52,.0232],[.16,.66,.0205],[.07,.76,.0210],[.13,.86,.0190],[.08,.90,.0150],[.035,.92,.0080],[.005,.92,.002]]
  for(const [step,bend,r] of parts){
   const a=bend+lean*bend,d=length*step
   x-=d*Math.sin(a)/.80;y-=d*Math.cos(a)/1.368;z-=d*e*.045
   row.push([x,y,z,r*thick/Math.cos(a)/.86,r*thick*1.02])
  }
  layer(row,14,3,1)
 }
 // The thumb hangs in front of the palm, apart from the index finger.
 layer([
  [.796,1.780,.226,.026,.024],[.788,1.755,.252,.036,.034],[.776,1.722,.277,.036,.033],
  [.763,1.690,.293,.030,.029],[.754,1.664,.300,.027,.026],[.747,1.640,.302,.0275,.0265],
  [.741,1.612,.299,.025,.023],[.737,1.590,.294,.021,.019],[.735,1.577,.290,.013,.012],[.734,1.572,.288,.002,.002]
 ],16,3,2)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(shading,1))
 g.setAttribute('weave',new T.Float32BufferAttribute(marks,4))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
