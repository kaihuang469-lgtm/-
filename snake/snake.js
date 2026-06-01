(() => {
  "use strict";

  // ===== 配置 =====
  const GRID_SIZE = 20;          // 网格数量(20 x 20)
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const CELL = canvas.width / GRID_SIZE; // 每个格子的像素大小

  // ===== DOM 元素 =====
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("high-score");
  const startBtn = document.getElementById("start-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const speedSlider = document.getElementById("speed");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");

  // ===== 游戏状态 =====
  let snake, direction, nextDirection, food, score, highScore;
  let running = false;
  let paused = false;
  let loopId = null;

  highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
  highScoreEl.textContent = highScore;

  // 根据滑块计算每步间隔(毫秒):速度越大越快
  function stepInterval() {
    const speed = Number(speedSlider.value); // 1..10
    return 200 - (speed - 1) * 16; // 200ms ~ 56ms
  }

  // ===== 初始化一局游戏 =====
  function init() {
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    scoreEl.textContent = score;
    placeFood();
  }

  // 在空白格子随机放置食物
  function placeFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some((seg) => seg.x === pos.x && seg.y === pos.y));
    food = pos;
  }

  // ===== 主循环的一步 =====
  function tick() {
    direction = nextDirection;
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };

    // 撞墙判定
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return gameOver();
    }
    // 撞到自己判定
    if (snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);

    // 吃到食物
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      scoreEl.textContent = score;
      placeFood();
    } else {
      snake.pop(); // 没吃到就移除尾巴,保持长度
    }

    draw();
  }

  // ===== 绘制 =====
  function draw() {
    // 背景
    ctx.fillStyle = "#0f3460";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 网格线
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    for (let i = 1; i < GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(canvas.width, i * CELL);
      ctx.stroke();
    }

    // 食物
    drawCell(food.x, food.y, "#f87171", true);

    // 蛇身
    snake.forEach((seg, i) => {
      const color = i === 0 ? "#4ade80" : "#22c55e";
      drawCell(seg.x, seg.y, color);
    });
  }

  function drawCell(x, y, color, circle = false) {
    ctx.fillStyle = color;
    const px = x * CELL;
    const py = y * CELL;
    const pad = 1;
    if (circle) {
      ctx.beginPath();
      ctx.arc(px + CELL / 2, py + CELL / 2, CELL / 2 - pad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const r = 4;
      roundRect(px + pad, py + pad, CELL - pad * 2, CELL - pad * 2, r);
      ctx.fill();
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ===== 循环控制 =====
  function scheduleLoop() {
    clearTimeout(loopId);
    loopId = setTimeout(function loop() {
      if (running && !paused) {
        tick();
      }
      if (running) {
        loopId = setTimeout(loop, stepInterval());
      }
    }, stepInterval());
  }

  function startGame() {
    init();
    running = true;
    paused = false;
    overlay.classList.add("hidden");
    pauseBtn.disabled = false;
    pauseBtn.textContent = "暂停";
    startBtn.textContent = "重新开始";
    draw();
    scheduleLoop();
  }

  function togglePause() {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? "继续" : "暂停";
    if (paused) {
      showOverlay("已暂停", "按 空格键 或 点击「继续」恢复游戏");
    } else {
      overlay.classList.add("hidden");
    }
  }

  function gameOver() {
    running = false;
    clearTimeout(loopId);
    pauseBtn.disabled = true;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("snakeHighScore", highScore);
      highScoreEl.textContent = highScore;
      showOverlay("🎉 新纪录!", `得分 ${score} · 按空格再来一局`);
    } else {
      showOverlay("游戏结束", `得分 ${score} · 按空格再来一局`);
    }
  }

  function showOverlay(title, text) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlay.classList.remove("hidden");
  }

  // ===== 输入处理 =====
  function setDirection(dx, dy) {
    // 禁止 180 度掉头
    if (dx === -direction.x && dy === -direction.y) return;
    nextDirection = { x: dx, y: dy };
  }

  const keyMap = {
    ArrowUp: [0, -1], KeyW: [0, -1],
    ArrowDown: [0, 1], KeyS: [0, 1],
    ArrowLeft: [-1, 0], KeyA: [-1, 0],
    ArrowRight: [1, 0], KeyD: [1, 0],
  };

  document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!running) {
        startGame();
      } else {
        togglePause();
      }
      return;
    }
    const dir = keyMap[e.code];
    if (dir) {
      e.preventDefault();
      if (running && !paused) setDirection(dir[0], dir[1]);
    }
  });

  // 移动端方向键
  const dpadDirs = {
    up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
  };
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dir = dpadDirs[btn.dataset.dir];
      if (dir && running && !paused) setDirection(dir[0], dir[1]);
    });
  });

  startBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", togglePause);

  // 首屏先画一个静态画面
  init();
  draw();
})();
