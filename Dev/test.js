import {face} from './face.js'
window.exportFaces=()=>[0,1,2,3].map(i=>face(i).image.toDataURL())
import {mannequin} from './render.js'
import {fresh,defaults} from './data.js'
const st=fresh()
import {readFashion} from './editorial.js'
readFashion().then(art=>mannequin(document.querySelector('canvas'),st,art)).then(m=>{
 window.m=m;window.st=st
 window.show=(arr,angle=-.14)=>{st.pick=arr;st.colors=arr.map((i,c)=>defaults[c][i]);m.wear();m.setAngle(angle);m.render(.033,true)}
 m.resize(innerWidth,innerHeight,1)
})

import {armGeometry,sculpt,fitJoint} from './tailor.js'
import {portrait} from './portrait.js'
import {basePivots} from './render.js'
window.authoring=()=>{
 const mesh=g=>({verts:Array.from(g.getAttribute('position').array,x=>Math.round(x*1000000)/1000000),indices:[...g.index.array]})
 const model={body:mesh(sculpt()),arm1:mesh(armGeometry(1)),'arm-1':mesh(armGeometry(-1))}
 const joints=Object.fromEntries(Object.entries(basePivots).map(([k,p])=>[k,fitJoint(k,p)]))
 const faces=[0,1,2,3].map(i=>portrait(i).image.toDataURL('image/png'))
 return {model,joints,faces}
}

