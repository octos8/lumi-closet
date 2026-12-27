import * as T from 'three'
// Vary the line weight with world-space depth, not the colour of the selected outfit.
export function finish(gl,scene,cam){
 const screen=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const ctx=gl.getContext(),debug=ctx.getExtension('WEBGL_debug_renderer_info')
 const driver=debug?ctx.getParameter(debug.UNMASKED_RENDERER_WEBGL):''
 const soft=/swiftshader|llvmpipe|microsoft basic|software raster/i.test(driver)
 if(!soft&&gl.capabilities.maxSamples>=4)target.samples=4
 const u={picture:{value:target.texture},distanceMap:{value:target.depthTexture},px:{value:new T.Vector2()},unit:{value:0},ground:{value:-2},leftFoot:{value:new T.Vector3()},rightFoot:{value:new T.Vector3()},heel:{value:new T.Vector3()},lineWidth:{value:0}}
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 tex;
 void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 varying vec2 tex;
 uniform sampler2D picture,distanceMap;
 uniform vec2 px;
 uniform float unit,ground,lineWidth;
 uniform vec3 leftFoot,rightFoot,heel;
 // Damped mirror of the same animated mesh, with a contact lobe for each shoe.
 float footShadow(vec3 foot,vec2 pt) {
  vec2 d=pt-foot.xy;
  vec2 local=vec2(d.x*heel.x-d.y*heel.y,d.y*heel.x+d.x*heel.y);
  vec2 wide=local/vec2(.36,.475);
  vec2 base=local/vec2(.227,.344);
  return (.27*exp(-1.38*dot(wide,wide))+.6*exp(-1.07*pow(dot(base,base),2.)))*foot.z;
 }
 vec4 floorLight(){
  float dist=(ground-tex.y)/(unit*px.y);
  if(ground<0.||dist<-.147||dist>1.15)discard;
  vec2 point=vec2((tex.x-.5)/(unit*px.x),dist/.10);
  float shade=min(.89,footShadow(leftFoot,point)+footShadow(rightFoot,point));
  float fog=exp(-max(0.,dist)*5.);
  vec4 reflection=vec4(0.);
  if(dist>.008&&dist<1.13){
   vec2 q=vec2(tex.x,ground+(ground-tex.y)*1.28);
   vec2 b=px*unit*(.007+.059*dist);
   reflection=texture2D(picture,q)*2.;
   reflection+=texture2D(picture,q+b);
   reflection+=texture2D(picture,q-b);
   reflection+=texture2D(picture,q+vec2(b.x,-b.y));
   reflection+=texture2D(picture,q+vec2(-b.x,b.y));
   reflection*=fog*heel.z/6.;
  }
  return vec4(.102,.082,.081,1.)*shade+reflection*(1.-shade);
 }
 const vec2 spiral=vec2(-.737369,.67549);
 void main(){
  vec4 orig=texture2D(picture,tex);
  if(orig.a<.005){gl_FragColor=floorLight();return;}
  float depth=texture2D(distanceMap,tex).r;
  vec3 color=orig.rgb/orig.a;
  float up=0.,down=0.,ao=0.,aura=0.;
  vec2 dir=vec2(1.,0.);
  for(int i=0;i<8;i++){
   float z1=textureLod(distanceMap,tex+dir*lineWidth*px,0.).r;
   float dz=(depth-z1)*51.99;
   up+=smoothstep(.033,.152,dz);
   down+=smoothstep(.031,.14,-dz);
   dir=mat2(.7071068,.7071068,-.7071068,.7071068)*dir;
  }
  dir=vec2(.124,.9923);
  for(int i=1;i<=16;i++){
   float r=(.011+float(i)*.0063);
   vec2 q=tex+px*dir*r*unit;
   float diff=51.99*(depth-textureLod(distanceMap,q,0.).r);
   float weight=smoothstep(.38*r,1.68*r,diff)*(1.-smoothstep(.092,.432,diff));
   ao+=weight;
   vec3 c=textureLod(picture,q,0.).rgb;
   aura+=smoothstep(.862,.997,dot(c,vec3(.28,.615,.105)));
   dir=mat2(spiral.x,spiral.y,-spiral.y,spiral.x)*dir;
  }
  color*=1.-min(ao/16.,.71)*vec3(.31,.343,.334);
  float edge=min(1.,up*.232+down*.23);
  color=mix(color,color*vec3(.512,.47,.461)+vec3(.023,.018,.018),edge*.32);
  color+=vec3(1.,.927,.856)*(aura*.00218)*(1.-edge*.7);
  float lum=dot(color,vec3(.25,.6,.15));
  color=mix(vec3(lum),color,1.013);
  gl_FragColor=vec4(clamp(color,0.,1.)*orig.a,orig.a);
 }
 `})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 const size=new T.Vector2()
 return function draw(floor){
  gl.getDrawingBufferSize(size)
  if(size.x!==target.width||size.y!==target.height)target.setSize(size.x,size.y)
  u.px.value.set(1/size.x,1/size.y)
  u.unit.value=size.y/(cam.top-cam.bottom)
  if(floor){
   u.ground.value=floor.line
   u.leftFoot.value.copy(floor.left)
   u.rightFoot.value.copy(floor.right)
   u.heel.value.set(Math.cos(floor.turn),Math.sin(floor.turn),floor.shine)
  }else u.ground.value=-2
  u.lineWidth.value=Math.min(2.51,Math.max(.69,u.unit.value*.0041))
  gl.setRenderTarget(target)
  gl.render(scene,cam)
  gl.setRenderTarget(null)
  gl.render(screen,camera)
 }
}
