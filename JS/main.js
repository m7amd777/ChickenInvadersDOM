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
waveElement.style.color = "#white";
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
let menuVisible = false;
let gameStarted = false;

// Sprite animation is handled inside Render at a fixed 30 FPS

// Frame timing for 75 FPS minimum
let lastFrameTime = 0;
let deltaTime = 0;
const targetFPS = 75;
const frameInterval = 1000 / targetFPS; // ~13.33ms between frames
let accumulator = 0;

// Get menu elements
const pauseMenu = document.getElementById("pause-menu");
const continueBtn = document.getElementById("continue-btn");
const restartBtn = document.getElementById("restart-btn");

const mainMenu = document.getElementById("main-menu");
const startGameBtn = document.getElementById("start-game-btn");

const gameOverMenu = document.getElementById("game-over-menu");
const backToMenuBtn = document.getElementById("back-to-menu-btn");
const finalScoreElement = document.getElementById("final-score");
const wavesReachedElement = document.getElementById("waves-reached");
const timeSurvivedElement = document.getElementById("time-survived");

// Color cycling for pause menu button
let colorHue = 0;

// Expose menu toggle to input module
window.toggleMenu = toggleMenu;
window.menuVisible = false;
window.gameStarted = false;

// Initialize
// Don't initialize entities yet - wait for game start
initInput();
initMenuEvents();

// Show main menu first, don't start game loop yet
showMainMenu();

function startGame() {
  gameStarted = true;
  window.gameStarted = true;
  hideMainMenu();

  // Reset everything for a fresh start
  Entities.resetGame();
  Render.clearScreen();

  // Reset key states for clean start
  if (typeof window.resetAllKeys === "function") {
    window.resetAllKeys();
  }

  // Initialize enemies after reset
  Entities.initializeEnemies();
  // start enemy sprite animation (runs independently at ~30 FPS)
  Render.startSpriteAnimation();

  // Reset game timing
  timeRemaining = C.gameDuration;
  lastTimerUpdate = Date.now();
  lastFpsUpdate = Date.now();
  lastFrameTime = performance.now();
  accumulator = 0;
  frameCount = 0;
  fps = 0;

  gameLoop(performance.now());
}

function gameLoop(currentTime) {
  // Calculate delta time
  deltaTime = currentTime - lastFrameTime;
  lastFrameTime = currentTime;

  // Accumulate time for frame rate control
  accumulator += deltaTime;

  // Only update if enough time has passed (75+ FPS control)
  if (accumulator >= frameInterval) {
    if (gameStarted && !paused && !menuVisible) {
      updateGame(deltaTime);
    } else {
      //increasing the normal frames
      frameCount++;
      const now = Date.now();
      if (now - lastFpsUpdate >= 1000) {
        fps = Math.round(frameCount / ((now - lastFpsUpdate) / 1000));
        frameCount = 0;
        lastFpsUpdate = now;

        // Log FPS to console for monitoring
        console.log(`aCurrent FPS: ${fps}, Target: ${targetFPS}+`);
      }

      // Cycle button color when paused
      if (paused && continueBtn) {
        colorHue = (colorHue + 2) % 360;
        continueBtn.style.backgroundColor = `hsl(${colorHue}, 70%, 50%)`;
      }

      updateTimer();
    }
    accumulator -= frameInterval;
  }

  // Always request next frame to maintain smooth loop
  animationFrameId = requestAnimationFrame(gameLoop);
}

function updateTimer() {
  const now = Date.now();
  if (now - lastTimerUpdate >= 1000) {
    // Only advance timer during active gameplay
    if (!paused && gameStarted && !menuVisible) {
      timeRemaining = Math.max(0, timeRemaining - 1);
      if (timeRemaining <= 0) endGame();
    }
    lastTimerUpdate = now;
  }
}

function updateGame(deltaTime) {
  frameCount++;
  const now = Date.now();
  if (now - lastFpsUpdate >= 1000) {
    fps = Math.round(frameCount / ((now - lastFpsUpdate) / 1000));
    frameCount = 0;
    lastFpsUpdate = now;

    // Log FPS to console for monitoring
    console.log(`Current FPS: ${fps}, Target: ${targetFPS}+`);
  }

  updateTimer();

  // Pass deltaTime to entities for smooth, framerate-independent motion
  Entities.movePlayer(deltaTime);
  Entities.moveBullets(deltaTime);
  Entities.moveEnemies(deltaTime);
  Entities.enemyShoot(deltaTime);
  Entities.moveEnemyBullets(deltaTime);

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
  if (!gameStarted) return; // Don't allow pause menu if game hasn't started

  if (!paused) {
    showPauseMenu();
  } else {
    hidePauseMenu();
  }
}

function showMainMenu() {
  gameStarted = false;
  window.gameStarted = false;
  menuVisible = true;
  window.menuVisible = true;
  mainMenu.classList.remove("hidden");
}

function hideMainMenu() {
  mainMenu.classList.add("hidden");
  menuVisible = false;
  window.menuVisible = false;
}

function showPauseMenu() {
  paused = true;
  menuVisible = true;
  window.menuVisible = true;
  pauseMenu.classList.remove("hidden");

  // Reset key states when pausing to prevent stuck keys
  if (typeof window.resetAllKeys === "function") {
    window.resetAllKeys();
  }
  Render.stopSpriteAnimation();
}

function hidePauseMenu() {
  paused = false;
  menuVisible = false;
  window.menuVisible = false;
  pauseMenu.classList.add("hidden");
  lastTimerUpdate = Date.now();
  lastFpsUpdate = Date.now();
  lastFrameTime = performance.now();
  accumulator = 0;

  // Reset key states when resuming to ensure clean state
  if (typeof window.resetAllKeys === "function") {
    window.resetAllKeys();
  }
  Render.startSpriteAnimation();
}

function showGameOverMenu() {
  gameStarted = false;
  window.gameStarted = false;
  menuVisible = true;
  window.menuVisible = true;

  const state = Entities.state;
  const totalGameTime = C.gameDuration;
  const timeElapsed = totalGameTime - timeRemaining;
  const minutes = Math.floor(timeElapsed / 60);
  const seconds = timeElapsed % 60;

  // Update game over menu with final stats
  finalScoreElement.textContent = `Final Score: ${state.score}`;
  wavesReachedElement.textContent = `Waves Reached: ${state.wave}`;
  timeSurvivedElement.textContent = `Time Survived: ${minutes}:${
    seconds < 10 ? "0" : ""
  }${seconds}`;

  gameOverMenu.classList.remove("hidden");
}

function hideGameOverMenu() {
  gameOverMenu.classList.add("hidden");
  menuVisible = false;
  window.menuVisible = false;
}

function restartGame() {
  // Reset everything for a fresh start
  Entities.resetGame();
  Render.clearScreen();

  // Reset key states to prevent stuck keys
  if (typeof window.resetAllKeys === "function") {
    window.resetAllKeys();
  }

  // Reset all game timing and state
  timeRemaining = C.gameDuration;
  lastTimerUpdate = Date.now();
  lastFpsUpdate = Date.now();
  lastFrameTime = performance.now();
  accumulator = 0;
  frameCount = 0;
  fps = 0;
  paused = false;
  menuVisible = false;
  gameStarted = true;

  window.menuVisible = false;
  window.gameStarted = true;

  // Hide any open menus
  pauseMenu.classList.add("hidden");
  gameOverMenu.classList.add("hidden");

  // Initialize enemies and start game
  Entities.initializeEnemies();
  // restart sprite animation
  Render.startSpriteAnimation();
  gameLoop(performance.now());
}

function initMenuEvents() {
  // Pause menu events
  continueBtn.addEventListener("click", hidePauseMenu);
  restartBtn.addEventListener("click", restartGame);

  // Main menu events
  startGameBtn.addEventListener("click", startGame);

  // Game over menu events
  backToMenuBtn.addEventListener("click", () => {
    hideGameOverMenu();
    showMainMenu();
  });
}

function endGame() {
  cancelAnimationFrame(animationFrameId);
  showGameOverMenu();
  Render.stopSpriteAnimation();
}

function gameOver() {
  cancelAnimationFrame(animationFrameId);
  showGameOverMenu();
  Render.stopSpriteAnimation();
}

export default {};
