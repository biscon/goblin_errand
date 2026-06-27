import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from "./constants.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");

    if (!this.context) {
      throw new Error("Canvas 2D context is unavailable.");
    }
  }

  start() {
    this.draw();
  }

  draw() {
    const ctx = this.context;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.drawDungeonBackdrop(ctx);
    this.drawTitle(ctx);
  }

  drawDungeonBackdrop(ctx) {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = COLORS.floor;
    ctx.fillRect(72, 64, CANVAS_WIDTH - 144, CANVAS_HEIGHT - 128);

    ctx.strokeStyle = COLORS.wall;
    ctx.lineWidth = 18;
    ctx.strokeRect(72, 64, CANVAS_WIDTH - 144, CANVAS_HEIGHT - 128);

    ctx.fillStyle = COLORS.moss;
    ctx.fillRect(126, 112, 112, 12);
    ctx.fillRect(682, 392, 154, 12);

    ctx.fillStyle = COLORS.torch;
    ctx.fillRect(104, 248, 16, 44);
    ctx.fillRect(840, 248, 16, 44);
  }

  drawTitle(ctx) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(260, 190, 440, 160);

    ctx.fillStyle = COLORS.text;
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.fillText("Goblin Errand Goblin", CANVAS_WIDTH / 2, 248);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 22px system-ui, sans-serif";
    ctx.fillText("Scaffold loaded. Errands pending.", CANVAS_WIDTH / 2, 300);
  }
}
