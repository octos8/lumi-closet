// Used only by the offline art build. Compare the foreground depth of
// clothing to the same view with its underlying hair / limbs switched on.
import * as T from 'three'
export function probe(gl,scene,cam,parts,mode,width,height,drawDebug=false){
 const target=new T.WebGLRenderTarget(width,height)
 const masks=[],traces=[],keep=[]
 const previous=gl.getRenderTarget()
 // Only front-facing panels can get pierced. Omit the far interior through
 // the open headband/hem and the rolled underside. An actor in front of
 // that interior is normal. Use the actual geometric face, not smooth normals.
 const fragment=isMask=>'varying vec3 L,P;varying vec4 course;uniform float cover;void main(){if(cover>0.&&L.y>cover)discard; '+(mode==='crown'&&isMask?'if(course.w>.94)discard;':'')+(isMask?'if(!gl_FrontFacing)discard;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<-.93)discard;':'')+' gl_FragColor=vec4('+(isMask?'1.,0.,(P.z+14.)*.25,1.':'0.,1.,(P.z+14.)*.25,1.')+');}'
 const base=new Uint8Array(width*height*4),test=new Uint8Array(base.length)
 function draw(buf){
  gl.setRenderTarget(target);gl.clear();gl.render(scene,cam)
  gl.readRenderTargetPixels(target,0,0,width,height,buf)
 }
 const helmets=mode==='cap'||mode==='crown',hats=helmets||mode==='hair'
 for(const [p,list] of Object.entries(parts))for(const o of list){
  if(!o.visible)continue
  keep.push([o,o.material])
  const mask=hats?p.startsWith('hat')&&(o.userData.m==='main'||o.userData.m==='rib'):p.startsWith('bottom')&&o.userData.b==='root'&&o.userData.m===(p==='bottom9'?'ink':'main')
  const trace=hats?p.startsWith('hair')||(helmets&&p==='body'&&o.userData.b==='head'):o.userData.b.startsWith('leg')&&(p==='body'||p.startsWith('shoes'))
  o.visible=mask
  if(!mask&&!trace)continue
  const mat=new T.ShaderMaterial({vertexShader:o.material.vertexShader,fragmentShader:fragment(mask),uniforms:o.material.uniforms,side:T.DoubleSide})
  o.material=mat
  ;(mask?masks:traces).push(o)
 }
 try{
  draw(base)
  for(const o of traces)o.visible=true
  draw(test)
  let area=0,overlap=0,inner=0,extreme=0,low=Infinity,high=0,minGap=255,maxGap=0
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const i=4*(y*width+x)
   if(base[i]<128)continue
   area++
   if(test[i+1]<128)continue
   overlap++
   let radius=0
   for(const d of [1,2,3,4,6,8,10,12,16,20,28,36,44,52]){
    if(x<d||x+d>=width||y<d||y+d>=height)break
    if(![i-4*d,i+4*d,i-4*d*width,i+4*d*width].every(n=>base[n]>127))break
    radius=d
   }
   if(radius>=2){const gap=test[i+2]-base[i+2];minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap);inner++;low=Math.min(y,low);high=Math.max(y,high)}
   extreme=Math.max(radius,extreme)
  }
  const result={area,overlap,inner,max:extreme}
  if(inner>0){result.y=[height-1-high,height-1-low];result.depth=[minGap,maxGap].map(g=>+(g*4/255).toFixed(3))}
  if(drawDebug){
   const c=document.createElement('canvas')
   c.width=width;c.height=height
   const g=c.getContext('2d'),img=g.createImageData(width,height)
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=4*(width*y+x),k=4*((height-1-y)*width+x)
    img.data.set(base[i]?(test[i+1]?[250,0,0,255]:[70,73,100,255]):test[i+1]?[241,209,167,255]:[245,241,238,255],k)
   }
   g.putImageData(img,0,0)
   result.image=c.toDataURL()
  }
  return result
 }finally{
  gl.setRenderTarget(previous)
  for(const [o,mat] of keep){
   if(o.material!==mat){o.material.dispose();o.material=mat}
   o.visible=true
  }
  target.dispose()
 }
}
