const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const aiToggle = document.getElementById("aiToggle");
const speedSlider = document.getElementById("speedSlider");
const overlay = document.getElementById("gameOverOverlay");
const themeToggle = document.getElementById("themeToggle");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake, food, dx, dy, score, gameStarted, gameLoop;

/* ================= INIT ================= */

function initGame() {
  snake = [{ x: 10, y: 10 }];
  food = { x: 5, y: 5 };
  dx = 0;
  dy = 0;
  score = 0;
  gameStarted = false;
  scoreEl.innerText = 0;
}

initGame();

/* ================= MAIN LOOP ================= */

function main() {
  if (didGameEnd()) {
    document.getElementById("finalScore").innerText = score;
    overlay.classList.remove("hidden");
    return;
  }

  const delay = 250 - (speedSlider.value * 20);

  gameLoop = setTimeout(() => {
    clearCanvas();

    if (gameStarted || aiToggle.checked) {
      if (aiToggle.checked) runAI();
      advanceSnake();
    }

    drawFood();
    drawSnake();
    main();
  }, delay);
}

/* ================= AI ================= */

function runAI() {
  gameStarted = true;
  const head = snake[0];

  if (head.x < food.x && dx !== -1) { dx = 1; dy = 0; }
  else if (head.x > food.x && dx !== 1) { dx = -1; dy = 0; }
  else if (head.y < food.y && dy !== -1) { dx = 0; dy = 1; }
  else if (head.y > food.y && dy !== 1) { dx = 0; dy = -1; }
}

/* ================= GAME LOGIC ================= */

function advanceSnake() {
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };
  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.innerText = score;
    createFood();
  } else {
    snake.pop();
  }
}

function didGameEnd() {
  const head = snake[0];

  if (!gameStarted && !aiToggle.checked) return false;

  const hitWall =
    head.x < 0 || head.x >= tileCount ||
    head.y < 0 || head.y >= tileCount;

  const hitSelf =
    snake.slice(1).some(p => p.x === head.x && p.y === head.y);

  return hitWall || hitSelf;
}

function createFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some(p => p.x === newFood.x && p.y === newFood.y));

  food = newFood;
}

/* ================= DRAW ================= */

function clearCanvas() {
  const bg = getComputedStyle(document.body)
    .getPropertyValue('--canvas-bg');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
  ctx.fillStyle = "#4CAF50";
  snake.forEach(p =>
    ctx.fillRect(
      p.x * gridSize,
      p.y * gridSize,
      gridSize - 2,
      gridSize - 2
    )
  );
}

function drawFood() {
  ctx.fillStyle = "red";
  ctx.fillRect(
    food.x * gridSize,
    food.y * gridSize,
    gridSize - 2,
    gridSize - 2
  );
}

/* ================= CONTROLS ================= */

window.addEventListener("keydown", e => {
  if (aiToggle.checked) return;

  gameStarted = true;

  if (e.key === "ArrowUp" && dy !== 1) { dx = 0; dy = -1; }
  if (e.key === "ArrowDown" && dy !== -1) { dx = 0; dy = 1; }
  if (e.key === "ArrowLeft" && dx !== 1) { dx = -1; dy = 0; }
  if (e.key === "ArrowRight" && dx !== -1) { dx = 1; dy = 0; }
});

document.getElementById("retryBtn").onclick = resetGame;
document.getElementById("resetBtn").onclick = resetGame;

function resetGame() {
  clearTimeout(gameLoop);
  initGame();
  overlay.classList.add("hidden");
  main();
}

/* ================= THEME ================= */

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");

  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

/* Start Game */
main();
