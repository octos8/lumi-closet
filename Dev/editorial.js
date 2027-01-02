// Fixed-pose fashion plates, in 640 x 1260 units. Every photograph is
// displayed at its native aspect ratio, registered to a common ground line.
import {lipMask,makeUp,makeupScale} from './makeup.js'
import {names,defaults,dyes,hairDyes,toneColors} from './data.js'
import {looks} from './fashion.js'
const W=640,C=W/2,foot=1240
// Pixels per unit and height of the picture being drawn. The whole figure uses 1.44 x 1260;
// close-ups redraw the upper body near the detail of the photographs.
let S=1.44,H=1260
const blur=n=>'blur('+n*S/1.44+'px)'
const cell=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c}
function context(c,read=false){
 const g=c.getContext('2d',{willReadFrequently:read})
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 return g
}
// Sheet, horizontal center, crown, soles, eyes X,Y and half spacing,
// chin, waist, waistband width and cuff. The paths follow the fingertips.

const shots=[[0,443,29,1757,447,177,33,284,740,290,939],
 [1,365,14,1236,366,113,22,183,506,195,640],
 [1,888,14,1236,888,112,22,184,515,207,640],
 [2,365,17,1240,364,119,22,191,529,206,650],
 [2,887,18,1240,887,120,22,191,535,210,651],
 [3,366,18,1235,367,114,22,182,494,189,618],
 [3,885,17,1236,888,114,22,182,418,179,626],
 [4,362,17,1238,361,113,22,184,482,192,639],
 [4,890,17,1238,891,114,22,184,547,215,640],
 [5,361,17,1236,359,120,22,192,500,186,630],
 // Trend collection. Even ids stand on the left of their sheet.
 [6,365,16,1236,366.5,111,22,182,507,192,613],
 [6,888,16,1236,889,112,21,182,528,198,614],
 [7,368,16,1238,370,114,21,184,511,195,622],
 [7,888,16,1238,889,113.5,21,184,511,196,626],
 [8,383,17,1239,385,112,21,181.5,550,217,617],
 [8,869,17,1239,873.5,113,21,181.5,524,205,618],
 // Clothes for the dates, prepared by Artwork/date_tops.py: no trousers are left under these tops.
 [10,364,14,1238,365,112,22,182,519,200,611],
 [10,888,14,1238,889,112,22,182,518,200,611],
 [11,353,13,1240,354,112,22,182,515,200,614],
 [11,902,13,1240,903,112,22,182,514,200,616],
 [12,365,15,1239,366,112,22,182,520,200,608],
 [12,887,15,1239,888,112,22,182,524,200,613],
 [13,355,14,1241,356,112,22,182,523,200,612],
 [13,894,14,1241,895,112,22,182,526,200,613],
 [14,363,11,1240,364,112,22,182,542,200,612],
 [14,888,11,1239,889,112,22,182,535,200,615],
 // The look before any styling, cut into plates by Artwork/base_plates.py.
 [9,361,17,1239,362.5,113.5,22,184,506,193,604]]
const plain=26
const cut=["M0 0H887V1010H653L632 1028Q609 1045 611 1030L626 1012Q638 996 635 967L631 963L628 999Q618 1013 614 996L611 945L616 892L608 838L601 785L580 727Q456 746 296 744L304 711L284 737L268 805L259 866L265 905L274 951L275 993Q273 1006 266 1003Q261 1002 260 981L255 963Q251 961 252 985Q252 1009 271 1026L276 1033Q277 1040 262 1031L240 1021L210 1033H0Z",
 "M85 0H616V698H514L488 711L481 712L495 699L503 685L506 661L502 653L499 685Q494 694 488 690L486 638L487 598L482 560L469 502L461 503Q371 509 267 504L260 522L252 552L244 597L246 657L245 684Q242 697 236 690L231 661L229 666L231 690L247 705Q251 717 241 712L207 692L199 726H85Z",
 "M644 0H1197V696H1046L1023 711L1014 712L1030 689L1033 661L1029 657L1026 685Q1021 696 1016 689L1014 647L1011 591L998 540L992 515Q890 512 787 516L776 542L765 582L761 608L762 648L763 689Q756 694 752 685L750 664L746 662L746 685L761 704Q771 716 756 710L716 696L690 718H644Z",
 "M63 0H618V693H530L503 723L489 729L506 707L509 669L504 673L503 700Q496 711 492 701L491 651L478 595L470 529H264L252 590L242 649L244 699Q241 710 235 704L230 677L227 674L228 700L244 722Q248 736 233 723L186 683L164 748H63Z",
 "M655 0H1202V694H1047L1024 721L1006 727L1021 706L1028 669L1023 665L1020 696Q1017 707 1010 704L1007 650L1009 591L994 527L981 529L991 647L976 650L965 531L965 686L947 686L947 535L903 535L902 543Q832 541 784 529L767 583L766 651L768 699Q766 709 761 702L756 669L751 668L753 699L769 720Q772 731 755 723L704 698L678 746H655Z",
 "M94 0H621V694H510L484 700L501 679L504 650L501 647L498 674Q493 683 489 674L489 621L482 565L463 490Q366 500 270 491L254 534L242 580L241 620L243 672Q238 681 233 676L231 653L229 652L230 678L244 696Q247 706 234 701L190 685L160 712H94Z",
 "M641 0H1222V636H1065L1057 674L1022 701L1019 695L1032 673L1032 649L1026 673Q1023 683 1018 671L1017 630L1006 562L985 492L970 415L830 420L831 614H811L810 509L807 570L790 568L800 430L777 497L757 576L751 632L750 677Q743 681 741 670L738 648L737 666L749 695Q752 707 741 699L701 674L654 637Z",
 "M85 0H621V687H519L486 708L502 686L504 658L501 656L496 686Q491 696 486 691L485 650L459 653Q441 658 433 645Q400 584 391 483H335Q323 581 290 646Q285 662 269 659L238 653L237 687Q232 695 228 684L224 659L222 679L236 706Q244 718 229 711L180 687L152 724H85Z",
 "M651 0H1216V686H1048L1033 699L1012 710L1028 685L1029 661L1027 666L1023 690Q1017 697 1013 689L1009 641L1005 583L996 546Q888 555 782 548L771 582L766 641L768 687Q764 698 758 689L754 664L751 662L751 686L768 709Q767 722 750 710L714 686L674 707H651Z",
 "M69 0H620V677H518L498 699L482 705L498 679L498 657L496 667L493 686Q488 692 484 683L483 633L474 575L454 493Q364 509 269 494L255 541L242 600L241 631L243 684Q240 689 234 685L230 658L227 661L228 684L246 702Q249 714 234 707L187 694L158 716H69Z",
 "M58 0H620V712H480L483 680L485 650L484.5 610L484 590L482 575L476 550L471 530L466 512L465 505Q366 519 265 505L262.5 512L259 530L253.5 550L249 575L245 600L244.6 640L246 680L247 712H58Z",
 "M640 0H1222V712H1002L1003.5 700L1005 680L1007.5 640L1008 600L1006 580L1001.5 560L997.5 540L994 524H991Q888 540 785 524H782.5L778.5 540L774.5 560L770.5 580L767.5 600V640L769 680L770.5 700L771 712H640Z",
 "M58 0H620V716H492V709L486 712L481.5 705L483 698L490 692L495 688L490 686L486.5 680L486 660L486.3 640L488 622L487.5 600L485.5 580L482.5 560L477 540L470 518L469 510Q366 517 265 511L262 522L260 537L254 560L250 580L248 600V620L250 636L249.5 665L247 684L243 687.5L245 692.5L252 697L254 703L250 712.5L243 709.5V716H58Z",
 "M640 0H1222V716H1010V709L1005 711L1001.5 705L1002.5 698L1009 691.5L1013 688L1009 685L1006.5 670V645L1009 622L1011 605L1009.5 582L1005.5 562L1001 540L996.5 520L990 506Q890 526 787 505L781 520L774.5 540L770 560L766 582L767 600L768.5 620L770.5 640L770 668L767.5 684L764 688.5L766 692.5L772.5 697.5L774 704L769.5 712L763 709V716H640Z",
 "M58 0H620V712H497L498 695L501 680L502.2 660L503.3 640L504.3 620L504.8 600L503 580L500 560L498.5 547H497Q385 562 270 546L266.5 560L262.5 580L261.5 600L262.2 618L261.8 640L262 660L262.5 680L267 695L266 702L264 712H58Z",
 "M640 0H1222V712H985V697L989 680L990 660L990.7 640L990.8 620L992 600L991 580L987 560L982.5 540L977 521L975 520Q869 537 764 520L763 521L755.5 540L750 560L747 580V600L748 620V640L749 660L749.5 680L753.5 697L752 712H640Z",...Array.from({length:10},(_,n)=>n%2?"M627 0H1254V725H627Z":"M0 0H627V725H0Z")].map(n=>new Path2D(n))
const trousers=[[49,85,358,247,201,747],
 [515,9,228,401,104,1156],
 [878,25,314,366,176,877],
 [55,477,350,269,217,746],
 [531,427,195,397,110,1184],
 [846,473,364,284,210,753],
 [52,839,355,414,104,1182],
 [507,836,241,418,121,1174],
 [871,839,318,412,122,1058],
 null,
 [110,11,243,606,169,1184],
 [454,36,344,527,178,1030],
 [884,11,271,610,168,1184],
 [84,642,294,601,179,1130],
 [499,635,256,608,166,1184],
 [836,712,368,427,224,860],
 // Skirts and trousers for the dates. A seventh number sets the width of a gathered skirt.
 [22,28,409,574,122,1174,512],
 [427,28,396,572,127,1174,496],
 [826,29,404,575,122,1174,508],
 [57,759,328,282,171,818],
 [407,730,430,391,143,960,560],
 [923,637,207,591,143,1184],
 [42,83,383,427,156,1000],
 [464,31,326,529,151,1090],
 [914,16,221,587,160,1184],
 [57,792,357,281,221,760],
 [510,637,233,604,160,1184],
 [910,636,232,605,171,1184]]
const lowerSheet=(p,i)=>i>21?p.lower4:i>15?p.lower3:i>9?p.lower2:p.lower
const shoes=[[30,8,358,378,166,115],
 [431,25,385,362,167,94],
 [866,4,365,388,174,147],
 [81,407,251,419,184,321],
 [440,418,368,389,189,191],
 [862,427,369,380,153,89],
 [42,836,325,413,179,198],
 [433,844,381,404,158,86],
 [857,840,379,408,151,83]]
const tools=[[10,90,282,144],
 [323,4,272,300],
 [621,21,315,265],
 [955,11,314,282],
 [10,330,299,264],
 [319,312,293,282],
 [638,315,278,255],
 [936,327,332,249],
 [0,696,319,112],
 [328,590,291,341],
 [679,644,198,212],
 [964,569,284,340],
 [18,901,276,337],
 [311,1037,335,101],
 [668,914,221,319],
 [950,915,307,320]]
export async function readFashion(){
 const el=document.getElementById('editorial')
 const raw=JSON.parse(el.textContent);el.remove()
 const p={}
 await Promise.all(Object.entries(raw).map(async([name,src])=>{
  const im=new Image();im.src=src;p[name]=im
  // The enlarged heads are opened only when they are drawn.
  await (name.startsWith('head')?new Promise((ok,no)=>{im.onload=ok;im.onerror=no}):im.decode())
 }))
 return p
}
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),clip=x=>Math.max(0,Math.min(1,x))
// These canvases have the same physical pixel dimensions. Copying them at
// native scale avoids a second interpolation on each translucent edge.
function stampBuffer(g,source){
 g.save();g.resetTransform();g.drawImage(source,0,0);g.restore()
}
function stageBuffer(){
 const g=context(cell(W*S,H*S),true)
 g.scale(S,S)
 return g
}
const avgTop=[195,147,37,197,169,83,216,44,72,126,178,137,39,52,212,131,166,182,150,147,209,152,125,57,141,203]
const avgBottom=[56,213,95,41,98,73,184,68,224,86,157,41,82,95,71,59,181,39,190,142,157,133,128,199,191,52,40,71]
// Washed denim and ribbed cloth keep their detail in pale colours.
const lowerSoft={12:.75,13:.5,14:.62,19:.8,22:.8,27:.7}
const avgShoe=[182,45,102,36,198,89,38,197,39,144,215,160,28,170,45,165,190,105,48,215,140,135]
const avgTool=[141,188,191,61,55,185,160,155,94,98,171,73,41,44,148,36]
function paintDye(g,box,hex,base,region,skin=false,material=false,soft=1){
 let [x,y,w,h]=box.map(q=>Math.round(q*S))
 x=Math.max(0,x);y=Math.max(0,y);w=Math.min(w,g.canvas.width-x);h=Math.min(h,g.canvas.height-y)
 if(w<=0||h<=0)return
 const pixels=g.getImageData(x,y,w,h),data=pixels.data,target=rgb(hex)
 const light=(target[0]*.255+target[1]*.624+target[2]*.121)/255
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4
  if(data[k+3]<5)continue
  const r=data[k],b=data[k+2],v=data[k+1],l=r*.255+v*.624+b*.121
  const mask=region?region((x+i)/S,(y+j)/S,r,v,b,l):1
  if(!mask)continue
  if(skin){
   const f=mask*clip((l-17)/60)*(.97-.31*clip((l-224)/32))
   for(let q=0;q<3;q++)data[k+q]*=1-f*(1-target[q]/[231,197,179][q])
  }else if(material){
   // Retain the shadows of black leather when tinting it to a pale swatch.
   const mid=light*216+9
   const shade=l<base?mid*Math.pow(Math.max(.001,l/base),.68):mid+(254-mid)*(1-Math.exp(-(l-base)/Math.max(26,254-base)*2.04))
   for(let q=0;q<3;q++){
    const value=shade+(target[q]-light*255)*Math.min(1,shade/mid)
    data[k+q]+=(value-data[k+q])*mask
   }
  }else{
   const slope=l>base?Math.min(1.56,(266-light*180)/(266-base)):Math.min(2.52,(light*184+50)/base)*(1-(1-soft)*clip((light-.3)/.3))
   for(let q=0;q<3;q++)data[k+q]+=(target[q]+(l-base)*slope-data[k+q])*mask
  }
 }
 g.putImageData(pixels,x,y)
}
function sheet(g,texture,box,x,y,w,h,angle=0){
 g.save();g.translate(x,y);g.rotate(angle)
 g.drawImage(texture,box[0],box[1],box[2],box[3],-w*.5,-h*.5,w,h)
 g.restore()
}
function anchors(i){
 if(i<0)i=plain
 const [id,cx,crown,sole,ex,ey,eyeDist,chin,waist,band,cuff]=shots[i]
 const scale=1220/(sole-crown),left=C-cx*scale,top=20-crown*scale
 return {i,id,cx,crown,sole,scale,left,top,headX:left+ex*scale,eyes:top+ey*scale,pd:eyeDist*scale,chin:top+chin*scale,waist:top+waist*scale,band:band*scale,cuff:top+cuff*scale}
}

// Each piece ends at the photographed neckline and cuffs. The skin, shirt
// under a blazer, and the panel of a layered top have separate colour masks.
const collars=[
 [[278,319],[292,334],[328,342],[376,357],[457,379],[537,399],[570,407],[649,417]],
 [[331,169],[332,194],[346,218],[356,230],[368,250],[381,229],[392,218],[400,195],[401,169]],
 [[839,164],[841,211],[847,222],[864,232],[889,236],[913,232],[932,222],[937,211],[938,164]],
 [[330,159],[331,198],[341,205],[355,208],[376,208],[388,206],[399,201],[400,159]],
 [[832,161],[833,232],[842,272],[854,289],[885,293],[930,290],[941,267],[947,229],[948,161]],
 [[334,157],[335,191],[341,199],[356,205],[375,205],[394,201],[400,193],[401,157]],
 [[852,155],[853,191],[867,213],[888,237],[908,213],[923,191],[924,155]],
 [[329,155],[331,233],[345,240],[361,242],[381,241],[393,234],[395,155]],
 [[854,154],[856,232],[873,239],[890,241],[912,238],[924,230],[925,154]],
 [[325,160],[326,205],[340,216],[360,219],[382,215],[394,206],[395,158]],
 [[333,165],[334,198],[340,212],[349,232],[360,245],[369.5,257],[376,243],[384,230],[396,205],[400,190],[401,165]],
 [[846,214],[849,226],[860,236],[875,239],[890,239.5],[905,238],[918,233],[928,225],[932,214]],
 [[334,165],[335,197],[342,210],[351,222],[360,232],[366,236],[374,236],[381,230],[391,218],[398.5,205],[402,195],[403,165]],
 [[842,165],[843,212],[847.5,219],[856,226],[867.5,232],[880,235.5],[890,236],[902.5,234.5],[915,230],[927.5,222],[935.5,211],[936,165]],
 [[343,165],[344.5,210],[346,222],[352,234],[360,248],[370,263],[380,276],[386,282],[396,271],[406,257],[414,243],[419,234],[423,225],[425,210],[426,165]],
 [[825,165],[826,212],[829.5,220],[837,229],[847,235],[859.5,240],[874.5,242],[887,240.5],[899.5,236],[911,227],[918,215],[919,165]],
 [[333,165],[333.5,199],[346,217],[361,239.5],[367,247],[373,240],[388,218],[398.5,199],[399,165]],
 [[857,165],[857.5,199],[870,217],[883,239.5],[889.5,247],[896,240],[911,218],[921.5,199],[922,165]],
 [[306,165],[306.5,212],[311,219],[318,227],[327,233.5],[343,236.5],[363,236.5],[377,232.5],[388,225],[396,216],[400,210],[400.5,165]],
 [[864,165],[864.5,199],[869,209],[879,216.5],[895,221],[910,221],[925,216],[935,206],[939,198],[939.5,165]],
 [[329.5,165],[330,199],[332,208],[345,222],[358,231],[367,235],[375,231],[390,218],[400,205],[401.7,198],[402,165]],
 [[855,165],[855.5,198],[863.7,214],[877,225],[885.3,228.5],[892,228],[902,221],[915.3,209],[923,198],[923.5,165]],
 [[324.5,165],[325,195],[328.5,201],[350,204],[353,207],[363,207],[368,204],[391.7,198],[393,180],[393.5,165]],
 [[851,165],[851.7,214],[857,222],[870.7,231],[887,236],[905.7,236],[924,231],[937,221],[942,213],[942.5,165]],
 [[327.5,165],[328,198],[331.3,205],[343,213],[353,222],[357,235],[359,249],[372,249],[373.5,238],[377,222],[389.7,212],[398,202],[399,165]],
 [[846.5,165],[847,210],[849.7,218],[861.3,226],[878,231],[898,231],[914.7,225],[926.3,215],[928.7,208],[929,165]]
]
function skinAt(a,x,y){
 const u=(x-a.left)/a.scale,v=(y-a.top)/a.scale,pts=collars[a.i]
 if(u<pts[0][0]||u>pts.at(-1)[0])return 0
 if(a.i===0&&u>554-.225*(v-342)&&u<578-.163*(v-342))return 0
 for(let j=1;j<pts.length;j++){
  let [u0,v0]=pts[j-1],[u1,v1]=pts[j]
  if(u<=u1){
   const k=(v1-v0)/(u1-u0)
   return clip(.5+(v0+k*(u-u0)-v)*a.scale/(2*Math.min(3,Math.sqrt(1+k*k))))
  }
 }
 return 0
}
// Sleeve ends of the trend collection, traced along the visible cuff.
const sleeveEnds={
 10:[[[190,618],[203,618],[204,612],[230,612.5],[242,617]],[[485,617],[490,615],[500,611],[524,610.5],[525,618],[539,618]]],
 11:[[[723,617],[729,613.5],[745,612.5],[760,613],[765,616]],[[1010,616],[1015,613],[1030,612],[1045,613.5],[1051,617]]],
 12:[[[199,628],[209.5,628],[210,623],[230,622],[245,623.5],[249,628]],[[486,628],[489,624],[495,622],[523,622],[524,627],[535,627]]],
 13:[[[727,630],[735,627],[748,624.5],[763,623.5],[767,625],[769,628]],[[1007,628],[1010,625],[1014,624],[1030,626],[1047,630]]],
 14:[[[217,622],[222,620],[235,616],[250,615],[259,616.5],[262,620]],[[504,617],[510,614],[522,614],[535,616],[545,621],[548,622]]],
 15:[[[704,623],[708,620],[720,616.5],[735,615],[743,615],[747,618]],[[991,619],[995,617],[1010,616],[1023,618],[1032,623]]],
 16:[[[190.5,608],[204.5,612],[210.5,612],[216.5,610],[232.5,611],[234.5,612],[237.5,616],[239.5,616]],[[490.5,615],[493.5,615],[495.5,612],[505.5,610],[510.5,610],[516.5,612],[527.5,612],[534.5,609],[537.5,609]]],
 17:[[[715.5,609],[727.5,612],[728.5,614],[732.5,614],[738.5,611],[757.5,611],[761.5,616],[763.5,616]],[[1013.5,614],[1015.5,611],[1030.5,611],[1031.5,610],[1032.5,611],[1038.5,611],[1042.5,613],[1048.5,613],[1051.5,611],[1060.5,609]]],
 18:[[[186.5,613],[190.5,614],[191.5,616],[224.5,615],[226.5,618]],[[479.5,619],[484.5,617],[487.5,614],[512.5,615],[519.5,613]]],
 19:[[[721.5,610],[723.5,610],[731.5,616],[738.5,617],[739.5,619],[751.5,618],[752.5,617],[772.5,619],[773.5,615],[781.5,612]],[[1021.5,612],[1029.5,615],[1030.5,619],[1044.5,618],[1047.5,616],[1054.5,616],[1058.5,618],[1064.5,618],[1065.5,616],[1070.5,615],[1080.5,608],[1082.5,608]]],
 20:[[[195.5,607],[204.5,609],[223.5,609],[231.5,612],[234.5,615],[238.5,615]],[[491.5,612],[506.5,608],[524.5,608],[534.5,606]]],
 21:[[[722.5,611],[724.5,611],[726.5,614],[731.5,614],[735.5,612],[754.5,613],[756.5,614],[757.5,616],[761.5,617]],[[1014.5,617],[1016.5,617],[1020.5,613],[1036.5,612],[1037.5,613],[1047.5,614],[1049.5,611],[1052.5,611]]],
 22:[[[185.5,609],[194.5,612],[204.5,610],[212.5,610],[220.5,612],[222.5,613],[225.5,617],[227.5,617]],[[482.5,610],[483.5,610],[484.5,613],[495.5,611],[507.5,611],[512.5,613],[517.5,613],[522.5,610],[524.5,610]]],
 23:[[[727.5,613],[735.5,614],[740.5,612],[754.5,612],[758.5,613],[762.5,617],[764.5,617]],[[1023.5,616],[1025.5,616],[1029.5,613],[1035.5,612],[1048.5,612],[1053.5,614],[1060.5,613]]],
 24:[[[185.5,609],[188.5,609],[191.5,611],[199.5,613],[203.5,613],[204.5,615],[208.5,615],[213.5,612],[223.5,612],[233.5,615],[239.5,615],[240.5,613],[243.5,613]],[[483.5,612],[488.5,613],[511.5,612],[517.5,614],[523.5,614],[527.5,612],[534.5,611],[537.5,609],[540.5,609]]],
 25:[[[722.5,614],[725.5,614],[727.5,617],[733.5,617],[742.5,614],[761.5,615],[762.5,613],[764.5,613]],[[1011.5,618],[1017.5,615],[1025.5,614],[1033.5,614],[1041.5,616],[1047.5,616],[1048.5,614],[1052.5,614]]]
}
function sleeveAt(a,x,y){
 const u=(x-a.left)/a.scale,pts=sleeveEnds[a.i][x<C?0:1]
 let v=pts[0][1]
 for(let j=1;j<pts.length;j++){
  const [u0,v0]=pts[j-1],[u1,v1]=pts[j]
  if(u<=u0)break
  v=v0+(v1-v0)*Math.min(1,(u-u0)/(u1-u0))
 }
 return clip(.5+(a.top+v*a.scale-y)*S/2)
}
// Skin at the neckline and the translucency of mesh are read from the
// photograph before any dye, so every colour shares exactly the same edge.
const plateMasks=new Map()
const skinTest={
 10:(r,g,b)=>clip((r-g-24)/8),11:(r,g)=>clip((r-g-8)/10),
 12:(r,g,b,l)=>clip((l-85)/50),13:(r,g,b,l)=>clip((l-105)/45),
 14:(r,g)=>clip((r-g-15)/9),15:(r,g,b)=>clip((r-b)/22)
}
function plateMask(g,a,small){
 const key=a.i+(small?'s':'')+'@'+S
 if(plateMasks.has(key))return plateMasks.get(key)
 const x0=Math.round(57*S),y0=Math.round(168*S),w=Math.round(526*S),h=Math.round(460*S)
 const px=g.getImageData(x0,y0,w,h).data,neck=new Float32Array(w*h),mesh=a.i===13?new Float32Array(w*h):null
 const lum=k=>px[k]*.255+px[k+1]*.624+px[k+2]*.121
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const n=j*w+i,k=n*4,x=(x0+i)/S,y=(y0+j)/S
  if(px[k+3]<5)continue
  if(y<307){
   if(a.i===10||a.i===14||a.i>15){neck[n]=skinAt(a,x,y-1);continue}
   const wide=skinAt(a,x,y-3.4)
   if(wide)neck[n]=Math.max(skinAt(a,x,y+4)*(a.i===11?skinTest[11](px[k],px[k+1]):1),wide*skinTest[a.i](px[k],px[k+1],px[k+2],lum(k)))
  }
  if(mesh)mesh[n]=clip((lum(k)-58)/28)
 }
 if(mesh){
  const t=new Float32Array(w*h),R=Math.round(3.5*S)
  for(let q=0;q<2;q++)for(const [from,to,step,len,rows,skip] of [[mesh,t,1,w,h,w],[t,mesh,w,h,w,1]])
   for(let j=0;j<rows;j++){
    let sum=0
    for(let i=-R;i<len;i++){
     if(i+R<len)sum+=from[j*skip+(i+R)*step]
     if(i-R-1>=0)sum-=from[j*skip+(i-R-1)*step]
     if(i>=0)to[j*skip+i*step]=sum/(2*R+1)
    }
   }
 }
 const at=map=>(x,y)=>{
  const i=Math.round(x*S)-x0,j=Math.round(y*S)-y0
  return i<0||j<0||i>=w||j>=h?0:map[j*w+i]
 }
 const result={neck:at(neck),mesh:mesh?at(mesh):null}
 plateMasks.set(key,result)
 return result
}
// Wrist centres and cuff seams measured on each sleeve. The hand, its grip,
// the two taut sections of strap and the full handbag share one source plate.
// Backpacks use the shoulder straps and leave both hands open.
const wrist=[
 [640,942,4,242,939,-5],[507,639,3,222,638,-2],[1035,641,2,741,639,-1],
 [515,652,6,214,652,-4],[1030,652,7,744,654,-5],[509,618,4,222,616,-3],
 [1037,627,-9,737,629,9],[507,638,2,215,637,-2],[1033,638,4,745,639,-4],
 [505,630,4,217,630,-5],
 [507,612,0,222,613,0],[1030,613,0,746,613,0],[507,622,0,227,623,0],
 [1027,626,2,749,626,-2],[525,616,2,241,617,-2],[1010,617,1,727,617,-2],
 [501.5,611,0,226,611,0],
 [1025.5,611,0,749.5,611,0],
 [491,614,0,213.5,615,0],
 [1040.5,616,0,761.5,617,0],
 [502.5,608,0,226,609,0],
 [1024.5,613,0,748.5,613,0],
 [493,612,0,215.5,611,0],
 [1033,613,0,753.5,613,0],
 [501,612,0,225,613,0],
 [1025.5,615,0,749,615,0],
 [503,603,0,216,603,0]
]
function cuff(a,left){
 const j=left?3:0,[u,v,k]=wrist[a.i].slice(j,j+3)
 return {x:a.left+u*a.scale,y:a.top+v*a.scale,tilt:k*a.scale}
}
function cutHand(g,a,left){
 const {x,y:edge,tilt}=cuff(a,left),y=edge+(a.i===plain?8:0)
 const w=33
 // The blazer reaches below its cuff. Beside the wrist its hem stays.
 const inner=a.i===7?21:w
 g.save();g.globalCompositeOperation='destination-out'
 g.beginPath()
 g.moveTo(x-inner,y-tilt);g.quadraticCurveTo(x,y-2,x+w,y+tilt)
 const drop=a.i===plain?118:112
 g.lineTo(x+39,y+drop);g.lineTo(x-39,y+drop);if(inner<w){g.lineTo(x-39,y+32);g.lineTo(x-inner,y+20)}g.closePath()
 g.fill();g.restore()
}
// A backpack sits behind the torso. Fit the two curved leather straps to
// the photographed shoulder and underarm on each top. The buckles and grain
// are taken from the same leather as the bag, with independent stitching.
const shoulderSeams=[
 [241,244,96,165],[232,232,92,147],[236,234,96,152],
 [235,234,110,155],[236,235,95,162],[235,231,97,152],
 [237,233,88,152],[230,230,100,157],[232,231,107,163],[237,236,99,154],
 [238,235,99,155],[226,224,99,155],[231,229,99,155],[233,231,99,155],[230,228,102,158],[234,231,98,154],
 [234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],[234,232,99,155],
 [236,236,88,128]
]
function backpack(p,g,a,dye){
 const [yl,yr,arm,height]=shoulderSeams[a.i]
 const color=rgb(dyes[dye]),light=(color[0]+color[1]+color[2])/765
 for(const side of [-1,1]){
  const seam=side===1?yr:yl
  g.save();g.translate(C,0);g.scale(side,1)
  const thick=a.i===3||a.i===8,offset=thick?6:0
  g.translate(offset,seam-6)
  const d=arm-offset,cy=height*.61
  const belt=new Path2D('M71 10Q80 -6 100 5 C111 25 104 49 102 71 L102 '+(cy+3)+'L82 '+(cy+6)+' Q66 50 71 10Z')
  g.save()
  // Adjustable lower webbing curves under the sleeve just below the buckle.
  const tail=new Path2D('M85 '+cy+' C86 119 '+(d-17)+' '+(height-17)+' '+(d+1)+' '+height+
   ' Q'+(d+4)+' '+(height-12)+' '+(d+3)+' '+(height-19)+' L99 '+cy+'Z')
  const shade=g.createLinearGradient(90,cy,d,height)
  const dark=f=>'rgb('+color.map(c=>Math.round(c*f)).join(',')+')'
  shade.addColorStop(0,dark(.48));shade.addColorStop(.17,dark(.92))
  shade.addColorStop(.47,dark(.77));shade.addColorStop(.89,dark(.46));shade.addColorStop(1,dark(.282))
  g.fillStyle=shade;g.fill(tail)
  g.strokeStyle='#160f155c';g.lineWidth=.93;g.stroke(tail)
  g.clip(belt)
  g.fillStyle='#'+dyes[dye];g.fillRect(61,-6,63,height+25)
  g.globalAlpha=.52-.38*light
  g.drawImage(p.grip,1396,360,163,136,62,-6,62,height+26)
  g.globalAlpha=1
  const edge=g.createLinearGradient(68,52,105,46)
  ;[[0,'#090706ab'],[.07,'#fff3da2c'],[.12,'#0e070778'],[.34,'#ffffff12'],[.67,'#00000010'],[.93,'#211a18b0'],[1,'#efe1bd47']].forEach(([t,c])=>edge.addColorStop(t,c))
  g.fillStyle=edge;g.fillRect(60,-9,70,height+26)
  const fall=g.createLinearGradient(0,0,0,height)
  ;[[0,'#0a0609c2'],[.074,'#ffffff45'],[.15,'#fff5d20c'],[.5,'#00000009'],[.85,'#110d106d'],[1,'#110d10c2']].forEach(([t,c])=>fall.addColorStop(t,c))
  g.fillStyle=fall;g.fillRect(60,-9,70,height+27)
  g.setLineDash([1.6,1.7]);g.lineWidth=.71;g.strokeStyle=light<.479?'#ebd4b26b':'#5a413d75'
  g.stroke(new Path2D('M74 8 C71 40 75 89 88 119 M97 5 C109 36 95 72 99 124'))
  g.restore()
  g.strokeStyle='#130f136b';g.lineWidth=1.18;g.stroke(belt)
  g.translate(91,cy);g.rotate(-.114)
  const buckle=new Path2D()
  buckle.roundRect(-11.3,-6.6,22.6,13.2,3)
  const gold=g.createLinearGradient(-12,-7,10,7)
  ;['#977c59','#f4e6cc','#a38469','#fff5e4','#7d6959'].forEach((c,i)=>gold.addColorStop(i/4,c))
  g.lineWidth=3.5;g.strokeStyle='#211515af';g.stroke(buckle)
  g.strokeStyle=gold;g.lineWidth=2.24;g.stroke(buckle)
  g.stroke(new Path2D('M0 -6V2'))
  g.restore()
 }
}
function carriedBag(p,g,a,i,dye,tone){
 const own=a.i===plain,{x:wristX,y,tilt}=cuff(a,false),x=wristX-(own?4:0)
 const [src,sw,anchor,mean,k]=i===4?[3,580,295,82,.348]:[592,562,883,50,.341]
 const top=y-k*55
 g.save()
 g.translate(x,top)
 g.filter=own?'brightness(96%) saturate(96%)':'brightness(94%) saturate(86%)'
 g.drawImage(p.grip,src,0,sw,887,(src-anchor)*k,0,sw*k,887*k)
 g.restore()
 const noHand=(x1,y1,r,v,b,l)=>{
  let Y=(y1-top)/k
  if(Y<158)return 0
  if(Y<259)return v>77&&r-v>18||r>154?0:1
  return Y<555&&r-v<12&&l>127?.35:1
 }
 const box=[x-124,y-27,248,337]
 if(dye!==defaults[5][i])paintDye(g,box,dyes[dye],mean,noHand,false,true)
 if(tone)paintDye(g,[x-39,y-23,78,96],toneColors[tone],0,(...args)=>1-noHand(...args),true)
 if(own){
  // Two bare parts of one arm blend across the wrist.
  g.save();g.globalCompositeOperation='destination-out'
  const fade=g.createLinearGradient(0,y-12,0,y+8)
  fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
  g.fillStyle=fade;g.fillRect(x-50,y-60,100,68);g.restore()
  return
 }
 // Tuck the new wrist just behind the actual edge of the sleeve.
 g.save();g.globalCompositeOperation='destination-out'
 g.beginPath();g.moveTo(x-38,y-43);g.lineTo(x-38,y-tilt-2.5)
 g.quadraticCurveTo(x,y-5,x+38,y+tilt-2.5);g.lineTo(x+38,y-43)
 g.closePath();g.fill();g.restore()
 g.save();g.globalCompositeOperation='source-atop'
 const shade=g.createLinearGradient(x,y-3,x,y+13)
 shade.addColorStop(0,'#301b186e');shade.addColorStop(1,'#301b1800')
 g.fillStyle=shade;g.fillRect(x-23,y-5,46,20);g.restore()
}
// The lower edge of each top for the dates, on its own sheet.
const hems=[
 [[265,504.5],[298,510.2],[331,513.7],[364,514.9],[397,513.8],[430,510.5],[464,505]],
 [[789,502.6],[822,508.7],[855,512.4],[888,513.8],[921,512.9],[954,509.6],[987,504.1]],
 [[257,499.5],[288,504.8],[320,507.9],[352,508.8],[383,507.5],[415,504.1],[447,498.4]],
 [[804,502.6],[836,505.1],[868,506.6],[900,507],[932,506.3],[964,504.6],[997,501.8]],
 [[266,509.6],[298,513.6],[331,515.9],[364,516.4],[397,515.1],[430,512.2],[463,507.5]],
 [[788,511.2],[821,517.2],[854,520.7],[887,521.8],[920,520.5],[953,516.8],[987,510.7]],
 [[255,512.5],[288,515.8],[322,517.9],[355,518.7],[389,518.2],[422,516.6],[456,513.6]],
 [[793,513.4],[826,518.4],[860,521.4],[894,522.6],[927,521.7],[961,519],[995,514.3]],
 [[257,531.8],[292,534.8],[327,536.5],[363,537.1],[398,536.6],[433,534.9],[469,532]],
 [[784,524.6],[818,528.4],[853,530.6],[887,531.3],[922,530.6],[956,528.3],[991,524.5]]]
// Ribbons, collars, stripes and buttons keep their own colour when the cloth is dyed.
const mintCollar=[[[353,191],[367.5,202.5],[362.5,218],[347.5,240.5],[325.5,268.5],[297,301],[288,294]],[[286,193],[321.5,248.5],[311,262.5],[299.5,249],[288,231],[281,218],[277.5,205.5]]]
// 1 inside a convex shape whose corners run clockwise, 0 outside, soft at the edge.
const within=(q,x,y)=>clip(.5+Math.min(...q.map(([a,b],i)=>{const [c,d]=q[(i+1)%q.length],m=Math.hypot(c-a,d-b);return ((c-a)*(y-b)-(d-b)*(x-a))/m})))
const topDye={
 16:(r,g,b,l,y)=>l<92&&b>r-8?0:y<300?1-clip((g/r-.86)/.05):1,
 // The white collar is found by its place, because this mint is nearly as pale as the collar.
 17:(r,g,b,l,y,dx,x)=>clip((26-r+g)/12)*(y<305?1-Math.max(...mintCollar.map(q=>within(q,x,y))):1),
 20:(r,g,b,l)=>1,
 22:(r,g,b)=>clip((b-r-30)/30),
 23:(r,g,b)=>clip((b-r-20)/30),
 24:(r,g,b,l,y,dx)=>dx>43?1:clip((l-66)/20),
 25:(r,g,b,l,y,dx)=>y>372||dx>78&&dx<104&&y>326?1:clip((l-120)/40)
}
function dress(p,g,i,dye,small=false,held=null){
 const a=anchors(i)
 const {id,cx,scale,left,top,headX,eyes,pd,chin,waist,cuff}=a
 const texture=p['look'+id]
 g.save()
 // Keep only the neck above the collar. All head pixels come from hairPlate.
 if(small){g.beginPath();g.rect(0,chin+3,W,H);g.clip()}
 else if(i===0)g.clip(new Path2D('M0 184H286V173H354Q354 190 355 197H640V1260H0Z'))
 else g.clip(new Path2D('M0 181H286L286 173H353L357 182H640V1260H0Z'))
 g.translate(left,top);g.scale(scale,scale)
 g.clip(cut[i])
 const west=i>9?i%2===0:i%2===1
 const x0=id===0?0:west?58:631,x1=id===0?887:west?617:1222
 g.drawImage(texture,x0,0,x1-x0,texture.height,x0,0,x1-x0,texture.height)
 if(i===1){
  // A sliver of shirt shows under one side of this vest. The ribbing goes on down to the edge instead.
  g.clip(new Path2D('M264 499L286 501L322 504L370 504L406 502L430 500L442 498L470 494V513H264Z'))
  g.drawImage(texture,262,480,212,26,262,488,212,26)
 }
 g.restore()
 const mask=i>9?plateMask(g,a,small):null
 if(small&&mask){
  // The wardrobe tile shows the garment alone, without neck or hands.
  const x0=Math.round(57*S),y0=Math.round(168*S),px=g.getImageData(x0,y0,Math.round(526*S),Math.round(590*S)),d=px.data
  for(let v=0;v<px.height;v++)for(let u=0;u<px.width;u++){
   const x=(x0+u)/S,y=(y0+v)/S,k=(v*px.width+u)*4+3
   if(!d[k])continue
   if(y<307)d[k]*=1-mask.neck(x,y)
   if(y>cuff-14&&Math.abs(x-C)>85)d[k]*=sleeveAt(a,x,y)
  }
  g.putImageData(px,x0,y0)
 }
 if(held?.right)cutHand(g,a,false)
 if(dye!==defaults[0][i]){
  paintDye(g,[57,170,544,cuff-115],dyes[dye],avgTop[i],(x,y,r,g,b,v)=>{
   const dx=Math.abs(x-C)
   if(i>9){
    let f=1-mask.neck(x,y)
    if(y>cuff-14&&dx>85)f*=sleeveAt(a,x,y)
    if(i===11){
     if(y<294&&dx<44)f*=1-clip((v-166)/18)
     if(y>284&&dx<(y<307?4.4:2.6))return 0
    }
    if(i===13)f*=1-.27*mask.mesh(x,y)
    if(i>15)f*=topDye[i]?.(r,g,b,v,y,dx,x)??1
    return f
   }
   if(y<306&&skinAt(a,x,y)>.46)return 0
   if(y>=cuff-2&&dx>108)return 0
   if(i===0&&y<289&&x>C+59&&x<C+99&&v>201)return 0
   if(i===1)return clip((200-v)/22)*clip((99+.089*(y-335)-dx)/5)
   if(i===7&&v>130||i===8&&v>158&&dx<44||i===4&&v>188&&dx<42)return 0
   if(i===2&&v>137||i===5&&v>168||i===6&&r-g>29||i===9&&Math.abs(r-b)>46)return 0
   return 1
  },false,false,{12:.6,13:.6}[i])
 }
}
// All footwear comes from full, worn leg photographs. These paths describe
// the actual openings, straps, cuffs and hardware in each source image.
const wornShoes=[
 ['walk',154,54,815,274,189,661,200,'M0 679H65 Q73 618 104 622 Q134 624 140 679 H161 Q173 616 206 622 Q230 625 242 679 H300 V824 H0Z'],
 ['look1',365,706,1236,248,248,668,61,'M250 1174H294 Q299 1150 323 1151 Q343 1151 347 1174H378 Q384 1150 403 1151 Q418 1150 429 1174H493V1240H250Z'],
 ['walk',449,54,815,274,189,661,105,'M308 634H585V824H308Z'],
 ['look4',362,743,1238,248,248,668,43,'M224 908H262 Q270 929 342 918L344 905H382 Q392 926 459 920L463 907H490V1244H224Z'],
 ['look3',365,705,1235,248,248,668,211,'M242 1079 H274Q292 1062 320 1077H399 Q425 1061 454 1078H484V1239H242Z'],
 ['walk',740,54,815,274,189,661,78,'M591 645H656L656 681Q704 656 727 685L724 640H754L750 686Q776 655 823 681L818 642H882V822H591Z M654 696 Q695 668 726 698L727 722Q699 743 662 735Q645 734 654 696Z M752 698Q775 669 825 696Q837 736 816 735Q772 740 753 722Z'],
 ['walk',1033,54,815,274,189,661,54,'M870 451H929L934 472Q968 479 1009 472L1014 445H1051L1056 472Q1104 479 1131 472L1136 444H1190V824H870Z'],
 ['walk',1332,54,815,274,189,661,217,'M1187 651H1250L1243 720Q1244 738 1261 735L1313 732Q1323 732 1321 719L1318 655H1345L1344 721Q1343 732 1354 732L1408 735Q1425 737 1421 722L1411 654H1475V824H1187Z'],
 ['walk',1627,54,815,274,189,661,56,'M1487 634H1547L1539 712Q1536 735 1555 736L1598 736Q1616 734 1615 720L1607 633H1643L1637 720Q1637 734 1653 736L1698 736Q1715 735 1713 714L1703 633H1764V824H1487Z M1557 738H1597V761H1557Z M1653 738H1692V761H1653Z'],
 ['look5',361,714,1236,248,248,668,137,'M220 968H266L272 989Q307 1001 337 983L342 968H374L380 983Q402 997 448 992L451 969H503V1240H220Z']
]
// Skin ends at the top edge of a sock or lining. This is often a
// different curve than the area of shoe leather that takes colour.
const sockLine=[
 'M13 558H66Q87 569 137 560H167Q192 567 240 565H300',
 'M225 1098H292Q319 1097 339 1093H385Q431 1099 460 1100H510',
 'M305 556H357Q396 589 432 560H465Q499 585 538 556H588',
 'M224 910H259 Q291 925 340 919L345 907H381 Q398 925 458 920L464 905H492',
 'M224 1054H265Q294 1057 322 1048H401Q431 1055 458 1055H501',
 null,
 'M873 462H924Q954 483 1013 473L1022 454H1044L1052 473Q1107 482 1136 472L1148 455H1189',
 null,null,
 'M210 976H266L270 993Q305 1001 337 983L345 970H373L381 983Q402 999 446 994L451 970H505'
]
const shoeMasks=new Map()
// Shoes for the dates come without legs (Artwork/date_shoes.py). For each foot: left, right,
// centre of the ankle, top and sole on its sheet. They stand under the ankles of the model.
const newShoes=[
 ["feet2",[19,152,96.5,25,323],[153,287,207.5,25,323]],
 ["feet2",[313,446,390.5,33,323],[447,581,500.5,33,323]],
 ["feet2",[607,739,683.5,26,323],[740,875,794.5,26,323]],
 ["feet2",[900,1034,976,9,329],[1035,1169,1091,9,329]],
 ["feet2",[1195,1328,1271.5,52,324],[1329,1464,1383.5,52,324]],
 ["feet2",[1490,1623,1566.5,19,324],[1624,1759,1680,19,324]],
 ["feet3",[19,152,97,46,290],[153,287,206.5,46,290]],
 ["feet3",[313,446,391,46,289],[447,581,500,46,289]],
 ["feet3",[607,740,684,45,289],[741,875,794,46,289]],
 ["feet3",[888,1032,960,44,290],[1038,1184,1111,44,290]],
 ["feet3",[1195,1329,1273.5,42,291],[1330,1464,1386,41,291]],
 ["feet3",[1490,1624,1571,92,292],[1625,1759,1674.5,92,292]]]
const newScale=.742
// The part of each shoe that takes colour. Wheels, laces, socks and soles keep theirs.
const shoeDye=[
 (r,g,b,l)=>clip((l-90)/40)*clip((26-r+g)/12),(r,g,b)=>clip((r-g-24)/16)*clip((b-g+14)/8),(r,g,b,l)=>clip((34-Math.max(r,g,b)+Math.min(r,g,b))/14)*clip((230-l)/20),
 (r,g,b)=>clip((b-g-8)/14),(r,g,b,l)=>clip((b-r+2)/12)*clip((120-l)/30),()=>1,
 (r,g,b,l,y)=>clip((y-1122)/6)*clip((r-g-13)/8),(r,g,b,l,y)=>clip((y-1122)/6)*clip((178-l)/30),(r,g,b,l,y)=>clip((y-1122)/6)*clip((b-r+4)/10)*clip((130-l)/30),
 ()=>1,(r,g,b)=>clip((r-b-52)/22),(r,g,b)=>clip((r-b-68)/22)
]
function newPair(p,g,i,dye,tone){
 const [file,...feet]=newShoes[i-10],k=newScale
 feet.forEach(([l,r,cx,top,sole],n)=>{
  const y=foot-(sole-top)*k,[,a,b]=legAt(Math.min(1180,thigh+(y+4-thigh)*(ankleBare-thigh)/(ankleShod-thigh)))
  g.drawImage(p[file],l,top-6,r-l,sole-top+9,C+(n?b:a)-(cx-l)*k,y-6*k,(r-l)*k,(sole-top+9)*k)
 })
 const box=[170,930,300,330]
 let leather=(x,y,r,v,b,l)=>shoeDye[i-10](r,v,b,l,y)
 if(i===21&&(tone||dye!==defaults[2][i])){
  // Straps and skin are told apart once, before either takes a new colour.
  const [x0,y0,w,h]=box.map(q=>Math.round(q*S)),px=g.getImageData(x0,y0,w,h).data
  leather=(x,y)=>{const n=4*((Math.round(y*S)-y0)*w+Math.round(x*S)-x0);return shoeDye[11](px[n],0,px[n+2])}
  if(tone)paintDye(g,box,toneColors[tone],0,(x,y)=>1-leather(x,y),true)
 }
 if(dye!==defaults[2][i])paintDye(g,box,dyes[dye],avgShoe[i],leather,false,i!==10&&i!==19)
}
function shoePixels(p,g,i,dye,long,tone){
 const [file,cx,start,end,sw,span,y,base,path]=wornShoes[i],h=foot-y
 const w=long?span*[1.025,.96,.986,.96,.95,.96,.97,.85,.893,.925][i]:span
 const left=C-w/2,u=cx-sw/2
 g.save()
 if(long){g.beginPath();g.rect(0,1107,W,148);g.clip()}
 if(file==='walk')g.filter='saturate(76%) brightness(97%)'
 g.drawImage(p[file],u,start,sw,end-start,left,y,w,h)
 g.restore()
 if(!tone&&dye===defaults[2][i])return
 const maskKey=(long?i+10:i)+'@'+S
 if(!shoeMasks.has(maskKey)){
  const mask=stageBuffer()
  mask.translate(left,y);mask.scale(w/sw,h/(end-start));mask.translate(-u,-start)
  mask.fill(new Path2D(path),'evenodd')
  const [x0,y0,ww,hh]=[190,825,260,422].map(t=>Math.round(t*S))
  const upper=mask.getImageData(x0,y0,ww,hh).data
  let skinStop=upper
  if(sockLine[i]){
   mask.clearRect(0,0,1800,1280)
   mask.fill(new Path2D(sockLine[i]+' V1250 H0Z'))
   skinStop=mask.getImageData(x0,y0,ww,hh).data
  }
  function at(bytes,x,y){
   const X=Math.round(x*S)-x0,Y=Math.round(y*S)-y0
   return bytes[4*(Y*ww+X)+3]/255||0
  }
  shoeMasks.set(maskKey,{
   tint:(x,y,r,v,b,l)=>{
    if(i===4&&y>1171||i===6&&l>121||i===8&&l>106)return 0
    return at(upper,x,y)
   },
   skin:(x,y,r,v,b,l)=>i===8&&y>1175&&l<134?0:1-at(skinStop,x,y)
  })
 }
 const {tint,skin}=shoeMasks.get(maskKey)
 if(tone)paintDye(g,[184,640,272,582],toneColors[tone],0,skin,true)
 if(dye!==defaults[2][i])paintDye(g,[190,825,260,422],dyes[dye],base,tint,false,true)
}
// One pair of legs for the entire wardrobe. A shoe may add socks or cover
// the shins, but it must never supply a second set of knees or calves.
// The horizontal source centres are measured separately at the ankle (or
// boot rim), then registered to the same left and right leg in stage space.
const ankles=[
 // Source left/right centre, width scale, cuff height, distances to
 // the fixed ankle, desired distances at the base of each shoe.
 [101,204,.693,563,39.7,36.45,39.7,36.8],
 [315.5,408,1.126,1096,35.15,33.05,39.5,39.5],
 [394,502,.694,571,38.3,37.9,39.8,39.8],
 [301,423,.972,920,45.0,43.2,44.1,44.1],
 [296,429,.997,1051,38.8,35.7,48.8,48.3],
 [691,786.5,.696,609,35.5,32.8,35.7,35.4],
 [976,1095,.703,475,43.1,40.8,42,42],
 [1281.5,1378.5,.701,609,35.5,32.8,35.2,35.2],
 [1573.5,1672.5,189/274,609,51.5*189/274,47.5*189/274,51.5*189/274,47.5*189/274],
 [303,414,.914,991,42.7,40.8,43,43]
]
const legCache=new Map()
function bareLegs(p,tone){
 const legKey=tone+'@'+S
 if(legCache.has(legKey))return legCache.get(legKey)
 const g=stageBuffer()
 g.save()
 g.filter='saturate(76%) brightness(97%)'
 // Source ends just above the instep. No visible shoe or sole is baked in.
 g.drawImage(p.walk,1488,54,274,574,C-94.5,661,189,574*579/761)
 g.restore()
 if(tone)paintDye(g,[196,651,248,452],toneColors[tone],0,()=>1,true)
 legCache.set(legKey,g.canvas)
 return g.canvas
}
// Bare or in shoes, she stands on the same two legs, those of the starting photograph. Rows are
// [height, centre of the left leg, centre of the right leg, width]: the ankles are drawn in a little.
const legRows=[[660,-60,56,1],[800,-60,56,1],[860,-60,56,.97],[900,-62,58.5,.94],[960,-66,62,.9],[1020,-66,61,.86],[1064,-65,60,.81],[1084,-65,59.5,.83],[1100,-64,59,.88],[1122,-63,58,.96],[1140,-61,55.5,1],[1260,-61,55.5,1]]
const legAt=y=>{
 let n=legRows.findIndex(r=>r[0]>y);if(n<1)n=n<0?legRows.length-1:1
 const a=legRows[n-1],b=legRows[n],k=clip((y-a[0])/(b[0]-a[0]))
 return a.map((v,q)=>v+(b[q]-v)*k)
}
// A sole lifts the ankle: the shin takes up the difference and keeps its outline.
const thigh=800,ankleBare=1130,ankleShod=1083,shoeShift={[-1]:-26.5,1:24}
function ownLegs(p,tone,shod){
 const legKey=[tone,S,shod].join('@')
 if(legCache.has(legKey))return legCache.get(legKey)
 const from=stageBuffer(),g=stageBuffer()
 basePlate(p,from,'legs',tone)
 const end=shod?ankleShod+4:1250,step=1/S
 const top=Math.round(thigh*S)/S
 g.drawImage(from.canvas,0,0,W*S,top*S,0,0,W,top)
 for(let n=0,y=top;y<end;y=top+ ++n*step){
  const v=shod?thigh+(y-thigh)*(ankleBare-thigh)/(ankleShod-thigh):y,[,l,r,k]=legAt(v)
  for(const [side,c] of [[-1,l],[1,r]]){
   const x=side<0?C-150:C,w=150
   g.drawImage(from.canvas,x*S,Math.min(v*S,from.canvas.height-1),w*S,1,C+c+(x-C-c)*k,y,w*k,step)
  }
 }
 if(shod){
  // The last stretch melts into the ankles that belong to the shoe photographs.
  const fade=g.createLinearGradient(0,1048,0,1080);fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
  g.save();g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(0,1048,W,220);g.restore()
  const low=stageBuffer(),old=bareLegs(p,tone)
  for(const side of [-1,1]){
   low.save();low.beginPath();low.rect(side<0?0:C+shoeShift[1],1040,side<0?C+shoeShift[-1]:C,220);low.clip()
   low.drawImage(old,shoeShift[side],0,W,H);low.restore()
  }
  const rise=low.createLinearGradient(0,1048,0,1080);rise.addColorStop(0,'#0000');rise.addColorStop(1,'#000')
  low.globalCompositeOperation='destination-in';low.fillStyle=rise;low.fillRect(0,0,W,H)
  g.save();g.globalCompositeOperation='lighter';stampBuffer(g,low.canvas);g.restore()
 }
 legCache.set(legKey,g.canvas)
 return g.canvas
}
function footwear(p,g,i,dye,long,tone,temp){
 if(i>9){
  g.save()
  if(long){g.beginPath();g.rect(0,1107,W,153);g.clip()}
  temp.clearRect(0,0,W,H);newPair(p,temp,i,dye,tone)
  const top=foot-Math.max(...newShoes[i-10].slice(1).map(f=>f[4]-f[3]))*newScale
  // The leg ends inside the shoe.
  g.save();g.beginPath();g.rect(0,0,W,Math.max(top+16,0));g.clip();stampBuffer(g,ownLegs(p,tone,true));g.restore()
  stampBuffer(g,temp.canvas);g.restore()
  return
 }
 const [file,cx,start,end,sw,span,y]=wornShoes[i]
 const [left,right,step,edge,lt,rt,lb,rb]=ankles[i],sx=span/sw,sy=(foot-y)/(end-start)
 const opening=sockLine[i]||'M0 609H1800'
 const remove=new Path2D(opening+'V1300H0Z')
 temp.clearRect(0,0,W,H)
 shoePixels(p,temp,i,dye,false,tone)
 g.save()
 if(long){g.beginPath();g.rect(0,1107,W,150);g.clip()}
 stampBuffer(g,ownLegs(p,tone,true))
 for(let side of [-1,1]){
  const spread=side<0?lt:rt,target=C+side*spread+(i===3?side*19:shoeShift[side]),center=side<0?left:right
  const lean=side*((side<0?lb:rb)-spread)/(end-edge)
  const dx=target-step*center-lean*edge,dy=y-sy*start
  // The underside of the cuff overlaps the skin by two model pixels.
  g.save()
  g.beginPath();g.rect(side<0?0:C,655,C,600);g.clip()
  g.transform(step,0,lean,sy,dx,dy)
  g.save();g.translate(0,1.65/sy)
  g.globalCompositeOperation='destination-out';g.fill(remove);g.restore()
  if([3,6,9].includes(i)){
   // The return lip is behind the calf, just inside the boot.
   g.save();g.globalCompositeOperation='destination-over'
   g.fillStyle='#332a28'
   g.beginPath();g.ellipse(center,edge+2,i===3?37:i===6?47:33,9,0,0,Math.PI*2);g.fill();g.restore()
  }
  g.clip(remove)
  const divider=i===2?447.5:cx
  g.beginPath();g.rect(side<0?divider-sw:divider,0,sw,1300);g.clip()
  g.translate(cx-C/sx,start-y/sy);g.scale(1/sx,1/sy)
  g.drawImage(temp.canvas,0,0,W,H)
  g.restore()
 }
 g.restore()
}
// The starting look comes from one photograph, so its plates always meet.
// Any plate can also sit beneath or beside a chosen garment.
const plates={torso:0,arms:1,shorts:2,legs:3}
function basePlate(p,g,name,tone,from=0,to=H){
 const {scale,left,top}=anchors(plain)
 g.save()
 g.beginPath();g.rect(0,from,W,to-from);g.clip()
 g.drawImage(p.look9,plates[name]*360,0,360,1254,left+180*scale,top,360*scale,1254*scale)
 g.restore()
 if(tone&&name!=='shorts')paintDye(g,[150,165,340,1080],toneColors[tone],0,(x,y,r,v,b)=>clip((r-b-8)/10),true)
}
function hem(p,g,i,dye,{waist,band}){
 const y=waist-(i===6?30:i>9?16:[0,2,3,4,5].includes(i)?14:20)
 if(i===9){
  g.save();g.translate(C,y);g.scale(band/188,1.12);g.translate(-361,-497)
  const path=new Path2D('M269 492L451 491L478 586L480 648L413 674L413 678L369 690L369 698L324 704L323 714L276 708L246 699L247 624Z')
  g.clip(path);g.drawImage(p.look5,0,0);g.restore()
  if(dye!==defaults[1][9])paintDye(g,[145,y,342,265],dyes[dye],88)
  return
 }
 const src=trousers[i],h=src[5]-y
 let w=src[2]*(i>9?Math.min(band,202):band)/src[4]
 if(i===6)w=470
 if(src[6])w=src[6]
 if(i===8)w=Math.min(491,Math.max(442,w*.909))
 g.drawImage(lowerSheet(p,i),...src.slice(0,4),C-w/2,y,w,h)
 if(dye!==defaults[1][i])paintDye(g,[0,y-1,W,h+4],dyes[dye],avgBottom[i],null,false,false,lowerSoft[i])
}
// Where the cloth of a top ends beside the waist: [left, right, height of its two corners]. Read from the picture,
// outwards from the middle to the gap in front of the sleeves. null where the sleeves or an open front cover it.
function hemOf(g,a){
 const from=Math.round((a.waist-90)*S),h=Math.round(130*S),w=Math.round(W*S),px=g.getImageData(0,from,w,h).data
 const on=(x,y)=>px[(y*w+x)*4+3]>120,mid=Math.round(C*S)
 let low=h-1;while(low>0&&!on(mid,low))low--
 const row=low-Math.round(14*S);if(row<1||!on(mid,row))return null
 const ends=[-1,1].map(d=>{
  let x=mid;while(x>0&&x<w-1&&on(x+d,row))x+=d
  let y=row;const inside=x-d*Math.round(3*S);while(y<h-1&&on(inside,y+1))y++
  return [x/S,(from+y)/S]
 })
 const [l,r]=ends
 if(C-l[0]>124||r[0]-C>124||C-l[0]<70||r[0]-C<70)return null
 return {left:l[0],right:r[0],y:Math.min(l[1],r[1]),low:(from+low)/S}
}
// A flat edge is bowed like cloth around a body, lowest in the middle.
function bow(g,temp,{left,right,low},depth){
 const top=low-64,x0=Math.floor((left-3)*S),x1=Math.ceil((right+3)*S),t=Math.round(top*S),n=Math.round((low+4-top)*S)
 temp.save();temp.resetTransform();temp.clearRect(0,0,temp.canvas.width,temp.canvas.height);temp.drawImage(g.canvas,0,0);temp.restore()
 g.save();g.resetTransform();g.clearRect(x0,t,x1-x0,g.canvas.height-t>n+depth*S?n+depth*S:n)
 for(let x=x0;x<x1;x++){
  const u=clip(Math.abs((x/S-(left+right)/2)/((right-left)/2)))
  g.drawImage(temp.canvas,x,t,1,n,x,t,1,n+depth*S*(1-u*u*u))
 }
 g.restore()
}
// The waist of trousers and skirts runs on from the sides of the top instead of standing out beside it.
function taper(g,temp,{left,right,y}){
 const w=Math.round(W*S),at=Math.round((y+5)*S),px=g.getImageData(0,at,w,1).data,mid=Math.round(C*S)
 let l=mid,r=mid;while(l>0&&px[l*4-1]>120)l--;while(r<w-1&&px[r*4+7]>120)r++
 const k=[(C-left-1.5)/(C-l/S),(right-1.5-C)/(r/S-C)].map(v=>Math.max(.86,Math.min(1,v)))
 temp.save();temp.resetTransform();temp.clearRect(0,0,temp.canvas.width,temp.canvas.height);temp.drawImage(g.canvas,0,0);temp.restore()
 g.save();g.resetTransform();const top=Math.round((y-3)*S),end=Math.round((y+108)*S);g.clearRect(0,0,w,end)
 const row=(v,h,f)=>[0,1].forEach(n=>{
  const q=1-(1-k[n])*f,c=mid
  n?g.drawImage(temp.canvas,c,v,w-c,h,c,v,(w-c)*q,h):g.drawImage(temp.canvas,0,v,c,h,c-c*q,v,c*q,h)
 })
 // Beside the top nothing may show above its corners.
 g.save();g.beginPath();g.rect(Math.ceil((left+2)*S),0,Math.floor((right-left-4)*S),top);g.clip();row(0,top,1);g.restore()
 for(let v=top;v<end;v++){const t=clip((v/S-y-6)/96);row(v,1,1-t*t*(3-2*t))}
 g.restore()
}
// Cloth turns away from the light at the sides of the waist. Every row is shaded between its own two edges,
// so sleeves and hands beside it stay as they are.
function roundWaist(g,{left,right},from,to,deep,most=34){
 const t=Math.round(from*S),n=Math.round((to-from)*S),w=Math.round(W*S),px=g.getImageData(0,t,w,n),d=px.data,mid=Math.round(C*S)
 const ends=[[],[]]
 for(let q=0;q<n;q++)for(const side of [0,1]){
  const o=side?1:-1,stop=Math.round((side?right+most:left-most)*S);let x=mid
  while(x!==stop&&d[(q*w+x+o)*4+3]>60)x+=o
  ends[side].push(x===stop?null:x)
 }
 // A sleeve that touches the cloth hides its edge: the nearest clear row says where it is.
 for(const e of ends){const known=e.findIndex(v=>v!==null);if(known<0)return;let last=e[known];for(let q=0;q<n;q++)e[q]===null?e[q]=last:last=e[q]
  const r=Math.round(5*S),c=e.slice();for(let q=0;q<n;q++){let sum=0,m=0;for(let v=Math.max(0,q-r);v<=Math.min(n-1,q+r);v++){sum+=c[v];m++}e[q]=sum/m}}
 for(let q=0;q<n;q++){
  const f=deep*Math.sin(Math.PI*(q+.5)/n),l=ends[0][q],r=ends[1][q],z=(r-l)*.3
  for(let x=Math.max(0,Math.floor(l));x<=Math.min(w-1,Math.ceil(r));x++){
   const m=clip(1-Math.min(x-l,r-x)/z);if(!m)continue
   const k=(q*w+x)*4,v=f*m*m*(x<mid?1:.9)
   d[k]+=(28-d[k])*v;d[k+1]+=(20-d[k+1])*v;d[k+2]+=(18-d[k+2])*v
  }
 }
 g.putImageData(px,0,t)
}
// How far each flat-edged top bows at the waist.
const bowed={1:9,0:3,2:5,3:4,5:5,8:4,9:3,12:5,13:3}
function object(p,g,index,x,y,w,h,angle,dye,standard){
 sheet(g,p.objects,tools[index],x,y,w,h,angle)
 if(index===8){
  const left=Math.round((x-w*.53)*S),top=Math.round((y-h*.6)*S)
  const q=g.getImageData(left,top,Math.round(w*1.06*S),Math.round(h*1.2*S))
  for(let v=0;v<q.data.length;v+=4)if(q.data[v]>69)q.data[v+3]*=Math.max(.086,1-(q.data[v]-69)/102)
  g.putImageData(q,left,top)
 }
 if(dye!==standard)paintDye(g,[x-w*.8,y-h*.8,w*1.6,h*1.6],dyes[dye],avgTool[index])
}

// Longer styles need the complete tips, even below the neckline.
const longHair={
 2:[0,1,558,886,303,510,784,78],
 3:[558,1,558,886,844,510,784,78],
 7:[1116,1,658,886,1401,510,784,78],
 1:[44,2,465,472,281,226,396,48],
 4:[548,1,460,473,770,226,396,48],
 5:[1016,1,487,472,1262,226,396,47],
 6:[36,477,472,547,288,695,855,45],
 8:[511,479,512,545,773,693,855,45],
 9:[1030,473,506,551,1246,697,855,44],
 [-1]:[0,0,752,752,367,400,639,67.2]
}
// The fixed landmarks belong to the model, not the selected top. Crop
// at the jaw and let the garment supply the neckline below it.
// Close-ups take the head from its enlarged picture.
const large=(p,i)=>S>1.44?p['head'+(i<0?'mess':i)]:null
const identity=Object.freeze({headX:320,eyes:123,pd:22.95,chin:197})
function originalHead(p,g,a){
 const scale=(a.chin-a.eyes)/(284-177)
 g.save()
 g.translate(a.headX,a.eyes);g.scale(scale,scale);g.translate(-447,-177)
 g.beginPath();g.rect(300,0,292,292);g.clip()
 g.drawImage(large(p,0)??p.look0,...large(p,0)?[]:[300,0,292,300],300,0,292,300)
 // The neck of this photograph goes, softly, along the measured line of the jaw. Beside it the loose strands keep their tips.
 g.globalCompositeOperation='destination-out';g.filter=blur(.72)
 g.fill(new Path2D('M394 247.500L396 249.700L400 254.900L405 260.400L410 265.300L415 269.400L420 273.200L430 278.700L440 281.700L449 282.600L460 281.200L470 277.600L475 274.200L480 269.800L485 265.200L490 259.800L495 254.300L499 249.700L503 262V310H391V262Z'))
 g.restore()
}
// Dyeing the hair. What is hair is measured on the natural portrait, strand by strand up to the face and the neck;
// the colour goes on last, so skin tone and makeup never see it. Brows, lashes, nostrils and lips stay.
// Where a parted fringe crosses the brows, left and right of the middle.
const curtain={5:[15,15],8:[12,30],3:[30,30]}
const hairBase=[42,55,53,38,44,47,43,39,55]
function hairMap(g,{x,y,chin},i){
 const X=Math.round(160*S),w=Math.round(320*S),h=Math.round(300*S),d=g.getImageData(X,0,w,h).data,base=hairBase[i],map=new Float32Array(w*h*3),fall=new Float32Array(w*2),row=new Float32Array(w)
 const oval=(u,v,cx,cy,rx,ry,soft)=>clip((1-Math.hypot((u-cx)/rx,(v-cy)/ry))/soft)
 for(let j=0;j<h;j++){
  const v=(j+.5)/S-y,now=(j&1)*w,was=w-now
  // Single strands over the forehead and the temples are measured against the skin right beside them.
  const near=v>-62&&v<12,reach=Math.round(6*S)
  if(near)for(let q=0;q<w;q++){const k=(j*w+q)*4;row[q]=d[k]*.255+d[k+1]*.624+d[k+2]*.121}
  for(let q=0;q<w;q++){
   const o=j*w+q,k=o*4
   if(d[k+3]<5){fall[now+q]=1;continue}
   const r=d[k],b=d[k+2],l=r*.255+d[k+1]*.624+b*.121,u=(q+X+.5)/S-x,side=Math.abs(u),low=clip((v-(chin-y)+6)/12)
   // Beside the head and on the crown grey light is a gloss on the hair. Skin is warmer.
   const grey=clip((27-(r-b)*Math.min(1.6,170/Math.max(60,l)))/13)*clip(((v>-8&&!low?168:218)-l)/34)*Math.max(clip((-v-62)/16),clip((side-47)/9),low)
   const high=clip((-v-2)/16),brown=Math.max(clip((.54-(r-b)/Math.max(l,30))/.1),clip((92-l)/26))
   // Between skin and hair a point is a mixture of both. full says how far it is hair alone.
   const skin=low?152:140+27*high,full=clip((base+46-l)/32),top=Math.max(clip((skin-l)/(skin-base)),full)
   let thin=0
   if(near&&side<46&&l<200){
    let a=0,c=0;for(let e=2;e<=reach;e+=2){a=Math.max(a,row[q-e]);c=Math.max(c,row[q+e])}
    const beside=Math.min(a,c);if(beside>150)thin=clip(((beside-l)/(beside-base)-.05)*1.15)*clip((12-v)/10)
   }
   let m=Math.max(thin,top*Math.max(brown,clip((-v-30)/20)),grey)
   // A lock that falls past the brow is followed from above. The brow itself is not.
   const dark=clip((118-l)/40);fall[now+q]=j?Math.min(dark,Math.max(fall[was+q],fall[was+Math.max(0,q-1)],fall[was+Math.min(w-1,q+1)])):dark
   const lock=clip(fall[now+q]*1.6)*clip((side-(curtain[i]?.[u<0?0:1]??30)+3)/10)
   const brow=oval(side,v,23,-13.500,21,8.500,.3)*(1-lock),eye=oval(side,v,23,.5,16,8,.25)*(1-lock*clip((side-26)/7))
   const nose=oval(u,v,0,27,15,11,.3),mouth=oval(u,v,0,47,27,13,.3)
   m*=1-Math.max(brow,eye,nose,mouth)
   // The ear is skin in the shade. Brown locks cover the upper half of it.
   const ear=i===1||i===8?oval(side,v,46,28,13,12,.35):oval(side,v,47,16,14,24,.35)
   if(ear)m*=1-ear*clip((l-72)/36)
   map[o*3]=m;map[o*3+1]=l;map[o*3+2]=Math.max(full,grey)*clip((d[k+3]-60)/190)
  }
 }
 // Even out the grain of the measure.
 const even=map.slice()
 for(let j=1;j<h-1;j++)for(let q=1;q<w-1;q++){
  const o=j*w+q;if(!d[o*4+3])continue
  let sum=0,n=0;for(let e=-1;e<2;e++)for(let c=-1;c<2;c++){const t=o+e*w+c;if(d[t*4+3]<5)continue;const z=(2-Math.abs(e))*(2-Math.abs(c));sum+=map[t*3]*z;n+=z}
  even[o*3]=sum/n
 }
 return {X,w,h,map:even,base}
}
function dyeHair(g,{X,w,h,map,base},hex){
 const px=g.getImageData(X,0,w,h),d=px.data,t=rgb(hex),light=(t[0]*.255+t[1]*.624+t[2]*.121)/255,hue=[1.05,.98,.97],warm=[.86,1,1.16],grip=.8-.42*light,top=2.4-2.5*light
 for(let o=0;o<w*h;o++){
  const m=map[o*3];if(!m)continue
  // Pale hair shows softer shadows than dark hair, and its gloss ends before white.
  const k=o*4,f=map[o*3+2],l=map[o*3+1]*f+Math.min(map[o*3+1],base*.6)*(1-f),n=l/base,shade=(.74+.2*light)*Math.pow(Math.max(.04,n>1.3?1.3+top*(1-Math.exp((1.3-n)/top)):n),grip)
  for(let c=0;c<3;c++){
   const own=l*hue[c]*(1-f)+d[k+c]*f;let to=t[c]*Math.pow(shade,warm[c]);if(to>205)to=205+45*(1-Math.exp((205-to)/45))
   // Never brighter than both the skin that was there and the new hair.
   d[k+c]=Math.min(d[k+c]+m*(to-own),Math.max(d[k+c],to))
  }
 }
 g.putImageData(px,X,0)
}
function hairPlate(p,g,a,i,hat){
 const {headX:x,eyes:y,chin}=a
 let pd=a.pd
 g.save()
 if(i===0)originalHead(p,g,a)
 if(i in longHair){
  const [sx,sy,w,h,ux,uy,b,sp]=longHair[i]
  const k=(chin-y)/(b-uy)
  pd=sp*k
  g.drawImage(large(p,i)??(i<0?p.mess:[2,3,7].includes(i)?p.tails:p.strands),...large(p,i)?[]:[sx,sy,w,h],x-(ux-sx)*k,y-(uy-sy)*k,w*k,h*k)
 }
 g.restore()
 if(hat===3||hat===4){
  // The crown is tucked into the hat. The rest comes out from under its edge and falls outwards.
  const {half,edge}=hatFit(hat,i),l=x-half+5,r=x+half-5,out=i<0?86:46
  g.save();g.globalCompositeOperation='destination-out';g.filter=blur(i<0?5:2.6)
  g.fill(new Path2D(`M0 -40H640V${edge+out}Q${r+34} ${edge+20} ${r} ${edge-8}Q${r-6} 58 ${x+36} 46H${x-36}Q${l+6} 58 ${l} ${edge-8}Q${l-34} ${edge+20} 0 ${edge+out}Z`));g.restore()
 }
 return {x,y,pd,chin}
}
// The skin around the new features takes the light of the portrait below, which differs a little with every hairstyle.
// Outside a soft frame the portrait stays: straight above the eyes, so no old lash is left beside them, round along the jaw.
const faceSpots=[[126,30],[34,166],[218,166],[58,202],[194,202]]
const faceMask=(()=>{
 const m=new Float32Array(252*244)
 for(let v=0;v<244;v++)for(let u=0;u<252;u++){
  const q=Math.abs(u+.5-126),w=v+.5-123,r=w<0?((q/125)**5+(w/-150)**5)**.2:Math.hypot(q/122,w/120)
  const t=clip((1-r)/(w<0?.13:.18)),top=clip((v+.5)/13);m[v*252+u]=t*t*(3-2*t)*top*top*(3-2*top)
 }
 return m
})()
// For the pictures made from this very portrait, her own nose stays.
const noseMask=faceMask.map((m,i)=>{const n=clip((Math.hypot((i%252+.5-126)/27,(Math.floor(i/252)-124)/46)-.72)/.42);return m*n*n*(3-2*n)})
function blendFace(g,a,x,y,k,l,mask,R){
 // Measured at the size of the sheet; R times as many pixels are corrected in close-ups.
 const w=252*R,h=244*R,img=a.getImageData(0,0,w,h),d=img.data
 const read=(from,...box)=>{const q=context(cell(252,244),true);q.drawImage(from,...box,0,0,252,244);return q.getImageData(0,0,252,244).data}
 const b=read(g.canvas,(x-126*k)*S,(y-59*l)*S,252*k*S,244*l*S),e=R>1?read(a.canvas,0,0,w,h):d.slice()
 const mean=(e,u,v)=>{const m=[0,0,0];for(let j=v-6;j<v+6;j++)for(let i=u-6;i<u+6;i++)for(let c=0;c<3;c++)m[c]+=e[(j*252+i)*4+c]/144;return m}
 const gains=faceSpots.map(([u,v])=>{
  const from=mean(e,u,v),to=mean(b,u,v)
  // A strand of hair or the edge of the face is no measure of skin.
  return to[1]<from[1]*.72||to[1]>from[1]*1.3?null:to.map((c,j)=>c/from[j])
 })
 // Hair that falls into the face from above or from the side stays in front of it. It is followed
 // downwards from the edge and ends at the eyes, where the old lashes would join it.
 const skin=Math.max(...faceSpots.map(([u,v])=>mean(b,u,v)[1])),hair=new Float32Array(252*244)
 for(let v=0;v<244;v++)for(let u=0;u<252;u++){
  const i=v*252+u,eye=Math.hypot((Math.abs(u-126)-62)/35,(v-57)/21),dark=clip((1-b[i*4+1]/skin-.2)/.22)*clip((eye-.88)/.2)
  const above=!v||!u||u===251?1:Math.max(hair[i-252],hair[i-253],hair[i-251])
  hair[i]=Math.min(dark,above)
 }
 // The correction of every point of the sheet, read in between where there are more pixels.
 const plan=new Float32Array(252*244*4)
 for(let v=0;v<244;v++)for(let u=0;u<252;u++){
  let n=0,r=0,s=0,t=0
  gains.forEach((q,i)=>{if(!q)return;const w=1/(900+(u-faceSpots[i][0])**2+(v-faceSpots[i][1])**2);n+=w;r+=q[0]*w;s+=q[1]*w;t+=q[2]*w})
  const i=v*252+u
  plan.set(n?[r/n,s/n,t/n,mask[i]*(1-hair[i])]:[1,1,1,mask[i]*(1-hair[i])],i*4)
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=clip(((i+.5)/R-.5)/251)*251,v=clip(((j+.5)/R-.5)/243)*243,p=Math.min(250,u|0),q=Math.min(242,v|0),m=u-p,n=v-q,o=(q*252+p)*4,t=(j*w+i)*4
  for(let c=0;c<4;c++)d[t+c]*=(plan[o+c]*(1-m)+plan[o+4+c]*m)*(1-n)+(plan[o+1008+c]*(1-m)+plan[o+1012+c]*m)*n
 }
 a.putImageData(img,0,0)
}
// Where the eyes really are in each portrait: half their distance, and the shift of the middle. Measured against hairstyle 0.
const eyesAt={[-1]:[22.3,-1,.5],0:[22.95,0,0],1:[22.3,-.4,.6],2:[22.6,-.6,.5],3:[22.6,-1.3,.8],4:[22.2,-.4,.7],5:[22.3,-.4,.7],6:[22.3,-.6,.4],7:[22.3,-.9,.6],8:[22.3,-.6,.6],9:[22.2,-.6,.6]}
function expression(p,g,{x,y},mood,hair){
 if(!mood)return
 const [pd,mx,my]=eyesAt[hair];x+=mx;y+=my
 // The last two belong to the date: a shy smile and a hurt look, both with lowered eyes.
 const [dx,dy,sheet=p.moods]=[[0],[331,283],[959,285],[332,906],[126,59,p.feelings],[378,59,p.feelings]][mood]
 // The older sheet shows a slightly longer nose and a lower mouth than hers.
 const k=pd/63,l=identity.pd/63*(mood>3?1:.92),fine=S>1.44&&p['headmood'+mood],R=fine?2:1,c=cell(252*R,244*R),a=context(c,true)
 if(fine)a.drawImage(fine,0,0,252*R,244*R)
 else a.drawImage(sheet,dx-126,dy-59,252,244,0,0,252,244)
 blendFace(g,a,x,y,k,l,mood>3?noseMask:faceMask,R)
 g.drawImage(c,x-126*k,y-59*l,252*k,244*l)
}
// Four earrings drawn at the lobes: pearls, hoops, hearts and fine chains.
const gold='#c79a4b',silver='#b9b8b6'
// Where each hairstyle leaves the ear lobes: left and right piercing. The bob covers the left ear.
const lobes={[-1]:[[273.7,150.2],[366.6,149.3]],0:[[271.4,147.6],[368.8,147.8]],1:[[273,149],[367.6,148.7]],2:[[272.3,147],[366.2,147.4]],
 3:[null,[365,147.5]],4:[[275.6,149],[366.8,148.6]],5:[[274.3,148.8],[367.6,148.6]],6:[[273.6,147.8],[367,147.6]],7:[[273,147],[365.3,147.5]],8:[[274,148.6],[367.8,147.8]],9:[[273.5,148],[367.3,147.5]]}
function newEarrings(g,i,dye,spots,scale=1){
 const metal=dye!==defaults[5][i]?'#'+dyes[dye]:i===13?silver:gold
 const line=(d,w,c=metal)=>{g.lineWidth=w;g.strokeStyle='#3b241b66';g.stroke(new Path2D(d),g.lineWidth=w+.7);g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
 const shine=(cx,cy,r,c)=>{
  const f=g.createRadialGradient(cx-r*.34,cy-r*.4,r*.05,cx,cy,r)
  f.addColorStop(0,'#fff');f.addColorStop(.38,c);f.addColorStop(1,'#6b52497d')
  g.fillStyle=c;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.fillStyle=f;g.fill()
 }
 for(const spot of spots){
  if(!spot)continue
  g.save();g.translate(...spot);g.scale(scale,scale);g.lineCap=g.lineJoin='round'
  if(i===10){
   const c=dye===5?'#f1e9df':'#'+dyes[dye]
   shine(0,0,1.5,gold);line('M0 1V4.5',.6,gold);shine(0,8.2,4.1,c)
  }else if(i===11){
   line('M0 0C-6.6 1.5 -8.6 8 -6.6 13.500C-4 19.500 4 19.500 6.600 13.500C8.600 8 6.600 1.500 0 0',1.7)
   g.strokeStyle='#fff6dcc4';g.lineWidth=.55;g.stroke(new Path2D('M-6.500 5.500C-7.700 9 -7 13 -4.700 15.500M3 17.200C5 16 6.300 14 6.700 12'))
  }else if(i===12){
   shine(0,0,1.3,metal===gold?gold:silver);line('M0 1V5.500',.6,gold)
   const c=dye===4?'#b8495f':'#'+dyes[dye],h=new Path2D('M0 15.500C-7 10.500 -6 5.500 -2.900 5.500C-1.200 5.500 0 7 0 8C0 7 1.200 5.500 2.900 5.500C6 5.500 7 10.500 0 15.500Z')
   g.fillStyle=c;g.fill(h);g.strokeStyle=gold;g.lineWidth=.7;g.stroke(h)
   g.strokeStyle='#ffffffb8';g.lineWidth=.8;g.stroke(new Path2D('M-3.700 8.500Q-3.600 7.200 -2.500 7'))
  }else{
   shine(0,0,1.4,metal);line('M0 1V26',.75)
   for(let v=4;v<25;v+=4.2)shine(0,v,1,metal)
   shine(0,28,2.3,metal)
  }
  g.restore()
 }
}
function bodyTone(g,a,s){
 if(!s.tone)return
 const shade=toneColors[s.tone]
 paintDye(g,[170,168,300,139],shade,0,(x,y,r,v,b,l)=>
  a.i>9?plateMasks.get(a.i+'@'+S).neck(x,y):skinAt(a,x,y)*clip((l-62)/64)*clip((r-b-5)/17),true)
 for(const left of [false,true]){
  const {x,y}=cuff(a,left)
  paintDye(g,[x-30,y-(a.i>9?5:2),60,95],shade,0,(_x,_y,r,v,b)=>
   a.i>9?1-sleeveAt(a,_x,_y):clip((r-b-12)/19)*clip((r-v-6)/10)*clip((v-b-2)/7),true)
 }
}
function faceTone(g,a,s){
 if(!s.tone)return
 const eyeAt=(x,y)=>clip(1-((y-a.y)/4.4)**2-((Math.abs(x-a.x)-a.pd)/11)**2)
 const margin=(x,y)=>clip((71-Math.abs(x-a.x))/9)*clip((y-38)/20)*clip((202-y)/6)
 const l0=Math.round(245*S),t0=Math.round(38*S),w=Math.round(150*S),h=Math.round(165*S),bare=s.tone>1&&g.getImageData(l0,t0,w,h).data
 paintDye(g,[245,38,150,165],toneColors[s.tone],0,(x,y,r,v,b,l)=>
  margin(x,y)*clip((l-48)/65)*(1-.78*eyeAt(x,y)*clip((22-r+b)/22)),true)
 if(!bare)return
 // On deep skin the thin hair along the face lets less light through: only the skin's share of each pixel is darkened.
 const done=g.getImageData(l0,t0,w,h),d=done.data,tone=rgb(toneColors[s.tone])
 for(let k=0;k<d.length;k+=4){
  const r=bare[k],v=bare[k+1],b=bare[k+2],l=r*.255+v*.624+b*.121
  if(d[k+3]<5||l<36||l>170)continue
  const x=(l0+(k>>2)%w)/S,y=(t0+Math.floor((k>>2)/w))/S
  const m=margin(x,y)*clip((.27-(r-b)/l)/.14)*clip((170-l)/40)*(1-eyeAt(x,y))
  if(m<=0)continue
  const share=clip((l-36)/160)
  for(let q=0;q<3;q++){const c=[231,197,179][q];d[k+q]+=(Math.max(0,bare[k+q]-share*(c-tone[q]))-d[k+q])*m}
 }
 g.putImageData(done,l0,t0)
}
// How each hat sits on the head: a little wider than the skull and hair, down to the forehead.
const hairVolume=[0,.5,0,.34,.3,.6,.2,.19,1,.5]
function hatFit(hat,hair){
 const v=hairVolume[hair]??1
 return hat===4?{half:75+v*3,top:3,height:110,edge:90}:{half:69+v*3,top:6,height:97,edge:108}
}
function headwear(p,g,i,dye,{x,y,pd},hair){
 const volume=hairVolume[hair]??1
 if(i===3||i===4){
  const cap=i===4,{half,top,height}=hatFit(i,hair),w=half*2
  if(cap)object(p,g,3,x,top+height/2,w,height,0,dye,defaults[4][i])
  else{
   // Follow the curve of the forehead with the ribbed cuff of the beanie.
   const ww=Math.round(w*S),hh=Math.round(height*S)
   const patch=cell(ww,hh),c=context(patch)
   c.drawImage(p.objects,...tools[2],0,0,ww,hh)
   const dx=Math.round(x*S)-Math.floor(ww/2),dy=Math.round(top*S)
   g.save();g.resetTransform()
   for(let col=0;col<ww;col++){
    const bias=col*2/(ww-1)-1
    g.drawImage(patch,col,0,1,hh,dx+col,dy,1,hh+S*(15*bias*bias+bias*1.2-2))
   }
   g.restore()
   if(dye!==defaults[4][i])paintDye(g,[x-106,0,212,143],dyes[dye],185,null,false,true)
  }
  // The sides turn away from the light, so the hat wraps around the head.
  g.save();g.globalCompositeOperation='source-atop'
  const turn=g.createLinearGradient(x-half,0,x+half,0)
  for(const [at,v] of [[0,.42],[.1,.24],[.27,.05],[.42,0],[.66,0],[.82,.09],[.93,.28],[1,.46]])turn.addColorStop(at,'rgba(34,22,16,'+v+')')
  g.fillStyle=turn;g.fillRect(x-half-6,0,w+12,150);g.restore()
  return
 }
 if(i===5){
  // The velvet knot is pinned to the hair, not to the outer contour.
  object(p,g,4,x+39+volume*5,y-49,57,49,.41,dye,defaults[4][i])
  return
 }
 if(i===7){
  // A flexible silver band sits across the crown, dipping into the hair.
  const w=124+volume*8
  object(p,g,6,x-3,y-27,w,130,.028,dye,defaults[4][i])
  g.save();g.globalCompositeOperation='destination-in'
  const fade=g.createLinearGradient(0,y-53,0,y-14)
  fade.addColorStop(0,'#fff');fade.addColorStop(.68,'#ffffffdc');fade.addColorStop(1,'#fff0')
  g.fillStyle=fade;g.fillRect(0,0,W,281);g.restore()
  return
 }
 if([2,6,9].includes(i)){
  const [u,v,w,h]=i===6?[2,57,718,611]:i===2?[739,50,682,612]:[1466,47,702,658]
  // Fit the headband to the crown without changing the width of the ear pads.
  const band=i===6?213:i===2?259:262, hw=i===6?187:i===2?160:167
  const h1=i===6?77:81, h2=i===6?79:i===2?78:92
  const yStart=y-(i===6?24:25)
  g.drawImage(p.worn,u,v,w,band+2,x-hw/2,yStart-h1,hw,h1+1)
  g.drawImage(p.worn,u,v+band,w,h-band,x-hw/2,yStart,hw,h2)
  if(dye!==defaults[4][i])paintDye(g,[x-112,y-115,224,198],dyes[dye],i===6?210:i===2?171:37,null,false,true)
  return
 }
 const spots=[null,[0,x+48,y-31,38,18,.46],[1,x,y-13,177,172,0],[2,x,y-73,161,119,0],[3,x,y-64,164,127,0],[4,x+48,y-78,72,59,.5],[5,x,y-12,176,167,0],[6,x,y-27,157,143,0],[7,x+81,y-37,95,69,-.145],[1,x,y-12,188,183,0]]
 const [index,X,Y,w,h,rot]=spots[i]
 object(p,g,index,X,Y,w,h,rot,dye,defaults[4][i])
}
// Keep the view through each lens clear. Product photos contain the
// temples folded behind the glass, which would show over the eyes.
// The pupils sit in the same place under every hairstyle, so the frames have one size:
// as wide as the face at eye level, with arms that disappear past the temples.
const faceUnit=.365
function wornGlasses(g,{x,y},dye){
 const metal='#'+dyes[dye]
 g.save();g.translate(x,y);g.scale(faceUnit,faceUnit)
 g.lineCap='round';g.lineJoin='round'
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  const lens=new Path2D('M18 5C18 -18 38 -32 66 -32C95 -32 117 -18 117 4C117 27 95 42 67 42C39 42 18 28 18 5Z')
  const sheen=g.createLinearGradient(28,-30,104,44)
  for(const [o,c] of [[0,'#ffffff2b'],[.22,'#ffffff0a'],[.5,'#ffffff00'],[.72,'#ffffff16'],[.86,'#ffffff05'],[1,'#ffffff00']])sheen.addColorStop(o,c)
  g.fillStyle=sheen;g.fill(lens)
  // Arms turn back towards the ears.
  const arm=g.createLinearGradient(117,0,133,0);arm.addColorStop(0,metal);arm.addColorStop(1,metal+'00')
  g.strokeStyle=arm;g.lineWidth=4.2;g.stroke(new Path2D('M116 -4L133 -6'))
  // Nose pads.
  g.strokeStyle='#ffffff8c';g.lineWidth=3;g.stroke(new Path2D('M17 11Q12 17 13 24'))
  g.strokeStyle='#17131359';g.lineWidth=4.6;g.stroke(lens)
  g.strokeStyle=metal;g.lineWidth=3.3;g.stroke(lens)
  g.stroke(new Path2D('M19 -5Q10 -13 -1 -13'))
  g.strokeStyle='#ffffff80';g.lineWidth=.9
  g.stroke(new Path2D('M36 -26Q62 -36 92 -27M50 40.500Q72 43.500 90 37'))
  g.restore()
 }
 g.restore()
}
// The product photo shows the folded arms through its lenses. On a face the
// lenses are clear dark glass, and the eyes are just visible behind them.
function wornShades(p,g,{x,y},dye){
 const [,,sw,sh]=tools[13],w=101,h=w*sh/sw+1,k=w/sw
 object(p,g,13,x,y+1.5,w,h,0,dye,defaults[5][6])
 const tint=rgb(dyes[dye]).map(v=>Math.round(18+v*.2)).join()
 for(const cx of [88,247]){
  const lens=new Path2D();lens.ellipse(x-w/2+cx*k,y+1.5-h/2+50*k,65*k,32*k,0,0,Math.PI*2)
  g.save();g.globalCompositeOperation='destination-out';g.fill(lens);g.restore()
  const glass=g.createLinearGradient(0,y-9,0,y+13)
  glass.addColorStop(0,`rgba(${tint},.95)`);glass.addColorStop(1,`rgba(${tint},.76)`)
  g.fillStyle=glass;g.fill(lens)
  g.save();g.clip(lens);g.fillStyle='#ffffff17'
  const l=x-w/2+cx*k;g.fill(new Path2D(`M${l-13} ${y-12}H${l-5}L${l-13} ${y+14}H${l-21}Z`));g.restore()
 }
}
// Locks of hair that fall over the temples stay in front of the frames.
function behindHair(g,under,{x,y}){
 const l=Math.round((x-60)*S),t=Math.round((y-24)*S),w=Math.round(120*S),h=Math.round(48*S)
 const soft=cell(w,h),c=context(soft,true)
 c.filter=blur(2.4);c.drawImage(under.canvas,-l,-t)
 const back=c.getImageData(0,0,w,h).data,top=g.getImageData(l,t,w,h),px=top.data
 const lum=k=>back[k]*.255+back[k+1]*.624+back[k+2]*.121
 const skin=lum((Math.round((y+12)*S-t)*w+Math.round(x*S-l))*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4
  if(!px[k+3])continue
  const side=clip((Math.abs((l+i)/S-x)-29)/6),dark=clip((skin*.6-lum(k))/(skin*.14))
  px[k+3]*=1-side*dark*(back[k+3]>200?1:0)
 }
 g.putImageData(top,l,t)
}
function scarf(p,g,dye,face,cape){
 const w=cape?236:191,h=cape?286:258
 // Cut the hollow back collar away so the actual neck fills the knit.
 g.save()
 g.translate(face.x,face.chin+h*.5-(cape?20:13))
 g.rotate(cape?-.045:.019)
 g.scale(w/291,h/341);g.translate(-145.5,-170.5)
 g.clip(new Path2D('M0 0H105Q111 32 122 48Q146 56 171 48Q183 29 185 0H291V341H0Z'))
 g.drawImage(p.objects,...tools[9],0,0,291,341)
 g.restore()
 if(cape||dye!==defaults[5][2])paintDye(g,[155,face.chin-34,330,324],dyes[dye],98,null,false,true)
}
function styling(p,g,i,dye,face){
 const {x,y,pd,chin}=face
 if(i===1)return wornGlasses(g,face,dye)
 if(i===6)return wornShades(p,g,face,dye)
 if(i>9)return newEarrings(g,i,dye,lobes[face.hair],.56)
 if(i===2||i===9)return scarf(p,g,dye,face,i===9)
 const spec={3:[10,0,0,0,0,0],7:[14,C,chin+92,99,144,-.028]}
 const [index,X,Y,w,h,rot]=spec[i]
 if(i===3){
  for(let s of [-1,1]){
   const box=s<0?[685,645,79,206]:[786,645,86,206],spot=lobes[face.hair][s<0?0:1]
   if(!spot)continue
   sheet(g,p.objects,box,spot[0]+s*.5,spot[1]+8.2,7.4,18.2,-s*.05)
   if(dye!==2)paintDye(g,[spot[0]-7,spot[1]-3,14,24],dyes[dye],143)
  }
  return
 }
 object(p,g,index,X,Y,w,h,rot,dye,i===9?-1:defaults[5][i])
}
// Immediately behind the jaw every collar meets the same patch of neck.
// Feather this texture into the garment's natural neckline below the chin.
function jawBase(p,tone){
 const w=Math.ceil(70*S),h=Math.ceil(38*S),c=cell(w,h),g=context(c,true)
 g.drawImage(p.look0,403,288,87,46,0,0,w,h)
 g.save();g.scale(S,S)
 g.translate(35,18);g.scale(43,23)
 const shade=g.createRadialGradient(0,-.23,.13,0,0,1)
 shade.addColorStop(0,'#5b2e236d');shade.addColorStop(1,'#5b2e2300')
 g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
 const px=g.getImageData(0,0,w,h),rgba=px.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=y/S
  const span=33.5-Math.max(0,v-15)*.46
  const alpha=clip((span-Math.abs(x/S-35))/5)*clip((36-v)/9)
  rgba[(y*w+x)*4+3]=Math.round(255*alpha)
 }
 g.putImageData(px,0,0)
 if(tone)paintDye(g,[0,0,w/S,h/S],toneColors[tone],0,null,true)
 return c
}
// Treat the fully exposed face as an opaque photograph. Several of the
// original cutouts still have slight transparency on the skin. Keep the
// edge pixels of flyaway hair, ears and jaw antialiased.
function sealPortrait(g){
 const x=Math.round(243*S),y=Math.round(34*S),w=Math.round(154*S),h=Math.round(166*S)
 const pixels=g.getImageData(x,y,w,h),rgba=pixels.data
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=(j*w+i)*4+3
  if(rgba[a]>222)rgba[a]=Math.min(255,rgba[a]+Math.round((rgba[a]-222)*.75))
 }
 g.putImageData(pixels,x,y)
}
export function photoStudio(p,scale=1.44,tall=1260){
 // Every step reads S and H, so they are set for the length of one drawing.
 const sized=fn=>(...a)=>{
  const was=[S,H];S=scale;H=tall;makeupScale(S)
  try{return fn(...a)}finally{[S,H]=was;makeupScale(S)}
 }
 return sized(()=>{const studio=drawing(p);return {compose:sized(studio.compose)}})()
}
function drawing(p){
 const output=stageBuffer(),layer=stageBuffer(),footLayer=stageBuffer(),topLayer=stageBuffer()
 // Preserve the same raster when garments are swapped; invalidate the
 // portrait only when hair, expression, skin or the tucked crown changes.
 const portrait=cell(W*S,320*S),head=context(portrait,true)
 const necks=new Map()
 let lastPortrait='',landmarks
 head.scale(S,S)
 function paintPortrait(h,dye,hat,s){
  const key=[h,dye,hat===3||hat===4,s.expression,s.tone,s.makeup].join('/')
  if(lastPortrait!==key){
   head.clearRect(0,0,W+1,321)
   landmarks=hairPlate(p,head,identity,h,hat)
   expression(p,head,landmarks,s.expression,h)
   const dyed=h>=0&&dye!==defaults[3][h]&&hairMap(head,landmarks,h)
   const lips=lipMask(head,landmarks,s.makeup)
   faceTone(head,landmarks,s)
   makeUp(head,landmarks,s,lips)
   if(dyed)dyeHair(head,dyed,hairDyes[dye])
   sealPortrait(head)
   // Bake the throat lighting into the same portrait to keep skin
   // and the soft jawline stable even while other layers repaint.
   if(!necks.has(s.tone))necks.set(s.tone,jawBase(p,s.tone))
   head.save();head.globalCompositeOperation='destination-over'
   head.resetTransform()
   head.drawImage(necks.get(s.tone),Math.round((C-35)*S),Math.round(172*S))
   head.restore()
   lastPortrait=key
  }
  stampBuffer(output,portrait)
  return landmarks
 }
 const paint=fn=>{
  layer.clearRect(0,0,W,H)
  fn(layer)
  stampBuffer(output,layer.canvas)
 }
 // split: the finished legs and lower half go to this canvas, and only what lies above them is returned.
 function compose(s,split=null){
  output.clearRect(0,0,W,H)
  const [i,j,k,h,hat,acc]=s.pick,d=s.colors
  const a=anchors(i)
  const accessories={...s.more,...acc?{[acc]:d[5]}:{}}
  const bag=[acc,4,5,8].find(n=>[4,5,8].includes(n)&&n in accessories)??0
  const held={right:bag===4||bag===5}
  if(bag===8)paint(g=>object(p,g,15,C,a.eyes+236,195,206,0,accessories[8],6))
  // One set of continuous clothing layers for every look, regardless of
  // accessories. A grip may only replace the hand below the sleeve.
  const long=[1,4,6,7,10,12,13,14,16,17,18,21,24,26,27].includes(j)
  paint(g=>{
   if(k<0)stampBuffer(g,ownLegs(p,s.tone,false))
   else footwear(p,g,k,d[2],long,s.tone,footLayer)
   if(j<0)g.clearRect(0,0,W,799)
  })
  if(i<0)paint(g=>{
   if(j===6){g.save();g.clip(new Path2D('M0 0H640V448H408L396 476V489H243V476L232 448H0Z'))}
   basePlate(p,g,'torso',s.tone,0,j===6?489:H)
   if(j===6)g.restore()
  })
  else if(j<0)paint(g=>basePlate(p,g,'torso',0,a.waist-24))
  // These two end above the waistband: what is worn inside goes on down behind it.
  if(i===7||i===5)paint(g=>{
   dress(p,g,i,d[0],false,held)
   g.save();g.globalCompositeOperation='copy';g.drawImage(g.canvas,0,i===7?14:6,W,H);g.restore()
   g.clearRect(0,0,W,470);g.clearRect(0,515,W,H);const side=i===7?80:96;g.clearRect(0,0,C-side,H);g.clearRect(C+side,0,W,H)
  })
  // The top is finished first, so that the waist below can follow its edge.
  let edge=null
  if(i>=0){
   topLayer.clearRect(0,0,W,H);dress(p,topLayer,i,d[0],false,held);bodyTone(topLayer,a,s)
   edge=i===6||i===16||i===17?null:hemOf(topLayer,a)
   if(edge){
    if(bowed[i])bow(topLayer,footLayer,edge,bowed[i])
    roundWaist(topLayer,edge,edge.y-84,edge.y+22,.34,4)
   }
  }
  paint(g=>{
   if(j<0)return basePlate(p,g,'shorts')
   // One waist for every top, so changing it never moves or resizes the rest. The short 저고리 needs a high one.
   if(i>15){
    // Under these tops the waistband starts exactly at the edge of the cloth.
    const line=hems[i-16].map(([u,v])=>[a.left+u*a.scale,a.top+v*a.scale])
    g.save();g.beginPath();g.moveTo(0,H);g.lineTo(0,line[0][1]);for(const q of line)g.lineTo(...q)
    g.lineTo(W,line.at(-1)[1]);g.lineTo(W,H);g.clip()
   }
   hem(p,g,j,d[1],{waist:i===6?a.waist:505,band:j===9&&i<0?181:200})
   if(i>15)g.restore()
   if(edge){taper(g,footLayer,edge);roundWaist(g,edge,edge.y-14,edge.y+92,.3)}
   // This skirt has an unfinished top edge, so the undershirt hangs over it.
   if(j===9&&i<0){g.clearRect(0,0,W,496);basePlate(p,g,'torso',0,440)}
   // The hem throws a soft shadow on the legs and shoes below it.
   output.save();output.beginPath();output.rect(0,700,W,H);output.clip()
   output.globalCompositeOperation='source-atop';output.filter=blur(5)+' brightness(0)';output.globalAlpha=.34
   output.drawImage(g.canvas,0,8,W,H)
   // Under a short hem the thighs lie in the shade of the skirt.
   if(!long){output.filter=blur(13)+' brightness(0)';output.globalAlpha=.3;output.drawImage(g.canvas,0,20,W,H)}
   output.restore()
  })
  if(split){split.width=output.canvas.width;split.height=output.canvas.height;split.getContext('2d').drawImage(output.canvas,0,0);output.clearRect(0,0,W,H)}
  paint(g=>{
   if(i>=0){
    stampBuffer(g,topLayer.canvas)
    // The hem, the sleeves and the hands throw a soft shadow on what is worn below.
    output.save();output.beginPath();output.rect(0,a.waist-45,W,H);output.clip()
    output.globalCompositeOperation='source-atop';output.filter=blur(4)+' brightness(0)';output.globalAlpha=.36
    output.drawImage(g.canvas,0,5,W,H)
    if(edge){output.filter=blur(9)+' brightness(0)';output.globalAlpha=.26;output.drawImage(g.canvas,0,13,W,H)}
    output.restore();return
   }
   basePlate(p,g,'arms',s.tone)
   if(held.right)cutHand(g,a,false)
  })
  if(bag===8)paint(g=>{
   backpack(p,g,a,accessories[8])
   output.save();output.globalCompositeOperation='source-atop'
   output.filter=blur(4)+' brightness(0)';output.globalAlpha=.35
   output.drawImage(g.canvas,1,3,W,H);output.restore()
  })
  const face={...paintPortrait(h,d[3],hat,s),hair:h}
  if(held.right)paint(g=>{
   carriedBag(p,g,a,bag,accessories[bag],s.tone)
   // It hangs against the clothes.
   output.save();output.globalCompositeOperation='source-atop';output.filter=blur(6)+' brightness(0)';output.globalAlpha=.38
   output.drawImage(g.canvas,-5,5,W,H);output.restore()
  })
  for(let n of [7,2,9,3,10,11,12,13,1,6])if(n in accessories)paint(g=>{
   styling(p,g,n,accessories[n],face)
   if(n===1||n===6){
    if(n===1)behindHair(g,output,face)
    output.save();output.globalCompositeOperation='source-atop'
    output.filter=blur(1.6)+' brightness(0)';output.globalAlpha=.3
    output.drawImage(g.canvas,.4,2,W,H);output.restore()
   }
   if(n===3||n>9){
    output.save();output.globalCompositeOperation='source-atop'
    output.filter=blur(.9)+' brightness(0)';output.globalAlpha=.4
    output.drawImage(g.canvas,.3,.8,W,H);output.restore()
   }
   if(n===2||n===9){
    output.save()
    output.globalCompositeOperation='source-atop'
    output.filter=blur(6)+' brightness(0)'
    output.globalAlpha=.22
    output.drawImage(g.canvas,1,5,W,H)
    output.restore()
   }
  })
  if(hat){
   paint(g=>{
    headwear(p,g,hat,d[4],face,h)
    if(hat===7){g.save();g.globalCompositeOperation='destination-in';g.drawImage(output.canvas,0,0,W,H);g.restore()}
    if([2,3,4,5,6,7,8,9].includes(hat)){
     output.save()
     output.globalCompositeOperation='source-atop'
     output.filter=blur(hat===4?10:hat===3?6:hat===5?3:4)+' brightness(0)'
     output.globalAlpha=hat===4?.41:hat===3?.33:hat===5?.4:.26
     output.drawImage(g.canvas,1,hat===4?10:hat===3?6:3,W,H)
     output.restore()
    }
   })
  }
  if(H<foot)return output.canvas
  // Locate both actual outsoles in model units once per outfit. Roller wheels,
  // loafer heels and the tips of pumps all have different contact points.
  {
  const w=output.canvas.width,h=output.canvas.height,rows=78,half=w>>1
  const rgba=output.getImageData(0,h-rows,w,rows).data
  output.canvas.contacts=[0,half].map(start=>{
   let l=w,r=0,low=-1
   for(let y=rows-1;y>=0&&(low<0||y>low-12);y--){
    for(let x=start;x<start+half;x++)if(rgba[(y*w+x)*4+3]>164){
     l=Math.min(l,x);r=Math.max(r,x);low=Math.max(low,y)
    }
   }
   if(low<0)return null
   return [((l+r)*.5-half)/h,(h-rows+low+1)/h-foot/H,Math.max(.036,(r-l+1)*.91/h)]
  }).filter(Boolean)
  }
  return output.canvas
 }
 return {compose}
}


// Generate the catalogue from the actual in-game layers, including each swatch.
export async function makeCatalog(p,save){
 const studio=photoStudio(p)
 const shot=(c,box,w,h,q=.84)=>{
  const t=cell(w,h),g=context(t)
  const [x,y,b,d]=box
  const len=Math.min(w/b,h/d),W=b*len,H=d*len
  g.drawImage(c,x,y,b,d,(w-W)*.5,(h-H)*.5,W,H)
  return t.toDataURL('image/webp',q)
 }
 const renderPick=(pick,opt={})=>studio.compose({pick,colors:pick.map((v,c)=>defaults[c][v]),tone:0,more:{},expression:0,...opt})
 const labels={}
 for(let i=0;i<4;i++){
  const c=renderPick(looks[0][2],{expression:i})
  labels['mood'+i]=shot(c,[205*S,0,230*S,230*S],184,184)
 }
 for(const [i,[,,pick]] of looks.entries()){
  const c=renderPick(pick)
  labels['look'+i]=shot(c,[0,0,c.width,c.height],299,553)
 }
 const cats=['top','bottom','shoes','hair','hat','acc']
 const work=stageBuffer()
 for(let c=0;c<6;c++)for(let i=0;i<names[c].length;i++){
  if(c>=4&&i===0)continue
  const key=cats[c]+i,preview=[]
  for(let d=0;d<8;d++){
   work.clearRect(0,0,W,H)
   const natural=defaults[c][i],q=d===natural?.9:.74
   let crop,board=work.canvas
   if(c===0&&i<9){
    const src=[[49,10,356,398],[460,2,335,406],[862,10,360,398],[17,410,398,419],[450,422,354,408],[849,410,375,414],[15,841,404,400],[444,832,365,415],[845,835,385,409]][i]
    sheet(work,p.products,src,320,319,src[2],src[3])
    if(d!==natural)paintDye(work,[84,79,471,480],dyes[d],avgTop[i],(x,y,r,g,b,v)=>{
     if(i===1)return clip((186-v)/22)
     if(i===4&&v>189&&Math.abs(x-320)<64||i===6&&r-g>30)return 0
     return [2,5,7,8].includes(i)?clip((158-v)/33):1
    })
    crop=[102,101,436,436]
   }else if(c===0){
    dress(p,work,i,d,true)
    crop=i>9?[78,172,484,484]:[63,190,514,440]
   }else if(c===1){
    if(i===9){
     hem(p,work,i,d,{waist:140,band:202})
     crop=[145,90,350,333]
    }else{
     const src=trousers[i]
     const fit=i>9?415/Math.max(src[2],src[3]):1
     sheet(work,lowerSheet(p,i),src,320,319,src[2]*fit,src[3]*fit)
     if(d!==natural)paintDye(work,[72,79,496,480],dyes[d],avgBottom[i],null,false,false,lowerSoft[i])
     crop=[96,95,448,448]
    }
   }else if(c===2&&i<9){
    const src=shoes[i]
    sheet(work,p.feet,src,320,345,src[2],src[3])
    if(d!==natural)paintDye(work,[42,54,549,581],dyes[d],avgShoe[i])
    crop=[75,99,490,490]
   }else if(c===3){
    const a=[0,4,0,i,0,0],colors=a.map((v,j)=>defaults[j][v]);colors[3]=d
    board=renderPick(a,{colors})
    crop=[201,0,238,236]
   }else if(c===2&&i>9){
    const [file,a,b]=newShoes[i-10],top=Math.min(a[3],b[3])-3,w=b[1]-a[0],h=Math.max(a[4],b[4])+3-top,fit=371/Math.max(w,h)
    work.drawImage(p[file],a[0],top,w,h,320-w*fit/2,319-h*fit/2,w*fit,h*fit)
    if(d!==natural)paintDye(work,[100,100,440,440],dyes[d],avgShoe[i],(x,y,r,v,b,l)=>shoeDye[i-10](r,v,b,l,i>15&&i<19&&y<319+h*fit*-.02?0:2000),false,i!==10&&i!==19)
    crop=[104,103,432,432]
   }else if(c===2){
    work.drawImage(p.look5,243,974,239,270,193,206,239,270)
    if(d!==natural)paintDye(work,[160,160,350,343],dyes[d],148)
    crop=[159,187,316,316]
   }else if(c===5&&i>9){
    // A close view of the pair.
    work.save();work.translate(320,319);work.scale(1,1)
    newEarrings(work,i,d,[[-50.5,0],[50.5,0]],1);work.restore()
    crop=[245,266,150,150]
    const pair=cell(W*S,H*S),q=context(pair),k=i===13?10.5:15,top=[4,8,7,14][i-10]
    for(const s of [-1,1])q.drawImage(work.canvas,(320+s*50.5-13)*S,(319-6)*S,26*S,42*S,(320+s*92-13*k)*S,(319-(top+6)*k)*S,26*k*S,42*k*S)
    board=pair;crop=[95,95,450,450]
   }else{
    const t=c===4?i===9?1:i-1:i===9?9:i+7,src=tools[t]
    const scale=371/Math.max(src[2],src[3])
    object(p,work,t,320,319,src[2]*scale,src[3]*scale,0,d,i===9?-1:natural)
    crop=[95,95,450,450]
   }
   preview.push(shot(board,crop.map(v=>v*S),238,238,q))
  }
  await save(key,preview)
 }
 return labels
}

