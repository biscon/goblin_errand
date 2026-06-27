import { TILE_SIZE } from "./mapData.js";

export const PLAYER_RADIUS = 10;
export const PLAYER_SPEED = 116;

export function createPlayer(world) {
  const spawn = world.tileToWorldCenter(2, 13);

  if (world.circleIntersectsSolid(spawn.x, spawn.y, PLAYER_RADIUS)) {
    throw new Error("Player spawn intersects a solid tile.");
  }

  return {
    x: spawn.x,
    y: spawn.y,
    radius: PLAYER_RADIUS,
    speed: PLAYER_SPEED,
    facingX: 0,
    facingY: 1,
    moving: false,
  };
}

export function updatePlayer(player, inputSnapshot, world, deltaMs) {
  const movement = inputSnapshot.movementVector();
  const distance = player.speed * (deltaMs / 1000);
  const dx = movement.x * distance;
  const dy = movement.y * distance;

  player.moving = movement.x !== 0 || movement.y !== 0;

  if (player.moving) {
    player.facingX = movement.x;
    player.facingY = movement.y;
  }

  moveAxis(player, world, dx, 0);
  moveAxis(player, world, 0, dy);
}

function moveAxis(player, world, dx, dy) {
  if (dx === 0 && dy === 0) {
    return;
  }

  const nextX = player.x + dx;
  const nextY = player.y + dy;

  if (!world.circleIntersectsSolid(nextX, nextY, player.radius)) {
    player.x = nextX;
    player.y = nextY;
  }
}

export function createCamera(world, player, viewportWidth, viewportHeight) {
  return updateCamera({ x: 0, y: 0 }, world, player, viewportWidth, viewportHeight);
}

export function updateCamera(camera, world, player, viewportWidth, viewportHeight) {
  const targetX = player.x - viewportWidth / 2;
  const targetY = player.y - viewportHeight / 2;

  camera.x = clampCamera(targetX, world.width, viewportWidth);
  camera.y = clampCamera(targetY, world.height, viewportHeight);
  return camera;
}

function clampCamera(value, worldSize, viewportSize) {
  if (worldSize <= viewportSize) {
    return Math.floor((worldSize - viewportSize) / 2);
  }

  const max = worldSize - viewportSize;
  return Math.min(Math.max(value, 0), max);
}

export function playerTile(player) {
  return {
    tx: Math.floor(player.x / TILE_SIZE),
    ty: Math.floor(player.y / TILE_SIZE),
  };
}
