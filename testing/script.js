chicken = document.getElementById("chicken");

let counter = 0;

let boxX = 0;
let boxY = 0;
let FRAME_WIDTH = 435;
let FRAME_HEIGHT = 319;
let COLS = 6;
let ROWS = 6;

// Animation speed (frames per second)
const ANIM_FPS = 60;
const FRAME_DURATION = 1000 / ANIM_FPS;

let currentFrame = 0;
let totalFrames = COLS * ROWS;
let lastTime = 0;

render();

function render() {
  //   animate();
  requestAnimationFrame(animate);
}

function animate(time) {
  if (!lastTime) {
    lastTime = time;
  }
  const delta = time - lastTime;

  if (delta >= FRAME_DURATION) {
    currentFrame = (currentFrame + 1) % totalFrames;
    const col = currentFrame % COLS;
    const row = Math.floor(currentFrame / COLS);
    chicken.style.backgroundPosition = `-${col * FRAME_WIDTH}px -${
      row * FRAME_HEIGHT
    }px`;
    lastTime = time;
  }
  //   if (boxX > 5) {
  //     boxX = 0;
  //     boxY += 1;
  //   }
  //   if (boxY > 5) {
  //     boxX = 0;
  //     boxY = 0;
  //   }
  //   let shright = boxX * width * -1;
  //   let shdown = boxY * height * -1;
  //   console.log(shright);
  //   console.log(shdown);
  //   chicken.style.backgroundPosition = `${shright}px ${shdown}px`;
  //   boxX += 1;
  //   boxY += 1;
  requestAnimationFrame(animate);
}

// 319
// 435
