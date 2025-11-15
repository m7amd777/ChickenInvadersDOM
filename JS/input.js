import Entities from "./entities.js";

function handleKeyDown(event) {
  if (event.code === "ArrowLeft") {
    Entities.setLeft(true);
  } else if (event.code === "ArrowRight") {
    Entities.setRight(true);
  } else if (event.code === "Space") {
    // Entities manages space-held inside itself via setSpaceHeld
    Entities.shoot();
    Entities.setSpaceHeld(true);
  } else if (event.code === "Escape") {
    if (typeof window.toggleMenu === "function") window.toggleMenu();
  }
}

function handleKeyUp(event) {
  if (event.code === "ArrowLeft") {
    Entities.setLeft(false);
  } else if (event.code === "ArrowRight") {
    Entities.setRight(false);
  } else if (event.code === "Space") {
    Entities.setSpaceHeld(false);
  }
}

export function initInput() {
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
}
