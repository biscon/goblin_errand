import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  FIXED_TIMESTEP_MS,
  MAX_FRAME_DELTA_MS,
} from "./constants.js";
import { MAP_HEIGHT_TILES, MAP_WIDTH_TILES } from "./mapData.js";
import { createCamera, createPlayer, playerTile, updateCamera, updatePlayer } from "./player.js";
import {
  createPropState,
  heldProp,
  interactWithProps,
  interactionPrompt,
  updateCarriedProp,
  useHeldProp,
} from "./props.js";
import { renderDungeon, renderPlayer, renderProps } from "./render.js";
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
    this.player = createPlayer(this.world);
    this.camera = createCamera(this.world, this.player, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.propState = createPropState(this.world);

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
    updatePlayer(this.player, inputSnapshot, this.world, deltaMs);
    updateCarriedProp(this.propState, this.player);

    if (inputSnapshot.wasPressed("interact")) {
      interactWithProps(this.propState, this.player, this.world);
    }

    if (inputSnapshot.wasPressed("use")) {
      useHeldProp(this.propState);
    }

    updateCamera(this.camera, this.world, this.player, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  draw(alpha = 0) {
    const ctx = this.context;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    renderDungeon(ctx, this.world, this.camera);
    renderProps(ctx, this.propState, this.camera);
    renderPlayer(ctx, this.player, this.camera);
    this.drawMapLabel(ctx);
    this.drawInteractionPrompt(ctx);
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
    const tile = playerTile(this.player);
    const carried = heldProp(this.propState)?.name ?? "none";

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(24, CANVAS_HEIGHT - 116, 456, 88);

    ctx.fillStyle = COLORS.text;
    ctx.font = "500 16px system-ui, sans-serif";
    ctx.fillText(`Fixed update: 60 Hz | Updates: ${this.updateCount}`, 40, CANVAS_HEIGHT - 100);
    ctx.fillText(`Goblin tile: ${tile.tx}, ${tile.ty} | Carrying: ${carried}`, 40, CANVAS_HEIGHT - 76);
    ctx.fillText(`Pressed: ${pressed}`, 40, CANVAS_HEIGHT - 52);
    ctx.fillText(
      `Input held: ${held} | Move: ${movement.x.toFixed(2)}, ${movement.y.toFixed(2)} | Alpha: ${alpha.toFixed(2)}`,
      40,
      CANVAS_HEIGHT - 28,
    );
  }

  drawInteractionPrompt(ctx) {
    const prompt = interactionPrompt(this.propState, this.player, this.world);
    const message = this.propState.message;

    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = "700 18px system-ui, sans-serif";

    if (prompt) {
      ctx.fillStyle = COLORS.shadow;
      ctx.fillRect(CANVAS_WIDTH / 2 - 190, CANVAS_HEIGHT - 164, 380, 36);
      ctx.fillStyle = COLORS.text;
      ctx.fillText(prompt, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 140);
    }

    ctx.font = "500 15px system-ui, sans-serif";
    ctx.fillStyle = COLORS.moss;
    ctx.fillText(message, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 124);
  }
}
