import {names,reward} from './data.js'
// Choices are garment groups, not a single preset. Colour and appearance never enter the grade.
function item(cat,title,why,...ids){
 return {cat,title,why,ids,ok:s=>ids.includes(s.pick[cat])||cat===5&&ids.some(id=>id in (s.more||{}))}
}
const top=(label,why,...ids)=>item(0,label,why,...ids)
const hem=(label,why,...ids)=>item(1,label,why,...ids)
const shoes=(label,why,...ids)=>item(2,label,why,...ids)
const extra=(label,why,...ids)=>item(5,label,why,...ids)
const head=(label,why,...ids)=>item(4,label,why,...ids)
export const missions=[
 {stage:6,hint:'무대 의상과 헤드피스',name:'별빛 데뷔 무대',desc:'루미의 첫 무대예요. 도윤이 제일 앞자리에서 기다려요. 멀리서도 돋보이는 공연복을 골라 주세요.',frame:'스타 팝',ink:'#ffe279',rules:[
  top('화려한 무대 상의','빛을 받는 장식이나 선명한 배색이 멀리서도 잘 보여요.',0,5,7,8,9,13),
  hem('리듬감 있는 치마','짧은 치마나 주름이 턴 동작을 살려 줘요.',0,3,5,8,9,11),
  shoes('무대용 신발','스니커즈나 굽이 굵은 부츠로 동작을 강조해요.',0,2,3,6,9),
  head('조명을 받는 머리 장식','메탈 장식과 헤드셋이 얼굴에 시선을 모아요.',1,2,7,9)]},
 {stage:2,hint:'가벼운 옷과 소풍 가방',name:'딸기 크림 피크닉',desc:'도윤이 도시락을 싸 왔어요. 햇살 드는 온실에서 가볍게 산책할 수 있는 차림을 완성해 주세요.',frame:'딸기 우유',ink:'#ff9fb8',rules:[
  top('가벼운 상의','따뜻한 온실에서는 얇은 상의를 겹쳐 입기 좋아요.',1,2,5,7,13,15),
  hem('산뜻한 하의','나들이에는 가벼운 치마나 반바지가 잘 맞아요.',0,1,2,5,6,11,13,15),
  shoes('낮은 신발','산책길에는 발을 편안하게 감싸는 신발을 골라요.',0,1,7,8),
  extra('나들이 가방','간식과 카메라를 넣을 작은 가방이 필요해요.',4,5,8)]},
 {stage:4,hint:'롤러스케이트와 운동복',name:'롤러 디스코',desc:'이번 데이트는 루미가 골랐어요. 음악에 맞춰 달릴 롤러스케이트와 움직임이 편한 옷을 맞춰 주세요.',frame:'디스코',ink:'#b5f4ff',rules:[
  shoes('바퀴 달린 신발','이 트랙의 주인공은 롤러스케이트예요.',4),
  hem('활동적인 하의','트랙에서는 버뮤다나 랩 미니, 스웨트 팬츠가 편해요.',2,3,7,10,15),
  top('스포티한 상의','팔을 뻗기 좋은 집업이나 신축성 좋은 상의를 골라요.',0,2,5,8,9,11),
  item(3,'묶거나 짧은 머리','달릴 때 얼굴을 가리지 않게 머리를 정리해요.',0,2,3,5,6,7,9)]},
 {stage:5,hint:'저고리와 풍성한 치마',name:'한옥의 봄',desc:'도윤이 고친 한옥에 벚꽃이 피었어요. 함께 사진을 찍을 봄 한복을 저고리 중심으로 완성해 주세요.',frame:'초록 잎',ink:'#a1edbf',rules:[
  top('한복 저고리','고름과 깃이 있는 전통 상의를 골라요.',6),
  hem('풍성한 치마','저고리 아래에 통이 넓게 퍼지는 치마를 받쳐 입어요.',1,6,8),
  shoes('단정한 꽃신 스타일','발등을 덮는 얌전한 신발로 옷맵시를 살려요.',1,7,8),
  head('꽃이나 리본 장식','벚꽃을 닮은 머리 장식을 더해요.',5,8)]},
 {stage:1,hint:'헤드폰과 도시적인 옷',name:'심야의 DJ',desc:'루미가 음악을 트는 밤, 도윤은 올까요? 음악을 들을 장비와 도시적인 의상을 준비해 주세요.',frame:'네온 빔',ink:'#c4aaff',rules:[
  head('헤드폰 또는 헤드셋','선곡을 확인할 수 있는 음향 장비가 필요해요.',2,9),
  top('레이어드 티나 재킷','레이어드 티나 각이 잡힌 재킷은 어두운 곳에서도 실루엣이 살아나요.',2,7,8,9,10,12,13),
  hem('도시적인 하의','포켓이나 데님, 메탈 장식으로 개성을 살려요.',3,4,7,9,10,13),
  shoes('무게감 있는 신발','볼륨감 있는 부츠로 전체 실루엣을 잡아요.',2,3,6,9)]},
 {stage:3,hint:'편한 신발과 나들이 옷',name:'노을 속 놀이공원',desc:'도윤과 해 질 무렵까지 놀이공원을 걸어요. 오래 걷기 편하고 사진에도 잘 나오는 나들이 룩을 골라 주세요.',frame:'선셋',ink:'#ffb583',rules:[
  shoes('산책용 신발','많이 걸을 수 있도록 스니커즈나 낮은 신발을 신어요.',0,1,7,8),
  top('캐주얼한 상의','편하게 입을 니트나 티셔츠, 트랙 집업이 좋아요.',0,2,5,8,11,14,15),
  hem('걷기 편한 하의','무릎 움직임이 편한 데님이나 짧은 하의를 골라요.',0,2,3,4,5,7,10,14,15),
  extra('가방 또는 선글라스','탑승권을 넣을 가방이나 노을을 가릴 선글라스를 챙겨요.',4,5,6,8)]},
 {stage:0,hint:'레이어드 상의와 구두',name:'성수 쇼룸 오프닝',desc:'성수 쇼룸 앞에서 소개팅이 있어요. 셔츠나 카디건을 겹쳐 입고 구두와 실버 액세서리로 마무리해 주세요.',frame:'실버 포커스',ink:'#b19a90',rules:[
  top('레이어드 상의','셔츠에 베스트를 겹치거나 이너에 랩 카디건, 테일러드 재킷을 걸쳐요.',1,4,7,10,12,13,14,15),
  hem('데님 또는 스커트','워싱이 들어간 긴 데님이나 선이 깔끔한 스커트가 쇼룸에 잘 어울려요.',0,1,3,4,6,8,11,13),
  shoes('단정한 구두','로퍼나 플랫, 슬링백으로 발끝을 정리해요.',1,5,7,8),
  extra('귀걸이 또는 펜던트','귀걸이나 드롭 펜던트로 은은한 포인트를 주세요.',3,7,10,11,12,13)]},
 {stage:7,hint:'긴팔과 따뜻한 부츠',name:'눈꽃 마을 산책',desc:'첫눈 오는 날 만나기로 한 약속이에요. 마을 야시장을 걸을 수 있게 머플러와 부츠까지 챙겨 주세요.',frame:'스노우 벨',ink:'#a9dafa',rules:[
  top('따뜻한 긴팔','찬 바람이 부는 저녁에는 니트나 패딩, 재킷이 잘 맞아요.',0,3,4,8,9,10,11,12,14),
  hem('발목까지 오는 바지','긴 바지로 다리를 따뜻하게 감싸요.',4,7,10,12,14),
  shoes('목이 높은 부츠','눈 내린 거리에는 발목을 덮는 신발이 좋아요.',2,3,6,9),
  extra('목을 덮는 소품','머플러나 케이프로 목 주변까지 따뜻하게 해요.',2,9)]}
]
export const order=[6,1,5,2,3,4,7,0]
export const weights=[35,25,20,20],passLine=75
export function score(s,i){return missions[i].rules.map(r=>r.ok(s))}
export function judge(s,i){
 const hits=score(s,i)
 const points=hits.reduce((v,on,k)=>v+(on?weights[k]:0),0)
 const pass=points>=passLine
 return {hits,points,pass,stars:points===100?3:pass?2:points>=35?1:0}
}
// Scores stored by earlier editions used a smaller set of acceptable garments.
export function recordPoints(s,i,points){
 const {hits,points:now}=judge(s,i)
 if(points===now)return true
 if(i===1||i===5){
  const prev=i===1?[4,5]:[4,5,6]
  hits[3]=prev.some(v=>s.pick[5]===v||v in (s.more||{}))
 }else if(i===2){
  hits[1]=[2,7].includes(s.pick[1]);hits[2]=[0,2,8,9].includes(s.pick[0])
 }else if(i===6)hits[1]=[0,1,3,6,8].includes(s.pick[1])
 else return false
 return hits.reduce((v,on,k)=>v+(on?weights[k]:0),0)===points
}
export function nextMission(i,marks){
 const j=order.indexOf(i)
 for(let k=1;k<order.length;k++){
  const id=order[(j+k)%order.length]
  if(marks[id]<passLine)return id
 }
 return order[(j+1)%order.length]
}
export const suggestion=(rule,unlocked=false)=>rule.ids.filter(j=>unlocked||j!==reward).map(j=>names[rule.cat][j])

