import assert from "node:assert/strict";
import { DUNGEON_MAP, MAP_WIDTH_TILES } from "../src/mapData.js";
import {
  circleIntersectsSolid,
  defaultWorld,
  hasLineOfSight,
  isSolidTile,
  tileToWorldCenter,
  worldToTile,
} from "../src/world.js";

for (const row of DUNGEON_MAP) {
  assert.equal(row.length, MAP_WIDTH_TILES);
}

assert.equal(defaultWorld.widthTiles, 24);
assert.equal(defaultWorld.heightTiles, 15);

assert.equal(isSolidTile(0, 0), true);
assert.equal(isSolidTile(1, 1), false);
assert.equal(isSolidTile(-1, 4), true);
assert.equal(isSolidTile(24, 4), true);

assert.deepEqual(worldToTile(33, 65), { tx: 1, ty: 2 });
assert.deepEqual(tileToWorldCenter(2, 3), { x: 80, y: 112 });

const floorCenter = tileToWorldCenter(1, 1);
assert.equal(circleIntersectsSolid(floorCenter.x, floorCenter.y, 10), false);

const wallCenter = tileToWorldCenter(0, 0);
assert.equal(circleIntersectsSolid(wallCenter.x, wallCenter.y, 10), true);

const nearWall = tileToWorldCenter(1, 1);
assert.equal(circleIntersectsSolid(nearWall.x - 11, nearWall.y, 4), false);
assert.equal(circleIntersectsSolid(nearWall.x - 11, nearWall.y, 8), true);

const clearStart = tileToWorldCenter(1, 1);
const clearEnd = tileToWorldCenter(5, 1);
assert.equal(hasLineOfSight(clearStart.x, clearStart.y, clearEnd.x, clearEnd.y), true);

const blockedStart = tileToWorldCenter(10, 1);
const blockedEnd = tileToWorldCenter(12, 1);
assert.equal(hasLineOfSight(blockedStart.x, blockedStart.y, blockedEnd.x, blockedEnd.y), false);

console.log("collision tests passed");
