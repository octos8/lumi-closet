const es=require('esbuild'),assert=require('node:assert/strict'),fs=require('fs')
process.chdir(__dirname)
const bundle=es.buildSync({absWorkingDir:__dirname,stdin:{contents:"export * from './missions.js';export {names,reward} from './data.js'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',write:false})
const ns={}
Function('module',bundle.outputFiles[0].text)(ns)
const {missions,judge,suggestion,weights,passLine,order,nextMission,names,reward,offered,tidy}=ns.exports
assert.deepEqual(weights,[35,25,20,20])
assert.equal(passLine,75)
assert.equal(new Set(missions.map(a=>a.stage)).size,8)
assert.equal(new Set(order).size,8)
const results=[]
// Each date has a wardrobe of its own. It always holds enough to meet every wish.
const racks=missions.map((m,i)=>names.map((list,c)=>list.map((_,k)=>k).filter(k=>k!==reward&&offered(i,c,k))))
for(const [i,m] of missions.entries()){
 for(const r of m.rules)assert(suggestion(r,false,i).length>=(r.cat>3?1:3),m.name+' '+r.title)
 for(const c of [0,1,2])assert(racks[i][c].length>=3&&racks[i][c].length<=8)
 for(const [j,other] of racks.entries())if(j!==i)for(const c of [0,1,2])assert.notDeepEqual(racks[i][c],other[c])
 const skates=[4,10,11,12,13,14],hanbok=[6,16,17]
 assert(i===2?racks[i][2].every(k=>skates.includes(k)):!racks[i][2].some(k=>skates.includes(k)))
 assert(i===3?racks[i][0].every(k=>hanbok.includes(k)):!racks[i][0].some(k=>hanbok.includes(k)))
 const s={pick:[4,6,1,2,0,5],colors:[1,1,1,1,0,1],more:{2:3,3:2}};tidy(s,i)
 // Shoes are changed, never lost. Bare feet stay bare.
 for(let k=0;k<names[2].length;k++){
  const w={pick:[0,0,k,0,0,0],colors:[1,1,1,1,1,1],more:{}};tidy(w,i);assert(w.pick[2]>=0&&offered(i,2,w.pick[2]))
  if(offered(i,2,k))assert.equal(w.pick[2],k);else if(![2,3].includes(i))assert(!m.rules.some(r=>r.cat===2&&r.ids.includes(w.pick[2])))
 }
 const barefoot={pick:[-1,-1,-1,-1,0,0],colors:[0,0,0,0,0,0],more:{}};tidy(barefoot,i);assert.equal(barefoot.pick[2],-1)
 s.pick.forEach((k,c)=>assert(offered(i,c,k)));Object.keys(s.more).forEach(k=>assert(offered(i,5,+k)))
}
for(const c of [0,1,2])assert.equal(new Set(racks.flatMap(r=>r[c])).size,names[c].length-1,'every garment hangs somewhere')
for(const [i,m] of missions.entries()){
 const last={pick:[0,0,0,0,0,0],colors:[1,3,4,0,6,7],avatar:1,tone:0,more:{}}
 const categories=m.rules.map(r=>r.cat)
 assert.equal(new Set(categories).size,4)
 for(const rule of m.rules)assert(suggestion(rule,false).length>0)
 let totals=0,passed=0,perfect=0,freePerfect=0
 const masks=new Set(),sizes=m.rules.map(r=>names[r.cat].length),total=sizes.reduce((a,b)=>a*b)
 for(let k=0;k<total;k++){
  let n=k,base=true,mask=0,expected=0,count=0
  m.rules.forEach(({ids,cat},j)=>{
   let idx=n%sizes[j];n=Math.floor(n/sizes[j]);last.pick[cat]=idx
   if(idx===9)base=false
   if(ids.includes(idx)){mask|=1<<j;expected+=weights[j];count++}
  })
  masks.add(mask)
  const v=judge(last,i)
  assert.equal(v.points,expected)
  assert.equal(v.pass,!!(mask&1)&&count>=3)
  assert.equal(v.stars===3,mask===15)
  if(v.pass)passed++
  if(v.points===100){perfect++;if(base)freePerfect++}
  last.avatar=0;last.tone=3;last.colors.fill(7);last.expression=2
  assert.deepEqual(judge(last,i),v)
  last.avatar=1;last.tone=0;last.colors.fill(1);last.expression=0
  totals++
 }
 assert.equal(masks.size,16)
 assert(freePerfect>=1)
 const extra=m.rules.findIndex(x=>x.cat===5)
 if(extra!==-1)for(const j of m.rules[extra].ids){
  last.pick[5]=3===j?2:3
  last.more={[j]:0}
  assert.equal(judge(last,i).hits[extra],true)
 }
 const marks=Array(8).fill(100)
 for(let x=0;x<8;x++){if(x===i)continue;marks[x]=65;assert.equal(nextMission(i,marks),x);marks[x]=75}
 results.push({name:m.name,combinations:totals,passed,perfect,perfectWithoutRewards:freePerfect,conditionPatterns:masks.size})
}
fs.writeFileSync('QA/scoring.json',JSON.stringify(results,null,2))
console.table(results)
console.log('PASS every combination of four mission criteria, repeated with different colour, avatar, expression and skin tone')
