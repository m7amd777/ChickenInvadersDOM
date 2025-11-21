import Entities from "./entities.js";

// Track key states to prevent key repeat issues
const keyStates = {
  left: false,
  right: false,
  space: false
};

function handleKeyDown(event) {
  // Prevent browser default behavior
  event.preventDefault();
  
  // Check if menu is visible and handle menu-specific inputs
  if (window.menuVisible) {
    if (event.code === "Escape" || event.code === "Enter") {
      if (typeof window.toggleMenu === "function") window.toggleMenu();
    }
    return; // Don't process other inputs while menu is open
  }

  // Check if game has started
  if (!window.gameStarted) {
    return; // Don't process game inputs if game hasn't started
  }

  // Prevent key repeat by checking if key is already pressed
  if (event.code === "ArrowLeft" && !keyStates.left) {
    keyStates.left = true;
    Entities.setLeft(true);
  } else if (event.code === "ArrowRight" && !keyStates.right) {
    keyStates.right = true;
    Entities.setRight(true);
  } else if (event.code === "Space" && !keyStates.space) {
    keyStates.space = true;
    // Entities manages space-held inside itself via setSpaceHeld
    Entities.shoot();
    Entities.setSpaceHeld(true);
  } else if (event.code === "Escape") {
    if (typeof window.toggleMenu === "function") window.toggleMenu();
  }
}

function handleKeyUp(event) {
  // Always process key up events to prevent stuck keys
  // Even when menu is open, we need to reset key states
  if (event.code === "ArrowLeft") {
    keyStates.left = false;
    Entities.setLeft(false);
  } else if (event.code === "ArrowRight") {
    keyStates.right = false;
    Entities.setRight(false);
  } else if (event.code === "Space") {
    keyStates.space = false;
    Entities.setSpaceHeld(false);
  }
}

function resetAllKeys() {
  // Reset all key states and entity states
  keyStates.left = false;
  keyStates.right = false;
  keyStates.space = false;
  Entities.setLeft(false);
  Entities.setRight(false);
  Entities.setSpaceHeld(false);
}

export function initInput() {
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  
  // Handle window focus loss to reset key states
  window.addEventListener("blur", resetAllKeys);
  
  // Expose resetAllKeys globally for pause/resume functionality
  window.resetAllKeys = resetAllKeys;
}
