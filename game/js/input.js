// input.js - keyboard and mouse, translated into game intentions.
// main.js supplies the handlers; this file only listens.

export function attachInput(canvas, state, handlers) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toCanvas(event);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    handlers.onMove(pos.x, pos.y);
  });

  canvas.addEventListener('mousedown', (event) => {
    const pos = toCanvas(event);
    state.mouse.down = true;
    handlers.onPress(pos.x, pos.y);
  });

  window.addEventListener('mouseup', () => {
    if (!state.mouse.down) return;
    state.mouse.down = false;
    handlers.onRelease();
  });

  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    const pos = toCanvas(touch);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.mouse.down = true;
    handlers.onPress(pos.x, pos.y);
    event.preventDefault();
  }, { passive: false });

  canvas.addEventListener('touchend', (event) => {
    state.mouse.down = false;
    handlers.onRelease();
    event.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (event.repeat) return;
    state.keys[key] = true;
    if (key === ' ' || key.startsWith('arrow')) event.preventDefault();
    handlers.onKey(key, true);
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    state.keys[key] = false;
    handlers.onKey(key, false);
  });
}

export function actionHeld(state) {
  return Boolean(state.mouse.down || state.keys[' ']);
}
