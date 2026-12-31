const {finish}=require('./result-check.cjs')
module.exports=async({page,click,snap,size,saved,assert})=>{
 await size(1366,768)
 await click('tab:5');await click('pick:0')
 const byId=i=>'pick:'+i
 for(let [i,c] of [[1,6],[7,5],[3,4],[4,3],[8,5]]){await click(byId(i));await click('color:'+c)}
 await snap('layers',900)
 const look=(await saved()).state
 assert.equal(look.pick[5],8)
 assert.deepEqual(look.more,{1:6,7:5,3:4})
 await click('save')
 await click('pick:6')
 let st=(await saved()).state
 assert.equal(st.more[1],undefined);assert.equal(st.more[8],5)
 await click('pick:6')
 assert.equal((await saved()).state.pick[5],8)
 await click('random');await click('book');await click('view:0');await click('load:0')
 assert.deepEqual((await saved()).state,look)
 await click('missions');await click('mission:0');await click('start:0')
 await click('tab:0');await click('pick:18')
 await click('tab:1');await click('pick:0');await click('color:4');await click('tab:2');await click('pick:0');await click('tab:4');await click('pick:1');await click('tab:5');await click('pick:3')
 await click('beauty');await click('submit');await finish(page);assert.equal((await saved()).records[0],3)
 await click('retry');await click('tab:5');await click('pick:0')
 assert.deepEqual((await saved()).state.more,{})
 await page.keyboard.press('Control+z')
 await size(360,640);await snap('layersphone')
 console.log('4 accessories, socket conflict resolution, remove, restore and scoring OK')
}
