import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  FIXED_TIMESTEP_MS,
  MAX_FRAME_DELTA_MS,
} from "./constants.js";
import { MAP_HEIGHT_TILES, MAP_WIDTH_TILES } from "./mapData.js";
import { renderDungeon } from "./render.js";
import { defaultWorld } from "./world.js";

export class Game {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.input = input;
    this.context = canvas.getContext("2d");
    this.accumulatorMs = 0;
    this.lastFrameTimeMs = 0;
    this.animationFrameId = 0;
    this.elapsedMs = 0;
    this.updateCount = 0;
    this.lastInputSnapshot = null;
    this.world = defaultWorld;

    if (!this.context) {
      throw new Error("Canvas 2D context is unavailable.");
    }
  }

  start() {
    this.lastFrameTimeMs = performance.now();
    this.animationFrameId = requestAnimationFrame((timeMs) => this.tick(timeMs));
  }

  stop() {
    cancelAnimationFrame(this.animationFrameId);
  }

  tick(timeMs) {
    const frameDeltaMs = Math.min(timeMs - this.lastFrameTimeMs, MAX_FRAME_DELTA_MS);
    this.lastFrameTimeMs = timeMs;
    this.accumulatorMs += frameDeltaMs;

    while (this.accumulatorMs >= FIXED_TIMESTEP_MS) {
      this.update(FIXED_TIMESTEP_MS, this.input.snapshot());
      this.accumulatorMs -= FIXED_TIMESTEP_MS;
    }

    this.draw(this.accumulatorMs / FIXED_TIMESTEP_MS);
    this.animationFrameId = requestAnimationFrame((nextTimeMs) => this.tick(nextTimeMs));
  }

  update(deltaMs, inputSnapshot) {
    this.elapsedMs += deltaMs;
    this.updateCount += 1;
    this.lastInputSnapshot = inputSnapshot;
  }

  draw(alpha = 0) {
    const ctx = this.context;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    renderDungeon(ctx, this.world);
    this.drawMapLabel(ctx);
    this.drawDebugInput(ctx, alpha);
  }

  drawMapLabel(ctx) {
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(24, 20, 380, 74);
    ctx.fillStyle = COLORS.text;
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText("Goblin Errand Goblin", 40, 34);
    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 16px system-ui, sans-serif";
    ctx.fillText(`${MAP_WIDTH_TILES} x ${MAP_HEIGHT_TILES} dungeon grid`, 40, 64);
  }

  drawDebugInput(ctx, alpha) {
    const snapshot = this.lastInputSnapshot;
    const held = snapshot?.downList().join(", ") || "none";
    const pressed = snapshot?.pressedList().join(", ") || "none";
    const movement = snapshot?.movementVector() || { x: 0, y: 0 };

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(24, CANVAS_HEIGHT - 116, 456, 88);

    ctx.fillStyle = COLORS.text;
    ctx.font = "500 16px system-ui, sans-serif";
    ctx.fillText(`Fixed update: 60 Hz | Updates: ${this.updateCount}`, 40, CANVAS_HEIGHT - 100);
    ctx.fillText(`Held: ${held}`, 40, CANVAS_HEIGHT - 76);
    ctx.fillText(`Pressed: ${pressed}`, 40, CANVAS_HEIGHT - 52);
    ctx.fillText(
      `Move vector: ${movement.x.toFixed(2)}, ${movement.y.toFixed(2)} | Draw alpha: ${alpha.toFixed(2)}`,
      40,
      CANVAS_HEIGHT - 28,
    );
  }
}
