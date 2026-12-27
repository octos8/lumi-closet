import {mannequin} from './render.js'
import {photoStudio,readFashion} from './editorial.js'
// A fixed-pose photographic fitting room and a separately rigged 3D preview.
export async function fittingRoom(canvas,state){
 const fashion=await readFashion(),studio=photoStudio(fashion),view={adult:true,floor:.914,base:.914,scale:.175,x:0}
 const g=canvas.getContext('2d'),threeCanvas=document.createElement('canvas')
 let portrait,key='',size=[1,1,1],drama=false,zoom=1,goal=1,dirty=true,model=null,inflight
 const planar=()=>!drama&&(state.avatar===2||!model)
 function wear(){
  const next=JSON.stringify([state.pick,state.colors,state.tone,state.more,state.expression])
  if(state.avatar===2||!model){
   if(next!==key){portrait=studio.compose(state);key=next}
  }
  if(!planar())model.wear()
  dirty=true
 }
 function refresh(w,h){
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;dirty=true}
 }
 function correctDimensions(){
  refresh(Math.round(size[0]*size[2]),Math.round(size[1]*size[2]))
  if(!planar())model.resize(...size)
  dirty=true
 }
 async function ensure3d(){
  if(model)return true
  if(inflight)return inflight
  inflight=(async()=>{
   try{
    model=await mannequin(threeCanvas,state,fashion)
    model.resize(...size)
    return true
   }catch(e){console.warn('3D 미리보기 사용 불가',e.message);return false}
  })()
  return inflight
 }
 function copy(){
  g.clearRect(0,0,canvas.width,canvas.height)
  g.drawImage(threeCanvas,0,0,canvas.width,canvas.height)
 }
 function photo(scale=zoom){
  const {width:w,height:h}=canvas
  g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  const fit=Math.min(.87,w/h*1.994)
  const height=h*fit*scale,width=height*640/1260
  const x=(w-width)/2,y=h*(.914-fit*1240/1260)-(scale-1)*h*.019
  const base=y+height*1240/1260
  view.floor=view.base=base/h;view.scale=height/(5.016*h)
  g.save();g.translate(w*.5,base)
  const spots=portrait.contacts.flatMap(([cx,cy,r])=>[[cx,cy-.002,r*1.63,.014,.22],[cx,cy-.0015,r,.0068,.51]])
  for(const [dx,dy,a,b,opacity] of [[0,-.002,.185,.03,.186],...spots]){
   g.save();g.translate(dx*height,dy*height);g.scale(a*height,b*height)
   const f=g.createRadialGradient(0,0,0,0,0,1)
   f.addColorStop(0,'rgba(40,26,19,'+opacity+')');f.addColorStop(1,'rgba(43,31,28,0)')
   g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.restore()
  g.drawImage(portrait,x,y,width,height)
  dirty=false
 }
 function render(dt=0){
  if(planar()){
   if(Math.abs(goal-zoom)>.0001){
    zoom+=(goal-zoom)*(1-Math.exp(-dt*18))
    if(Math.abs(goal-zoom)<.0008)zoom=goal
    dirty=true
   }
   if(dirty)photo()
  }else{
   if(threeCanvas.width!==canvas.width||threeCanvas.height!==canvas.height)model.resize(...size)
   model.render(dt);copy()
  }
 }
 function resize(w,h,d){
  size=[w,h,d];correctDimensions()
  if(planar())photo()
  else copy()
 }
 function snapshot(w,h,composed,space){
  refresh(w,h)
  if(planar())photo(composed?1:goal)
  else{model.snapshot(w,h,composed,space);copy()}
 }
 if(state.avatar!==2&&!await ensure3d())state.avatar=2
 wear()
 return {wear,render,snapshot,resize,ensure3d,
  get view(){return planar()?view:model.view},
  ground(){return planar()?view.base:model.ground()},
  get turning(){return !planar()&&model.turning},
  reset(){goal=zoom=1;dirty=true;model?.reset()},
  toggle(){return model?.toggle()},
  show(t){
   const start=drama!==(t>=0)
   drama=t>=0
   if(start){goal=zoom=1;wear();correctDimensions()}
   model?.show(t)
  },
  pop(){if(!planar())model.pop()},
  zoom(d=0){if(!planar())return model.zoom(d)
   goal=d?Math.min(3.12,Math.max(1,goal+d)):(goal>1.01?1:2.36)
   return goal
  },
  spin(d){if(!planar())model.spin(d)},
  setAngle(a){model?.setAngle(a)},
  async switchMode(){
   if(state.avatar!==2&&!await ensure3d())state.avatar=2
   wear();correctDimensions()
  }
 }
}
