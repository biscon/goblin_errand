import { TILE_TYPES } from "./mapData.js";
import { heldProp } from "./props.js";

export const ADVENTURER_RADIUS = 11;
export const DETECTION_RADIUS = 118;
export const DETECTION_FOV_RADIANS = Math.PI * 0.68;
export const ALERT_GRACE_MS = 900;

const DEFAULT_WAIT_MS = 520;
const SUSPICIOUS_DETECTION_BONUS = 38;
const ALERT_DECAY_MS = 420;
const FOV_COSINE = Math.cos(DETECTION_FOV_RADIANS / 2);
const SLOW_SPEED_MULTIPLIER = 0.42;

const ADVENTURER_DEFINITIONS = [
  {
    id: "fighter",
    label: "Fighter",
    color: "#c65f54",
    speed: 72,
    waypoints: [
      { tx: 18, ty: 6 },
      { tx: 22, ty: 6 },
      { tx: 22, ty: 11 },
      { tx: 18, ty: 11 },
    ],
  },
  {
    id: "cleric",
    label: "Cleric",
    color: "#d8e6f0",
    speed: 62,
    waypoints: [
      { tx: 2, ty: 13 },
      { tx: 8, ty: 13 },
      { tx: 8, ty: 9 },
      { tx: 6, ty: 9 },
    ],
  },
  {
    id: "bard",
    label: "Bard",
    color: "#b979d0",
    speed: 66,
    waypoints: [
      { tx: 2, ty: 1 },
      { tx: 10, ty: 1 },
      { tx: 10, ty: 3 },
      { tx: 7, ty: 3 },
    ],
  },
  {
    id: "thief",
    label: "Thief",
    color: "#6fb0c9",
    speed: 82,
    waypoints: [
      { tx: 14, ty: 8 },
      { tx: 17, ty: 8 },
      { tx: 17, ty: 12 },
      { tx: 14, ty: 12 },
    ],
  },
];

export function createAdventurerState(world) {
  return {
    adventurers: ADVENTURER_DEFINITIONS.map((definition) => createAdventurer(definition, world)),
    alertMs: 0,
    spottedBy: null,
    status: "safe",
    caught: false,
    hidden: false,
    danger: false,
    inconveniencedCount: 0,
    timesSpotted: 0,
  };
}

export function updateAdventurers(adventurerState, world, deltaMs, player = null, inputSnapshot = null, propState = null) {
  for (const adventurer of adventurerState.adventurers) {
    updateAdventurer(adventurer, world, deltaMs);
  }

  if (player && inputSnapshot && propState) {
    updateDetection(adventurerState, world, player, inputSnapshot, propState, deltaMs);
  }
}

function createAdventurer(definition, world) {
  const waypoints = definition.waypoints.map((waypoint) => {
    const position = world.tileToWorldCenter(waypoint.tx, waypoint.ty);

    if (world.circleIntersectsSolid(position.x, position.y, ADVENTURER_RADIUS)) {
      throw new Error(`${definition.id} waypoint ${waypoint.tx},${waypoint.ty} intersects a wall.`);
    }

    return { ...waypoint, ...position };
  });
  const spawn = waypoints[0];

  return {
    id: definition.id,
    label: definition.label,
    color: definition.color,
    x: spawn.x,
    y: spawn.y,
    radius: ADVENTURER_RADIUS,
    speed: definition.speed,
    facingX: 0,
    facingY: 1,
    state: "waiting",
    detectionRadius: DETECTION_RADIUS,
    detectionFovRadians: DETECTION_FOV_RADIANS,
    seesPlayer: false,
    stunTimerMs: 0,
    slowTimerMs: 0,
    waitTimerMs: DEFAULT_WAIT_MS,
    waypointIndex: 1 % waypoints.length,
    waypoints,
  };
}

export function inconvenienceAdventurer(adventurerState, adventurer, kind, durationMs) {
  if (kind === "slow") {
    adventurer.slowTimerMs = Math.max(adventurer.slowTimerMs, durationMs);
  } else {
    adventurer.stunTimerMs = Math.max(adventurer.stunTimerMs, durationMs);
  }

  adventurer.waitTimerMs = Math.max(adventurer.waitTimerMs, Math.min(durationMs, 480));
  adventurer.seesPlayer = false;
  adventurerState.inconveniencedCount += 1;
}

export function updateDetection(adventurerState, world, player, inputSnapshot, propState, deltaMs) {
  if (adventurerState.caught) {
    adventurerState.status = "caught";
    return adventurerState;
  }

  const hidden = isPlayerHidden(world, player, inputSnapshot);
  const suspicious = isPlayerSuspicious(propState);
  const seenBy = hidden ? null : firstSpottingAdventurer(adventurerState.adventurers, world, player, suspicious);
  const wasSeen = adventurerState.spottedBy !== null;

  for (const adventurer of adventurerState.adventurers) {
    adventurer.seesPlayer = adventurer === seenBy;
  }

  if (seenBy) {
    if (!wasSeen) {
      adventurerState.timesSpotted += 1;
    }

    adventurerState.alertMs = Math.min(ALERT_GRACE_MS, adventurerState.alertMs + deltaMs);
    adventurerState.spottedBy = seenBy;
  } else {
    adventurerState.alertMs = Math.max(0, adventurerState.alertMs - deltaMs * 0.65);
    adventurerState.spottedBy = null;
  }

  adventurerState.hidden = hidden;
  adventurerState.danger = adventurerState.alertMs > ALERT_DECAY_MS;

  if (adventurerState.alertMs >= ALERT_GRACE_MS) {
    adventurerState.caught = true;
    adventurerState.status = "caught";
  } else if (hidden) {
    adventurerState.status = "hidden";
  } else if (seenBy) {
    adventurerState.status = adventurerState.danger ? "danger" : "spotted";
  } else {
    adventurerState.status = "safe";
  }

  return adventurerState;
}

function updateAdventurer(adventurer, world, deltaMs) {
  adventurer.stunTimerMs = Math.max(0, adventurer.stunTimerMs - deltaMs);
  adventurer.slowTimerMs = Math.max(0, adventurer.slowTimerMs - deltaMs);

  if (adventurer.stunTimerMs > 0) {
    adventurer.state = "stunned";
    return;
  }

  if (adventurer.waitTimerMs > 0) {
    adventurer.waitTimerMs = Math.max(0, adventurer.waitTimerMs - deltaMs);
    adventurer.state = "waiting";
    return;
  }

  const target = adventurer.waypoints[adventurer.waypointIndex];
  const dx = target.x - adventurer.x;
  const dy = target.y - adventurer.y;
  const distance = Math.hypot(dx, dy);
  const speedMultiplier = adventurer.slowTimerMs > 0 ? SLOW_SPEED_MULTIPLIER : 1;
  const stepDistance = adventurer.speed * speedMultiplier * (deltaMs / 1000);

  if (distance <= stepDistance) {
    adventurer.x = target.x;
    adventurer.y = target.y;
    advanceWaypoint(adventurer, DEFAULT_WAIT_MS);
    return;
  }

  const moveX = (dx / distance) * stepDistance;
  const moveY = (dy / distance) * stepDistance;
  const nextX = adventurer.x + moveX;
  const nextY = adventurer.y + moveY;

  adventurer.facingX = dx / distance;
  adventurer.facingY = dy / distance;
  adventurer.state = "patrolling";

  if (world.circleIntersectsSolid(nextX, nextY, adventurer.radius)) {
    advanceWaypoint(adventurer, DEFAULT_WAIT_MS);
    return;
  }

  adventurer.x = nextX;
  adventurer.y = nextY;
}

function advanceWaypoint(adventurer, waitMs) {
  adventurer.waypointIndex = (adventurer.waypointIndex + 1) % adventurer.waypoints.length;
  adventurer.waitTimerMs = waitMs;
  adventurer.state = "waiting";
}

function firstSpottingAdventurer(adventurers, world, player, suspicious) {
  for (const adventurer of adventurers) {
    if (canSeePlayer(adventurer, world, player, suspicious)) {
      return adventurer;
    }
  }

  return null;
}

function canSeePlayer(adventurer, world, player, suspicious) {
  if (adventurer.stunTimerMs > 0) {
    return false;
  }

  const dx = player.x - adventurer.x;
  const dy = player.y - adventurer.y;
  const distance = Math.hypot(dx, dy);
  const detectionRadius = adventurer.detectionRadius + (suspicious ? SUSPICIOUS_DETECTION_BONUS : 0);

  if (distance > detectionRadius || distance === 0) {
    return false;
  }

  const directionX = dx / distance;
  const directionY = dy / distance;
  const facingDot = directionX * adventurer.facingX + directionY * adventurer.facingY;

  if (facingDot < FOV_COSINE) {
    return false;
  }

  return world.hasLineOfSight(adventurer.x, adventurer.y, player.x, player.y);
}

function isPlayerHidden(world, player, inputSnapshot) {
  const tile = world.worldToTile(player.x, player.y);
  return inputSnapshot.isDown("sneak") && world.tileAt(tile.tx, tile.ty) === TILE_TYPES.hiding;
}

function isPlayerSuspicious(propState) {
  const prop = heldProp(propState);
  return Boolean(prop?.tags.some((tag) => tag === "suspicious" || tag === "shiny"));
}
