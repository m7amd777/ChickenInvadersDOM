const gameScreen = document.getElementById("game-screen");
let chickenEls = null; // will hold NodeList of created chicken elements

let counter = 0;

let boxX = 0;
let boxY = 0;
let FRAME_WIDTH = 435;
let FRAME_HEIGHT = 319;
let e_width = 87;
let e_height = 63.8;
let e_space = 10;
let COLS = 6;
let ROWS = 6;
let chickens = [];

// Animation speed (frames per second)
const ANIM_FPS = 30;
const FRAME_DURATION = 1000 / ANIM_FPS;

let currentFrame = 0;
let totalFrames = COLS * ROWS;
let lastTime = 0;
const SPRITESCALE = 0.2;

setChicken();
console.log(chickens);
drawChicken(chickens);
// collect created chicken elements and start animation
chickenEls = document.querySelectorAll(".chicken");
requestAnimationFrame(animate);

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
    const pos = `-${col * FRAME_WIDTH * SPRITESCALE}px -${
      row * FRAME_HEIGHT * SPRITESCALE
    }px`;
    // apply the same background position to all chicken elements
    if (chickenEls) {
      chickenEls.forEach((el) => (el.style.backgroundPosition = pos));
    }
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

// make a function that sets coordinates for the chicken and push them

function setChicken() {
  for (let i = 0; i < 6; i++) {
    chickens.push({
      x: i * (e_width + e_space),
      y: 0,
    });
  }
}

function drawChicken(chickens) {
  chickens.forEach((val) => {
    let chickenel = document.createElement("div");
    chickenel.className = "chicken";
    // set px units so absolute positioning works
    chickenel.style.left = val.x + "px";
    chickenel.style.top = val.y + "px";
    gameScreen.appendChild(chickenel);
  });
}

// make a render function that takes the chicken and call animate function
//  the same calculation happens for all
//  so u will calculate then apply to giant masses
