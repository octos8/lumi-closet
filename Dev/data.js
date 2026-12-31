export const categories=['top','bottom','shoes','hair','hat','acc']
export const titles=['상의','하의','신발','헤어','머리장식','소품']
export const names=[
 ['드레이프 니트','셔츠 레이어드','더블 롱슬리브','라이트 패딩','랩 카디건','트랙 집업','실크 저고리','테일러드 재킷','레더 블루종','궤도 재킷','크롭 트렌치','후드 집업','스웨이드 재킷','시어 레이어드','케이블 카디건','볼레로 니트','꽃분홍 저고리','옥색 자수 저고리','시퀸 재킷','러플 블라우스','피크닉 블라우스','깅엄 셔츠','레트로 바람막이','래글런 티','더플 재킷','노르딕 니트'],
 ['로우 플리츠','새틴 맥시','데님 버뮤다','랩 미니','커브드 데님','체크 킬트','한복 치마','와이드 스웨트','레이어드 스커트','펄스 플리츠','카고 팬츠','벌룬 스커트','와이드 슬랙스','데님 롱스커트','코듀로이 팬츠','버뮤다 슬랙스','복사꽃 치마','금박 남색 치마','오간자 치마','시퀸 미니','튤 스커트','메탈릭 팬츠','깅엄 스커트','꽃무늬 롱스커트','퀼팅 팬츠','새틴 쇼츠','트랙 팬츠','체크 울 팬츠'],
 ['실버 러너','페니 로퍼','스웨이드 앵클','롱 라이딩','롤러 스케이트','발레리나','바이커 부츠','스퀘어 플랫','슬링백','제트 부츠','핑크휠 롤러','스웨이드 롤러','네온 롤러','인라인 스케이트','레트로 롤러','글리터 부츠','꽃신','옥색 꽃신','당혜','스노 부츠','레이스업 부츠','스트랩 샌들'],
 ['슬릭 로우 번','레이어드 C컬','내추럴 업두','태슬 커트','스트레이트','허쉬 커트','로우 브레이드','하이 포니','빌드 펌','혜성 테일'],
 ['벗기','메탈 바레트','오버이어','소프트 비니','워시드 볼캡','벨벳 리본','이어머프','크롬 밴드','꽃 비녀','링크 헤드셋'],
 ['벗기','오벌 안경','울 머플러','실버 이어링','호보 숄더백','나일론 백','틴트 선글라스','드롭 펜던트','미니 백팩','오로라 케이프','진주 이어링','골드 후프','하트 드롭','체인 이어링']]
export const dyes=['68493c','ebdfcd','999894','506883','c59b9c','f6f4f1','27262a','722437']
export const hairDyes=['251f20','53362d','947058','695549','bb958c','424054','d2bca7','14141a']
export const dyeNames=['에스프레소','오트밀','그레이 멜란지','워시드 블루','더스티 로즈','오프화이트','차콜 블랙','버건디']
export const hairNames=['다크 초코','체스트넛','카멜 브라운','애쉬 브라운','로즈 베이지','블루 블랙','밀크티','소프트 블랙']
export const defaults=[[1,2,6,1,4,7,1,6,0,2,1,2,0,6,5,3,4,2,2,4,5,7,3,3,0,1],[6,1,3,6,3,0,4,6,5,6,1,7,2,3,0,6,4,3,2,2,4,2,7,1,1,3,7,6],[2,6,0,6,7,7,6,5,6,2,5,4,6,2,3,2,4,2,3,5,0,0],[0,0,0,7,7,1,0,7,1,5],[0,2,2,6,6,7,1,2,5,6],[0,6,2,2,0,6,6,2,6,7,5,1,4,2]]
// A new game starts before any styling: undershirt, undershorts, bare feet and bed hair.
export const bare=-1
export const bareNames=['기본 나시','기본 속바지','맨발','부스스한 머리']
export const itemName=(c,i)=>i===bare?bareNames[c]:names[c][i]
export function fresh(){return {pick:[bare,bare,bare,bare,0,0],colors:[0,0,0,0,0,0],tone:0,more:{},makeup:[0,0,0,0,0],stage:0,pose:0,expression:0,avatar:2}}
// The Orbit reward keeps number 9 in every category. Later garments follow it.
export const reward=9
export const id=(cat,i)=>categories[cat]+i
export const toneColors=['e8c6b8','dca581','b6785c','834c38']
// Make-up is only for looks. It never enters the grade. Number 0 is bare skin.
export const makeup=[
 {title:'립',names:['맨 입술','코랄','로즈','체리 레드','누드 베이지','버건디','베리 핑크'],colors:['','d9695a','bd5866','b3202f','b27562','76202f','c93f73']},
 {title:'볼터치',names:['없음','피치','핑크','코랄','로즈 베이지'],colors:['','f08a66','ee7f95','ee6a5e','c97f74']},
 {title:'아이섀도',names:['없음','소프트 브라운','피치 골드','로즈','그레이 스모키','라벤더'],colors:['','94604a','dd9360','bd6370','5d5654','8d74ab']},
 {title:'아이라인',names:['없음','내추럴','캣아이','또렷하게'],colors:['','4a322a','221818','2a1d1a']},
 {title:'속눈썹',names:['없음','내추럴','롱 래쉬','볼륨 래쉬','인형 래쉬'],colors:['','3a2a25','241a18','1f1615','1f1615']}
]
export const moods=['미소','윙크','방긋','깜짝']
// Saves from the 3D editions also carry a pose number and an avatar number.
export const poseCount=5
export const stages=['성수 쇼룸','달빛 테라스','레몬 온실','노을 유원지','롤러장','한옥 마당','스타 런웨이','눈꽃 마을']


// Extra accessories are stored separately from the one currently being dyed.
export const slots=['none','eyes','neck','ear','bag','bag','eyes','neck','bag','neck','ear','ear','ear','ear']
export const earrings=[3,10,11,12,13]
export function chooseAccessory(s,i){
 const live=s.pick[5],more=s.more??={}
 if(i===0){s.pick[5]=s.colors[5]=0;s.more={};return}
 if(live===i){
  const last=Number(Object.keys(more).at(-1)||0)
  s.pick[5]=last;s.colors[5]=more[last]??0;delete more[last];return
 }
 if(live&&slots[live]!==slots[i])more[live]=s.colors[5]
 s.pick[5]=i;s.colors[5]=more[i]??defaults[5][i]
 for(let j in more)if(slots[j]===slots[i])delete more[j]
}
