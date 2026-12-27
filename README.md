# 루미 클로젯 (Lumi Closet)

서울의 여덟 장소를 배경으로 옷을 고르고, 미션에 맞는 코디로 점수를 받는 옷 입히기 게임입니다. 설치와 로그인 없이 파일 하나로 실행됩니다.

![옷장, 한복 코디, 미션 결과, 3D 런웨이 화면](docs/screens.webp)

## 플레이하기

**[웹에서 바로 플레이](https://octos8.github.io/lumi-closet/)** — 처음 열 때 약 36MB를 내려받으므로 Wi-Fi를 권합니다.

파일로 내려받아 플레이할 수도 있습니다.

1. [Lumi Closet.html](Lumi%20Closet.html) 페이지에서 **Download raw file** 버튼을 눌러 내려받습니다. (약 54MB)
2. 내려받은 파일을 Chrome이나 Edge로 엽니다.

내려받은 뒤에는 인터넷이 없어도 됩니다. 3D 모델과 런웨이에는 WebGL 2를 지원하는 브라우저가 필요합니다. Windows의 Chrome과 Edge에서 검사했으며, 실제 휴대폰에서는 아직 확인하지 않았습니다.

## 할 수 있는 것

- **코디:** 상의와 하의 16종씩, 신발·헤어·머리 장식·소품 10종씩을 고르고 색을 여덟 가지로 바꿉니다.
- **미션:** 장소마다 조건 네 개가 있습니다. 75점부터 합격이고, 100점이면 사진 프레임이 열립니다.
- **결과 페이지:** 처음 옷차림이 제출한 코디로 변신한 뒤 점수와 별, 항목별 평가가 나옵니다.
- **3D 런웨이:** 고른 옷을 입은 3D 모델이 무대를 걷습니다.
- **촬영과 보관:** 코디 사진을 저장하고, 코디북에 최대 12벌을 보관합니다.

기록은 이 브라우저 안에만 저장됩니다. 브라우저나 기기를 바꾸기 전에 **코디북 → 기록 백업**에서 백업 파일을 만들어 두세요.

| 미션 | 필수 조건 |
| --- | --- |
| 성수 쇼룸 오프닝 | 레이어드 상의 |
| 딸기 크림 피크닉 | 가벼운 상의 |
| 노을 속 놀이공원 | 산책용 신발 |
| 롤러 디스코 | 롤러스케이트 |
| 한옥의 봄 | 한복 저고리 |
| 심야의 DJ | 헤드폰 또는 헤드셋 |
| 눈꽃 마을 산책 | 따뜻한 긴팔 |
| 별빛 데뷔 무대 | 화려한 무대 상의 |

## 직접 만들기

Node.js가 필요합니다. 저장소의 맨 위 폴더에서 실행하세요.

```sh
npm install --prefix Dev
node Dev/build.cjs
```

`Lumi Closet.html`이 새로 만들어집니다. 코드는 `Dev`에 있습니다.

| 위치 | 내용 |
| --- | --- |
| `Dev/main.js`, `data.js`, `missions.js` | 화면과 조작, 옷 목록, 채점 |
| `Dev/editorial.js`, `render.js`, `human.js` | 화보 모델과 3D 모델 |
| `Dev/result.js` | 결과 페이지 |
| `Dev/*.py`, `Dev/Figure` | Blender로 3D 옷과 몸을 만드는 코드 |
| `Dev/Mobile` | Android와 iOS용 프로젝트. 설치용 앱은 들어 있지 않습니다. |
| `Dev/Store` | 스토어용 그림과 문구 시안 |

점수 계산은 `node Dev/scoring.cjs`, 결과 페이지는 `node Dev/result-test.cjs`로 검사합니다. 결과 페이지 검사에는 Chrome이 필요합니다.

휴대폰용 프로젝트에 게임을 넣으려면 `npm ci --prefix Dev/Mobile` 다음에 `npm run sync --prefix Dev/Mobile`을 실행합니다.

## 그림, 음악과 저작권

- 화보 모델은 실존 인물이 아닙니다. 모델, 옷, 배경 그림은 OpenAI의 이미지 생성 기능으로 만들었습니다.
- 옷은 특정 브랜드의 디자인이나 상표를 쓰지 않았습니다.
- 배경 음악 〈Soda Satellite〉와 효과음은 코드로 만들었습니다.
- 3D 몸의 바탕은 Blender Studio의 Human Base Meshes 중 Body Female - Realistic(Dan Ulrich, CC0)입니다.
- Three.js, fflate, Fredoka, Pretendard의 라이선스는 [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt)에 있습니다.

이 저장소의 코드와 그림에는 별도의 사용 허가를 붙이지 않았습니다. 다른 곳에 쓰거나 다시 배포하려면 먼저 문의해 주세요.
