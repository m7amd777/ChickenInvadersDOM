import C from "./constants.js";

const gameScreen = document.getElementById("game-screen");
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");

// Sprite animation state (runs independently at a target FPS)
let spriteIndex = 0;
let spriteRafId = null;
let spriteAccumulator = 0;
let spriteLastTs = 0;
const SPRITE_FPS = 30;
const SPRITE_INTERVAL = 1000 / SPRITE_FPS;
const TOTAL_SPRITE_FRAMES = C.sprite_boxes * C.sprite_boxes;

function spriteTick(ts) {
  if (!spriteLastTs) spriteLastTs = ts;
  const dt = ts - spriteLastTs;
  spriteLastTs = ts;

  spriteAccumulator += dt;
  while (spriteAccumulator >= SPRITE_INTERVAL) {
    spriteIndex = (spriteIndex + 1) % TOTAL_SPRITE_FRAMES;
    spriteAccumulator -= SPRITE_INTERVAL;
  }

  spriteRafId = requestAnimationFrame(spriteTick);
}

function startSpriteAnimation() {
  stopSpriteAnimation();
  spriteAccumulator = 0;
  spriteLastTs = 0;
  spriteRafId = requestAnimationFrame(spriteTick);
}

function stopSpriteAnimation() {
  if (spriteRafId != null) {
    cancelAnimationFrame(spriteRafId);
    spriteRafId = null;
  }
  spriteAccumulator = 0;
  spriteLastTs = 0;
}

function clearScreenKeepPlayer() {
  const player = document.getElementById("player");
  gameScreen.innerHTML = "";
  if (player) gameScreen.appendChild(player);
}

function clearScreen() {
  gameScreen.innerHTML = "";
}

// function createRandomStar() {
//   const star = document.createElement("div");
//   star.className = "star-layer";
//   star.style.left = Math.random() * 100 + "%";
//   star.style.animationDuration = Math.random() * 3 + 2 + "s";
//   gameScreen.appendChild(star);
// }

function renderPlayer(playerX, playerY) {
  let player = document.getElementById("player");
  if (!player) {
    player = document.createElement("div");
    player.id = "player";
    gameScreen.appendChild(player);
  }
  player.style.left = playerX + "px";
  player.style.top = playerY + "px";
}

function renderBullets(bullets) {
  bullets.forEach((b) => {
    const e = document.createElement("div");
    e.className = "bullet";
    e.style.left = b.x + "px";
    e.style.top = b.y + "px";
    gameScreen.appendChild(e);
  });
}

function renderEnemyBullets(enemyBullets) {
  enemyBullets.forEach((b) => {
    const e = document.createElement("div");
    e.className = "bullet";
    e.style.left = b.x + "px";
    e.style.top = b.y + "px";
    e.style.background = "#fff";
    e.style.boxShadow = "0 0 6px rgba(255,0,85,0.9)";
    gameScreen.appendChild(e);
  });
}

function renderEnemies(enemies) {
  // compute current sprite frame from internal timer
  const col = spriteIndex % C.sprite_boxes;
  const row = Math.floor(spriteIndex / C.sprite_boxes);
  const pos = `-${col * C.sprite_width * C.sprite_scale}px -${
    row * C.sprite_height * C.sprite_scale
  }px`;
  enemies.forEach((enemy) => {
    // const el = document.createElement("div");
    // el.className = "enemy";
    enemy.elem.style.left = enemy.x + "px";
    enemy.elem.style.top = enemy.y + "px";
    enemy.elem.style.backgroundPosition = pos;
    if(!enemy.elem.parentNode) {
      gameScreen.appendChild(enemy.elem);
    }
  });
}

function renderHUD(score, lives, wave, timerText, fps) {
  if (scoreElement) scoreElement.textContent = "Score: " + score;
  if (livesElement) livesElement.textContent = "Lives: " + lives;
  const waveEl = document.getElementById("wave");
  if (waveEl) waveEl.textContent = "Wave: " + wave;
  const timerEl = document.getElementById("timer");
  if (timerEl) timerEl.textContent = timerText;
  const fpsEl = document.getElementById("fps");
  if (fpsEl) fpsEl.textContent = "FPS: " + fps;
}

export {
  clearScreenKeepPlayer,
  clearScreen,
  renderPlayer,
  renderBullets,
  renderEnemyBullets,
  renderEnemies,
  renderHUD,
  startSpriteAnimation,
  stopSpriteAnimation,
  // createRandomStar,
};
