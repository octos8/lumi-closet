import {readFashion,photoStudio,makeCatalog} from './editorial.js'
import {fresh,defaults} from './data.js'
import {looks,wearLook} from './fashion.js'
readFashion().then(p=>{
const studio=photoStudio(p)
window.imageFor=(index=0,data={})=>{
 const s=fresh()
 wearLook(s,looks[index],defaults)
 Object.assign(s,data)
 if(data.pick&&!data.colors)s.colors=s.pick.map((k,c)=>defaults[c][k])
 const art=data.back?studio.fromBehind(s):studio.compose(s)
 return art
}
window.layers={studio,p,defaults,looks,photoStudio}
window.buildCatalog=()=>makeCatalog(p,window.saveEntry)
})
