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

export function renderDungeon(ctx, world) {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const offsetX = Math.floor((CANVAS_WIDTH - world.width) / 2);
  const offsetY = Math.floor((CANVAS_HEIGHT - world.height) / 2);

  ctx.save();
  ctx.translate(offsetX, offsetY);

  for (let ty = 0; ty < world.heightTiles; ty += 1) {
    for (let tx = 0; tx < world.widthTiles; tx += 1) {
      drawTile(ctx, world.tileAt(tx, ty), tx, ty);
    }
  }

  drawMarkers(ctx, world);
  ctx.restore();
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
