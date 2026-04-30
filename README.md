# 예고 준비하는 중3 - Hand Gesture Sound Pad

웹캠 기반 손동작 사운드 패드 프로젝트이다.

최근 릴스/숏폼에서 유행하는 **“예고 준비하는 중3”** 밈과 **한로로 - 0+0 강남스타일 리믹스**를 참고하여 만들었다.

참고 영상: https://www.youtube.com/watch?v=9DeJJIJ_S2Y

이 프로젝트는 카메라 화면을 8개의 구역으로 나누고, 사용자가 손을 펴는 위치에 따라 각기 다른 소리가 재생되도록 만든 웹앱이다. 또한 별도로 학습한 특정 양손 제스처를 인식하면 전체 배경음악이 켜지고, 같은 제스처를 한 번 더 하면 배경음악이 꺼진다.

## 프로젝트 개요

이 프로젝트는 버튼을 누르는 대신, 웹캠 앞에서 손동작을 통해 소리를 연주하는 방식으로 동작한다.

주요 기능은 다음과 같다.

- 카메라 화면을 8개 구역으로 분할
- 각 구역에서 손을 펴면 해당 구역의 효과음 재생
- `top1` 구역은 손을 펴고 있는 동안 효과음 반복 재생
- 나머지 7개 구역은 손을 폈을 때 1회 재생
- 학습된 양손 제스처를 인식하면 배경음악 재생
- 같은 양손 제스처를 다시 인식하면 배경음악 정지
- 각 구역별 색상 하이라이트 또는 이미지 하이라이트 지원

## 참고 콘셉트

이 프로젝트는 숏폼 영상에서 손동작, 표정, 리듬, 효과음이 빠르게 결합되는 형식을 웹 인터랙션으로 구현해본 것이다.

특히 “예고 준비하는 중3” 밈에서 느껴지는 과장된 리액션, 리듬감 있는 손동작, 짧은 사운드 반복을 웹캠 기반 인터랙션으로 재현하는 것을 목표로 했다.

## 중요 안내

- Chrome 브라우저 사용을 권장한다.
- 웹캠이 필요하다.
- `index.html`을 직접 열면 카메라나 모델 로딩이 제대로 작동하지 않을 수 있다.
- 로컬 서버를 실행해서 접속하는 것을 권장한다.
- 효과음과 배경음악 파일은 직접 `assets/` 폴더에 넣어야 한다.
- 학습된 손동작 모델 파일은 직접 생성하거나 프로젝트 루트에 추가해야 한다.

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 메인 앱 화면 |
| `script.js` | 손 추적, 8구역 판정, 효과음 재생, 배경음악 제스처 토글 로직 |
| `styles.css` | 메인 화면 스타일 |
| `trainer.html` | 손동작 학습용 페이지 |
| `trainer.js` | 손 랜드마크 수집 및 TensorFlow.js 모델 학습 로직 |
| `trainer.css` | 학습 페이지 스타일 |
| `assets/` | 효과음, 배경음악, 하이라이트 이미지 폴더 |
| `gesture-model.json` | 학습 후 생성되는 TensorFlow.js 모델 파일 |
| `gesture-model.weights.bin` | 학습 후 생성되는 모델 가중치 파일 |
| `gesture-data.json` | 선택적으로 저장할 수 있는 학습 데이터 파일 |

## 작동 방식

1. **MediaPipe Holistic**이 웹캠을 통해 양손 랜드마크를 추적한다.
2. 화면을 상단 4개, 하단 4개로 나누어 총 8개 구역으로 분할한다.
3. 손이 특정 구역 안에 있고, 손이 펴진 상태로 감지되면 해당 구역의 효과음이 재생된다.
4. `top1` 구역은 손을 계속 펴고 있으면 일정 간격으로 반복 재생된다.
5. TensorFlow.js로 학습한 양손 제스처 모델이 특정 손동작을 인식한다.
6. 해당 손동작이 감지되면 배경음악이 재생된다.
7. 같은 손동작을 다시 하면 배경음악이 정지된다.

## 구역 구조

```text
┌──────┬──────┬──────┬──────┐
│ top1 │ top2 │ top3 │ top4 │
├──────┼──────┼──────┼──────┤
│ bot1 │ bot2 │ bot3 │ bot4 │
└──────┴──────┴──────┴──────┘
```

## 필요한 오디오 파일

아래 파일을 `assets/` 폴더에 넣어야 한다.

```text
assets/top-1.mp3
assets/top-2.mp3
assets/top-3.mp3
assets/top-4.mp3
assets/bottom-1.mp3
assets/bottom-2.mp3
assets/bottom-3.mp3
assets/bottom-4.mp3
assets/background-music.mp3
```

예시 구성은 다음과 같이 사용할 수 있다.

- `top-1.mp3`: 반복되는 짧은 추임새
- `top-2.mp3`: 보컬 찹 또는 리액션 사운드
- `top-3.mp3`: 짧은 리믹스 사운드
- `top-4.mp3`: 강조 효과음
- `bottom-1.mp3` ~ `bottom-4.mp3`: 추가 리듬/보컬/효과음
- `background-music.mp3`: 전체 배경음악

## 선택 하이라이트 이미지

각 구역이 활성화될 때 색상 대신 이미지를 띄울 수 있다.

아래 파일을 `assets/` 폴더에 넣으면 된다.

```text
assets/highlight-top-1.png
assets/highlight-top-2.png
assets/highlight-top-3.png
assets/highlight-top-4.png
assets/highlight-bottom-1.png
assets/highlight-bottom-2.png
assets/highlight-bottom-3.png
assets/highlight-bottom-4.png
```

이미지 파일이 없으면 `script.js`에 지정된 기본 색상 하이라이트가 대신 표시된다.

## 실행 방법

### 1. 로컬 서버 실행

Node.js가 설치되어 있어야 한다.

프로젝트 폴더에서 아래 명령어를 실행한다.

```bash
npx serve -p 3000
```

그 다음 브라우저에서 접속한다.

```text
http://localhost:3000
```

또는:

```text
http://localhost:3000/index.html
```

## 손동작 모델 학습 방법

### 1. 학습 페이지 접속

```text
http://localhost:3000/trainer.html
```

### 2. 특정 손동작 샘플 녹화

배경음악을 켜고 끌 때 사용할 양손 제스처를 정한 뒤, 해당 손동작을 여러 번 녹화한다.

### 3. 일반 손동작 샘플 녹화

손을 내리거나, 일반적인 손동작을 하거나, 다른 포즈를 취한 상태도 함께 녹화한다.  
이 데이터는 모델이 특정 제스처와 일반 동작을 구분하는 데 사용된다.

### 4. 모델 학습 및 저장

학습을 완료하면 아래 두 파일이 생성된다.

```text
gesture-model.json
gesture-model.weights.bin
```

이 두 파일을 프로젝트 루트 폴더에 둔다.

```text
project-root/
├── index.html
├── script.js
├── styles.css
├── gesture-model.json
├── gesture-model.weights.bin
└── assets/
```

## 메인 앱 사용 방법

1. `http://localhost:3000`으로 접속한다.
2. 카메라 권한을 허용한다.
3. 화면을 한 번 클릭해서 오디오를 활성화한다.
4. 손을 각 구역 안에서 펴면 효과음이 재생된다.
5. `top1` 구역에서는 손을 펴고 있는 동안 소리가 반복된다.
6. 학습한 양손 제스처를 하면 배경음악이 켜진다.
7. 같은 제스처를 다시 하면 배경음악이 꺼진다.

## 커스터마이징

대부분의 설정은 `script.js`에서 바꿀 수 있다.

### 동작별 효과음 볼륨

```js
Object.values(sounds).forEach((sound) => {
  sound.preload = "auto";
  sound.volume = 0.25;
});
```

### top4 볼륨

`top4`만 더 작게 조절할 수 있다.

```js
sounds.top4.volume = 0.08;
```

### 배경음악 볼륨

```js
backgroundMusic.volume = 1;
```

### top1 반복 속도

값이 작을수록 더 빠르게 반복된다.

```js
const TOP1_REPEAT_INTERVAL = 354;
```

예시:

```js
const TOP1_REPEAT_INTERVAL = 250;
```

### 배경음악 제스처 민감도

값이 낮을수록 제스처가 더 쉽게 인식된다.

```js
const MUSIC_GESTURE_THRESHOLD = 0.995;
```

제스처가 잘 인식되지 않으면 다음처럼 낮출 수 있다.

```js
const MUSIC_GESTURE_THRESHOLD = 0.98;
```

반대로 너무 자주 켜지고 꺼지면 값을 높이면 된다.

```js
const MUSIC_GESTURE_THRESHOLD = 0.999;
```

### 하이라이트 색상

각 구역의 색상은 `fallbackColor`에서 바꿀 수 있다.

```js
fallbackColor: "rgba(255, 230, 0, 0.45)"
```

마지막 숫자는 투명도이다.

```text
0.2 = 약하게
0.45 = 적당하게
0.8 = 강하게
```

### 하이라이트 이미지

각 구역별 이미지 경로는 `imagePath`에서 바꿀 수 있다.

```js
imagePath: "assets/highlight-top-1.png"
```

이미지 파일이 존재하면 이미지가 표시되고, 없으면 기본 색상이 표시된다.

## 사용 기술

- HTML
- CSS
- JavaScript
- TensorFlow.js
- MediaPipe Holistic
- MediaPipe Camera Utils

모든 라이브러리는 CDN으로 불러오며, 별도의 빌드 과정은 필요하지 않다.

## 참고 및 크레딧

이 프로젝트는 웹캠 기반 손동작 학습 프로젝트인 **Naruto Shadow Clone**의 제스처 학습 구조를 참고하였다.

기존 분신술 효과는 제거하고, 학습된 손동작 인식 로직만 가져와 배경음악 ON/OFF 기능으로 재구성하였다.  
메인 인터랙션은 “예고 준비하는 중3” 밈과 **한로로 - 0+0 강남스타일 리믹스**의 숏폼 감성을 바탕으로 8구역 사운드 패드 형태로 새롭게 구성하였다.

참고 영상: https://www.youtube.com/watch?v=9DeJJIJ_S2Y

## 주의사항

이 프로젝트는 창작 실험용 웹 인터랙션 프로젝트이다.

손동작 인식 정확도는 다음 요소에 영향을 받을 수 있다.

- 조명
- 웹캠 화질
- 손이 화면에 보이는 정도
- 학습 데이터 수
- 부정 샘플의 다양성
- 손동작의 일관성

더 안정적인 인식을 원한다면 `trainer.html`에서 더 많은 샘플을 수집하고 다시 학습하는 것을 권장한다.
