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
import {
  renderAdventurers,
  renderDungeon,
  renderPlayer,
  renderPolish,
  renderProps,
  renderTraps,
} from "./render.js";
import { createTaskState, taskTargetPosition, updateTaskState } from "./tasks.js";
import { createTrapState, updateTraps } from "./traps.js";
import {
  RUN_DURATION_MS,
  buildPerformanceReview,
  createRunStats,
  formatRunTime,
  scoreRun,
} from "./ui.js";
import { defaultWorld } from "./world.js";

const GAME_STATES = {
  title: "title",
  playing: "playing",
  paused: "paused",
  performanceReview: "performance_review",
};

const FLOATING_BARKS = [
  "NOTHING HERE!",
  "UNIONIZE LATER!",
  "WRONG SKULL!",
  "MANAGEMENT MATERIAL!",
];

const MAX_PARTICLES = 72;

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
    this.gameState = GAME_STATES.title;

    if (!this.context) {
      throw new Error("Canvas 2D context is unavailable.");
    }

    this.resetRun();
  }

  resetRun() {
    this.player = createPlayer(this.world);
    this.camera = createCamera(this.world, this.player, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.propState = createPropState(this.world);
    this.taskState = createTaskState({ propState: this.propState });
    this.adventurerState = createAdventurerState(this.world);
    this.trapState = createTrapState(this.world);
    this.polishState = createPolishState();
    this.runState = {
      durationMs: RUN_DURATION_MS,
      remainingMs: RUN_DURATION_MS,
      ended: false,
      endReason: null,
      propsThrown: 0,
      stats: null,
      review: null,
    };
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

    if (this.gameState === GAME_STATES.title) {
      if (inputSnapshot.wasPressed("start") || inputSnapshot.wasPressed("use")) {
        this.resetRun();
        this.gameState = GAME_STATES.playing;
      }

      return;
    }

    if (this.gameState === GAME_STATES.paused) {
      if (inputSnapshot.wasPressed("pause")) {
        this.gameState = GAME_STATES.playing;
      }

      return;
    }

    if (this.gameState === GAME_STATES.performanceReview) {
      if (inputSnapshot.wasPressed("restart")) {
        this.resetRun();
        this.gameState = GAME_STATES.playing;
      }

      return;
    }

    if (inputSnapshot.wasPressed("pause")) {
      this.gameState = GAME_STATES.paused;
      return;
    }

    this.runState.remainingMs = Math.max(0, this.runState.remainingMs - deltaMs);

    if (this.runState.remainingMs <= 0) {
      this.endRun("time");
      return;
    }

    updatePlayer(this.player, inputSnapshot, this.world, deltaMs);
    const spottedBeforeUpdate = this.adventurerState.spottedBy !== null;
    updateAdventurers(
      this.adventurerState,
      this.world,
      deltaMs,
      this.player,
      inputSnapshot,
      this.propState,
    );
    this.captureNewSpotting(spottedBeforeUpdate);

    if (this.adventurerState.caught) {
      this.endRun("caught");
      return;
    }

    updateCarriedProp(this.propState, this.player);
    const thrownBeforeUpdate = activeThrownProps(this.propState);
    const trapPulseBeforeUpdate = new Map(this.trapState.traps.map((trap) => [trap.id, trap.pulseMs]));

    updateThrownProps(this.propState, this.world, deltaMs, this.adventurerState);
    updateTraps(this.trapState, this.adventurerState, deltaMs);
    this.captureThrowImpacts(thrownBeforeUpdate);
    this.captureTrapTriggers(trapPulseBeforeUpdate);

    if (this.trapState.message) {
      this.propState.message = this.trapState.message;
    }

    if (inputSnapshot.wasPressed("interact")) {
      interactWithProps(this.propState, this.player, this.world);
    }

    if (inputSnapshot.wasPressed("use")) {
      if (throwHeldProp(this.propState, this.player)) {
        this.runState.propsThrown += 1;
      }
    }

    const taskResult = updateTaskState(this.taskState, this.propState, this.world);

    if (taskResult.completed) {
      this.propState.message = taskResult.bark;
      this.addFloatingText(nextBark(this.polishState), this.player.x, this.player.y - 26, COLORS.torch);
    }

    updateCamera(this.camera, this.world, this.player, CANVAS_WIDTH, CANVAS_HEIGHT);
    updatePolish(this.polishState, deltaMs);
  }

  endRun(reason) {
    if (this.runState.ended) {
      return;
    }

    this.runState.ended = true;
    this.runState.endReason = reason;
    this.runState.stats = createRunStats({
      taskState: this.taskState,
      adventurerState: this.adventurerState,
      propsThrown: this.runState.propsThrown,
      propState: this.propState,
      remainingMs: this.runState.remainingMs,
    });
    this.runState.review = buildPerformanceReview(this.runState.stats, reason);
    this.gameState = GAME_STATES.performanceReview;
  }

  draw(alpha = 0) {
    const ctx = this.context;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.save();
    applyScreenShake(ctx, this.polishState);
    renderDungeon(ctx, this.world, this.camera);
    renderTraps(ctx, this.trapState, this.camera);
    renderProps(ctx, this.propState, this.camera);
    renderAdventurers(ctx, this.adventurerState, this.camera, this.elapsedMs);
    renderPlayer(ctx, this.player, this.camera, this.elapsedMs);
    renderPolish(ctx, this.polishState, this.camera);
    ctx.restore();

    if (this.gameState === GAME_STATES.title) {
      this.drawTitleOverlay(ctx);
      return;
    }

    this.drawMapLabel(ctx);
    this.drawRunPanel(ctx);
    this.drawTaskPanel(ctx);
    this.drawStealthPanel(ctx);
    this.drawInteractionPrompt(ctx);
    this.drawHelpPanel(ctx);
    this.drawDebugInput(ctx, alpha);

    if (this.gameState === GAME_STATES.paused) {
      this.drawPauseOverlay(ctx);
    } else if (this.gameState === GAME_STATES.performanceReview) {
      this.drawReviewOverlay(ctx);
    }
  }

  captureThrowImpacts(thrownBeforeUpdate) {
    for (const previous of thrownBeforeUpdate) {
      const prop = this.propState.props.find((candidate) => candidate.id === previous.id);

      if (!prop || prop.thrown) {
        continue;
      }

      this.spawnParticles(prop.x, prop.y, propColorForPolish(prop), 10, 104);
      this.addFloatingText("bonk", prop.x, prop.y - 18, COLORS.text);
      this.addShake(110, 2.2);
    }
  }

  captureNewSpotting(spottedBeforeUpdate) {
    if (spottedBeforeUpdate || !this.adventurerState.spottedBy) {
      return;
    }

    this.addFloatingText("NOTHING HERE!", this.player.x, this.player.y - 30, "#d96f45");
    this.addShake(90, 1.6);
  }

  captureTrapTriggers(trapPulseBeforeUpdate) {
    for (const trap of this.trapState.traps) {
      const previousPulseMs = trapPulseBeforeUpdate.get(trap.id) ?? 0;

      if (previousPulseMs > 0 || trap.pulseMs <= 0) {
        continue;
      }

      this.spawnParticles(trap.x, trap.y, trap.kind === "slow" ? COLORS.moss : "#d96f45", 16, 136);
      this.addFloatingText(trap.kind === "slow" ? "slime shift" : "sproing", trap.x, trap.y - 20, COLORS.torch);
      this.addShake(trap.kind === "slow" ? 140 : 190, trap.kind === "slow" ? 2.5 : 4.5);
    }
  }

  spawnParticles(x, y, color, count, lifeMs) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + this.polishState.particleSeed * 0.9;
      const speed = 38 + ((index * 17 + this.polishState.particleSeed * 11) % 58);

      this.polishState.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        ageMs: 0,
        lifeMs,
        color,
        size: 2 + (index % 3),
      });
      this.polishState.particleSeed += 1;
    }

    if (this.polishState.particles.length > MAX_PARTICLES) {
      this.polishState.particles.splice(0, this.polishState.particles.length - MAX_PARTICLES);
    }
  }

  addFloatingText(text, x, y, color) {
    this.polishState.floatingTexts.push({
      text,
      x,
      y,
      vy: -22,
      ageMs: 0,
      lifeMs: 920,
      color,
    });

    if (this.polishState.floatingTexts.length > 10) {
      this.polishState.floatingTexts.shift();
    }
  }

  addShake(durationMs, magnitude) {
    this.polishState.shakeMs = Math.max(this.polishState.shakeMs, durationMs);
    this.polishState.shakeMagnitude = Math.max(this.polishState.shakeMagnitude, magnitude);
  }

  drawTitleOverlay(ctx) {
    const panelX = CANVAS_WIDTH / 2 - 292;
    const panelY = 56;
    const textX = panelX + 36;

    ctx.fillStyle = "rgba(24, 19, 26, 0.78)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#18131a";
    ctx.fillRect(panelX, panelY, 584, 404);
    ctx.strokeStyle = COLORS.torch;
    ctx.lineWidth = 3;
    ctx.strokeRect(panelX + 1.5, panelY + 1.5, 581, 401);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.torch;
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText("Goblin Errand Goblin", CANVAS_WIDTH / 2, panelY + 34);

    ctx.fillStyle = COLORS.text;
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText("Do unpaid dungeon chores while heroes ruin the workplace.", CANVAS_WIDTH / 2, panelY + 92);

    ctx.textAlign = "left";
    ctx.font = "600 16px system-ui, sans-serif";
    const premiseLines = [
      "The boss keeps assigning errands. Grab props, deliver the right junk,",
      "hide in mossy corners, and make adventurers regret entering the dungeon.",
    ];
    drawTextLines(ctx, premiseLines, textX, panelY + 132, 22);

    ctx.fillStyle = COLORS.moss;
    const controlLines = [
      "Move: WASD or Arrow Keys",
      "Interact / pick up / drop: E",
      "Throw held item: Space",
      "Sneak: Shift",
      "Pause: Escape",
      "Restart after review: R",
    ];
    drawTextLines(ctx, controlLines, textX, panelY + 204, 24);

    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.text;
    ctx.font = "800 18px system-ui, sans-serif";
    ctx.fillText("Press Enter or Space to start", CANVAS_WIDTH / 2, panelY + 352);
  }

  drawPauseOverlay(ctx) {
    ctx.fillStyle = "rgba(24, 19, 26, 0.64)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#18131a";
    ctx.fillRect(CANVAS_WIDTH / 2 - 190, CANVAS_HEIGHT / 2 - 82, 380, 164);
    ctx.strokeStyle = COLORS.torch;
    ctx.lineWidth = 3;
    ctx.strokeRect(CANVAS_WIDTH / 2 - 188.5, CANVAS_HEIGHT / 2 - 80.5, 377, 161);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.torch;
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("Paused", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 52);

    ctx.fillStyle = COLORS.text;
    ctx.font = "600 16px system-ui, sans-serif";
    ctx.fillText("Escape resumes the errand shift.", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 4);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText("Timer, patrols, traps, and thrown props are stopped.", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 28);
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

  drawRunPanel(ctx) {
    const panelX = 414;
    const panelY = 20;
    const panelWidth = 136;
    const stats = createRunStats({
      taskState: this.taskState,
      adventurerState: this.adventurerState,
      propsThrown: this.runState.propsThrown,
      propState: this.propState,
      remainingMs: this.runState.remainingMs,
    });

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(panelX, panelY, panelWidth, 74);

    ctx.fillStyle = this.runState.remainingMs <= 30000 ? "#d96f45" : COLORS.torch;
    ctx.font = "800 19px system-ui, sans-serif";
    ctx.fillText(formatRunTime(this.runState.remainingMs), panelX + 14, panelY + 12);

    ctx.fillStyle = COLORS.text;
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(`Score ${scoreRun(stats)}`, panelX + 14, panelY + 38);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText(
      `Spotted ${stats.timesSpotted}  Throws ${stats.propsThrown}`,
      panelX + 14,
      panelY + 56,
    );
  }

  drawHelpPanel(ctx) {
    const panelX = CANVAS_WIDTH - 238;
    const panelY = CANVAS_HEIGHT - 124;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(panelX, panelY, 214, 96);

    ctx.fillStyle = COLORS.text;
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText("Controls", panelX + 12, panelY + 10);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText("WASD/Arrows move  |  Shift sneak", panelX + 12, panelY + 31);
    ctx.fillText("E interact/drop  |  Space throw", panelX + 12, panelY + 51);
    ctx.fillText("Escape pause", panelX + 12, panelY + 71);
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

  drawReviewOverlay(ctx) {
    if (this.gameState !== GAME_STATES.performanceReview || !this.runState.review || !this.runState.stats) {
      return;
    }

    const stats = this.runState.stats;
    const review = this.runState.review;
    const panelX = CANVAS_WIDTH / 2 - 250;
    const panelY = 78;
    const lineX = panelX + 38;
    let lineY = panelY + 140;

    ctx.fillStyle = "rgba(24, 19, 26, 0.72)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#18131a";
    ctx.fillRect(panelX, panelY, 500, 384);
    ctx.strokeStyle = COLORS.torch;
    ctx.lineWidth = 3;
    ctx.strokeRect(panelX + 1.5, panelY + 1.5, 497, 381);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = COLORS.torch;
    ctx.font = "800 34px system-ui, sans-serif";
    ctx.fillText("Performance Review", CANVAS_WIDTH / 2, panelY + 28);

    ctx.fillStyle = COLORS.text;
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillText(review.reasonLabel, CANVAS_WIDTH / 2, panelY + 74);

    ctx.fillStyle = COLORS.moss;
    ctx.font = "800 24px system-ui, sans-serif";
    ctx.fillText(`${review.rank} | ${review.score} pts`, CANVAS_WIDTH / 2, panelY + 104);

    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.text;
    ctx.font = "600 16px system-ui, sans-serif";
    const statLines = [
      `Errands completed: ${stats.errandsCompleted}`,
      `Adventurers inconvenienced: ${stats.adventurersInconvenienced}`,
      `Times spotted: ${stats.timesSpotted}`,
      `Props thrown: ${stats.propsThrown}`,
      `Suspicious sandwich mistakes: ${stats.suspiciousSandwichMistakes}`,
    ];

    for (const line of statLines) {
      ctx.fillText(line, lineX, lineY);
      lineY += 24;
    }

    ctx.fillStyle = COLORS.moss;
    ctx.font = "600 15px system-ui, sans-serif";
    const commentLines = wrapCanvasText(ctx, review.comment, 424, 2);
    drawTextLines(ctx, commentLines, lineX, lineY + 10, 20);

    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.text;
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Press R to restart with a clean dungeon shift.", CANVAS_WIDTH / 2, panelY + 344);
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

function createPolishState() {
  return {
    particles: [],
    floatingTexts: [],
    shakeMs: 0,
    shakeMagnitude: 0,
    particleSeed: 1,
    barkIndex: 0,
  };
}

function updatePolish(polishState, deltaMs) {
  polishState.shakeMs = Math.max(0, polishState.shakeMs - deltaMs);

  if (polishState.shakeMs <= 0) {
    polishState.shakeMagnitude = 0;
  }

  for (const particle of polishState.particles) {
    const seconds = deltaMs / 1000;
    particle.ageMs += deltaMs;
    particle.x += particle.vx * seconds;
    particle.y += particle.vy * seconds;
    particle.vy += 90 * seconds;
  }

  for (const text of polishState.floatingTexts) {
    const seconds = deltaMs / 1000;
    text.ageMs += deltaMs;
    text.y += text.vy * seconds;
  }

  polishState.particles = polishState.particles.filter((particle) => particle.ageMs < particle.lifeMs);
  polishState.floatingTexts = polishState.floatingTexts.filter((text) => text.ageMs < text.lifeMs);
}

function activeThrownProps(propState) {
  return propState.props
    .filter((prop) => prop.thrown)
    .map((prop) => ({ id: prop.id, x: prop.x, y: prop.y }));
}

function applyScreenShake(ctx, polishState) {
  if (!polishState || polishState.shakeMs <= 0 || polishState.shakeMagnitude <= 0) {
    return;
  }

  const phase = polishState.shakeMs * 0.11;
  const falloff = Math.min(1, polishState.shakeMs / 190);
  const amount = polishState.shakeMagnitude * falloff;
  ctx.translate(Math.sin(phase) * amount, Math.cos(phase * 1.37) * amount);
}

function nextBark(polishState) {
  const bark = FLOATING_BARKS[polishState.barkIndex % FLOATING_BARKS.length];
  polishState.barkIndex += 1;
  return bark;
}

function propColorForPolish(prop) {
  if (prop.tags.includes("suspicious")) {
    return "#b66f5b";
  }

  if (prop.tags.includes("shiny")) {
    return COLORS.torch;
  }

  if (prop.tags.includes("spooky")) {
    return "#cfc8b5";
  }

  return COLORS.text;
}
