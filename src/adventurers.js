export const ADVENTURER_RADIUS = 11;

const DEFAULT_WAIT_MS = 520;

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
  };
}

export function updateAdventurers(adventurerState, world, deltaMs) {
  for (const adventurer of adventurerState.adventurers) {
    updateAdventurer(adventurer, world, deltaMs);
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
    waitTimerMs: DEFAULT_WAIT_MS,
    waypointIndex: 1 % waypoints.length,
    waypoints,
  };
}

function updateAdventurer(adventurer, world, deltaMs) {
  if (adventurer.waitTimerMs > 0) {
    adventurer.waitTimerMs = Math.max(0, adventurer.waitTimerMs - deltaMs);
    adventurer.state = "waiting";
    return;
  }

  const target = adventurer.waypoints[adventurer.waypointIndex];
  const dx = target.x - adventurer.x;
  const dy = target.y - adventurer.y;
  const distance = Math.hypot(dx, dy);
  const stepDistance = adventurer.speed * (deltaMs / 1000);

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
