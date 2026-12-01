// EMBER DRIFT — keyboard and mouse input.
// One object holds everything the simulation needs to know this frame:
// which way the pilot is pushing, where the mouse is, and which buttons
// were just pressed. The simulation never touches the DOM itself.
function makeEmberInput() {
  return {
    keys: new Set(),
    mouseX: 640,
    mouseY: 400,
    mouseDown: false,
    mouseMovedAt: 0,
    pressed: new Set(),
    clicked: false,
  };
}

// Wire the listeners onto a canvas. Returns the shared input object.
function attachEmberInput(canvas, input) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressed.add(event.key.toLowerCase());
    input.keys.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouseMovedAt = performance.now();
  });
  canvas.addEventListener('mousedown', (event) => {
    input.mouseDown = true;
    input.clicked = true;
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouseMovedAt = performance.now();
    event.preventDefault();
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
  return input;
}

// True while any of the given keys is held down.
function emberKeyHeld(input, ...keys) {
  return keys.some((key) => input.keys.has(key));
}

// True only on the frame the key went down; consume it so a held key
// does not restart the game over and over.
function emberKeyPressed(input, ...keys) {
  for (const key of keys) {
    if (input.pressed.has(key)) {
      input.pressed.delete(key);
      return true;
    }
  }
  return false;
}

// Steering vector for this frame: keyboard thrust, or a pull toward the
// mouse when the mouse moved recently and no keys are steering.
function emberSteer(input, now) {
  let x = 0;
  let y = 0;
  if (emberKeyHeld(input, 'arrowleft', 'a')) x -= 1;
  if (emberKeyHeld(input, 'arrowright', 'd')) x += 1;
  if (emberKeyHeld(input, 'arrowup', 'w')) y -= 1;
  if (emberKeyHeld(input, 'arrowdown', 's')) y += 1;
  if (x !== 0 || y !== 0) {
    const len = Math.hypot(x, y);
    return { x: x / len, y: y / len, mouse: false };
  }
  if (now - input.mouseMovedAt < 4000 && input.mouseDown) {
    return { x: input.mouseX, y: input.mouseY, mouse: true };
  }
  return { x: 0, y: 0, mouse: false };
}

// Clear the one-frame presses at the end of a frame.
function emberEndFrame(input) {
  input.pressed.clear();
  input.clicked = false;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    makeEmberInput,
    attachEmberInput,
    emberKeyHeld,
    emberKeyPressed,
    emberSteer,
    emberEndFrame,
  };
}
