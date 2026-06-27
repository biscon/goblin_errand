import {
  DUNGEON_MAP,
  MAP_HEIGHT_TILES,
  MAP_WIDTH_TILES,
  TILE_SIZE,
  TILE_TYPES,
} from "./mapData.js";
import { clamp, rangeOverlap } from "./math.js";

export class World {
  constructor(mapRows = DUNGEON_MAP) {
    this.mapRows = mapRows;
    this.heightTiles = mapRows.length;
    this.widthTiles = mapRows[0]?.length ?? 0;
    this.width = this.widthTiles * TILE_SIZE;
    this.height = this.heightTiles * TILE_SIZE;
  }

  tileAt(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.widthTiles || ty >= this.heightTiles) {
      return TILE_TYPES.wall;
    }

    return this.mapRows[ty][tx];
  }

  isSolidTile(tx, ty) {
    return this.tileAt(tx, ty) === TILE_TYPES.wall;
  }

  worldToTile(x, y) {
    return {
      tx: Math.floor(x / TILE_SIZE),
      ty: Math.floor(y / TILE_SIZE),
    };
  }

  tileToWorldCenter(tx, ty) {
    return {
      x: tx * TILE_SIZE + TILE_SIZE / 2,
      y: ty * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  circleIntersectsSolid(x, y, radius) {
    const minTx = Math.floor((x - radius) / TILE_SIZE);
    const maxTx = Math.floor((x + radius) / TILE_SIZE);
    const minTy = Math.floor((y - radius) / TILE_SIZE);
    const maxTy = Math.floor((y + radius) / TILE_SIZE);

    for (let ty = minTy; ty <= maxTy; ty += 1) {
      for (let tx = minTx; tx <= maxTx; tx += 1) {
        if (this.isSolidTile(tx, ty) && circleIntersectsTile(x, y, radius, tx, ty)) {
          return true;
        }
      }
    }

    return false;
  }

  markersFor(tileType) {
    const markers = [];

    for (let ty = 0; ty < this.heightTiles; ty += 1) {
      for (let tx = 0; tx < this.widthTiles; tx += 1) {
        if (this.tileAt(tx, ty) === tileType) {
          markers.push({ tx, ty, ...this.tileToWorldCenter(tx, ty) });
        }
      }
    }

    return markers;
  }
}

export function isSolidTile(tx, ty) {
  return defaultWorld.isSolidTile(tx, ty);
}

export function worldToTile(x, y) {
  return defaultWorld.worldToTile(x, y);
}

export function tileToWorldCenter(tx, ty) {
  return defaultWorld.tileToWorldCenter(tx, ty);
}

export function circleIntersectsSolid(x, y, radius) {
  return defaultWorld.circleIntersectsSolid(x, y, radius);
}

export function circleIntersectsTile(x, y, radius, tx, ty) {
  const left = tx * TILE_SIZE;
  const right = left + TILE_SIZE;
  const top = ty * TILE_SIZE;
  const bottom = top + TILE_SIZE;

  if (!rangeOverlap(x - radius, x + radius, left, right)) {
    return false;
  }

  if (!rangeOverlap(y - radius, y + radius, top, bottom)) {
    return false;
  }

  const closestX = clamp(x, left, right);
  const closestY = clamp(y, top, bottom);
  return Math.hypot(x - closestX, y - closestY) <= radius;
}

export const defaultWorld = new World(DUNGEON_MAP);

if (MAP_WIDTH_TILES !== defaultWorld.widthTiles || MAP_HEIGHT_TILES !== defaultWorld.heightTiles) {
  throw new Error("Dungeon map dimensions are inconsistent.");
}
