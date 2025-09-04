const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const startBtn = document.getElementById("startBtn");

let player, obstacles, coins, frame, score, highScore, speed, gameOver, bgHue;
const gravity = 0.8;
const jump = -12;

function resetGame() {
  player = { x: 50, y: 300, w: 40, h: 40, dy: 0, grounded: false };
  obstacles = [];
  coins = [];
  frame = 0;
  score = 0;
  speed = 6;
  gameOver = false;
  bgHue = 0;
}

function drawPlayer() {
  ctx.fillStyle = "#0ff";
  ctx.fillRect(player.x, player.y, player.w, player.h);
}

function updatePlayer() {
  player.y += player.dy;
  player.dy += gravity;

  if (player.y + player.h >= canvas.height - 50) {
    player.y = canvas.height - 50 - player.h;
    player.dy = 0;
    player.grounded = true;
  } else {
    player.grounded = false;
  }
}

function createObstacle() {
  if (frame % 90 === 0) {
    obstacles.push({ x: canvas.width, y: canvas.height - 70, w: 30, h: 50 });
  }
}

function drawObstacles() {
  ctx.fillStyle = "#f00";
  obstacles.forEach(o => ctx.fillRect(o.x, o.y, o.w, o.h));
}

function updateObstacles() {
  obstacles.forEach(o => o.x -= speed);
  obstacles = obstacles.filter(o => o.x + o.w > 0);
}

function createCoin() {
  if (frame % 150 === 0) {
    coins.push({ x: canvas.width, y: canvas.height - 100, r: 10, collected: false });
  }
}

function drawCoins() {
  ctx.fillStyle = "gold";
  coins.forEach(c => {
    if (!c.collected) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function updateCoins() {
  coins.forEach(c => c.x -= speed);
  coins = coins.filter(c => c.x + c.r > 0);
}

function checkCollision() {
  obstacles.forEach(o => {
    if (
      player.x < o.x + o.w &&
      player.x + player.w > o.x &&
      player.y < o.y + o.h &&
      player.y + player.h > o.y
    ) {
      gameOver = true;
    }
  });

  coins.forEach(c => {
    if (!c.collected &&
      player.x < c.x + c.r &&
      player.x + player.w > c.x - c.r &&
      player.y < c.y + c.r &&
      player.y + player.h > c.y - c.r
    ) {
      c.collected = true;
      score += 50;
    }
  });
}

function drawGround() {
  ctx.fillStyle = "#444";
  ctx.fillRect(0, canvas.height - 50, canvas.width, 50);
}

function drawScore() {
  ctx.fillStyle = "#fff";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 10, 30);
  ctx.fillText("Recorde: " + highScore, 10, 60);
}

function loop() {
  if (gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = "40px Arial";
    ctx.fillText("GAME OVER", canvas.width/2 - 120, canvas.height/2);
    ctx.font = "20px Arial";
    ctx.fillText("Pressione R para Reiniciar", canvas.width/2 - 120, canvas.height/2 + 40);
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }
    return;
  }

  bgHue += 0.5;
  ctx.fillStyle = `hsl(${bgHue}, 50%, 10%)`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGround();
  drawPlayer();
  drawObstacles();
  drawCoins();
  drawScore();

  updatePlayer();
  createObstacle();
  updateObstacles();
  createCoin();
  updateCoins();
  checkCollision();

  frame++;
  score++;
  if (frame % 600 === 0) speed += 0.5;

  requestAnimationFrame(loop);
}

document.addEventListener("keydown", e => {
  if (e.code === "Space" && player.grounded) {
    player.dy = jump;
  }
  if (e.code === "KeyR" && gameOver) {
    resetGame();
    loop();
  }
});

startBtn.addEventListener("click", () => {
  menu.style.display = "none";
  canvas.style.display = "block";
  highScore = localStorage.getItem("highScore") || 0;
  resetGame();
  loop();
});
