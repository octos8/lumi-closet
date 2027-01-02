import {photoStudio,readFashion} from './editorial.js'
// A fixed-pose photographic fitting room, and a lookbook show filmed from the same picture.
// Shots are [time, zoom, height on the figure at the centre of the frame]. No height means the full length.
const shots=[[0,.94],[2.0,1],[2.9,2.5,.885],[4.1,2.35,.835],[5.1,1.62,.33],[6.15,1.72,.265],[7.0,3,.115],[7.75,3.1,.112],[8.65,1],[9.6,1.03]]
const ease=x=>x*x*(3-2*x)
export async function fittingRoom(canvas,state){
 const photos=await readFashion(),studio=photoStudio(photos),view={adult:true,floor:.914,base:.914,scale:.175,x:0}
 const g=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)')
 let portrait,key='',worn,baseKey='',fine,fineKey='',sharp,closest,bustKey='',face,size=[1,1,1],time=-1,zoom=1,goal=1,near=0,nearGoal=0,dirty=true
 function wear(){
  const next=JSON.stringify([state.pick,state.colors,state.tone,state.more,state.expression,state.makeup])
  if(next!==key){const [pick,colors,tone,more,expression,makeup]=JSON.parse(next);worn={pick,colors,tone,more,expression,makeup};key=next}
  // At the dressing table the body is out of the picture and can wait.
  if(near<1)whole()
  dirty=true
 }
 // The whole figure, drawn when it is about to be seen.
 function whole(){
  if(baseKey!==key){portrait=studio.compose(worn);baseKey=key}
  return portrait
 }
 // Close up, the upper body is drawn again at the detail of the photographs: 3 pixels a unit, down to the hips.
 const CUT=550,TALL=560
 function detail(){
  fine??=photoStudio(photos,3,TALL)
  if(fineKey!==key){sharp=fine.compose(worn);fineKey=key}
  return sharp
 }
 // At the dressing table only the head and shoulders show, at five pixels a unit.
 const BUST=245
 function bust(){
  closest??=photoStudio(photos,5,BUST)
  if(bustKey!==key){face=closest.compose(worn);bustKey=key}
  return face
 }
 function refresh(w,h){
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;dirty=true}
 }
 function correctDimensions(){
  refresh(Math.round(size[0]*size[2]),Math.round(size[1]*size[2]));dirty=true
 }
 // During the show the feet stay clear of the buttons.
 function layout(scale){
  const {width:w,height:h}=canvas,on=time>=0,fit=Math.min(on?.8:.87,w/h*1.994),height=h*fit*scale
  return {height,y:h*((on?.874:.914)-fit*1240/1260)-(scale-1)*h*.019}
 }
 function camera(t){
  const {height,y}=layout(1),h=canvas.height,full=(h*.5-y)/height
  if(still.matches)return {scale:1,focus:full}
  let n=shots.findIndex(s=>s[0]>t);if(n<0)n=shots.length-1
  const a=shots[n-1],b=shots[n],p=ease(Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))))
  return {scale:a[1]*(b[1]/a[1])**p,focus:(a[2]??full)*(1-p)+(b[2]??full)*p}
 }
 // The dressing table: the face and both ears fill the picture.
 function mirror(height,y){
  const {width:w,height:h}=canvas,unit=Math.min(w/178,h/214),p=ease(near)
  const from=(h*.5-y)/height,size=height*(1260*unit/height)**p,focus=from*(1-p)+136/1260*p
  return {height:size,y:h*.5-focus*size}
 }
 function photo(scale=zoom,close=true){
  const {width:w,height:h}=canvas
  g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  let {height,y}=layout(scale)
  if(time>=0){
   const c=camera(time);height=layout(1).height*c.scale;y=h*.5-c.focus*height
   view.zoom=c.scale
  }
  if(close&&near>0&&time<0)({height,y}=mirror(height,y))
  const width=height*640/1260,x=(w-width)/2,base=y+height*1240/1260
  view.floor=view.base=base/h;view.scale=height/(5.016*h)
  const k=height/1260,crisp=time<0&&height>h*1.3,feet=!crisp||y+CUT*k<h
  if(feet)whole()
  g.save();g.translate(w*.5,base)
  const spots=!feet?[]:portrait.contacts.flatMap(([cx,cy,r])=>[[cx,cy-.002,r*1.63,.014,.22],[cx,cy-.0015,r,.0068,.51]])
  for(const [dx,dy,a,b,opacity] of [[0,-.002,.185,.03,.186],...spots]){
   g.save();g.translate(dx*height,dy*height);g.scale(a*height,b*height)
   const f=g.createRadialGradient(0,0,0,0,0,1)
   f.addColorStop(0,'rgba(40,26,19,'+opacity+')');f.addColorStop(1,'rgba(43,31,28,0)')
   g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.restore()
  if(crisp){
   if(feet){
    const cut=CUT*portrait.height/1260
    g.drawImage(portrait,0,cut,portrait.width,portrait.height-cut,x,y+CUT*k,width,height-CUT*k)
   }
   if(near===1&&k>3.3&&y+BUST*k>=h)g.drawImage(bust(),x,y,width,BUST*k)
   else g.drawImage(detail(),x,y,width,TALL*k)
  }else g.drawImage(portrait,x,y,width,height)
  // The stage lights come up on a silhouette.
  const dark=time<0||still.matches?0:.86*(1-ease(Math.min(1,time/1.25)))
  if(dark>0){g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(24,11,17,'+dark+')';g.fillRect(0,0,w,h);g.restore()}
  dirty=false
 }
 function render(dt=0){
  if(Math.abs(goal-zoom)>.0001){
   zoom+=(goal-zoom)*(1-Math.exp(-dt*18))
   if(Math.abs(goal-zoom)<.0008)zoom=goal
   dirty=true
  }
  if(near!==nearGoal){
   near=still.matches?nearGoal:nearGoal>near?Math.min(1,near+dt/.75):Math.max(0,near-dt/.5)
   dirty=true
  }
  if(dirty)photo()
 }
 wear()
 // A separate picture of any outfit. The fitting room keeps showing its own.
 function figure(look){
  const from=studio.compose(look),c=document.createElement('canvas')
  c.width=from.width;c.height=from.height;c.getContext('2d').drawImage(from,0,0)
  baseKey='';wear();return c
 }
 // The same in two layers, legs and upper body, for the dates where she moves.
 function layers(look){
  const under=document.createElement('canvas'),from=studio.compose(look,under),over=document.createElement('canvas')
  over.width=from.width;over.height=from.height;over.getContext('2d').drawImage(from,0,0)
  baseKey='';wear();return [under,over]
 }
 return {wear,render,view,figure,layers,
  resize(w,h,d){size=[w,h,d];correctDimensions();photo()},
  snapshot(w,h,composed){refresh(w,h);photo(composed?1:goal,false)},
  face(on){nearGoal=on?1:0;if(on)goal=1},
  reset(){goal=zoom=1;dirty=true},
  show(t){
   if(time>=0!==t>=0){goal=zoom=1;view.zoom=1}
   time=t;dirty=true
  },
  zoom(d=0){
   goal=d?Math.min(3.12,Math.max(1,goal+d)):(goal>1.01?1:2.36)
   return goal
  }
 }
}
