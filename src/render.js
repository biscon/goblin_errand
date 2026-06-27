import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from "./constants.js";
import { TILE_SIZE, TILE_TYPES } from "./mapData.js";

const TILE_COLORS = {
  [TILE_TYPES.floor]: COLORS.floor,
  [TILE_TYPES.wall]: COLORS.wall,
  [TILE_TYPES.boss]: "#68445d",
  [TILE_TYPES.hiding]: "#315c40",
  [TILE_TYPES.trap]: "#633e34",
  [TILE_TYPES.propSpawn]: COLORS.floor,
};

export function renderDungeon(ctx, world, camera = { x: 0, y: 0 }) {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.save();
  ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));

  for (let ty = 0; ty < world.heightTiles; ty += 1) {
    for (let tx = 0; tx < world.widthTiles; tx += 1) {
      drawTile(ctx, world.tileAt(tx, ty), tx, ty);
    }
  }

  drawMarkers(ctx, world);
  ctx.restore();
}

export function renderPlayer(ctx, player, camera = { x: 0, y: 0 }, elapsedMs = 0) {
  const x = Math.round(player.x - camera.x);
  const bob = player.moving ? Math.sin(elapsedMs * 0.018) * 2 : Math.sin(elapsedMs * 0.006) * 0.6;
  const y = Math.round(player.y - camera.y + bob);
  const squash = player.moving ? 1 + Math.sin(elapsedMs * 0.036) * 0.045 : 1;

  ctx.save();

  ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
  ctx.beginPath();
  ctx.ellipse(x, y + 9, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y);
  ctx.scale(1 + (squash - 1) * 0.4, 1 / squash);

  ctx.fillStyle = "#75b84a";
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5e963a";
  ctx.fillRect(-8, -13, 6, 8);
  ctx.fillRect(2, -13, 6, 8);

  const eyeX = Math.sign(player.facingX) * 3;
  const eyeY = Math.max(-2, Math.min(3, player.facingY * 3));
  ctx.fillStyle = "#101014";
  ctx.fillRect(-5 + eyeX, -3 + eyeY, 3, 3);
  ctx.fillRect(3 + eyeX, -3 + eyeY, 3, 3);

  ctx.strokeStyle = "#e7f0bf";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(player.facingX * 15, player.facingY * 15);
  ctx.stroke();

  ctx.restore();
}

export function renderProps(ctx, propState, camera = { x: 0, y: 0 }) {
  for (const prop of propState.props) {
    drawProp(ctx, prop, camera);
  }
}

export function renderAdventurers(ctx, adventurerState, camera = { x: 0, y: 0 }, elapsedMs = 0) {
  for (const adventurer of adventurerState.adventurers) {
    drawDetectionCone(ctx, adventurer, camera);
  }

  for (const adventurer of adventurerState.adventurers) {
    drawAdventurer(ctx, adventurer, camera, elapsedMs);
  }
}

export function renderTraps(ctx, trapState, camera = { x: 0, y: 0 }) {
  for (const trap of trapState.traps) {
    drawTrap(ctx, trap, camera);
  }
}

export function renderPolish(ctx, polishState, camera = { x: 0, y: 0 }) {
  if (!polishState) {
    return;
  }

  for (const particle of polishState.particles) {
    const lifeRatio = particle.ageMs / particle.lifeMs;
    const x = Math.round(particle.x - camera.x);
    const y = Math.round(particle.y - camera.y);

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - lifeRatio);
    ctx.fillStyle = particle.color;
    ctx.fillRect(x - particle.size / 2, y - particle.size / 2, particle.size, particle.size);
    ctx.restore();
  }

  for (const text of polishState.floatingTexts) {
    const lifeRatio = text.ageMs / text.lifeMs;
    const x = Math.round(text.x - camera.x);
    const y = Math.round(text.y - camera.y);

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - lifeRatio);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#18131a";
    ctx.strokeText(text.text, x, y);
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, x, y);
    ctx.restore();
  }
}

function drawTile(ctx, tile, tx, ty) {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;

  ctx.fillStyle = TILE_COLORS[tile] ?? COLORS.floor;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  if (tile !== TILE_TYPES.wall) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    ctx.fillRect(x + TILE_SIZE - 4, y + 4, 2, TILE_SIZE - 8);
  }

  if (tile === TILE_TYPES.wall) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(x, y + TILE_SIZE - 6, TILE_SIZE, 6);
    ctx.fillStyle = "rgba(246, 238, 220, 0.04)";
    ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, 3);
  }
}

function drawMarkers(ctx, world) {
  drawBossArea(ctx, world);
  drawHidingSpots(ctx, world);
  drawTrapTiles(ctx, world);
  drawPropSpawns(ctx, world);
}

function drawBossArea(ctx, world) {
  ctx.fillStyle = "#d0a85f";

  for (const marker of world.markersFor(TILE_TYPES.boss)) {
    ctx.fillRect(marker.tx * TILE_SIZE + 9, marker.ty * TILE_SIZE + 9, 14, 14);
  }
}

function drawHidingSpots(ctx, world) {
  ctx.fillStyle = COLORS.moss;

  for (const marker of world.markersFor(TILE_TYPES.hiding)) {
    ctx.fillRect(marker.tx * TILE_SIZE + 7, marker.ty * TILE_SIZE + 8, 18, 16);
  }
}

function drawTrapTiles(ctx, world) {
  ctx.strokeStyle = "#d96f45";
  ctx.lineWidth = 2;

  for (const marker of world.markersFor(TILE_TYPES.trap)) {
    const x = marker.tx * TILE_SIZE;
    const y = marker.ty * TILE_SIZE;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 23);
    ctx.lineTo(x + 16, y + 9);
    ctx.lineTo(x + 24, y + 23);
    ctx.closePath();
    ctx.stroke();
  }
}

function drawPropSpawns(ctx, world) {
  ctx.fillStyle = COLORS.torch;

  for (const marker of world.markersFor(TILE_TYPES.propSpawn)) {
    ctx.beginPath();
    ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawProp(ctx, prop, camera) {
  const x = Math.round(prop.x - camera.x);
  const y = Math.round(prop.y - camera.y);

  ctx.save();

  if (prop.thrown) {
    ctx.strokeStyle = "rgba(246, 238, 220, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - prop.vx * 0.045, y - prop.vy * 0.045);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
  ctx.beginPath();
  ctx.ellipse(x, y + prop.radius, prop.radius + 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = propColor(prop);
  ctx.strokeStyle = "#18131a";
  ctx.lineWidth = 2;

  if (prop.type === "gear") {
    ctx.beginPath();
    ctx.arc(x, y + 3, prop.radius, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f6eedc";
    ctx.fillRect(x - 5, y + 1, 10, 3);
  } else if (prop.type === "food") {
    ctx.fillRect(x - 9, y - 5, 18, 10);
    ctx.strokeRect(x - 9, y - 5, 18, 10);
    if (prop.tags.includes("suspicious")) {
      ctx.fillStyle = "#78a858";
      ctx.fillRect(x + 2, y - 2, 4, 4);
    }
  } else if (prop.type === "tool") {
    ctx.fillRect(x - 7, y - 7, 14, 15);
    ctx.strokeRect(x - 7, y - 7, 14, 15);
    ctx.strokeStyle = "#d0a85f";
    ctx.beginPath();
    ctx.arc(x, y - 7, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, prop.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (prop.carried) {
    ctx.strokeStyle = "#f6eedc";
    ctx.lineWidth = 1;
    ctx.strokeRect(
      x - prop.radius - 4,
      y - prop.radius - 4,
      prop.radius * 2 + 8,
      prop.radius * 2 + 8,
    );
  }

  if (prop.thrown) {
    ctx.strokeStyle = COLORS.torch;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, prop.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (prop.delivered) {
    ctx.fillStyle = "#78a858";
    ctx.fillRect(x - 3, y - prop.radius - 8, 6, 6);
  }

  ctx.restore();
}

function drawTrap(ctx, trap, camera) {
  const x = Math.round(trap.x - camera.x);
  const y = Math.round(trap.y - camera.y);
  const active = trap.cooldownMs <= 0;
  const pulse = trap.pulseMs > 0;

  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.44;
  ctx.fillStyle = pulse ? "rgba(217, 111, 69, 0.34)" : "rgba(239, 179, 76, 0.12)";
  ctx.strokeStyle = pulse ? "#d96f45" : "#efb34c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, trap.radius + (pulse ? 6 : 0), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#18131a";
  ctx.font = "800 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(trap.kind === "slow" ? "~" : "!", x, y);

  ctx.fillStyle = active ? "#f6eedc" : "#9f9487";
  ctx.font = "600 10px system-ui, sans-serif";
  ctx.textBaseline = "top";
  ctx.fillText(trap.label, x, y + trap.radius + 5);
  ctx.restore();
}

function drawDetectionCone(ctx, adventurer, camera) {
  if (adventurer.stunTimerMs > 0) {
    return;
  }

  const x = Math.round(adventurer.x - camera.x);
  const y = Math.round(adventurer.y - camera.y);
  const facingAngle = Math.atan2(adventurer.facingY, adventurer.facingX);
  const halfFov = adventurer.detectionFovRadians / 2;

  ctx.save();
  ctx.fillStyle = adventurer.seesPlayer ? "rgba(217, 111, 69, 0.28)" : "rgba(239, 179, 76, 0.13)";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(
    x,
    y,
    adventurer.detectionRadius,
    facingAngle - halfFov,
    facingAngle + halfFov,
  );
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = adventurer.seesPlayer ? "rgba(217, 111, 69, 0.8)" : "rgba(239, 179, 76, 0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawAdventurer(ctx, adventurer, camera, elapsedMs) {
  const x = Math.round(adventurer.x - camera.x);
  const movingBob = adventurer.state === "patrolling" ? Math.sin(elapsedMs * 0.014 + adventurer.x * 0.07) * 1.4 : 0;
  const y = Math.round(adventurer.y - camera.y + movingBob);
  const lookX = adventurer.facingX * 9;
  const lookY = adventurer.facingY * 9;

  ctx.save();

  ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
  ctx.beginPath();
  ctx.ellipse(x, y + 10, adventurer.radius + 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = adventurer.color;
  ctx.strokeStyle = "#18131a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, adventurer.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f6eedc";
  ctx.beginPath();
  ctx.arc(x + lookX, y + lookY, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#18131a";
  ctx.font = "700 10px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(adventurer.label[0], x, y);

  ctx.fillStyle = adventurer.seesPlayer ? "#d96f45" : "#f6eedc";
  ctx.font = "600 10px system-ui, sans-serif";
  ctx.textBaseline = "bottom";
  ctx.fillText(adventurerStatusLabel(adventurer), x, y - adventurer.radius - 5);

  if (adventurer.seesPlayer) {
    drawAlertMark(ctx, x, y - adventurer.radius - 22, elapsedMs);
  }

  ctx.restore();
}

function drawAlertMark(ctx, x, y, elapsedMs) {
  const hop = Math.sin(elapsedMs * 0.03) * 2;

  ctx.save();
  ctx.translate(x, y + hop);
  ctx.fillStyle = "#d96f45";
  ctx.strokeStyle = "#18131a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f6eedc";
  ctx.font = "900 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 0, 1);
  ctx.restore();
}

function adventurerStatusLabel(adventurer) {
  if (adventurer.stunTimerMs > 0) {
    return `${adventurer.label} bonked`;
  }

  if (adventurer.slowTimerMs > 0) {
    return `${adventurer.label} slimed`;
  }

  return adventurer.label;
}

function propColor(prop) {
  if (prop.id === "skull" || prop.id === "bones") {
    return "#cfc8b5";
  }

  if (prop.id === "shiny_helmet" || prop.id === "treasure") {
    return "#efb34c";
  }

  if (prop.id === "holy_symbol") {
    return "#d8e6f0";
  }

  if (prop.id === "bucket") {
    return "#7f8b91";
  }

  return prop.tags.includes("suspicious") ? "#b66f5b" : "#d0a85f";
}
