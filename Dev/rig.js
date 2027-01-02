// Moves a front-view photograph like a body: a fine net lies over the picture, and every knot of it follows the
// bones near it. Arms, legs and the head turn at their joints while cloth and skin stay in one piece.
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Joints at rest, in the units of each picture. Distances are from the middle line.
export const bodies={
 lumi:{w:640,h:1260,c:320,foot:1240,chin:200,shoulder:[78,232],elbow:[112,420],wrist:[138,612],armpit:300,side:[[250,84],[330,86],[420,92],[505,102],[640,103],[800,103]],hip:[46,560],knee:[60,870],ankle:[62,1130]},
 doyun:{w:470,h:1240,c:235,foot:1236,chin:160,shoulder:[112,232],elbow:[142,420],wrist:[150,612],armpit:318,side:[[250,112],[330,112],[420,116],[520,118],[600,112],[640,101],[730,97],[800,100]],hip:[48,570],knee:[62,880],ankle:[72,1130]}
}
// On skates he stands a little higher.
bodies.skater={...bodies.doyun,h:1292,foot:1288}
// Where the hands come out of each of his sleeves, and the outer line of his clothes behind them: [at that height, at 722].
const sleeves={1:{cuff:530,line:[[109,121],[107,122]]},2:{cuff:626,line:[[120,140],[122,148]]},5:{cuff:630,line:[[108,114],[119,127]]}}
const NX=44,NY=76
// For each knot: how much it follows torso, head, upper arms, forearms, thighs and shins. An arm lies on its own net.
function weigh(b,part){
 const out=new Float32Array((NX+1)*(NY+1)*10)
 for(let j=0,k=0;j<=NY;j++)for(let i=0;i<=NX;i++,k+=10){
  const dx=i/NX*b.w-b.c,y=j/NY*b.h,head=smooth(b.chin+20,b.chin-16,y)
  if(part==='left'||part==='right'){
   const s=part==='left'?0:1,arm=smooth(b.shoulder[1]-42,b.shoulder[1]+34,y),fore=smooth(b.elbow[1]-44,b.elbow[1]+44,y)
   out[k]=1-arm;out[k+2+s]=arm*(1-fore);out[k+4+s]=arm*fore;continue
  }
  const leg=part==='top'?0:smooth(b.hip[1]-50,b.hip[1]+90,y),right=smooth(-16,16,dx),shin=smooth(b.knee[1]-52,b.knee[1]+52,y)
  out[k]=1-head-leg;out[k+1]=head
  out[k+6]=leg*(1-right)*(1-shin);out[k+7]=leg*right*(1-shin);out[k+8]=leg*(1-right)*shin;out[k+9]=leg*right*shin
 }
 return out
}
// Parts the arms from the body along the gap or the darkest crease between them. The shoulders stay on both pieces,
// so an arm can turn without opening a hole. Returns [body, left arm, right arm].
export function partArms(name,image,outfit){
 const b=bodies[name],w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,k=w/b.w
 const canvas=()=>Object.assign(document.createElement('canvas'),{width:w,height:h}),body=canvas(),g=body.getContext('2d',{willReadFrequently:true})
 g.drawImage(image,0,0,w,h)
 const px=g.getImageData(0,0,w,h),d=px.data,cuffs=name==='lumi'?null:sleeves[outfit],arms=[0,1].map(()=>{const c=canvas(),q=c.getContext('2d');return {c,q,data:q.createImageData(w,h)}})
 const inner=y=>{let n=b.side.findIndex(q=>q[0]>y);if(n<0)return b.side.at(-1)[1];if(!n)return b.side[0][1];const p=b.side[n-1],q=b.side[n];return p[1]+(q[1]-p[1])*(y-p[0])/(q[0]-p[0])}
 const from=Math.round(b.armpit*k),to=Math.min(h-1,Math.round((cuffs?cuffs.cuff+6:b.wrist[1]+150)*k)),R=Math.round(19*k),n=2*R+1
 for(const s of [0,1]){
  const o=s?1:-1,at=(y,i)=>Math.round((b.c+o*inner(y/k))*k)+o*(i-R),cost=[],back=[]
  for(let y=from;y<=to;y++){
   const row=new Float32Array(n),step=new Int8Array(n),last=cost.at(-1)
   for(let i=0;i<n;i++){
    const x=at(y,i),q=(y*w+x)*4,a=x<0||x>=w?0:d[q+3]/255,l=a?(d[q]*.3+d[q+1]*.6+d[q+2]*.1)/255:0
    const e=a*(.35+l)+Math.abs(i-R)/R*.06;let m=last?last[i]:0
    if(last){for(const v of [-1,1])if(i+v>=0&&i+v<n&&last[i+v]+.02<m){m=last[i+v]+.02;step[i]=v}}
    row[i]=e+m
   }
   cost.push(row);back.push(step)
  }
  let i=cost.at(-1).indexOf(Math.min(...cost.at(-1)));const seam=[]
  for(let y=to;y>=from;y--){seam[y]=at(y,i)*o;i+=back[y-from][i]}
  // A steady line instead of every thread of the cloth.
  const raw=seam.slice(),near=Math.round(13*k)
  for(let y=from;y<=to;y++){let sum=0,many=0;for(let v=Math.max(from,y-near);v<=Math.min(to,y+near);v++){sum+=raw[v];many++}seam[y]=sum/many}
  const out=arms[s].data.data
  for(let y=Math.round((b.shoulder[1]-46)*k);y<=to;y++){
   // Above the armpit the arm fades into the shoulder.
   const low=y>=from,edge=low?seam[y]:seam[from]-(from-y)*.5,top=smooth((b.shoulder[1]-40)*k,(b.shoulder[1]+14)*k,y)
   for(let x=s?Math.round(b.c*k):0;x<(s?w:Math.round(b.c*k));x++){
    const q=(y*w+x)*4;if(!d[q+3])continue
    const m=low?Math.max(0,Math.min(1,x*o-edge+.5)):smooth(edge-8*k,edge+22*k,x*o)*top
    if(!m)continue
    out[q]=d[q];out[q+1]=d[q+1];out[q+2]=d[q+2];out[q+3]=d[q+3]*m
    // Just below the armpit a wedge of cloth stays on the body.
    if(low){const keep=17*k*(1-Math.min(1,(y-from)/(62*k)));d[q+3]*=1-Math.max(0,Math.min(1,x*o-edge-keep+.5))}
   }
  }
  // Below the cuff only the skin belongs to the arm. His clothes go on behind it.
  let shade=null
  if(cuffs)for(let y=to+1;y<=Math.min(h-1,724*k);y++){
   const t=(y/k-cuffs.cuff)/(722-cuffs.cuff),line=(o*b.c+cuffs.line[s][0]+(cuffs.line[s][1]-cuffs.line[s][0])*t)*k,first=Math.round(o*b.c*k+80*k),last=Math.round(o*b.c*k+(b.w-b.c)*k)-1
   let inside=null
   const skin=v=>{const q=(y*w+v*o)*4;return d[q+3]>20&&outfit===5&&d[q]>75?true:d[q+3]>20&&d[q]>70&&d[q]>d[q+1]*1.19&&d[q+1]>d[q+2]*1.02}
   let a=first;while(a<=last&&!(skin(a)&&skin(a+1)&&skin(a+2)))a++
   let z=last;while(z>a&&!skin(z))z--
   a-=2;let edge=Math.min(a,Math.round(line))-7
   while(edge>first&&d[(y*w+edge*o)*4+3]<250)edge--
   const from=(y*w+(edge-5)*o)*4,seen=[...d.slice(from,from+4)],dress=y>(outfit===1?644:cuffs.cuff+6)*k
   // The colour changes slowly from row to row, so the shadow of a finger leaves no stripe.
   if(dress)shade=shade?shade.map((c,n)=>Math.abs(seen[1]-shade[1])>26?c:c*.9+seen[n]*.1):seen
   const tone=shade
   const fill=(q,v)=>{const g=.985+.03*((v*73856093^y*19349663)>>>4&255)/255;for(let n=0;n<3;n++)d[q+n]=tone[n]*g;d[q+3]=255*Math.max(0,Math.min(1,line-v+.3))}
   if(dress)for(let v=edge-3;v<a&&v<=line;v++)fill((y*w+v*o)*4,v)
   for(let v=a;v<=last;v++){
    const q=(y*w+v*o)*4,m=v===a?.35:v===a+1?.7:1
    if(d[q+3]){out[q]=d[q];out[q+1]=d[q+1];out[q+2]=d[q+2];out[q+3]=v>z+2&&v<=line?0:d[q+3]*m}
    if(v<=line&&dress)fill(q,v);else d[q+3]=0
   }
  }
  arms[s].q.putImageData(arms[s].data,0,0)
 }
 g.putImageData(px,0,0)
 return [body,arms[0].c,arms[1].c]
}
const turn=([x,y],a)=>{const c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c]}
// A bone carries the plane from its old start and direction to the new ones, shorter when it points at the viewer.
function carry(p0,p1,q0,q1){
 const ax=p1[0]-p0[0],ay=p1[1]-p0[1],L=Math.hypot(ax,ay),ux=ax/L,uy=ay/L,bx=q1[0]-q0[0],by=q1[1]-q0[1],M=Math.hypot(bx,by)||1,vx=bx/M,vy=by/M,k=M/L
 const a=vx*k*ux+vy*uy,b=vx*k*uy-vy*ux,c=vy*k*ux-vx*uy,d=vy*k*uy+vx*ux
 return [a,b,q0[0]-a*p0[0]-b*p0[1],c,d,q0[1]-c*p0[0]-d*p0[1]]
}
// pose: lean and head in degrees; arm and leg hold [left, right] on the picture, outwards positive: the angle at
// the shoulder or hip and the further angle at the elbow or knee. lift raises a foot, drop lowers the hips.
function bonesOf(b,p){
 const r=Math.PI/180,lean=(p.lean||0)*r,hip=[b.c,b.hip[1]],drop=p.drop||0
 const body=q=>{const t=turn([q[0]-hip[0],(q[1]-hip[1])*(p.breath||1)],lean);return [hip[0]+t[0]+(p.sway||0),hip[1]+t[1]+drop]}
 const at=(q,s)=>[b.c+(s?1:-1)*q[0],q[1]],M=[]
 M[0]=carry(hip,[b.c,b.chin],body(hip),body([b.c,b.chin]))
 const neck=[b.c,b.chin+14],n=body(neck),up=turn([0,-100],lean+(p.head||0)*r);M[1]=carry(neck,[b.c,neck[1]-100],[n[0]+(p.neck||0),n[1]],[n[0]+(p.neck||0)+up[0],n[1]+up[1]])
 for(const s of [0,1]){
  const o=s?-1:1,[a1=0,a2=0,k1=1,k2=1]=p.arm?.[s]||[]
  const S=at(b.shoulder,s),E=at(b.elbow,s),W=at(b.wrist,s),s1=body(S)
  const u=turn([(E[0]-S[0])*k1,(E[1]-S[1])*k1],lean+a1*o*r),e1=[s1[0]+u[0],s1[1]+u[1]]
  const f=turn([(W[0]-E[0])*k2,(W[1]-E[1])*k2],lean+(a1+a2)*o*r)
  M[2+s]=carry(S,E,s1,e1);M[4+s]=carry(E,W,e1,[e1[0]+f[0],e1[1]+f[1]])
  const [h1=0,h2=0,lift=0]=p.leg?.[s]||[],H=at(b.hip,s),K=at(b.knee,s),A=at(b.ankle,s),h=body(H)
  // The foot goes where the leg points; the knee gives way for a lift or for lowered hips.
  const t1=turn([K[0]-H[0],K[1]-H[1]],h1*o*r),t2=turn([A[0]-K[0],A[1]-K[1]],(h1+h2)*o*r)
  const foot=[h[0]+t1[0]+t2[0],H[1]+t1[1]+t2[1]-lift],full=t1[1]+t2[1],share=(foot[1]-h[1])/full
  const knee=[h[0]+t1[0]+(s?1:-1)*(1-share)*46,h[1]+t1[1]*share]
  M[6+s]=carry(H,K,h,knee);M[8+s]=carry(K,A,knee,foot)
 }
 return M
}
// Where the palm is, in the units of the picture.
export function hand(name,p,s){
 const b=bodies[name],m=bonesOf(b,p)[4+s],x=b.c+(s?1:-1)*(b.wrist[0]-2),y=b.wrist[1]+62
 return [m[0]*x+m[1]*y+m[2],m[3]*x+m[4]*y+m[5]]
}
// Turns two arms until the palms meet. Each end is {name,pose,side,place:{x,y,size}}. The arms move as little as they can.
export function holdHands(a,b,pull=1){
 const at=e=>{const B=bodies[e.name],k=e.place.size/B.h,p=hand(e.name,e.pose,e.side);return [e.place.x+(p[0]-B.c)*k,e.place.y+(p[1]-B.foot)*k]}
 const size=a.place.size,rest=[...a.pose.arm[a.side].slice(0,2),...b.pose.arm[b.side].slice(0,2)],v=[...rest]
 const set=()=>{a.pose.arm[a.side]=[v[0],v[1]];b.pose.arm[b.side]=[v[2],v[3]]}
 const cost=()=>{set();const p=at(a),q=at(b);let c=Math.hypot(p[0]-q[0],p[1]-q[1])/size*400*pull;v.forEach((x,i)=>{c+=.0035*(x-rest[i])**2+(i%2?Math.max(0,-4-x)+Math.max(0,x-38):Math.max(0,3-x)+Math.max(0,x-42))*3});return c}
 let best=cost()
 for(let step=8;step>.3;step*=.6)for(let n=0;n<5;n++)for(let i=0;i<4;i++)for(const d of [step,-step]){v[i]+=d;const c=cost();if(c<best)best=c;else v[i]-=d}
 set();return at(a)
}
export function rigStage(){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s},pr=gl.createProgram()
 gl.attachShader(pr,shader(gl.VERTEX_SHADER,'attribute vec2 p,t;varying vec2 v;void main(){v=t;gl_Position=vec4(p,0.,1.);}'))
 gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D i;uniform vec4 c;void main(){vec4 q=texture2D(i,v);gl_FragColor=vec4(mix(q.rgb,c.rgb*q.a,c.a),q.a);}'))
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null
 gl.useProgram(pr)
 const P=gl.getAttribLocation(pr,'p'),T=gl.getAttribLocation(pr,'t'),tint=gl.getUniformLocation(pr,'c'),tex=new Float32Array((NX+1)*(NY+1)*2),index=new Uint16Array(NX*NY*6)
 for(let j=0,k=0;j<=NY;j++)for(let i=0;i<=NX;i++){tex[k++]=i/NX;tex[k++]=j/NY}
 for(let j=0,k=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;index.set([a,a+1,b,a+1,b+1,b],k);k+=6}
 const points=gl.createBuffer(),net=gl.createBuffer(),order=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,net);gl.bufferData(gl.ARRAY_BUFFER,tex,gl.STATIC_DRAW);gl.enableVertexAttribArray(T);gl.vertexAttribPointer(T,2,gl.FLOAT,false,0,0)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,order);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);gl.enableVertexAttribArray(P)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 const where=new Float32Array((NX+1)*(NY+1)*2),made=[]
 function picture(source){
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
  for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)
  made.push(t);return t
 }
 return {
  canvas,
  get lost(){return gl.isContextLost()},
  // layers from back to front: {image, part}. Each keeps its own net.
  actor(name,layers){
   const b=bodies[name]
   return {b,layers:layers.map(l=>({tex:picture(l.image),w:weigh(b,l.part)})),swap(k,image){gl.deleteTexture(this.layers[k].tex);this.layers[k].tex=picture(image)}}
  },
  start(w,h){if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)},
  // x and y: where the soles stand on the screen. size: height of the figure in pixels. only: one of its layers.
  draw(actor,pose,{x,y,size,turn:t=0,tint:q=[0,0,0,0],flip=1},only){
   const {b}=actor,M=bonesOf(b,pose),k=size/b.h,w=canvas.width,h=canvas.height,c=Math.cos(t),s=Math.sin(t)
   actor.layers.forEach((l,n)=>{
    if(only!==undefined&&only!==n)return
    for(let j=0,i=0,v=0;j<=NY;j++)for(let u=0;u<=NX;u++,i+=10,v+=2){
     const px=u/NX*b.w,py=j/NY*b.h;let X=0,Y=0
     for(let z=0;z<10;z++){const f=l.w[i+z];if(!f)continue;const m=M[z];X+=f*(m[0]*px+m[1]*py+m[2]);Y+=f*(m[3]*px+m[4]*py+m[5])}
     X=(X-b.c)*k*flip;Y=(Y-b.foot)*k
     where[v]=(x+X*c-Y*s)/w*2-1;where[v+1]=1-(y+X*s+Y*c)/h*2
    }
    gl.bindTexture(gl.TEXTURE_2D,l.tex);gl.uniform4fv(tint,q)
    gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,where,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0)
    gl.drawElements(gl.TRIANGLES,index.length,gl.UNSIGNED_SHORT,0)
   })
  },
  clear(){for(const t of made.splice(0))gl.deleteTexture(t)}
 }
}
