// Satin, jacquard, brushed hair and enamel shading for Lumi's dressing rooms.
// Colour palette is authored directly in display space, as in an illustration.
export const fragmentShader=`
varying vec3 N,P,L;
varying vec4 course;
varying float ao;
uniform vec3 col;
uniform float zone,cover,adult,gloss,metal,skin,hair,isFace,fabric,pattern,kind,lens;
uniform float room,seconds,pulse,eye;
uniform sampler2D decal,roots,sideView,swatch;
uniform float styleHair,cloth,bareFrom,hem;
uniform float rootLayer,headgear,hatWorn,seamless;
uniform sampler2D fabricMap;
uniform vec4 clothTile;
uniform vec2 clothSpan;
uniform float clothMix,clothSide;
float sat(float a){return clamp(a,0.,1.);}
float band(float x,float r){return 1.-smoothstep(.0,r,abs(x));}
float g(float x){return exp(-x*x);}
vec2 rot(vec2 a){return mat2(.707,-.707,.707,.707)*a;}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float mist(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
 if(cover>0.&&L.y>cover)discard;
 if(zone==3.?L.y<bareFrom&&L.y>1.84:L.y<bareFrom||bareFrom>0.&&abs(L.x)>.27&&L.y<2.83)discard;
 // Fine roots break up the edge of the hairline.
 if(rootLayer>.5&&adult>.5&&course.z<.034&&course.z<.034*hash(vec2(floor(atan(L.x,L.z)*130.),3.)))discard;
 vec3 n=normalize(N),v=vec3(0.,0.,1.);
 vec3 l=normalize(vec3(-.69,.815,.76)),warm=vec3(1.,.965,.904),
  cool=vec3(.574,.539,.552),left=vec3(1.,.924,.831),right=vec3(.833,.884,.946);
 float catwalk=1.-step(.45,abs(room-4.));
 float beat=sin(seconds*2.8274);
 if(room>6.5){
  l=normalize(vec3(-.49,.74,.931));warm=vec3(.994,.97,1.03);
  cool=vec3(.474,.448,.673);left=vec3(1.,.72,.263);right=vec3(.535,.799,1.);
 }else if(room>5.5){
  l=normalize(vec3(-.38,.813,.65));warm=vec3(1.04,.986,.938);
  cool=vec3(.662,.499,.599);left=vec3(1.,.874,.614);right=vec3(1.,.721,.753);
 }else if(room>4.5){
  l=normalize(vec3(.312,.73,.72));warm=vec3(.974,.941,1.065);
  cool=vec3(.523,.424,.713);left=vec3(.645,.914,1.);right=vec3(1.,.458,.881);
 }else if(room>3.5){
  l=normalize(vec3(-.269+.33*beat,.894,.904));warm=vec3(1.,.97,.949);
  cool=vec3(.56,.495,.551);left=vec3(.589,.743,.907);right=vec3(1.,.677,.61);
 }else if(room>2.5){
  l=normalize(vec3(.785,.633,.576));warm=vec3(1.06,.934,.859);
  cool=vec3(.661,.431,.63);left=vec3(1.,.367,.5);right=vec3(1.,.827,.427);
 }else if(room>1.5){
  l=normalize(vec3(-.382,.71,.676));warm=vec3(1.,1.,.904);
  cool=vec3(.51,.626,.655);left=vec3(1.,.917,.549);right=vec3(.517,1.,.858);
 }else if(room>.5){
  l=normalize(vec3(.61,.83,.683));warm=vec3(.882,.912,1.07);
  cool=vec3(.424,.394,.69);left=vec3(.861,.422,1.);right=vec3(.356,.841,1.);
 }
 float fr=1.-abs(dot(n,v));
 float rim=pow(fr,2.68);
 float diffuse=dot(n,l);
 float key=smoothstep(-.83,.97,diffuse)*.908+.092*smoothstep(-.27,.37,diffuse);
 float openness=smoothstep(.034,1.,ao);
 vec3 base=col;
 vec3 halfV=normalize(l+v);
 float spec=max(0.,dot(n,halfV));
 float edgeL=pow(max(dot(n,normalize(vec3(-.86,.4,-.44))),0.),2.6);
 float edgeR=pow(max(dot(n,normalize(vec3(.63,.64,-.371))),0.),2.35);
 vec3 refl=reflect(-v,n);
 vec3 gleam=left*edgeL+right*edgeR;
 vec3 hsv=vec3(0.);
 float phi=atan(course.x,course.y)/6.2831853;
 vec2 uv=L.xy+vec2(.37*L.z,0.);
 if(seamless>.5&&zone!=1.){
  // Weave wraps round the body at an even size. It is mirrored at the side seams.
  float turn=zone==3.?phi:zone==4.&&hem==0.?atan(L.x-sign(L.x)*.30,L.z)/6.2831853:atan(L.x,L.z*1.4)/6.2831853;
  uv.x=(zone==3.?.75:zone==4.&&hem==0.?1.95:2.7)*abs(fract(turn+.25)-.5);
 }
 if(fabric>.5){
  // Shaped weave follows the mesh rings. Attenuate high frequencies at distance.
  float a=phi*78.,b=uv.y*45.;
  float weave=smoothstep(.04,.68,abs(sin(a*6.2831853)))*sin(b*6.2831853+.7*sin(3.141593*a));
  vec2 cell=uv*117.;
  float grain=hash(floor(cell))-.5;
  base+=.019*(1.-seamless)*weave*(1.-smoothstep(.13,.6,fwidth(phi)*78.))+.025*(1.-seamless)*grain*(1.-smoothstep(.44,1.32,fwidth(uv.y)*117.));
  if(pattern==1.&&seamless>.5){
   // Fine check that follows the cloth around the body.
   vec2 q=abs(fract(vec2(phi*34.,L.y*11.))-.5);
   float bars=smoothstep(.17,.13,q.x)+smoothstep(.17,.13,q.y);
   float pin=max(smoothstep(.022,.008,abs(q.x-.40)),smoothstep(.022,.008,abs(q.y-.40)));
   base*=1.-.13*bars;base=mix(base,vec3(.80,.72,.62),.26*pin);
   base+=.03*(mist(vec2(phi*900.,L.y*260.))-.5)*(1.-smoothstep(.4,1.4,fwidth(L.y)*260.));
  }else if(pattern==1.){
   vec2 q=abs(fract(uv*vec2(8.,7.))-.5);
   float crossh=(step(q.y,.137)+step(q.x,.137))*.177+max(step(q.x,.026),step(q.y,.026))*.218;
   base=mix(base,vec3(.897,.827,.742),crossh);
   base*=1.-.144*step(.465,max(q.x,q.y));
  }else if(pattern==2.){
   float seam=pow(.5+.5*sin(phi*6.283185*64.),3.);
   base*=1.-.096*seam*(1.-smoothstep(.15,.52,fwidth(phi)*52.));
  }else if(pattern==3.){
   vec2 b=abs(fract(rot(uv*9.))-.5);
   float ridge=max(b.x,b.y);
   base+=.055*g((ridge-.313)*12.);
   base*=1.-.19*smoothstep(.391,.51,ridge);
   base+=.16*band(length(b-.481),.069);
  }else if(pattern==4.){
   vec2 d=rot(uv)*vec2(61.,37.);
   base*=1.-.113*step(.41,fract(d.x))*(1.-smoothstep(.24,.64,fwidth(d.x)));
  }else if(pattern==5.){
   vec2 d=fract(uv*13.)-.5;
   base=mix(base,vec3(1.,.94,.9),.51*band(length(d),.174));
  }else if(pattern==6.){
   vec2 d=vec2(phi*23.,(L.y-1.34)*6.);
   vec2 p=fract(d)-.5;
   float w=step(.227,L.y-1.34);
   float stars=band(pow(abs(p.x),.55)+pow(abs(p.y),.55),.635);
   base=mix(base,vec3(.996,.68,.39),stars*w*.87);
  }else if(pattern==7.){
   float braid=sin(phi*6.2831853*22.+1.9*sin(L.y*40.+phi*6.283*12.));
   base*=.934+.112*braid;
  }else if(pattern==10.&&seamless>.5){
   // One wash over seat and legs, placed on the body and not per part.
   float along=abs(L.x)-mix(.235,.33,1.-smoothstep(.75,1.6,L.y));
   float panel=g(along*5.2)*(.10+.25*g((L.y-1.24)*1.75)+.10*g((L.y-.5)*2.6));
   float worn=.62+.40*mist(uv*vec2(11.,3.1)+3.)+.22*mist(uv*vec2(46.,15.));
   base=mix(base*.93,vec3(.80,.845,.885),panel*worn);
   base*=1.-.16*smoothstep(.10,.23,abs(along))*smoothstep(.3,.9,L.y);
   float crease=sin((L.y-.55*abs(abs(L.x)-.2))*66.+2.*sin(L.x*7.));
   base+=.030*smoothstep(.35,1.,crease)*g((L.y-1.60)*8.)*smoothstep(.06,.2,L.z)*g((abs(L.x)-.24)*6.);
   float cord=sin(uv.x*456.+uv.y*524.);
   base+=.022*cord*(1.-smoothstep(.4,1.5,fwidth(uv.y)*524.+fwidth(uv.x)*456.))+.045*(mist(uv*vec2(150.,74.))-.5)*(1.-smoothstep(.5,1.6,fwidth(uv.y)*74.));
  }else if(pattern==10.){
   // Diagonal twill, faded thigh panels, abrasion at the fold lines.
   float twill=sin(uv.x*456.+uv.y*524.);
   float fade=.038+.161*g((L.y-1.289)*2.05)+.062*g((L.y-.655)*5.1);
   float abrasion=pow(abs(cos(3.14159*phi*2.)),4.)*fade*step(L.y,1.838);
   base=mix(base,vec3(.919,.92,.925),abrasion);
   base+=.041*twill*(1.-smoothstep(.43,1.36,fwidth(uv.y)*88.))+.046*grain;
   base+=.012*sin(L.x*22.+sin(L.y*13.))+.021*sin(L.y*49.+5.2*sin(phi*18.))*g((L.y-1.512)*5.);
  }else if(pattern==11.){
   float wool=sin(phi*6.283185*84.+.91*(1.-seamless)*sin(331.*L.y));
   base+=.04*(1.-seamless)*grain+.030*seamless*(mist(uv*vec2(120.,70.))-.5)*(1.-smoothstep(.5,1.6,fwidth(uv.y)*74.))+.016*wool*(1.-smoothstep(.18,.81,fwidth(phi)*73.));
   base*=.973+.033*sin(phi*6.283185*48.);
  }else if(pattern==12.){
   float ridge=abs(sin(52.*uv.y+1.7*sin(17.*uv.x)));
   base+=.023*(1.-seamless)*grain+.01*(1.-seamless)*ridge;
   if(seamless>.5)base*=.55+.10*mist(uv*vec2(5.,7.))+.16*mist(uv*vec2(23.,31.));
  }else if(pattern==13.){
   base+=(.021*grain+.011*weave)*(1.-seamless);
  }else if(pattern==16.){
   // Corduroy wales run down the cloth.
   float wale=sin(phi*6.2831853*58.);
   base*=1.-.085*(1.-wale)*(1.-smoothstep(.16,.62,fwidth(phi)*58.));
   base+=.030*(mist(uv*vec2(26.,9.))-.5)+.020;
  }else if(pattern==17.){
   // Brushed suede, lighter where the nap has turned.
   base*=.90+.20*mist(uv*vec2(7.,9.))+.05*mist(uv*vec2(34.,41.));
   base+=.035*(mist(uv*vec2(190.,170.))-.5)*(1.-smoothstep(.5,1.6,fwidth(uv.y)*170.));
  }else if(pattern==18.){
   float twillC=sin(420.*(uv.x+.8*uv.y));
   base+=.014*twillC*(1.-smoothstep(.4,1.4,fwidth(uv.x)*420.))+.022*(mist(uv*vec2(17.,13.))-.5);
  }else if(pattern==15.){
   float wavy=sin(648.*(uv.x-.61*uv.y));
   base+=.018*wavy*(1.-smoothstep(.16,.77,fwidth(uv.x)*mix(108.,500.,seamless)))+.039*(1.-seamless)*grain;
   // Dark wool and fleece keep visible grey fibres, as in the studio photos.
   float deep=1.-smoothstep(.12,.40,dot(base,vec3(.3,.59,.11)));
   base+=seamless*deep*(zone==4.?.115:L.y<1.7||hem>0.?.075:.025);
   base+=seamless*.036*(mist(uv*vec2(130.,70.))-.5)*(1.-smoothstep(.5,1.6,fwidth(uv.y)*74.));
  }
 }

 float fold=1.;
 if(clothMix>0.){
  // Photographed folds. The outline of the part is the outline of the picture.
  float across=clothSide>.5?sin(phi*6.2831853)*(L.x>0.?-1.:1.):L.x/length(vec2(L.x,L.z*1.45)+1e-4);
  vec2 q=vec2(.5+.49*across,(clothSpan.x-L.y)/(clothSpan.x-clothSpan.y));
  q=clamp(q,vec2(.016),vec2(.984));
  q=(q+clothTile.xy)/clothTile.zw;q.y=1.-q.y;
  float back=1.-smoothstep(-.10,0.,clothSide>.5?cos(phi*6.2831853)*.2:L.z);
  fold=texture2D(fabricMap,q,back*2.).r*2.;
  // A front picture is stretched where the cloth turns away, so it fades there.
  float turned=clothSide>.5?smoothstep(.72,.97,abs(across)):smoothstep(.90,1.,abs(across))*.7;
  float cap=zone==3.?1.-smoothstep(clothSpan.x-.22,clothSpan.x-.02,L.y):1.;
  fold=mix(1.,fold,clothMix*mix(1.,clothSide>.5||hem>0.?.6:.06,back)*(1.-turned)*cap);
  cool=mix(cool,vec3(dot(cool,vec3(.3,.59,.11)))*vec3(1.01,1.,1.),.7);
  base*=fold;
 }
 if(seamless>.5&&hair<.5&&pattern!=10.)warm=mix(warm,pattern==13.?vec3(.875,.865,.855):vec3(.915,.902,.89),.8);
 vec3 color=base*mix(cool,warm*1.095,key);
 if(skin>.5){
  vec3 skinShadow=mix(vec3(.802,.664,.609),cool,.22);
  float light=smoothstep(mix(-1.,-.86,adult),.836+.09*adult,diffuse);
  color=base*mix(skinShadow,mix(warm,vec3(1.,.985,.98),.55)*1.059,light);
  color+=vec3(.041,.014,.012)*(1.-light);
  if(isFace>.5){
   if(adult>.5){
    // The portrait's albedo carries lips and irises. Local light still follows the mesh.
    color=mix(color,base*vec3(1.01,.983,.964),.39);
    if(L.z>.10){
     vec4 stamp=texture2D(decal,vec2(.5+L.x*.5,.5+(L.y-3.643)*.5));
     vec3 tone=base/vec3(.913,.784,.728);
     float eyeZone=g((L.y-3.75)*22.)*g((abs(L.x)-.245)*6.2);
     vec3 diffuseMap=stamp.rgb*mix(tone,vec3(1.),max(eyeZone*.97,smoothstep(.884,1.,stamp.g)*.76));
     diffuseMap*=mix(vec3(.86,.808,.789),mix(warm,vec3(1.),.795)*1.046,light);
     // The photo's cheek shadow must not travel round to the side of the face.
     float cheek=smoothstep(.24,.36,abs(L.x))*(1.-smoothstep(3.64,3.73,L.y));
     diffuseMap=mix(diffuseMap,max(diffuseMap,color*.985),cheek);
     color=mix(color,diffuseMap,stamp.a*smoothstep(.18,.417,L.z)*smoothstep(3.255,3.511,L.y+(.473-abs(L.x))*.75));
    }
    color*=1.-.029*smoothstep(4.04,4.28,L.y);
    if(hatWorn==4.||hatWorn==3.){
     float underBrim=smoothstep(hatWorn==4.?3.64:3.83,4.135,L.y+.37*L.x*L.x);
     color*=1.-.234*underBrim;
    }
    color+=warm*.019*pow(spec,24.);
   }else{
    color*=1.-.09*smoothstep(3.686,3.972,L.y);
    if(L.z>.202){
     vec4 face=texture2D(decal,vec2(.5+L.x*.5,.5+(L.y-3.643)*.5));
     color=mix(color,face.rgb*mix(warm,vec3(1.),.684),face.a);
    }
   }
  }else{
   color*=1.-.28*smoothstep(2.74,3.061,L.y)*(1.-smoothstep(3.065,3.15,L.y));
   color*=1.-.14*smoothstep(1.17,1.471,L.y)*(1.-smoothstep(1.55,1.72,L.y));
   color+=vec3(.092,.067,.059)*pow(spec,17.);
   if(adult>.5&&zone==1.){
    vec2 uvEar=vec2(.5+.5*(.483+(L.z+.011)/1.425),.5*(.49+(L.y-3.603)/1.966));
    vec3 ear=texture2D(sideView,uvEar).rgb;
    color=mix(color,ear*clamp(base/vec3(.91,.779,.721),vec3(.28),vec3(1.061)),.557);
   }
   if(adult>.5&&zone==4.){
    float kneecap=g((L.y-1.038)*14.)*smoothstep(.01,.11,L.z);
    float socket=g((L.y-.92)*16.)*g((abs(L.x)-.279)*8.);
    float shin=g((L.y-.691)*4.6)*g((abs(L.x)-.292)*19.);
    color*=vec3(.976,.956,.949)-.105*socket-.046*g((L.y-.42)*11.)-.045*g((L.y-1.105)*17.)*g((abs(L.x)-.279)*9.);
    color+=vec3(.028,.021,.017)*shin+vec3(.012,-.006,-.009)*kneecap;
   }
   if(adult>.5&&zone==3.){
    color*=1.-.043*g((L.y-2.243)*15.);
    color=mix(color,vec3(1.,.775,.765)+vec3(.09)*pow(spec,25.),smoothstep(.073,.411,course.x)*.42);
   }
  }
  // Limbs take the paler, less orange tone of the photographed skin.
  if(adult>.5&&isFace<.5&&zone!=1.)color=mix(color,vec3(dot(color,vec3(.3,.59,.11)))*vec3(1.03,.995,.98),.24);
 }else if(hair>.5){
  float wave=sin(phi*6.283185*13.)+.68*sin(phi*6.283185*27.+1.78*course.w);
  float fiber=sin(phi*6.283185*68.+.46*sin(32.*course.z));
  float strand=wave*.033+fiber*.036*(1.-smoothstep(.05,.42,fwidth(phi)*68.));
  float t=course.z;
  float low=smoothstep(2.2,4.56,L.y);
  vec3 shade=base*vec3(.445,.413,.435)+vec3(.013,.01,.013);
  vec3 dye=mix(base*vec3(1.106,.978,.941)+vec3(.013,.009,.012),base,low);
  float lightHair=smoothstep(.61,.944,dot(base,vec3(.29,.59,.12)));
  dye=mix(dye,dye*vec3(.911,.957,1.),lightHair*.782);
  color=mix(shade,dye*(1.145-.156*lightHair),key*.93+.06);
  color+=strand*(base*.743+.22);
  float sheen=dot(n,normalize(vec3(l.x*.425,.548,1.)));
  float anis=(L.y-4.119+.084*L.x*L.x-.038*course.w+.042*sin(phi*18.));
  float sky=g(anis*8.)+.465*g((L.y-3.273+.09*sin(L.x*7.)+.014*wave)*12.);
  float streak=sky*smoothstep(.133,.912,n.z)*(.628+.226*wave);
  color+=mix(vec3(.949,.878,.838),base,.48)*(.129*streak+.049*pow(max(0.,sheen),11.))*(1.-.39*lightHair);
  color+=vec3(1.,.824,.716)*.068*smoothstep(.38,.738,streak)*g((anis+.016*wave)*33.);
  color+=pow(max(0.,sheen),45.)*.039*warm;
  color+=gleam*(.08+.107*fr)*(.947+strand*2.);
  color*=1.-.137*smoothstep(.59,.98,fr);
  if(adult>.5){
   float strandU=phi*6.2831853+.038*sin(7.*t+3.*course.w);
   float root=g((L.y-4.321)*3.);
   float streaks=.46*sin(strandU*4. + course.w*5.)+.27*sin(strandU*9.+course.w*8.)+.27*sin(strandU*21.+3.8*t);
   float fall=smoothstep(.02,.11,abs(dFdx(strandU))+abs(dFdy(strandU)));
   color*=.938+.083*streaks*(1.-fall)+.071*course.w-.085*root;
   color=mix(color,vec3(dot(color,vec3(.31,.58,.11))),.23);
   float glimmer=g((L.y-3.672+.143*sin(L.x*6.+course.w*.51))*8.)
         +.79*g((L.y-2.812+.067*sin(L.x*9.+course.w*.423))*14.);
   color+=vec3(.816,.753,.645)*(.082+.044*streaks)*glimmer*smoothstep(.14,.9,n.z);
   if(hatWorn==4.||hatWorn==3.)color*=1.-.34*smoothstep(3.511,4.049,L.y);
  }
  // The inside of long hair stays in shadow.
  if(!gl_FrontFacing)color*=.52;
  if(rootLayer>.5&&adult>.5&&styleHair==0.){
   // Multi-angle diffuse projection on the sculpted crown, dark strands only.
   vec2 frontUV=vec2(.515+L.x/2.482,clamp(.565+(L.y-3.75)/2.17,.05,.957));
   vec3 strands=texture2D(roots,frontUV).rgb;
   vec2 sideUV=vec2(.5+.5*clamp(.524+L.z/2.044,.156,.902),.5*clamp(.563+(L.y-3.75)/2.137,.086,.978));
   vec3 arc=texture2D(sideView,sideUV).rgb;
   float lightness=dot(strands,vec3(.299,.587,.114));
   float val=dot(arc,vec3(.299,.587,.114));
   float frontView=smoothstep(.073,.523,L.z+.293*smoothstep(4.24,4.67,L.y));
   float vFront=lightness*(1.-smoothstep(.289,.451,lightness))+.143*smoothstep(.289,.451,lightness);
   float vSide=val*(1.-smoothstep(.265,.458,val))+.127*smoothstep(.265,.458,val);
   float glint=mix(vSide,vFront,frontView);
   glint=mix(glint,.143+.009*wave,smoothstep(4.552,4.669,L.y));
   vec3 real=base*.786+vec3(.026,.018,.019)+(glint-.124)*vec3(.924,.909,.946);
   color=mix(color,real*mix(.763,1.094,key),.936*smoothstep(-.60,-.26,L.z));
  }
 }else if(metal>.5){
  float horizon=sin(7.*refl.y+2.*refl.x+.62*sin(P.x*2.));
  float box=smoothstep(.4,.88,cos(10.*refl.x+2.*refl.z));
  vec3 mid=base*vec3(.758,.653,.64);
  color=mix(mid*.64,base*1.138,smoothstep(-.071,.106,horizon));
  color+=box*vec3(.23,.182,.151)+vec3(1.,.896,.554)*pow(abs(horizon),12.)*.365;
  color+=pow(spec,80.)*.914+rim*.376;
  color+=gleam*.524;
 }else{
  float soft=pow(spec,7.);
  color+=base*soft*.048;
  color+=warm*(gloss*pow(spec,34.)*.34+pow(spec,93.)*gloss*.44);
  color+=rim*.056*warm;
  if(pattern==10.)color+=.029*pow(fr,1.14)*vec3(.866,.962,1.);
  if(pattern==11.)color+=.029*pow(fr,1.29)+vec3(.023,.018,.017)*soft;
  if(pattern==12.){
   float softbox=smoothstep(.413,.899,sin(6.72*refl.x+2.78*refl.z));
   color+=warm*(.069*pow(spec,9.)+.051*softbox*smoothstep(-.5,.99,refl.y)+.049*pow(fr,2.));
  }
  if(pattern==13.)color+=.082*pow(spec,15.)+.042*pow(fr,2.);
  if(pattern==14.)color+=mix(warm,base,.286)*(.137*pow(spec,12.)+.211*pow(fr,2.2));
  if(kind==1.)color+=vec3(.037,.02,.035)*soft+pow(fr,2.)*vec3(.060,.056,.054);
  if(kind==2.){
   color+=vec3(.211,.087,.032)*pow(max(0.,-refl.y),3.);
   color+=.68*step(.884,refl.y)+.23*step(.67,abs(refl.x));
  }
  if(kind==3.)color=vec3(.334,.946,1.)*(1.04+.17*sin(seconds*5.))+rim*.6;
 }
 if(lens>.5){
  float q=mod(L.x,.575)-.349-(L.y-3.611)*.625+.08;
  color+=vec3(.526,.621,.883)*(.519*band(q,.064)+.52*band(q+.074,.023))+.038;
 }
 if(headgear==4.){
  // Washed indigo cloth, with a lighter edge on the visor.
  float edge=1.-smoothstep(.004,.033,abs(L.y-4.19+.21*L.x*L.x+.204*(L.z-.746)));
  float faded=.083+.047*g((L.y-4.29)*6.)+.029*edge;
  vec3 navy=vec3(.184,.212,.273);
  float dark=1.-smoothstep(.005,.067,length(col-vec3(.153,.149,.165)));
  vec3 dyedCloth=mix(color,navy*mix(.632,1.153,key)+.464*(color-col),dark);
  color=dyedCloth*(.857+.197*key)+faded*vec3(.172,.213,.31);
  float panelY=(4.769-L.y-.211*L.x*L.x)*241.+24.;
  float brimY=180.+39.*L.x*L.x+course.z*57.;
  float peak=step(.93,course.w);
  vec2 sw=vec2(1113.+L.x*(157.+14.*peak),mix(panelY,brimY,peak));
  vec4 denim=texture2D(swatch,vec2(sw.x/1269.,1.-clamp(sw.y,24.,267.)/1240.));
  float grain=dot(denim.rgb,vec3(.296,.59,.114));
  vec3 wash=mix(col*clamp(grain/.202,.596,1.67),denim.rgb,dark);
  float reliable=smoothstep(.35,.98,denim.a)*(1.-smoothstep(.376,.679,grain));
  color=mix(color,wash*mix(.679,1.134,key),.742*cloth*reliable*max(peak,smoothstep(.017,.767,L.z+.128)));
  color+=vec3(.015,.012,.013)*max(0.,n.y)*(.632+grain);
 }
 if(headgear==7.){
  color=mix(color,vec3(.828,.838,.865)*(.741+.332*key),.403);
  color+=.166*pow(max(0.,n.z),9.);
 }
 if(headgear==3.){
  float rib=sin(atan(L.x,L.z+.064)*76.);
  color*=1.+.061*rib*(1.-smoothstep(.089,.209,fwidth(phi)));
 }
 float occ=mix(hair>.5?.671:.574,1.,openness);
 color*=mix(vec3(occ,occ*.982,occ*.98),vec3(1.),openness*.267);
 color+=gleam*(.134+catwalk*.101)*(.314+.686*openness);
 color+=mix(left,right,n.x*.5+.5)*rim*(.081+.081*catwalk);
 if(catwalk>.5){
  color+=.085*mix(left,right,.5+.44*beat)*g((P.x+1.58*beat)*3.1)*(.26+.74*fr);
 }
 color+=.36*vec3(1.,.774,.362)*g((L.y-5.91*(1.-pulse))*5.)*step(.01,pulse);
 color=max(vec3(0.),color);
 color=mix(color,.845+.155*(1.-exp(-max(vec3(0.),color-.845)*6.45)),step(vec3(.845),color));
 gl_FragColor=vec4(color,lens>.5?.805:1.);
}`

