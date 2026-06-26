(function registerGame(global) {
  "use strict";

  const LOGICAL_WIDTH = 960;
  const LOGICAL_HEIGHT = 540;
  const FLOOR_Y = 426;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const stateLabel = document.getElementById("stateLabel");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");
  const primaryButton = document.getElementById("primaryButton");
  const distanceFill = document.getElementById("distanceFill");
  const chaseMeter = document.querySelector(".chase-meter");
  const jumpButton = document.getElementById("jumpButton");
  const duckButton = document.getElementById("duckButton");
  const dashButton = document.getElementById("dashButton");
  const dashValue = document.getElementById("dashValue");
  const soundToggle = document.getElementById("soundToggle");
  const chaseAudio = document.getElementById("chaseAudio");

  const player = new global.Player(FLOOR_Y);
  const chaser = new global.Chaser(FLOOR_Y);
  const obstacleManager = new global.ObstacleManager(LOGICAL_WIDTH, FLOOR_Y);

  const input = {
    duck: false,
    jumpPressed: false,
    dashPressed: false
  };

  const game = {
    state: "ready",
    elapsed: 0,
    speed: 300,
    messageTimer: 0,
    message: "Ready",
    lastTime: 0,
    backgroundOffset: 0,
    slowTimer: 0,
    dashCharge: 100,
    dashTimer: 0
  };

  let audioMuted = false;

  function resizeCanvas() {
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startGame() {
    player.reset();
    chaser.reset();
    obstacleManager.reset();
    game.state = "playing";
    game.elapsed = 0;
    game.speed = 300;
    game.messageTimer = 1.2;
    game.message = "Run started";
    game.backgroundOffset = 0;
    game.slowTimer = 0;
    game.dashCharge = 100;
    game.dashTimer = 0;
    input.duck = false;
    input.jumpPressed = false;
    input.dashPressed = false;
    overlay.hidden = true;
    document.body.classList.add("is-playing");
    updateHud();
    playChaseAudio();
  }

  function endGame() {
    game.state = "gameover";
    game.message = "Game Over";
    game.messageTimer = 0;
    overlay.hidden = false;
    document.body.classList.remove("is-playing");
    stateLabel.textContent = "";
    overlayTitle.textContent = "Game Over";
    overlayText.textContent = "";
    primaryButton.textContent = "Restart Run";
    pauseChaseAudio();
  }

  function showReady() {
    game.state = "ready";
    overlay.hidden = false;
    document.body.classList.remove("is-playing");
    stateLabel.textContent = "Ready";
    overlayTitle.textContent = "Sattasabai Surfers";
    overlayText.textContent = "Control CM Vijay and catch Udhayanidhi.";
    primaryButton.textContent = "Start Chase";
    updateHud();
  }

  function playChaseAudio() {
    if (!chaseAudio || audioMuted) {
      return;
    }

    chaseAudio.volume = 0.38;
    chaseAudio.play().catch(() => {
      soundToggle.classList.add("is-muted");
      soundToggle.textContent = "Muted";
    });
  }

  function pauseChaseAudio() {
    if (chaseAudio) {
      chaseAudio.pause();
      chaseAudio.currentTime = 0;
    }
  }

  function toggleSound() {
    audioMuted = !audioMuted;
    soundToggle.classList.toggle("is-muted", audioMuted);
    soundToggle.textContent = audioMuted ? "Muted" : "Sound";
    soundToggle.setAttribute("aria-label", audioMuted ? "Unmute chase audio" : "Mute chase audio");

    if (audioMuted) {
      pauseChaseAudio();
    } else if (game.state === "playing") {
      playChaseAudio();
    }
  }

  function queueJump() {
    if (game.state !== "playing") {
      startGame();
      return;
    }
    input.jumpPressed = true;
  }

  function queueDash() {
    if (game.state !== "playing") {
      startGame();
      return;
    }
    input.dashPressed = true;
  }

  function setDuck(active) {
    input.duck = active && game.state === "playing";
  }

  function updateHud() {
    const safety = chaser.getSafetyPercent();
    distanceFill.style.width = safety.toFixed(1) + "%";
    chaseMeter.setAttribute("aria-valuenow", Math.round(safety).toString());

    if (dashValue && dashButton) {
      const ready = game.dashCharge >= 100;
      dashValue.textContent = ready ? "Ready" : Math.round(game.dashCharge) + "%";
      dashButton.disabled = !ready || game.state !== "playing";
      dashButton.setAttribute("aria-label", ready ? "Dash" : "Dash charging");
    }
  }

  function update(dt) {
    if (game.state !== "playing") {
      input.jumpPressed = false;
      return;
    }

    game.elapsed += dt;
    game.slowTimer = Math.max(0, game.slowTimer - dt);
    game.dashTimer = Math.max(0, game.dashTimer - dt);
    game.dashCharge = Math.min(100, game.dashCharge + dt * 26);

    if (input.dashPressed && game.dashCharge >= 100) {
      game.dashCharge = 0;
      game.dashTimer = 0.42;
      chaser.boost(74);
      game.message = "Dash";
      game.messageTimer = 0.62;
    }

    const baseSpeed = Math.min(650, 300 + game.elapsed * 7.5);
    game.speed += (baseSpeed - game.speed) * Math.min(1, dt * 1.8);
    const dashSpeed = game.dashTimer > 0 ? 1.22 : 1;
    const activeSpeed = (game.slowTimer > 0 ? game.speed * 0.72 : game.speed) * dashSpeed;
    game.backgroundOffset += activeSpeed * dt;
    game.messageTimer = Math.max(0, game.messageTimer - dt);

    player.update(dt, input);
    obstacleManager.update(dt, activeSpeed, game.elapsed);
    chaser.update(dt, Math.min(1, game.elapsed / 95));

    const hitbox = player.getHitbox();
    const hits = obstacleManager.getObstacleHits(hitbox);
    hits.forEach((item) => {
      if (item.major) {
        chaser.penalize(999);
        endGame();
        return;
      }

      player.queueHitFlash();
      chaser.penalize(item.type === "banner" ? 34 : 26);
      game.dashCharge = Math.max(0, game.dashCharge - 24);
      game.slowTimer = 0.46;
      game.message = item.label + " hit";
      game.messageTimer = 0.95;
    });

    const boosts = obstacleManager.collectPowerups(hitbox);
    boosts.forEach((item) => {
      chaser.boost(item.type === "mic" ? 44 : 56);
      game.message = item.label + " boost";
      game.messageTimer = 0.85;
    });

    if (chaser.caught()) {
      endGame();
    }

    input.jumpPressed = false;
    input.dashPressed = false;
    updateHud();
  }

  function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    gradient.addColorStop(0, "#8cc9d8");
    gradient.addColorStop(0.55, "#f2c775");
    gradient.addColorStop(1, "#e98545");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.fillStyle = "rgba(255, 248, 236, 0.42)";
    ctx.beginPath();
    ctx.arc(785, 86, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawParallax() {
    const offset = game.backgroundOffset;

    ctx.save();
    ctx.fillStyle = "rgba(36, 57, 54, 0.82)";
    drawRepeatingCity(offset * 0.18, 286, 180, 52, 13);

    ctx.fillStyle = "rgba(18, 44, 45, 0.88)";
    drawRepeatingCity(offset * 0.34, 336, 130, 70, 17);

    ctx.strokeStyle = "rgba(255, 248, 236, 0.32)";
    ctx.lineWidth = 5;
    const flyoverY = 334 + Math.sin(offset * 0.003) * 3;
    ctx.beginPath();
    ctx.moveTo(-40, flyoverY);
    ctx.bezierCurveTo(240, flyoverY - 32, 520, flyoverY + 24, 1000, flyoverY - 12);
    ctx.stroke();

    drawPalmLine(offset * 0.52);
    ctx.restore();
  }

  function drawRepeatingCity(offset, baseY, width, height, count) {
    const start = -((offset % width) + width);
    for (let i = 0; i < count; i += 1) {
      const x = start + i * width;
      const h1 = height + ((i * 19) % 45);
      const h2 = height * 0.74 + ((i * 23) % 35);
      ctx.fillRect(x + 14, baseY - h1, 42, h1);
      ctx.fillRect(x + 66, baseY - h2, 62, h2);
      ctx.fillRect(x + 138, baseY - height * 0.58, 30, height * 0.58);
      if (i % 4 === 1) {
        ctx.beginPath();
        ctx.moveTo(x + 88, baseY - h2 - 46);
        ctx.lineTo(x + 106, baseY - h2);
        ctx.lineTo(x + 70, baseY - h2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawPalmLine(offset) {
    const spacing = 168;
    const start = -((offset % spacing) + spacing);
    ctx.strokeStyle = "rgba(26, 45, 38, 0.82)";
    ctx.fillStyle = "rgba(26, 45, 38, 0.82)";
    for (let i = 0; i < 9; i += 1) {
      const x = start + i * spacing;
      const y = FLOOR_Y - 72;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.quadraticCurveTo(x + 8, y + 34, x + 2, y);
      ctx.stroke();
      for (let leaf = 0; leaf < 5; leaf += 1) {
        const angle = -Math.PI / 1.2 + leaf * 0.48;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(angle) * 22, y + Math.sin(angle) * 12, 26, 7, angle, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawRoad() {
    ctx.fillStyle = "#45382d";
    ctx.fillRect(0, FLOOR_Y, LOGICAL_WIDTH, LOGICAL_HEIGHT - FLOOR_Y);

    ctx.fillStyle = "#2b241f";
    ctx.fillRect(0, FLOOR_Y, LOGICAL_WIDTH, 10);

    ctx.strokeStyle = "rgba(255, 248, 236, 0.5)";
    ctx.lineWidth = 4;
    ctx.setLineDash([34, 26]);
    ctx.lineDashOffset = -(game.backgroundOffset * 0.8) % 60;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 62);
    ctx.lineTo(LOGICAL_WIDTH, FLOOR_Y + 62);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.beginPath();
    ctx.ellipse(player.x + 25, FLOOR_Y + 5, 44, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMessage() {
    if (game.messageTimer <= 0 || game.state !== "playing") {
      return;
    }

    ctx.save();
    ctx.globalAlpha = Math.min(1, game.messageTimer * 2);
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const width = Math.max(150, ctx.measureText(game.message).width + 32);
    global.CharacterArt.roundedRect(ctx, LOGICAL_WIDTH / 2 - width / 2, 76, width, 36, 8);
    ctx.fillStyle = "rgba(255, 248, 236, 0.92)";
    ctx.fill();
    ctx.fillStyle = "#15120f";
    ctx.fillText(game.message, LOGICAL_WIDTH / 2, 95);
    ctx.restore();
  }

  function drawChaseRibbon() {
    const safety = chaser.getSafetyPercent();
    const x = 24;
    const y = 24;
    const width = 250;
    const fill = width * (safety / 100);

    ctx.save();
    global.CharacterArt.drawFace(ctx, "vijay", x + 19, y + 18, 0.56);
    global.CharacterArt.drawFace(ctx, "udhayanidhi", x + width + 51, y + 18, 0.56);
    global.CharacterArt.roundedRect(ctx, x + 42, y + 11, width, 14, 999);
    ctx.fillStyle = "rgba(21, 18, 15, 0.34)";
    ctx.fill();
    global.CharacterArt.roundedRect(ctx, x + 42, y + 11, fill, 14, 999);
    ctx.fillStyle = safety < 30 ? "#d83b2d" : safety < 62 ? "#f5bd27" : "#1f9a8a";
    ctx.fill();
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#15120f";
    ctx.fillText("CHASE", x + 42, y + 42);
    ctx.restore();
  }

  function drawWorld(time) {
    ctx.save();

    drawSky();
    drawParallax();
    drawRoad();
    obstacleManager.draw(ctx, time);
    chaser.draw(ctx, player.x, time, game.state === "playing");
    player.draw(ctx, time);
    drawChaseRibbon();
    drawMessage();

    ctx.restore();
  }

  function drawReadyScene(time) {
    drawWorld(time);
    ctx.save();
    ctx.fillStyle = "rgba(23, 20, 17, 0.18)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    global.CharacterArt.drawFace(ctx, "vijay", 386, 156 + Math.sin(time * 2) * 4, 1.48, { label: "CM Vijay" });
    global.CharacterArt.drawFace(ctx, "udhayanidhi", 576, 156 + Math.cos(time * 2) * 4, 1.48, { label: "Udhayanidhi" });
    ctx.strokeStyle = "rgba(255, 248, 236, 0.85)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(438, 156);
    ctx.lineTo(524, 156);
    ctx.stroke();
    ctx.restore();
  }

  function drawGameOverScene(time) {
    drawWorld(time);
    ctx.save();
    ctx.fillStyle = "rgba(23, 20, 17, 0.28)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    global.CharacterArt.drawFace(ctx, "vijay", 416, 138, 1.42, { label: "CM Vijay" });
    global.CharacterArt.drawFace(ctx, "udhayanidhi", 534, 142, 1.42, { label: "Udhayanidhi" });
    ctx.restore();
  }

  function draw(timestamp) {
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    const time = timestamp / 1000;

    if (game.state === "ready") {
      drawReadyScene(time);
    } else if (game.state === "gameover") {
      drawGameOverScene(time);
    } else {
      drawWorld(time);
    }
  }

  function loop(timestamp) {
    if (!game.lastTime) {
      game.lastTime = timestamp;
    }
    const dt = Math.min(0.033, (timestamp - game.lastTime) / 1000);
    game.lastTime = timestamp;
    update(dt);
    draw(timestamp);
    global.requestAnimationFrame(loop);
  }

  function bindControls() {
    primaryButton.addEventListener("click", startGame);

    global.addEventListener("keydown", (event) => {
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        queueJump();
      }

      if (event.code === "ShiftLeft" || event.code === "ShiftRight" || event.code === "KeyD") {
        event.preventDefault();
        queueDash();
      }

      if (event.code === "ArrowDown") {
        event.preventDefault();
        setDuck(true);
      }
    });

    global.addEventListener("keyup", (event) => {
      if (event.code === "ArrowDown") {
        event.preventDefault();
        setDuck(false);
      }
    });

    canvas.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      queueJump();
    });

    jumpButton.addEventListener("click", queueJump);
    dashButton.addEventListener("click", queueDash);
    soundToggle.addEventListener("click", toggleSound);

    duckButton.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      setDuck(true);
    });
    duckButton.addEventListener("pointerup", () => setDuck(false));
    duckButton.addEventListener("pointercancel", () => setDuck(false));
    duckButton.addEventListener("pointerleave", () => setDuck(false));
  }

  resizeCanvas();
  bindControls();
  showReady();
  global.addEventListener("resize", resizeCanvas);
  global.requestAnimationFrame(loop);
})(window);
