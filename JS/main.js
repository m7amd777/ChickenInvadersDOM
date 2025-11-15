import C from "./constants.js";
import Entities from "./entities.js";
import * as Render from "./render.js";
import { initInput } from "./input.js";

// HUD elements
const waveElement = document.createElement("p");
waveElement.id = "wave";
waveElement.style.position = "absolute";
waveElement.style.top = "20px";
waveElement.style.left = "50%";
waveElement.style.transform = "translateX(-50%)";
waveElement.style.fontSize = "18px";
waveElement.style.color = "#000";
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
document.body.appendChild(timerElement);

const fpsElement = document.createElement("p");
fpsElement.id = "fps";
fpsElement.style.position = "absolute";
fpsElement.style.bottom = "20px";
fpsElement.style.right = "20px";
fpsElement.style.fontSize = "14px";
fpsElement.style.color = "#0066ff";
document.body.appendChild(fpsElement);

// Game timing & loop state
let timeRemaining = C.gameDuration;
let lastTimerUpdate = Date.now();
let fps = 0;
let frameCount = 0;
let lastFpsUpdate = Date.now();
let animationFrameId = null;
let paused = false;

// Expose menu toggle to input module
window.toggleMenu = toggleMenu;

// Initialize
Entities.initializeEnemies();
initInput();

gameLoop();

function gameLoop() {
  updateGame();
  animationFrameId = requestAnimationFrame(gameLoop);
}

function updateTimer() {
  const now = Date.now();
  if (now - lastTimerUpdate >= 1000) {
    if (!paused) {
      timeRemaining--;
      if (timeRemaining <= 0) endGame();
    }
    lastTimerUpdate = now;
  }
}

function updateGame() {
  frameCount++;
  const now = Date.now();
  if (now - lastFpsUpdate >= 1000) {
    fps = Math.round(frameCount / ((now - lastFpsUpdate) / 1000));
    frameCount = 0;
    lastFpsUpdate = now;
  }

  updateTimer();

  Render.clearScreenKeepPlayer();
  Entities.movePlayer();
  Entities.moveBullets();
  Entities.moveEnemies();
  Entities.enemyShoot();
  Entities.moveEnemyBullets();

  Entities.checkCollisions(
    () => {},
    () => gameOver()
  );

  const state = Entities.state;
  Render.renderPlayer(state.playerX, state.playerY);
  Render.renderBullets(state.bullets);
  Render.renderEnemyBullets(state.enemyBullets);
  Render.renderEnemies(state.enemies);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const timerText =
    "Time: " + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

  Render.renderHUD(state.score, state.lives, state.wave, timerText, fps);
}

function toggleMenu() {
  if (!paused) {
    paused = true;
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  } else {
    paused = false;
    lastTimerUpdate = Date.now();
    lastFpsUpdate = Date.now();
    gameLoop();
  }
}

function endGame() {
  cancelAnimationFrame(animationFrameId);
  alert(
    "Time's Up!\n\nFinal Score: " +
      Entities.state.score +
      "\nWaves Completed: " +
      (Entities.state.wave - 1) +
      "\nEnemies Defeated: " +
      Entities.state.score
  );
  location.reload();
}

function gameOver() {
  cancelAnimationFrame(animationFrameId);
  alert(
    "Game Over!\n\nFinal Score: " +
      Entities.state.score +
      "\nWaves Reached: " +
      Entities.state.wave +
      "\nTime Remaining: " +
      Math.floor(timeRemaining / 60) +
      ":" +
      (timeRemaining % 60 < 10 ? "0" : "") +
      (timeRemaining % 60)
  );
  location.reload();
}

export default {};
