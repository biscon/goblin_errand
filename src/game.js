import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  FIXED_TIMESTEP_MS,
  MAX_FRAME_DELTA_MS,
} from "./constants.js";
import { createAdventurerState, updateAdventurers } from "./adventurers.js";
import { MAP_HEIGHT_TILES, MAP_WIDTH_TILES } from "./mapData.js";
import { createCamera, createPlayer, playerTile, updateCamera, updatePlayer } from "./player.js";
import {
  createPropState,
  heldProp,
  interactWithProps,
  interactionPrompt,
  throwHeldProp,
  updateCarriedProp,
  updateThrownProps,
} from "./props.js";
import { renderAdventurers, renderDungeon, renderPlayer, renderProps, renderTraps } from "./render.js";
import { createTaskState, taskTargetPosition, updateTaskState } from "./tasks.js";
import { createTrapState, updateTraps } from "./traps.js";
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
    this.taskState = createTaskState({ propState: this.propState });
    this.adventurerState = createAdventurerState(this.world);
    this.trapState = createTrapState(this.world);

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

    if (this.adventurerState.caught) {
      return;
    }

    updatePlayer(this.player, inputSnapshot, this.world, deltaMs);
    updateAdventurers(
      this.adventurerState,
      this.world,
      deltaMs,
      this.player,
      inputSnapshot,
      this.propState,
    );
    updateCarriedProp(this.propState, this.player);
    updateThrownProps(this.propState, this.world, deltaMs, this.adventurerState);
    updateTraps(this.trapState, this.adventurerState, deltaMs);

    if (this.trapState.message) {
      this.propState.message = this.trapState.message;
    }

    if (inputSnapshot.wasPressed("interact")) {
      interactWithProps(this.propState, this.player, this.world);
    }

    if (inputSnapshot.wasPressed("use")) {
      throwHeldProp(this.propState, this.player);
    }

    const taskResult = updateTaskState(this.taskState, this.propState, this.world);

    if (taskResult.completed) {
      this.propState.message = taskResult.bark;
    }

    updateCamera(this.camera, this.world, this.player, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  draw(alpha = 0) {
    const ctx = this.context;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    renderDungeon(ctx, this.world, this.camera);
    renderTraps(ctx, this.trapState, this.camera);
    renderProps(ctx, this.propState, this.camera);
    renderAdventurers(ctx, this.adventurerState, this.camera);
    renderPlayer(ctx, this.player, this.camera);
    this.drawMapLabel(ctx);
    this.drawTaskPanel(ctx);
    this.drawStealthPanel(ctx);
    this.drawInteractionPrompt(ctx);
    this.drawDebugInput(ctx, alpha);
    this.drawCaughtOverlay(ctx);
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

  drawStealthPanel(ctx) {
    const state = this.adventurerState;
    const panelX = 24;
    const panelY = 108;
    const alertRatio = Math.min(1, state.alertMs / 900);
    const label = stealthLabel(state);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(panelX, panelY, 250, 104);

    ctx.fillStyle = label.color;
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.fillText(label.text, panelX + 14, panelY + 12);

    ctx.fillStyle = "rgba(246, 238, 220, 0.22)";
    ctx.fillRect(panelX + 14, panelY + 42, 208, 10);
    ctx.fillStyle = label.color;
    ctx.fillRect(panelX + 14, panelY + 42, 208 * alertRatio, 10);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 13px system-ui, sans-serif";
    ctx.fillText(stealthDetail(state), panelX + 14, panelY + 60);
    ctx.fillText(`Inconvenienced: ${state.inconveniencedCount}`, panelX + 14, panelY + 80);
  }

  drawCaughtOverlay(ctx) {
    if (!this.adventurerState.caught) {
      return;
    }

    ctx.fillStyle = "rgba(24, 19, 26, 0.72)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#d96f45";
    ctx.font = "800 46px system-ui, sans-serif";
    ctx.fillText("Caught by adventurers", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 28);

    ctx.fillStyle = COLORS.text;
    ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText(
      "The boss marks your stealth review as 'audible from space'.",
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2 + 24,
    );
  }

  drawTaskPanel(ctx) {
    const task = this.taskState.activeTask;
    const target = taskTargetPosition(task, this.world);
    const panelX = CANVAS_WIDTH - 398;
    const textX = panelX + 16;
    const panelY = 20;
    const maxTextWidth = 342;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(panelX, panelY, 374, target ? 126 : 104);

    ctx.fillStyle = COLORS.torch;
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText(`Errand ${task.taskNumber} | Completed: ${this.taskState.completedCount}`, textX, 34);

    ctx.fillStyle = COLORS.text;
    ctx.font = "700 18px system-ui, sans-serif";
    const taskLines = wrapCanvasText(ctx, task.text, maxTextWidth, 2);
    drawTextLines(ctx, taskLines, textX, 58, 22);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 14px system-ui, sans-serif";
    const detailY = 58 + taskLines.length * 22 + 4;

    if (target) {
      ctx.fillText(`Target: ${task.area.label} (${task.area.tx}, ${task.area.ty})`, textX, detailY);
      const barkLines = wrapCanvasText(ctx, this.taskState.bark, maxTextWidth, 2);
      drawTextLines(ctx, barkLines, textX, detailY + 20, 17);
      return;
    }

    const barkLines = wrapCanvasText(ctx, this.taskState.bark, maxTextWidth, 2);
    drawTextLines(ctx, barkLines, textX, detailY, 17);
  }
}

function stealthLabel(state) {
  if (state.caught) {
    return { text: "CAUGHT", color: "#d96f45" };
  }

  if (state.status === "hidden") {
    return { text: "HIDDEN", color: COLORS.moss };
  }

  if (state.status === "danger") {
    return { text: `DANGER: ${state.spottedBy?.label ?? "Adventurer"}`, color: "#d96f45" };
  }

  if (state.status === "spotted") {
    return { text: `SPOTTED: ${state.spottedBy?.label ?? "Adventurer"}`, color: COLORS.torch };
  }

  return { text: "SNEAKY", color: COLORS.text };
}

function stealthDetail(state) {
  if (state.caught) {
    return "Run ended.";
  }

  if (state.status === "hidden") {
    return "Hideout shadows active.";
  }

  if (state.status === "danger") {
    return "Alert almost full.";
  }

  if (state.status === "spotted") {
    return "Breaking sight will cool alert.";
  }

  return "No adventurer has a clear look.";
}

function wrapCanvasText(ctx, text, maxWidth, maxLines) {
  const words = text.split(" ");
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;

    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line) {
      lines.push(line);
    }

    line = word;

    if (lines.length === maxLines - 1) {
      break;
    }
  }

  if (line && lines.length < maxLines) {
    lines.push(line);
  }

  return lines;
}

function drawTextLines(ctx, lines, x, y, lineHeight) {
  for (let index = 0; index < lines.length; index += 1) {
    ctx.fillText(lines[index], x, y + index * lineHeight);
  }
}
