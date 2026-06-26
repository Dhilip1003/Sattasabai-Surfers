(function registerPlayer(global) {
  "use strict";

  const SKIN = "#d8a575";
  const INK = "#15120f";
  const RED = "#c91f2c";
  const BLACK = "#111111";
  const WHITE = "#fff8ec";
  const KHaki = "#b98e4b";
  const udhayanidhiFaceImage = new Image();
  udhayanidhiFaceImage.src = "udainidhi.png";
  const vijayFaceImage = new Image();
  vijayFaceImage.src = "vijay.webp";

  function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawNameTag(ctx, text, x, y, color) {
    ctx.save();
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const width = Math.max(38, ctx.measureText(text).width + 12);
    roundedRect(ctx, x - width / 2, y - 8, width, 16, 8);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawFace(ctx, kind, x, y, scale, options) {
    const opts = options || {};
    const radius = 19 * scale;
    const isVijay = kind === "vijay";
    const faceImage = isVijay ? vijayFaceImage : udhayanidhiFaceImage;

    ctx.save();
    ctx.translate(x, y);

    if (faceImage.complete && faceImage.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.clip();

      const imageRatio = faceImage.naturalWidth / faceImage.naturalHeight;
      const targetSize = radius * (isVijay ? 2.35 : 2.65);
      const drawWidth = imageRatio > 1 ? targetSize * imageRatio : targetSize;
      const drawHeight = imageRatio > 1 ? targetSize : targetSize / imageRatio;
      const offsetX = isVijay ? -drawWidth * 0.49 : -drawWidth * 0.5;
      const offsetY = isVijay ? -drawHeight * 0.48 : -drawHeight * 0.34;
      ctx.drawImage(faceImage, offsetX, offsetY, drawWidth, drawHeight);
      ctx.restore();

      ctx.strokeStyle = isVijay ? "#b98e4b" : RED;
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      if (opts.label) {
        drawNameTag(ctx, opts.label, 0, radius + 13 * scale, isVijay ? "#6f4f23" : RED);
      }

      ctx.restore();
      return;
    }

    ctx.fillStyle = isVijay ? "#bf9561" : SKIN;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    if (isVijay) {
      roundedRect(ctx, -21 * scale, -22 * scale, 42 * scale, 15 * scale, 8 * scale);
      ctx.fillStyle = "#d4b06f";
      ctx.fill();
      ctx.fillStyle = "#6f4f23";
      ctx.fillRect(-21 * scale, -13 * scale, 42 * scale, 5 * scale);
      ctx.fillStyle = "#f4d58a";
      ctx.beginPath();
      ctx.arc(0, -14 * scale, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      roundedRect(ctx, -15 * scale, -18 * scale, 30 * scale, 11 * scale, 9 * scale);
      ctx.fill();
      ctx.fillRect(-17 * scale, -10 * scale, 34 * scale, 6 * scale);
    }

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7 * scale, -1 * scale, 2.1 * scale, 0, Math.PI * 2);
    ctx.arc(7 * scale, -1 * scale, 2.1 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(21, 18, 15, 0.55)";
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 1 * scale);
    ctx.lineTo(-2 * scale, 6 * scale);
    ctx.stroke();

    ctx.fillStyle = "#2c1813";
    roundedRect(ctx, -8 * scale, 10 * scale, 16 * scale, 4 * scale, 3 * scale);
    ctx.fill();

    if (!isVijay) {
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.moveTo(-14 * scale, 16 * scale);
      ctx.lineTo(7 * scale, 22 * scale);
      ctx.stroke();
      ctx.strokeStyle = BLACK;
      ctx.beginPath();
      ctx.moveTo(-7 * scale, 19 * scale);
      ctx.lineTo(15 * scale, 15 * scale);
      ctx.stroke();
    }

    if (opts.label) {
      drawNameTag(ctx, opts.label, 0, radius + 13 * scale, isVijay ? "#6f4f23" : RED);
    }

    ctx.restore();
  }

  class Player {
    constructor(floorY) {
      this.floorY = floorY;
      this.x = 210;
      this.width = 56;
      this.standHeight = 94;
      this.duckHeight = 54;
      this.y = floorY - this.standHeight;
      this.velocityY = 0;
      this.gravity = 1900;
      this.jumpVelocity = -735;
      this.isDucking = false;
      this.onGround = true;
      this.stepTime = 0;
      this.flashTime = 0;
    }

    reset() {
      this.y = this.floorY - this.standHeight;
      this.velocityY = 0;
      this.isDucking = false;
      this.onGround = true;
      this.stepTime = 0;
      this.flashTime = 0;
    }

    get height() {
      return this.isDucking && this.onGround ? this.duckHeight : this.standHeight;
    }

    queueHitFlash() {
      this.flashTime = 0.24;
    }

    update(dt, input) {
      const previousHeight = this.height;
      const shouldDuck = input.duck && this.onGround;

      if (input.jumpPressed && this.onGround && !shouldDuck) {
        this.velocityY = this.jumpVelocity;
        this.onGround = false;
      }

      if (!this.onGround && input.duck) {
        this.velocityY += 760 * dt;
      }

      this.isDucking = shouldDuck;
      if (this.height !== previousHeight && this.onGround) {
        this.y = this.floorY - this.height;
      }

      this.velocityY += this.gravity * dt;
      this.y += this.velocityY * dt;

      if (this.y + this.height >= this.floorY) {
        this.y = this.floorY - this.height;
        this.velocityY = 0;
        this.onGround = true;
      }

      this.stepTime += dt * (this.onGround ? 14 : 4);
      this.flashTime = Math.max(0, this.flashTime - dt);
    }

    getHitbox() {
      const height = this.height;
      return {
        x: this.x + 7,
        y: this.y + 7,
        width: this.width - 13,
        height: height - 11
      };
    }

    draw(ctx, time) {
      const h = this.height;
      const ducking = this.isDucking && this.onGround;
      const bodyY = this.y + (ducking ? 14 : 26);
      const bodyHeight = ducking ? 34 : 52;
      const bob = this.onGround ? Math.sin(this.stepTime) * 1.5 : -2;
      const centerX = this.x + this.width / 2;

      ctx.save();
      if (this.flashTime > 0) {
        ctx.globalAlpha = 0.62 + Math.sin(time * 48) * 0.26;
      }

      roundedRect(ctx, this.x + 2, bodyY + bob, this.width - 4, bodyHeight, 14);
      ctx.fillStyle = BLACK;
      ctx.fill();

      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.moveTo(centerX - 14, bodyY + 3 + bob);
      ctx.lineTo(centerX + 14, bodyY + 3 + bob);
      ctx.lineTo(centerX + 8, bodyY + bodyHeight - 5 + bob);
      ctx.lineTo(centerX - 8, bodyY + bodyHeight - 5 + bob);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = KHaki;
      ctx.fillRect(centerX - 3, bodyY + 12 + bob, 6, 25);

      const armSwing = Math.sin(this.stepTime + Math.PI / 2) * 9;
      const shoulderY = bodyY + 15 + bob;
      const handY = bodyY + (ducking ? 29 : 43) + bob;
      const leftHandX = centerX - 31 - armSwing * 0.22;
      const rightHandX = centerX + 31 + armSwing * 0.22;

      ctx.strokeStyle = BLACK;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(centerX - 19, shoulderY);
      ctx.quadraticCurveTo(centerX - 30, shoulderY + 11, leftHandX, handY);
      ctx.moveTo(centerX + 19, shoulderY);
      ctx.quadraticCurveTo(centerX + 30, shoulderY + 11, rightHandX, handY);
      ctx.stroke();

      ctx.fillStyle = "#bf9561";
      ctx.beginPath();
      ctx.arc(leftHandX, handY, 5.2, 0, Math.PI * 2);
      ctx.arc(rightHandX, handY, 5.2, 0, Math.PI * 2);
      ctx.fill();

      if (!ducking) {
        const legSwing = Math.sin(this.stepTime) * 8;
        const hipY = bodyY + bodyHeight - 5 + bob;
        const footY = this.y + h - 1;
        ctx.strokeStyle = BLACK;
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(centerX - 9, hipY);
        ctx.lineTo(centerX - 16 - legSwing * 0.25, footY);
        ctx.moveTo(centerX + 9, hipY);
        ctx.lineTo(centerX + 16 + legSwing * 0.25, footY);
        ctx.stroke();
      }

      const faceY = ducking ? this.y + 14 : this.y + 18;
      global.CharacterArt.drawFace(ctx, "vijay", centerX, faceY + bob, ducking ? 1.12 : 1.24, { label: "CM Vijay" });
      ctx.restore();
    }
  }

  global.CharacterArt = {
    drawFace,
    drawNameTag,
    roundedRect,
    udhayanidhiFaceImage,
    vijayFaceImage
  };
  global.Player = Player;
})(window);
