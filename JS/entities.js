import C from "./constants.js";

let playerX = C.gameWidth / 2 - C.playerSize / 2;
let playerY = C.gameHeight - C.playerSize - 20;
let isMovingLeft = false;
let isMovingRight = false;

// Shooting control
const shootCooldown = 300;
let lastShotTime = 0;
let spaceKeyHeld = false;

// Game state
let bullets = [];
let enemyBullets = [];
let enemies = [];
let enemyDirection = 1;
let enemyFormationReached = false;
let enemyShootTimers = [];
let enemyDisplacement = 70;

let score = 0;
let lives = 5;
let wave = 1;

// Shooting timing
let shootingDelay = C.baseShootingDelay;
let lastShootingWindowStart = 0;

function initializeEnemies() {
  enemies = [];
  enemyFormationReached = false;
  enemyShootTimers = [];

  shootingDelay = C.baseShootingDelay / (1 + (wave - 1) * 0.3);

  const totalWidth =
    C.enemyCols * C.enemyWidth + (C.enemyCols - 1) * C.enemySpacing;
  const startX = (C.gameWidth - totalWidth) / 2;

  for (let row = 0; row < C.enemyRows; row++) {
    for (let col = 0; col < C.enemyCols; col++) {
      let element = document.createElement("div");
      element.className = "enemy";
      enemies.push({
        elem: element,
        x: startX + col * (C.enemyWidth + C.enemySpacing),
        y:
          C.enemyStartY +
          enemyDisplacement +
          row * (C.enemyHeight + C.enemySpacing),
        targetY:
          C.enemyTargetY +
          enemyDisplacement +
          row * (C.enemyHeight + C.enemySpacing),
      });
      enemyShootTimers.push(Date.now() + Math.random() * shootingDelay);
    }
  }
  lastShootingWindowStart = Date.now();
}

function resetGame() {
  // Reset player position
  playerX = C.gameWidth / 2 - C.playerSize / 2;
  playerY = C.gameHeight - C.playerSize - 20;
  isMovingLeft = false;
  isMovingRight = false;

  // Reset shooting state
  lastShotTime = 0;
  spaceKeyHeld = false;

  // Clear all bullets and enemies
  bullets = [];
  enemyBullets = [];
  enemies = [];
  enemyDirection = 1;
  enemyFormationReached = false;
  enemyShootTimers = [];

  // Reset game stats
  score = 0;
  lives = 5;
  wave = 1;

  // Reset shooting timing
  shootingDelay = C.baseShootingDelay;
  lastShootingWindowStart = 0;
}

function movePlayer() {
  if (isMovingLeft && playerX > 0) playerX -= C.playerSpeed;
  if (isMovingRight && playerX < C.gameWidth - C.playerSize)
    playerX += C.playerSpeed;
}

function shoot() {
  const now = Date.now();
  if (now - lastShotTime >= shootCooldown) {
    let bul = document.createElement("div");
    bul.className = "bullet";
    bullets.push({
      elem: bul,
      x: playerX + C.playerSize / 2 - C.bulletSize / 2,
      y: playerY - C.bulletSize,
    });
    lastShotTime = now;
  }
}

function moveBullets() {
  bullets = bullets.filter((b) => {
    const onScreen = b.y > 0;
    if (!onScreen && b.elem && b.elem.parentNode) {
      b.elem.parentNode.removeChild(b.elem);
    }
    return onScreen;
  });
  bullets.forEach((b) => (b.y -= C.bulletSpeed));
}

function moveEnemies() {
  if (!enemyFormationReached) {
    let allReached = true;
    enemies.forEach((e) => {
      if (e.y < e.targetY) {
        e.y += 1;
        allReached = false;
      }
    });
    if (allReached) {
      enemyFormationReached = true;
      const now = Date.now();
      enemyShootTimers = enemies.map(() => now + Math.random() * shootingDelay);
      lastShootingWindowStart = now;
    }
  } else {
    let hitEdge = false;
    enemies.forEach((e) => {
      e.x += enemyDirection * C.enemyHorizontalSpeed;
      if (e.x <= 0 || e.x >= C.gameWidth - C.enemyWidth) hitEdge = true;
    });
    if (hitEdge) {
      enemyDirection *= -1;
      enemies.forEach((e) => (e.x += enemyDirection * C.enemyHorizontalSpeed));
    }
  }
  enemies = enemies.filter((e, idx) => {
    const onScreen = e.y < C.gameHeight + 100;
    if (!onScreen && e.elem && e.elem.parentNode) {
      e.elem.parentNode.removeChild(e.elem);
      enemyShootTimers.splice(idx, 1);
    }
    return onScreen;
  });
}

function enemyShoot() {
  if (!enemyFormationReached) return;
  const now = Date.now();
  const sinceWindow = now - lastShootingWindowStart;
  if (sinceWindow < C.shootingWindowDuration) {
    enemies.forEach((enemy, idx) => {
      if (now >= enemyShootTimers[idx]) {
        let ebul = document.createElement("div");
        ebul.className = "bullet";
        enemyBullets.push({
          elem: ebul,
          x: enemy.x + C.enemyWidth / 2 - C.bulletSize / 2,
          y: enemy.y + C.enemyHeight,
        });
        enemyShootTimers[idx] = now + shootingDelay + Math.random() * 1000;
      }
    });
  } else {
    lastShootingWindowStart = now;
    enemyShootTimers = enemies.map(() => now + Math.random() * shootingDelay);
  }
}

function moveEnemyBullets() {
  enemyBullets = enemyBullets.filter((b) => {
    const onScreen = b.y < C.gameHeight;
    if (!onScreen && b.elem && b.elem.parentNode) {
      b.elem.parentNode.removeChild(b.elem);
    }
    return onScreen;
  });
  enemyBullets.forEach((b) => (b.y += C.enemyBulletSpeed));
}

function checkCollisions(onWaveCleared, onGameOver) {
  // player bullets -> enemies (use reverse loop for safe removal)
  for (let bi = bullets.length - 1; bi >= 0; bi--) {
    const bullet = bullets[bi];
    for (let ei = enemies.length - 1; ei >= 0; ei--) {
      const enemy = enemies[ei];
      if (
        bullet.x < enemy.x + C.enemyWidth &&
        bullet.x + C.bulletSize > enemy.x &&
        bullet.y < enemy.y + C.enemyHeight &&
        bullet.y + C.bulletSize > enemy.y
      ) {
        // Remove DOM elements
        if (bullet.elem && bullet.elem.parentNode) {
          bullet.elem.parentNode.removeChild(bullet.elem);
        }
        if (enemy.elem && enemy.elem.parentNode) {
          enemy.elem.parentNode.removeChild(enemy.elem);
        }

        bullets.splice(bi, 1);
        enemies.splice(ei, 1);
        enemyShootTimers.splice(ei, 1);
        score++;

        if (enemies.length === 0) {
          wave++;
          initializeEnemies();
          if (typeof onWaveCleared === "function") onWaveCleared();
        }
        break; // Bullet destroyed, exit inner loop
      }
    }
  }

  // enemy bullets -> player (reverse loop)
  for (let bi = enemyBullets.length - 1; bi >= 0; bi--) {
    const b = enemyBullets[bi];
    if (
      b.x < playerX + C.playerSize &&
      b.x + C.bulletSize > playerX &&
      b.y < playerY + C.playerSize &&
      b.y + C.bulletSize > playerY
    ) {
      // Remove DOM element
      if (b.elem && b.elem.parentNode) {
        b.elem.parentNode.removeChild(b.elem);
      }

      enemyBullets.splice(bi, 1);
      lives--;
      if (lives <= 0) {
        if (typeof onGameOver === "function") onGameOver();
      }
    }
  }

  // player <-> enemy collisions (reverse loop)
  for (let ei = enemies.length - 1; ei >= 0; ei--) {
    const enemy = enemies[ei];
    if (
      playerX + C.playerSize > enemy.x &&
      playerX < enemy.x + C.enemyWidth &&
      playerY < enemy.y + C.enemyHeight &&
      playerY + C.playerSize > enemy.y
    ) {
      // Remove DOM element
      if (enemy.elem && enemy.elem.parentNode) {
        enemy.elem.parentNode.removeChild(enemy.elem);
      }

      enemies.splice(ei, 1);
      enemyShootTimers.splice(ei, 1);
      lives--;
      if (lives <= 0) {
        if (typeof onGameOver === "function") onGameOver();
      }
    }
  }
}

const Entities = {
  // state getter
  get state() {
    return {
      playerX,
      playerY,
      bullets,
      enemies,
      enemyBullets,
      score,
      lives,
      wave,
    };
  },
  // controls
  setLeft: (v) => (isMovingLeft = v),
  setRight: (v) => (isMovingRight = v),
  setSpaceHeld: (v) => (spaceKeyHeld = v),
  shoot,
  // lifecycle
  initializeEnemies,
  resetGame,
  movePlayer,
  moveBullets,
  moveEnemies,
  enemyShoot,
  moveEnemyBullets,
  checkCollisions,
  // allow main to manipulate some values if needed
  _internal: {
    setPlayerPos: (x, y) => {
      playerX = x;
      playerY = y;
    },
    getPlayerPos: () => ({ playerX, playerY }),
  },
};

export default Entities;
