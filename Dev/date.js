import {chapters} from './tale.js'
import {order,missions} from './missions.js'
// The moment 도윤 first sees the outfit. His face tells the verdict before the score does.
// perfect: 100 points, pass: 75 or more, must: the required piece is missing, almost: anything else.
// apart: 루미 and 도윤 are not in the same picture yet.
const scenes={
 6:{when:'일요일 정오, 소개팅',man:0,
  perfect:'(할 말을 잊고 잠깐 서 있다가) …아. 안녕하세요, 도윤이에요.',
  pass:'루미 씨 맞죠? 안녕하세요, 도윤이에요. 멀리서부터 눈에 띄었어요.',
  must:'안녕하세요, 도윤이에요. 혹시… 급하게 나오셨어요?',
  almost:'안녕하세요, 도윤이에요. 음… 제가 너무 차려입고 나왔나 봐요.'},
 1:{perfect:'와… 온실이 갑자기 더 환해졌어요.',
  pass:'오늘 소풍이랑 딱 맞는 차림이에요. 이쪽으로 앉아요.',
  must:'안 더워요? 온실 안이 꽤 따뜻한데…',
  almost:'어… 오늘 산책도 할 건데, 괜찮겠어요?'},
 5:{perfect:'노을보다… 아, 아니에요. 얼른 들어가요.',
  pass:'편해 보여서 좋아요. 오늘 끝까지 걸을 수 있겠는데요?',
  must:'그 신발로 괜찮아요? 오늘 많이 걸을 텐데.',
  almost:'음… 놀이기구 타기에는 조금 불편해 보여요.'},
 2:{perfect:'잠깐만요. 너무 멋져서 벽을 놓칠 뻔했어요.',
  pass:'진짜 선수 같아요. 저 손 좀 잡아 줄래요?',
  must:'어… 스케이트는요? 여기 롤러장인데.',
  almost:'달리다가 어디 걸리지 않을까요? 조금 걱정돼요.'},
 3:{perfect:'…벚꽃 보는 걸 잊었어요. 정말 고와요.',
  pass:'한복이 참 잘 어울려요. 이리 와요, 사진 찍어 줄게요.',
  must:'어… 오늘 같이 한복 입기로 하지 않았어요?',
  almost:'저고리는 고운데… 다른 것도 조금만 더 맞춰 볼까요?'},
 4:{man:0,apart:{place:5,when:'같은 시각, 지방 현장',dark:true,photo:true},
  perfect:'(사진을 한참 보다가) …안 되겠다. 지금 가야겠어.',
  pass:'(사진을 보고 웃으며) 보고 싶다. 얼른 끝내고 가야지.',
  must:'(사진을 확대해 보며) 음악 튼다더니, 헤드폰은 어디 갔지?',
  almost:'(고개를 갸웃하며) 사진이 어두운가… 평소 루미 씨 같지가 않네.'},
 7:{perfect:'…눈 오는 것도 잊고 보고 있었어요.',
  pass:'따뜻하게 입고 왔네요. 정말 잘 어울려요.',
  must:'안 추워요? 그러다 감기 걸려요.',
  almost:'눈길인데… 조금 추워 보여요.'},
 0:{apart:{place:6,when:'제일 앞자리'},
  perfect:'(자리에서 벌떡 일어나며) …숨 쉬는 것도 잊었어요.',
  pass:'(손뼉을 치며) 루미 씨! 정말 멋있어요!',
  must:'(작은 목소리로) 조명이 센데… 옷이 잘 안 보이네.',
  almost:'(고개를 갸웃하며) 조금 더 반짝여도 좋을 텐데.'}
}
export function dateScene({mission:i,points,pass,hits}){
 const s=scenes[i],before=chapters[order[order.indexOf(i)-1]]?.then
 const tier=points===100?'perfect':pass?'pass':hits[0]?'almost':'must'
 return {place:missions[i].stage,when:s.when??before.when,man:s.man??before.man,apart:s.apart,line:s[tier],
  moods:{perfect:['wow','joy'],pass:['warm'],almost:['puzzled'],must:['flustered']}[tier]}
}
export const dateMissions=Object.keys(scenes).map(Number)
