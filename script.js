const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const audioStatus = document.getElementById("audio-status");
const resetBtn = document.getElementById("reset-btn");

// ----------------------
// #동작별 음악
// ----------------------
const sounds = {
  top1: new Audio("assets/top-1.mp3"),
  top2: new Audio("assets/top-2.mp3"),
  top3: new Audio("assets/top-3.mp3"),
  top4: new Audio("assets/top-4.mp3"),
  bottom1: new Audio("assets/bottom-1.mp3"),
  bottom2: new Audio("assets/bottom-2.mp3"),
  bottom3: new Audio("assets/bottom-3.mp3"),
  bottom4: new Audio("assets/bottom-4.mp3"),
};

// #동작별 음악 볼륨
// 전체 효과음 볼륨이다.
// 1 = 최대, 0.5 = 절반, 0.2 = 작게
Object.values(sounds).forEach((sound) => {
  sound.preload = "auto";
  sound.volume = 0.25;
});

// #top4 볼륨
// top4만 다른 효과음보다 더 작게 조절한다.
sounds.top4.volume = 0.08;

// ----------------------
// #배경음악
// ----------------------
const backgroundMusic = new Audio("assets/background-music.mp3");
backgroundMusic.preload = "auto";

// #배경음악 볼륨
// 배경음악은 가장 크게 둔다.
backgroundMusic.volume = 1;

backgroundMusic.loop = false;

let backgroundMusicPlaying = false;

backgroundMusic.addEventListener("ended", () => {
  backgroundMusicPlaying = false;
  audioStatus.textContent = "배경음악이 끝났다.";
});

function toggleBackgroundMusic() {
  if (backgroundMusicPlaying) {
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
    backgroundMusicPlaying = false;
    audioStatus.textContent = "배경음악 정지";
    return;
  }

  backgroundMusic.currentTime = 0;
  backgroundMusic
    .play()
    .then(() => {
      backgroundMusicPlaying = true;
      audioStatus.textContent = "배경음악 재생 중";
    })
    .catch(() => {
      audioStatus.textContent =
        "배경음악이 막혔다. 화면을 한 번 클릭한 뒤 다시 시도하면 된다.";
    });
}

// ----------------------
// #구역별 하이라이트 색상/이미지
// ----------------------
// imagePath에 이미지가 있으면 이미지가 먼저 나온다.
// 이미지가 없으면 fallbackColor 색상이 나온다.
const zoneHighlights = {
  top1: {
    fallbackColor: "rgba(255, 230, 0, 0.45)",
    imagePath: "assets/highlight-top-1.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  top2: {
    fallbackColor: "rgba(255, 80, 160, 0.45)",
    imagePath: "assets/highlight-top-2.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  top3: {
    fallbackColor: "rgba(0, 180, 255, 0.45)",
    imagePath: "assets/highlight-top-3.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  top4: {
    fallbackColor: "rgba(120, 255, 120, 0.45)",
    imagePath: "assets/highlight-top-4.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  bottom1: {
    fallbackColor: "rgba(255, 120, 0, 0.45)",
    imagePath: "assets/highlight-bottom-1.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  bottom2: {
    fallbackColor: "rgba(180, 80, 255, 0.45)",
    imagePath: "assets/highlight-bottom-2.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  bottom3: {
    fallbackColor: "rgba(255, 255, 255, 0.45)",
    imagePath: "assets/highlight-bottom-3.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
  bottom4: {
    fallbackColor: "rgba(255, 50, 50, 0.45)",
    imagePath: "assets/highlight-bottom-4.png",
    imageLoaded: false,
    imageFailed: false,
    image: new Image(),
  },
};

// #하이라이트 이미지 투명도
// 1 = 불투명, 0.5 = 반투명
const HIGHLIGHT_IMAGE_OPACITY = 0.85;

Object.entries(zoneHighlights).forEach(([zone, config]) => {
  config.image.onload = () => {
    config.imageLoaded = true;
  };

  config.image.onerror = () => {
    config.imageFailed = true;
  };

  config.image.src = config.imagePath;
});

// ----------------------
// #브라우저 사운드 활성화
// ----------------------
let audioUnlocked = false;

function unlockAudio() {
  if (audioUnlocked) return;

  Object.values(sounds).forEach((sound) => {
    sound.muted = true;
    sound
      .play()
      .then(() => {
        sound.pause();
        sound.currentTime = 0;
        sound.muted = false;
      })
      .catch(() => {
        sound.muted = false;
      });
  });

  backgroundMusic.muted = true;
  backgroundMusic
    .play()
    .then(() => {
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0;
      backgroundMusic.muted = false;
    })
    .catch(() => {
      backgroundMusic.muted = false;
    });

  audioUnlocked = true;
  audioStatus.textContent =
    "사운드 활성화 완료. 손동작으로 배경음악을 켜고 끌 수 있다.";
}

document.addEventListener("click", unlockAudio);
document.addEventListener("touchstart", unlockAudio, { once: true });
document.addEventListener("keydown", unlockAudio, { once: true });

// ----------------------
// #학습된 손동작 모델
// ----------------------
let gestureModel = null;

async function loadGestureModel() {
  try {
    gestureModel = await tf.loadLayersModel("gesture-model.json");
    console.log("Gesture model loaded");
  } catch (error) {
    console.error("Failed to load gesture model:", error);
    audioStatus.textContent =
      "손동작 모델을 불러오지 못했다. gesture-model.json 파일명을 확인해줘.";
  }
}

function normalizeGestureHand(landmarks) {
  const wrist = landmarks[0];
  const middleMcp = landmarks[9];

  const scale =
    Math.sqrt(
      (middleMcp.x - wrist.x) ** 2 +
        (middleMcp.y - wrist.y) ** 2 +
        (middleMcp.z - wrist.z) ** 2
    ) || 1;

  const output = [];

  for (let i = 0; i < 21; i++) {
    output.push((landmarks[i].x - wrist.x) / scale);
    output.push((landmarks[i].y - wrist.y) / scale);
    output.push((landmarks[i].z - wrist.z) / scale);
  }

  return output;
}

function getGestureProbability(rightHand, leftHand) {
  if (!gestureModel || !rightHand || !leftHand) return 0;

  const input = tf.tensor2d([
    [
      ...normalizeGestureHand(rightHand),
      ...normalizeGestureHand(leftHand),
    ],
  ]);

  const probability = gestureModel.predict(input).dataSync()[0];
  input.dispose();

  return probability;
}

loadGestureModel();

// #배경음악 토글 손동작 민감도
// 값이 낮을수록 손동작이 더 쉽게 인식된다.
// 너무 자주 켜지고 꺼지면 0.995로 올리고,
// 잘 인식 안 되면 0.98 정도로 낮추면 된다.
const MUSIC_GESTURE_THRESHOLD = 0.995;
const MUSIC_GESTURE_RESET_THRESHOLD = 0.5;
const MUSIC_TOGGLE_COOLDOWN = 1200;

let musicGestureReady = true;
let lastMusicToggleTime = 0;

function handleMusicGesture(rightHand, leftHand) {
  const probability = getGestureProbability(rightHand, leftHand);
  const now = performance.now();

  if (
    probability > MUSIC_GESTURE_THRESHOLD &&
    musicGestureReady &&
    now - lastMusicToggleTime > MUSIC_TOGGLE_COOLDOWN
  ) {
    toggleBackgroundMusic();
    musicGestureReady = false;
    lastMusicToggleTime = now;
  }

  if (probability < MUSIC_GESTURE_RESET_THRESHOLD) {
    musicGestureReady = true;
  }
}

// ----------------------
// #구역 상태
// ----------------------
const zoneState = {
  top1: { open: false, lastPlayed: 0, activeUntil: 0 },
  top2: { open: false, lastPlayed: 0, activeUntil: 0 },
  top3: { open: false, lastPlayed: 0, activeUntil: 0 },
  top4: { open: false, lastPlayed: 0, activeUntil: 0 },
  bottom1: { open: false, lastPlayed: 0, activeUntil: 0 },
  bottom2: { open: false, lastPlayed: 0, activeUntil: 0 },
  bottom3: { open: false, lastPlayed: 0, activeUntil: 0 },
  bottom4: { open: false, lastPlayed: 0, activeUntil: 0 },
};

// #동작별 음악 반복/쿨타임
// 일반 구역은 손을 폈을 때 한 번만 재생된다.
const PLAY_COOLDOWN = 350;

// #top1 반복 속도
// 숫자가 작을수록 top1 반복이 빨라진다.
const TOP1_REPEAT_INTERVAL = 354;

// #하이라이트 유지 시간
const FLASH_TIME = 180;

resetBtn.addEventListener("click", () => {
  Object.keys(zoneState).forEach((zone) => {
    zoneState[zone].open = false;
    zoneState[zone].lastPlayed = 0;
    zoneState[zone].activeUntil = 0;
  });

  backgroundMusic.pause();
  backgroundMusic.currentTime = 0;
  backgroundMusicPlaying = false;
  musicGestureReady = true;
  lastMusicToggleTime = 0;

  audioStatus.textContent = "Reset 완료. 배경음악과 구역 상태를 초기화했다.";
});

function playZoneSound(zone) {
  const now = performance.now();
  const state = zoneState[zone];

  if (now - state.lastPlayed < PLAY_COOLDOWN) return;

  state.lastPlayed = now;
  state.activeUntil = now + FLASH_TIME;

  const sound = sounds[zone];
  sound.currentTime = 0;

  sound.play().catch(() => {
    audioStatus.textContent =
      "소리가 막혔다. 화면을 한 번 클릭한 뒤 다시 시도하면 된다.";
  });
}

function playTop1RepeatSound() {
  const now = performance.now();
  const state = zoneState.top1;

  if (now - state.lastPlayed < TOP1_REPEAT_INTERVAL) return;

  state.lastPlayed = now;
  state.activeUntil = now + FLASH_TIME;

  const originalSound = sounds.top1;
  const sound = originalSound.cloneNode();
  sound.volume = originalSound.volume;

  sound.play().catch(() => {
    audioStatus.textContent =
      "소리가 막혔다. 화면을 한 번 클릭한 뒤 다시 시도하면 된다.";
  });
}

// ----------------------
// #구역 판정
// ----------------------
function getZone(x, y) {
  const isTop = y < canvas.height / 2;
  const colWidth = canvas.width / 4;
  const col = Math.min(Math.floor(x / colWidth), 3);

  return isTop ? `top${col + 1}` : `bottom${col + 1}`;
}

function getHandCenter(landmarks) {
  const sum = landmarks.reduce(
    (acc, point) => {
      acc.x += point.x;
      acc.y += point.y;
      return acc;
    },
    { x: 0, y: 0 }
  );

  return {
    x: (sum.x / landmarks.length) * canvas.width,
    y: (sum.y / landmarks.length) * canvas.height,
  };
}

// ----------------------
// #손 폈는지 판정
// ----------------------
function isHandOpen(landmarks) {
  const fingerTips = [8, 12, 16, 20];
  const fingerPips = [6, 10, 14, 18];

  let extended = 0;

  for (let i = 0; i < fingerTips.length; i++) {
    if (landmarks[fingerTips[i]].y < landmarks[fingerPips[i]].y) {
      extended++;
    }
  }

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];

  const palmWidth = Math.hypot(
    indexMcp.x - pinkyMcp.x,
    indexMcp.y - pinkyMcp.y
  );

  const thumbDistance = Math.hypot(
    thumbTip.x - wrist.x,
    thumbTip.y - wrist.y
  );

  if (thumbDistance > palmWidth * 0.9) {
    extended++;
  }

  return extended >= 4;
}

// ----------------------
// #가이드 선과 하이라이트
// ----------------------
function drawGuide(now) {
  ctx.save();

  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);

  ctx.beginPath();

  ctx.moveTo(canvas.width / 4, 0);
  ctx.lineTo(canvas.width / 4, canvas.height);

  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);

  ctx.moveTo((canvas.width / 4) * 3, 0);
  ctx.lineTo((canvas.width / 4) * 3, canvas.height);

  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);

  ctx.stroke();
  ctx.setLineDash([]);

  const cellWidth = canvas.width / 4;
  const cellHeight = canvas.height / 2;

  drawZoneFlash("top1", cellWidth * 0, 0, cellWidth, cellHeight, now);
  drawZoneFlash("top2", cellWidth * 1, 0, cellWidth, cellHeight, now);
  drawZoneFlash("top3", cellWidth * 2, 0, cellWidth, cellHeight, now);
  drawZoneFlash("top4", cellWidth * 3, 0, cellWidth, cellHeight, now);

  drawZoneFlash(
    "bottom1",
    cellWidth * 0,
    cellHeight,
    cellWidth,
    cellHeight,
    now
  );
  drawZoneFlash(
    "bottom2",
    cellWidth * 1,
    cellHeight,
    cellWidth,
    cellHeight,
    now
  );
  drawZoneFlash(
    "bottom3",
    cellWidth * 2,
    cellHeight,
    cellWidth,
    cellHeight,
    now
  );
  drawZoneFlash(
    "bottom4",
    cellWidth * 3,
    cellHeight,
    cellWidth,
    cellHeight,
    now
  );

  ctx.restore();
}

function drawZoneFlash(zone, x, y, w, h, now) {
  if (zoneState[zone].activeUntil <= now) return;

  const config = zoneHighlights[zone];

  if (config && config.imageLoaded && !config.imageFailed) {
    ctx.save();
    ctx.globalAlpha = HIGHLIGHT_IMAGE_OPACITY;
    ctx.drawImage(config.image, x, y, w, h);
    ctx.restore();
    return;
  }

  ctx.fillStyle = config ? config.fallbackColor : "rgba(255,255,255,0.45)";
  ctx.fillRect(x, y, w, h);
}

// ----------------------
// #손 스켈레톤
// ----------------------
const HAND_CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [0, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [0, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [5, 9],
  [9, 13],
  [13, 17],
];

function drawHand(landmarks, open) {
  ctx.save();
  ctx.strokeStyle = open ? "#22c55e" : "#ef4444";
  ctx.fillStyle = open ? "#22c55e" : "#ef4444";
  ctx.lineWidth = 3;

  HAND_CONNECTIONS.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(landmarks[a].x * canvas.width, landmarks[a].y * canvas.height);
    ctx.lineTo(landmarks[b].x * canvas.width, landmarks[b].y * canvas.height);
    ctx.stroke();
  });

  landmarks.forEach((point) => {
    ctx.beginPath();
    ctx.arc(
      point.x * canvas.width,
      point.y * canvas.height,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  ctx.restore();
}

function processHand(landmarks, currentlyTouchedZones) {
  if (!landmarks) return;

  const center = getHandCenter(landmarks);
  const zone = getZone(center.x, center.y);
  const open = isHandOpen(landmarks);

  currentlyTouchedZones.add(zone);

  if (zone === "top1") {
    if (open) {
      playTop1RepeatSound();
    }

    zoneState[zone].open = open;
  } else {
    if (open && !zoneState[zone].open) {
      playZoneSound(zone);
    }

    zoneState[zone].open = open;
  }

  drawHand(landmarks, open);

  ctx.save();
  ctx.fillStyle = "white";
  ctx.font = "bold 14px Arial";
  ctx.fillText(open ? "OPEN" : "CLOSED", center.x + 12, center.y - 12);
  ctx.restore();
}

// ----------------------
// #MediaPipe Holistic
// ----------------------
const holistic = new Holistic({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`,
});

holistic.setOptions({
  modelComplexity: 1,
  smoothLandmarks: true,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6,
});

holistic.onResults((results) => {
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;

  const now = performance.now();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(-1, 1);
  ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
  ctx.restore();

  drawGuide(now);

  const currentlyTouchedZones = new Set();

  // #배경음악 제스처 감지
  // 트레이너에서 right, left 순서로 학습했기 때문에 원본 좌표를 사용한다.
  handleMusicGesture(results.rightHandLandmarks, results.leftHandLandmarks);

  // #구역 손동작 감지
  // 화면 표시와 8구역 판정은 셀카처럼 좌우 반전한 좌표를 사용한다.
  const mirroredRight = mirrorLandmarks(results.rightHandLandmarks);
  const mirroredLeft = mirrorLandmarks(results.leftHandLandmarks);

  processHand(mirroredRight, currentlyTouchedZones);
  processHand(mirroredLeft, currentlyTouchedZones);

  Object.keys(zoneState).forEach((zone) => {
    if (!currentlyTouchedZones.has(zone)) {
      zoneState[zone].open = false;
    }
  });
});

function mirrorLandmarks(landmarks) {
  if (!landmarks) return null;

  return landmarks.map((point) => ({
    x: 1 - point.x,
    y: point.y,
    z: point.z,
  }));
}

const camera = new Camera(video, {
  width: 640,
  height: 480,
  onFrame: async () => {
    await holistic.send({ image: video });
  },
});

camera.start();