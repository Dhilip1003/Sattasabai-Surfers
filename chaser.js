(function registerChaser(global) {
  "use strict";

  const CHASE_QUOTE = "Thambi nillu";

  function drawSpeechBubble(ctx, text, x, y, time) {
    const bubbleX = Math.max(82, Math.min(350, x + 90));
    const bubbleY = y - 46 + Math.sin(time * 5) * 2;
    const art = global.CharacterArt;

    ctx.save();
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const width = Math.max(118, ctx.measureText(text).width + 32);
    const height = 38;

    art.roundedRect(ctx, bubbleX - width / 2, bubbleY - height / 2, width, height, 8);
    ctx.fillStyle = "rgba(255, 248, 236, 0.94)";
    ctx.fill();
    ctx.strokeStyle = "#6f4f23";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bubbleX - width / 2 + 28, bubbleY + height / 2 - 2);
    ctx.lineTo(x + 31, y - 16);
    ctx.lineTo(bubbleX - width / 2 + 54, bubbleY + height / 2 - 2);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 248, 236, 0.94)";
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#15120f";
    ctx.fillText(text, bubbleX, bubbleY + 1);
    ctx.restore();
  }

  class Chaser {
    constructor(floorY) {
      this.floorY = floorY;
      this.safeDistance = 330;
      this.catchDistance = 72;
      this.distance = 250;
      this.targetDistance = 250;
      this.width = 50;
      this.height = 88;
      this.stepTime = 0;
      this.lungeTime = 0;
    }

    reset() {
      this.distance = 250;
      this.targetDistance = 250;
      this.stepTime = 0;
      this.lungeTime = 0;
    }

    update(dt, pressure) {
      const gain = 10 + pressure * 16;
      this.targetDistance = Math.max(this.catchDistance, this.targetDistance - gain * dt);
      this.distance += (this.targetDistance - this.distance) * Math.min(1, dt * 5);
      this.stepTime += dt * (16 + pressure * 5);
      this.lungeTime = Math.max(0, this.lungeTime - dt);
    }

    penalize(amount) {
      this.targetDistance = Math.min(this.safeDistance, this.targetDistance + amount);
      this.lungeTime = 0.22;
    }

    boost(amount) {
      this.targetDistance = Math.max(this.catchDistance, this.targetDistance - amount);
    }

    caught() {
      return this.distance <= this.catchDistance + 2;
    }

    getSafetyPercent() {
      return Math.max(0, Math.min(100, ((this.safeDistance - this.distance) / (this.safeDistance - this.catchDistance)) * 100));
    }

    draw(ctx, playerX, time, shouldSpeak) {
      const art = global.CharacterArt;
      const x = playerX + this.distance;
      const y = this.floorY - this.height;
      const bob = Math.sin(this.stepTime) * 2;
      const lunge = this.lungeTime > 0 ? Math.sin(this.lungeTime * 32) * 5 : 0;
      const centerX = x + this.width / 2 - lunge;

      ctx.save();
      ctx.globalAlpha = x > 920 ? 0.86 : 1;

      ctx.strokeStyle = "rgba(21, 18, 15, 0.25)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(centerX - 12, this.floorY - 12);
      ctx.lineTo(centerX - 21 - Math.sin(this.stepTime) * 3, this.floorY - 1);
      ctx.moveTo(centerX + 10, this.floorY - 12);
      ctx.lineTo(centerX + 20 + Math.sin(this.stepTime) * 3, this.floorY - 1);
      ctx.stroke();

      art.roundedRect(ctx, x + 3 - lunge, y + 32 + bob, this.width - 5, 50, 12);
      ctx.fillStyle = "#111111";
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      art.roundedRect(ctx, x + 3 - lunge, y + 32 + bob, this.width - 5, 50, 12);
      ctx.clip();
      ctx.fillStyle = "#c91f2c";
      ctx.fillRect(x + 3 - lunge, y + 32 + bob, this.width / 2, 50);
      ctx.fillStyle = "#111111";
      ctx.fillRect(x + this.width / 2 - lunge, y + 32 + bob, this.width / 2, 50);
      ctx.restore();

      art.drawFace(ctx, "udhayanidhi", centerX, y + 21 + bob, 1.24, { label: "Udhayanidhi" });
      if (shouldSpeak) {
        drawSpeechBubble(ctx, CHASE_QUOTE, playerX + 32, y + 21 + bob, time);
      }

      ctx.fillStyle = "rgba(255, 248, 236, 0.78)";
      ctx.beginPath();
      ctx.arc(centerX - 22, y + 35 + Math.sin(time * 12) * 3, 3, 0, Math.PI * 2);
      ctx.arc(centerX - 30, y + 46 + Math.sin(time * 13) * 3, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  global.Chaser = Chaser;
})(window);
