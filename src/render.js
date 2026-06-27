import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from "./constants.js";
import { TILE_SIZE, TILE_TYPES } from "./mapData.js";

const TILE_COLORS = {
  [TILE_TYPES.floor]: COLORS.floor,
  [TILE_TYPES.wall]: COLORS.wall,
  [TILE_TYPES.boss]: "#5b3b55",
  [TILE_TYPES.hiding]: "#2f4f3a",
  [TILE_TYPES.trap]: "#5a3b32",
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

export function renderPlayer(ctx, player, camera = { x: 0, y: 0 }) {
  const x = Math.round(player.x - camera.x);
  const y = Math.round(player.y - camera.y);

  ctx.save();

  ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
  ctx.beginPath();
  ctx.ellipse(x, y + 9, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#75b84a";
  ctx.beginPath();
  ctx.arc(x, y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5e963a";
  ctx.fillRect(x - 8, y - 13, 6, 8);
  ctx.fillRect(x + 2, y - 13, 6, 8);

  const eyeX = Math.sign(player.facingX) * 3;
  const eyeY = Math.max(-2, Math.min(3, player.facingY * 3));
  ctx.fillStyle = "#101014";
  ctx.fillRect(x - 5 + eyeX, y - 3 + eyeY, 3, 3);
  ctx.fillRect(x + 3 + eyeX, y - 3 + eyeY, 3, 3);

  ctx.strokeStyle = "#e7f0bf";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + player.facingX * 15, y + player.facingY * 15);
  ctx.stroke();

  ctx.restore();
}

export function renderProps(ctx, propState, camera = { x: 0, y: 0 }) {
  for (const prop of propState.props) {
    drawProp(ctx, prop, camera);
  }
}

export function renderAdventurers(ctx, adventurerState, camera = { x: 0, y: 0 }) {
  for (const adventurer of adventurerState.adventurers) {
    drawDetectionCone(ctx, adventurer, camera);
  }

  for (const adventurer of adventurerState.adventurers) {
    drawAdventurer(ctx, adventurer, camera);
  }
}

export function renderTraps(ctx, trapState, camera = { x: 0, y: 0 }) {
  for (const trap of trapState.traps) {
    drawTrap(ctx, trap, camera);
  }
}

function drawTile(ctx, tile, tx, ty) {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;

  ctx.fillStyle = TILE_COLORS[tile] ?? COLORS.floor;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  if (tile !== TILE_TYPES.wall) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  }

  if (tile === TILE_TYPES.wall) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(x, y + TILE_SIZE - 6, TILE_SIZE, 6);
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

function drawAdventurer(ctx, adventurer, camera) {
  const x = Math.round(adventurer.x - camera.x);
  const y = Math.round(adventurer.y - camera.y);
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
