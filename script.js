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

const enemySpeed = 2;
let enemies = [];

const bulletSpeed = 10;
let bullets = [];

let score = 0;
let lives = 3;
let paused = false;

const gameScreen = document.getElementById("game-screen");
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");

// try {
//   const live1 = document.querySelector(".lives");
//   console.log(live1);
//   live1.textContent = "lives: pppp";
// } catch(err) {
//   console.log(err)
// }

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);

// game loop
let gameInterval = setInterval(updateGame, 20);

function handleKeyDown(event) {
  if (event.code === "ArrowLeft") {
    isMovingLeft = true;
  } else if (event.code === "ArrowRight") {
    isMovingRight = true;
  } else if (event.code === "Space") {
    shoot();
  } else if (event.code === "Escape") {
    console.log("esscape");
    menu();
  }
}

function menu() {
  if (!paused) {
    paused = true;
    clearInterval(gameInterval);
    gameInterval = null;
  } else if (paused) {
    paused = false;
    gameInterval = setInterval(updateGame, 20);
  }
}

function handleKeyUp(event) {
  if (event.code == "ArrowLeft") {
    isMovingLeft = false;
  } else if (event.code == "ArrowRight") {
    isMovingRight = false;
  }
}

function updateGame() {
  clearScreen();
  movePlayer();
  moveBullets();
  createEnemies();
  moveEnemies();
  checkCollisions();
  renderPlayer();
  renderBullets();
  renderEnemies();
  renderScore();
  renderLives();
}

function clearScreen() {
  gameScreen.innerHTML = ``;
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
  const bullet = {
    x: playerX + playerSize / 2 - bulletSize / 2,
    y: playerY - bulletSize,
  };
  bullets.push(bullet);
}

function moveBullets() {
  bullets = bullets.filter((bullet) => bullet.y > 0);
  bullets.forEach((bullet) => (bullet.y -= bulletSpeed));
}

function createEnemies() {
  if (Math.random() < 0.02) {
    const enemy = {
      // use multiplication to get a random x in range
      x: Math.random() * (gameWidth - enemySize),
      y: -enemySize,
    };
    enemies.push(enemy);
  }
}

function moveEnemies() {
  enemies = enemies.filter((enemy) => enemy.y < gameHeight);
  enemies.forEach((enemy) => (enemy.y += enemySpeed));
}

function checkCollisions() {
  bullets.forEach((bullet) => {
    enemies.forEach((enemy, enemyIndex) => {
      if (
        bullet.x < enemy.x + enemySize &&
        bullet.x + bulletSize > enemy.x &&
        bullet.y < enemy.y + enemySize &&
        bullet.y + bulletSize > enemy.y
      ) {
        bullets.splice(bullets.indexOf(bullet), 1);
        enemies.splice(enemyIndex, 1);
        score++;
      }
    });
  });

  enemies.forEach((enemy) => {
    if (
      playerX + playerSize > enemy.x &&
      playerX < enemy.x + enemySize &&
      playerY < enemy.y + enemySize &&
      playerY + playerSize > enemy.y
    ) {
      console.log("asknasnajnksnakjsnajsnks");
      enemy.y = gameHeight + 200;

      lives--;
      if (lives < 0) {
        gameOver();
      }
    }
  });
}

function renderPlayer() {
  // Reuse existing player element if present, otherwise create it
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

function renderEnemies() {
  enemies.forEach((enemy) => {
    const enemyElement = document.createElement("div");
    enemyElement.className = "enemy";
    enemyElement.style.left = enemy.x + "px";
    enemyElement.style.top = enemy.y + "px";
    gameScreen.appendChild(enemyElement);
  });
}

function renderScore() {
  scoreElement.textContent = "Score: " + score;
}

function renderLives() {
  livesElement.textContent = "Lives: " + lives;
}

function gameOver() {
  clearInterval(gameInterval);
  alert("Game Over! Your Score: " + score);
  location.reload();
}
