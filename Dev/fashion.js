// Single source of truth for the Seoul outfits, by item id.
export const looks=[
 ['성수 쇼룸','드레이프 니트와 워싱 데님',[0,4,0,0,0,0]],
 ['한남 갤러리','차분한 셔츠와 플리츠',[1,0,1,0,0,0]],
 ['연남 레코드숍','레이어드 티와 버뮤다',[2,2,2,0,0,0]],
 ['서울숲 산책','가벼운 패딩과 스웨트',[3,7,2,0,0,0]],
 ['서촌의 오후','랩 카디건과 새틴',[4,1,5,0,0,0]],
 ['홍대 롤러장','트랙 집업과 롤러스케이트',[5,3,4,0,0,0]],
 ['북촌 나들이','은은한 배색의 실크 한복',[6,6,7,0,0,0]],
 ['청담 프리뷰','테일러드 재킷과 체크 킬트',[7,5,3,0,0,0]],
 ['을지로 디너','레더 블루종과 시폰',[8,8,8,0,0,0]]
]
// The featured outfit includes its hairstyle and hat. Keep the nine venue looks in swipe order.
export const capLook=['볼캡 런웨이','워시드 볼캡 · 로우 플리츠 · 페니 로퍼',[2,0,1,8,4,0]]
export function wearLook(s,[,,pick],defaults){
 Object.assign(s,{pick:[...pick],more:{},colors:pick.map((n,j)=>defaults[j][n]),expression:0,pose:0})
}
// Before any styling the arrows start at either end of the lookbook.
export const stepLook=(s,d,list=looks)=>list[s.pick.slice(0,3).every(k=>k<0)?(d>0?0:list.length-1):(nearestLook(s,list)+d+list.length)%list.length]
export function nearestLook(s,list=looks){
 let ix=0,best=-1
 for(let [i,[,,look]] of list.entries()){
  const score=look.reduce((a,n,j)=>a+(s.pick[j]===n?[8,4,2,1,0,0][j]:0),0)
  if(score>best){best=score;ix=i}
 }
 return ix
}
