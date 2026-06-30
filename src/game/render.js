// render.js
// Tudo relacionado a desenhar no canvas. Não contém lógica de regras do jogo.

const Render = (() => {
  let ctx, W, H;
  const WATER_RATIO = 0.4; // % da altura do canvas que é céu antes da água

  function init(canvas) {
    ctx = canvas.getContext('2d');
    resize(canvas);
    return { ctx };
  }

  function resize(canvas) {
    W = canvas.width;
    H = canvas.height;
  }

  function waterY() {
    return Math.round(H * WATER_RATIO);
  }

  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function lighten(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, ((n >> 16) & 255) + 60);
    const g = Math.min(255, ((n >> 8) & 255) + 60);
    const b = Math.min(255, (n & 255) + 60);
    return `rgb(${r},${g},${b})`;
  }

  function drawScene(theme) {
    const wy = waterY();
    px(0, 0, W, wy, theme.skyTop);
    px(0, wy - 2, W, 4, theme.bankLine || '#000');
    const grad = ctx.createLinearGradient(0, wy, 0, H);
    grad.addColorStop(0, theme.waterTop);
    grad.addColorStop(1, theme.waterBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, wy, W, H - wy);
  }

  function drawFish(x, y, dir, color) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir < 0) ctx.scale(-1, 1);
    px(-8, -3, 10, 6, color);
    px(-12, -4, 6, 8, color);
    px(2, -2, 4, 4, lighten(color));
    ctx.restore();
  }

  function drawBobber(x, y, biting) {
    px(x - 3, y - 5, 6, 8, biting ? '#ff3a3a' : '#e84343');
    px(x - 3, y + 3, 6, 4, '#f0f0f0');
  }

  function drawLine(fromX, fromY, toX, toY) {
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
  }

  function clear() {
    ctx.clearRect(0, 0, W, H);
  }

  return { init, resize, waterY, drawScene, drawFish, drawBobber, drawLine, clear, px, lighten };
})();

window.Render = Render;
