(function registerObstacles(global) {
  "use strict";

  function rectsIntersect(a, b) {
    return a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;
  }

  class ObstacleManager {
    constructor(width, floorY) {
      this.width = width;
      this.floorY = floorY;
      this.obstacles = [];
      this.powerups = [];
      this.nextObstacle = 0.8;
      this.nextPowerup = 5.8;
    }

    reset() {
      this.obstacles = [];
      this.powerups = [];
      this.nextObstacle = 0.8;
      this.nextPowerup = 5.8;
    }

    update(dt, speed, elapsed) {
      const travel = speed * dt;
      this.obstacles.forEach((item) => {
        item.x -= travel;
      });
      this.powerups.forEach((item) => {
        item.x -= travel;
        item.float += dt * 5;
      });

      this.obstacles = this.obstacles.filter((item) => item.x + item.width > -80 && !item.remove);
      this.powerups = this.powerups.filter((item) => item.x + item.width > -60 && !item.collected);

      this.nextObstacle -= dt;
      this.nextPowerup -= dt;

      if (this.nextObstacle <= 0) {
        this.spawnObstacle(elapsed);
        const cadence = Math.max(0.74, 1.32 - elapsed * 0.009);
        this.nextObstacle = cadence + Math.random() * 0.42;
      }

      if (this.nextPowerup <= 0) {
        this.spawnPowerup();
        this.nextPowerup = 7.5 + Math.random() * 5.5;
      }
    }

    spawnObstacle(elapsed) {
      const roll = Math.random();
      let item;

      if (elapsed > 18 && roll > 0.83) {
        item = {
          type: "wall",
          label: "Brick Wall",
          x: this.width + 50,
          y: this.floorY - 98,
          width: 52,
          height: 98,
          major: true,
          hit: false
        };
      } else if (roll > 0.58) {
        item = {
          type: "banner",
          label: "Cutout",
          x: this.width + 50,
          y: this.floorY - 154,
          width: 62,
          height: 80,
          major: false,
          hit: false
        };
      } else if (roll > 0.28) {
        item = {
          type: "barricade",
          label: "Barricade",
          x: this.width + 50,
          y: this.floorY - 56,
          width: 72,
          height: 56,
          major: false,
          hit: false
        };
      } else {
        item = {
          type: "pothole",
          label: "Pothole",
          x: this.width + 50,
          y: this.floorY - 24,
          width: 74,
          height: 24,
          major: false,
          hit: false
        };
      }

      this.obstacles.push(item);
    }

    spawnPowerup() {
      const mic = Math.random() > 0.5;
      this.powerups.push({
        type: mic ? "mic" : "manifesto",
        label: mic ? "Mic" : "Manifesto",
        x: this.width + 80,
        y: this.floorY - (118 + Math.random() * 58),
        width: mic ? 32 : 42,
        height: mic ? 40 : 32,
        float: Math.random() * Math.PI,
        collected: false
      });
    }

    getObstacleHits(hitbox) {
      const hits = [];
      this.obstacles.forEach((item) => {
        if (!item.hit && rectsIntersect(hitbox, item)) {
          item.hit = true;
          hits.push(item);
        }
      });
      return hits;
    }

    collectPowerups(hitbox) {
      const collected = [];
      this.powerups.forEach((item) => {
        if (!item.collected && rectsIntersect(hitbox, item)) {
          item.collected = true;
          collected.push(item);
        }
      });
      return collected;
    }

    draw(ctx, time) {
      this.powerups.forEach((item) => {
        const lift = Math.sin(item.float) * 5;
        ctx.save();
        ctx.translate(item.x, item.y + lift);
        if (item.type === "mic") {
          ctx.fillStyle = "#1f9a8a";
          global.CharacterArt.roundedRect(ctx, 10, 0, 15, 25, 8);
          ctx.fill();
          ctx.fillStyle = "#15120f";
          ctx.fillRect(16, 24, 4, 16);
          ctx.strokeStyle = "#fff8ec";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(13, 8);
          ctx.lineTo(23, 8);
          ctx.moveTo(13, 15);
          ctx.lineTo(23, 15);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#fff8ec";
          global.CharacterArt.roundedRect(ctx, 0, 0, item.width, item.height, 5);
          ctx.fill();
          ctx.fillStyle = "#c91f2c";
          ctx.fillRect(7, 7, item.width - 14, 4);
          ctx.fillStyle = "#15120f";
          ctx.fillRect(7, 16, item.width - 14, 3);
          ctx.fillRect(7, 23, item.width - 20, 3);
        }
        ctx.restore();
      });

      this.obstacles.forEach((item) => {
        ctx.save();
        ctx.globalAlpha = item.hit ? 0.38 : 1;

        if (item.type === "pothole") {
          ctx.fillStyle = "#171411";
          ctx.beginPath();
          ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2 + 5, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 248, 236, 0.28)";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (item.type === "barricade") {
          ctx.fillStyle = "#d83b2d";
          global.CharacterArt.roundedRect(ctx, item.x, item.y, item.width, item.height, 6);
          ctx.fill();
          ctx.strokeStyle = "#fff8ec";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(item.x + 10, item.y + item.height - 10);
          ctx.lineTo(item.x + item.width - 12, item.y + 12);
          ctx.stroke();
          ctx.fillStyle = "#15120f";
          ctx.fillRect(item.x + 8, item.y + item.height - 8, 8, 14);
          ctx.fillRect(item.x + item.width - 16, item.y + item.height - 8, 8, 14);
        } else if (item.type === "banner") {
          ctx.fillStyle = "#15120f";
          ctx.fillRect(item.x + item.width / 2 - 3, item.y - 32, 6, item.height + 32);
          ctx.fillStyle = "#fff8ec";
          global.CharacterArt.roundedRect(ctx, item.x, item.y, item.width, item.height, 5);
          ctx.fill();
          ctx.fillStyle = "#c91f2c";
          ctx.fillRect(item.x, item.y, item.width, 18);
          ctx.fillStyle = "#15120f";
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("CUT", item.x + item.width / 2, item.y + 43);
        } else {
          ctx.fillStyle = "#9c3a2d";
          global.CharacterArt.roundedRect(ctx, item.x, item.y, item.width, item.height, 4);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 248, 236, 0.48)";
          ctx.lineWidth = 2;
          for (let y = item.y + 18; y < item.y + item.height; y += 18) {
            ctx.beginPath();
            ctx.moveTo(item.x, y);
            ctx.lineTo(item.x + item.width, y);
            ctx.stroke();
          }
          for (let y = item.y + 9; y < item.y + item.height; y += 18) {
            const offset = Math.floor((y - item.y) / 18) % 2 === 0 ? 0 : 18;
            for (let x = item.x + offset; x < item.x + item.width; x += 28) {
              ctx.beginPath();
              ctx.moveTo(x, y - 9);
              ctx.lineTo(x, y + 9);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      });
    }
  }

  global.ObstacleManager = ObstacleManager;
})(window);
