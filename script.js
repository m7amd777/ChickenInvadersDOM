const gameWidth = 600;
const gameHeight = 400;
const playerSize = 60;
const bulletSize = 10;
const enemySize = 40;

const playerSpeed = 5;
let playerX = gameWidth / 2 - playerSize / 2;
let playerY = gameHeight - playerSize - 20;
let isMovingLeft = false;
let isMovingRight = false;

// Shooting delay variables
const shootCooldown = 300; // milliseconds between shots
let lastShotTime = 0;
let spaceKeyHeld = false;

// Enemy grid configuration
const enemyRows = 4;
const enemyCols = 4;
const enemySpacing = 20;
const enemyStartY = -200; // Start above screen
const enemyTargetY = 50; // Stop position
let enemies = [];
let enemyDirection = 1; // 1 for right, -1 for left
const enemyHorizontalSpeed = 1.5;
let enemyFormationReached = false;

// Enemy shooting variables
let enemyBullets = [];
const enemyBulletSpeed = 4;
const shootingWindowDuration = 5000; // 5 seconds in milliseconds
let baseShootingDelay = 2000; // Base delay between shots for each enemy (2 seconds)
let shootingDelay = baseShootingDelay;
let lastShootingWindowStart = 0;
let enemyShootTimers = []; // Track when each enemy should shoot next

const bulletSpeed = 10;
let bullets = [];

let score = 0;
let lives = 3;
let paused = false;
let wave = 1;

// Timer variables
const gameDuration = 180; // 3 minutes in seconds
let timeRemaining = gameDuration;
let timerInterval;
let lastTimerUpdate = Date.now();

// FPS counter variables
let fps = 0;
let frameCount = 0;
let lastFpsUpdate = Date.now();

// Game loop tracking
let lastFrameTime = Date.now();
let animationFrameId;

const gameScreen = document.getElementById("game-screen");
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");

// Create additional HUD elements
const waveElement = document.createElement("p");
waveElement.id = "wave";
waveElement.style.position = "absolute";
waveElement.style.top = "20px";
waveElement.style.left = "50%";
waveElement.style.transform = "translateX(-50%)";
waveElement.style.fontSize = "18px";
waveElement.style.color = "#000";
waveElement.textContent = "Wave: 1";
document.body.appendChild(waveElement);

const timerElement = document.createElement("p");
timerElement.id = "timer";
timerElement.style.position = "absolute";
timerElement.style.top = "50px";
timerElement.style.left = "50%";
timerElement.style.transform = "translateX(-50%)";
timerElement.style.fontSize = "20px";
timerElement.style.color = "#ff6600";
timerElement.style.fontWeight = "bold";
timerElement.textContent = "Time: 3:00";
document.body.appendChild(timerElement);

const fpsElement = document.createElement("p");
fpsElement.id = "fps";
fpsElement.style.position = "absolute";
fpsElement.style.bottom = "20px";
fpsElement.style.right = "20px";
fpsElement.style.fontSize = "14px";
fpsElement.style.color = "#0066ff";
fpsElement.textContent = "FPS: 0";
document.body.appendChild(fpsElement);

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);

// Initialize enemy formation
initializeEnemies();

// Start game loop with requestAnimationFrame
gameLoop();

function gameLoop() {
  updateGame();
  animationFrameId = requestAnimationFrame(gameLoop);
}

function updateTimer() {
  const currentTime = Date.now();
  // Update timer every second
  if (currentTime - lastTimerUpdate >= 1000) {
    if (!paused) {
      timeRemaining--;
      if (timeRemaining <= 0) {
        endGame();
      }
    }
    lastTimerUpdate = currentTime;
  }
}

function initializeEnemies() {
  enemies = [];
  enemyFormationReached = false;
  enemyShootTimers = [];
  
  // Decrease shooting delay each wave (faster shooting)
  shootingDelay = baseShootingDelay / (1 + (wave - 1) * 0.3);
  
  const totalWidth = (enemyCols * enemySize) + ((enemyCols - 1) * enemySpacing);
  const startX = (gameWidth - totalWidth) / 2;

  for (let row = 0; row < enemyRows; row++) {
    for (let col = 0; col < enemyCols; col++) {
      enemies.push({
        x: startX + col * (enemySize + enemySpacing),
        y: enemyStartY + row * (enemySize + enemySpacing),
        targetY: enemyTargetY + row * (enemySize + enemySpacing)
      });
      // Initialize shoot timer for each enemy with random delay
      enemyShootTimers.push(Date.now() + Math.random() * shootingDelay);
    }
  }
  
  // Start new shooting window
  lastShootingWindowStart = Date.now();
}

function handleKeyDown(event) {
  if (event.code === "ArrowLeft") {
    isMovingLeft = true;
  } else if (event.code === "ArrowRight") {
    isMovingRight = true;
  } else if (event.code === "Space") {
    if (!spaceKeyHeld) {
      shoot();
      spaceKeyHeld = true;
    }
  } else if (event.code === "Escape") {
    menu();
  }
}

function menu() {
  if (!paused) {
    paused = true;
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  } else if (paused) {
    paused = false;
    lastTimerUpdate = Date.now(); // Reset timer tracking
    lastFpsUpdate = Date.now(); // Reset FPS tracking
    gameLoop();
  }
}

function handleKeyUp(event) {
  if (event.code === "ArrowLeft") {
    isMovingLeft = false;
  } else if (event.code === "ArrowRight") {
    isMovingRight = false;
  } else if (event.code === "Space") {
    spaceKeyHeld = false;
  }
}

function updateGame() {
  // Calculate FPS with more accuracy
  frameCount++;
  const currentTime = Date.now();
  if (currentTime - lastFpsUpdate >= 1000) {
    fps = Math.round(frameCount / ((currentTime - lastFpsUpdate) / 1000));
    frameCount = 0;
    lastFpsUpdate = currentTime;
  }

  // Update timer
  updateTimer();

  clearScreen();
  movePlayer();
  moveBullets();
  moveEnemies();
  enemyShoot();
  moveEnemyBullets();
  checkCollisions();
  renderPlayer();
  renderBullets();
  renderEnemyBullets();
  renderEnemies();
  renderHUD();
}

function clearScreen() {
  // Keep player element, remove everything else
  const player = document.getElementById("player");
  gameScreen.innerHTML = '';
  if (player) {
    gameScreen.appendChild(player);
  }
}

function movePlayer() {
  if (isMovingLeft && playerX > 0) {
    playerX -= playerSpeed;
  }
  if (isMovingRight && playerX < gameWidth - playerSize) {
    playerX += playerSpeed;
  }
}

function shoot() {
  const currentTime = Date.now();
  if (currentTime - lastShotTime >= shootCooldown) {
    const bullet = {
      x: playerX + playerSize / 2 - bulletSize / 2,
      y: playerY - bulletSize,
    };
    bullets.push(bullet);
    lastShotTime = currentTime;
  }
}

function moveBullets() {
  bullets = bullets.filter((bullet) => bullet.y > 0);
  bullets.forEach((bullet) => (bullet.y -= bulletSpeed));
}

function moveEnemies() {
  if (!enemyFormationReached) {
    // Move enemies down to formation position
    let allReached = true;
    enemies.forEach((enemy) => {
      if (enemy.y < enemy.targetY) {
        enemy.y += 1;
        allReached = false;
      }
    });
    if (allReached) {
      enemyFormationReached = true;
    }
  } else {
    // Move enemies left and right
    let hitEdge = false;
    
    enemies.forEach((enemy) => {
      enemy.x += enemyDirection * enemyHorizontalSpeed;
      
      // Check if any enemy hit the edge
      if (enemy.x <= 0 || enemy.x >= gameWidth - enemySize) {
        hitEdge = true;
      }
    });

    // Reverse direction if hit edge
    if (hitEdge) {
      enemyDirection *= -1;
      // Move back from edge
      enemies.forEach((enemy) => {
        enemy.x += enemyDirection * enemyHorizontalSpeed;
      });
    }
  }

  // Remove enemies that somehow got too far down
  enemies = enemies.filter((enemy) => enemy.y < gameHeight + 100);
}

function enemyShoot() {
  // Only shoot if formation is reached
  if (!enemyFormationReached) return;
  
  const currentTime = Date.now();
  const timeSinceWindowStart = currentTime - lastShootingWindowStart;
  
  // Check if we're within the 5-second shooting window
  if (timeSinceWindowStart < shootingWindowDuration) {
    // Each enemy shoots based on their individual timer
    enemies.forEach((enemy, index) => {
      if (currentTime >= enemyShootTimers[index]) {
        const bullet = {
          x: enemy.x + enemySize / 2 - bulletSize / 2,
          y: enemy.y + enemySize,
        };
        enemyBullets.push(bullet);
        
        // Set next shoot time for this enemy (random delay)
        enemyShootTimers[index] = currentTime + shootingDelay + (Math.random() * 1000);
      }
    });
  } else {
    // Shooting window ended, start a new one
    lastShootingWindowStart = currentTime;
    
    // Reset all enemy shoot timers with random delays
    enemyShootTimers = enemies.map(() => currentTime + Math.random() * shootingDelay);
  }
}

function moveEnemyBullets() {
  enemyBullets = enemyBullets.filter((bullet) => bullet.y < gameHeight);
  enemyBullets.forEach((bullet) => (bullet.y += enemyBulletSpeed));
}

function checkCollisions() {
  // Player bullet-enemy collisions
  bullets.forEach((bullet, bulletIndex) => {
    enemies.forEach((enemy, enemyIndex) => {
      if (
        bullet.x < enemy.x + enemySize &&
        bullet.x + bulletSize > enemy.x &&
        bullet.y < enemy.y + enemySize &&
        bullet.y + bulletSize > enemy.y
      ) {
        bullets.splice(bulletIndex, 1);
        enemies.splice(enemyIndex, 1);
        enemyShootTimers.splice(enemyIndex, 1); // Remove timer for destroyed enemy
        score++;
        
        // Check if all enemies defeated - start new wave
        if (enemies.length === 0) {
          wave++;
          initializeEnemies();
        }
      }
    });
  });

  // Enemy bullet-player collisions
  enemyBullets.forEach((bullet, bulletIndex) => {
    if (
      bullet.x < playerX + playerSize &&
      bullet.x + bulletSize > playerX &&
      bullet.y < playerY + playerSize &&
      bullet.y + bulletSize > playerY
    ) {
      enemyBullets.splice(bulletIndex, 1);
      lives--;
      if (lives <= 0) {
        gameOver();
      }
    }
  });

  // Player-enemy collisions
  enemies.forEach((enemy, enemyIndex) => {
    if (
      playerX + playerSize > enemy.x &&
      playerX < enemy.x + enemySize &&
      playerY < enemy.y + enemySize &&
      playerY + playerSize > enemy.y
    ) {
      enemies.splice(enemyIndex, 1);
      enemyShootTimers.splice(enemyIndex, 1); // Remove timer for destroyed enemy
      lives--;
      if (lives <= 0) {
        gameOver();
      }
    }
  });
}

function renderPlayer() {
  let player = document.getElementById("player");
  if (!player) {
    player = document.createElement("div");
    player.id = "player";
    gameScreen.appendChild(player);
  }
  player.style.left = playerX + "px";
  player.style.top = playerY + "px";
}

function renderBullets() {
  bullets.forEach((bullet) => {
    const bulletE = document.createElement("div");
    bulletE.className = "bullet";
    bulletE.style.left = bullet.x + "px";
    bulletE.style.top = bullet.y + "px";
    gameScreen.appendChild(bulletE);
  });
}

function renderEnemyBullets() {
  enemyBullets.forEach((bullet) => {
    const bulletE = document.createElement("div");
    bulletE.className = "bullet";
    bulletE.style.left = bullet.x + "px";
    bulletE.style.top = bullet.y + "px";
    bulletE.style.background = "#ff0055"; // Red bullets for enemies
    bulletE.style.boxShadow = "0 0 6px rgba(255, 0, 85, 0.9)";
    gameScreen.appendChild(bulletE);
  });
}

function renderEnemies() {
  enemies.forEach((enemy) => {
    const enemyElement = document.createElement("div");
    enemyElement.className = "enemy";
    enemyElement.style.left = enemy.x + "px";
    enemyElement.style.top = enemy.y + "px";
    gameScreen.appendChild(enemyElement);
  });
}

function renderHUD() {
  scoreElement.textContent = "Score: " + score;
  livesElement.textContent = "Lives: " + lives;
  waveElement.textContent = "Wave: " + wave;
  
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  timerElement.textContent = "Time: " + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
  
  fpsElement.textContent = "FPS: " + fps;
}

function endGame() {
  cancelAnimationFrame(animationFrameId);
  alert("Time's Up!\n\nFinal Score: " + score + "\nWaves Completed: " + (wave - 1) + "\nEnemies Defeated: " + score);
  location.reload();
}

function gameOver() {
  cancelAnimationFrame(animationFrameId);
  alert("Game Over!\n\nFinal Score: " + score + "\nWaves Reached: " + wave + "\nTime Remaining: " + Math.floor(timeRemaining / 60) + ":" + (timeRemaining % 60 < 10 ? "0" : "") + (timeRemaining % 60));
  location.reload();
}