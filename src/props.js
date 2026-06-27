import { TILE_TYPES } from "./mapData.js";

export const PROP_RADIUS = 9;
export const INTERACTION_RADIUS = 38;
export const DROP_DISTANCE = 28;

const PROP_SPAWNS = [
  { id: "skull", type: "bone", name: "Skull", tx: 5, ty: 1, tags: ["spooky"] },
  { id: "shiny_helmet", type: "gear", name: "Shiny Helmet", tx: 9, ty: 6, tags: ["shiny"] },
  { id: "sandwich", type: "food", name: "Sandwich", tx: 17, ty: 7, tags: ["lunch"] },
  {
    id: "suspicious_sandwich",
    type: "food",
    name: "Suspicious Sandwich",
    tx: 16,
    ty: 12,
    tags: ["lunch", "suspicious"],
  },
  { id: "bones", type: "bone", name: "Bones", tx: 4, ty: 10, tags: ["spooky"] },
  { id: "holy_symbol", type: "trinket", name: "Holy Symbol", tx: 20, ty: 3, tags: ["cleric"] },
  { id: "treasure", type: "loot", name: "Treasure", tx: 12, ty: 8, tags: ["shiny"] },
  { id: "bucket", type: "tool", name: "Bucket", tx: 20, ty: 13, tags: ["tool"] },
];

export function createPropState(world) {
  const props = PROP_SPAWNS.map((spawn) => {
    const position = world.tileToWorldCenter(spawn.tx, spawn.ty);

    return {
      id: spawn.id,
      type: spawn.type,
      name: spawn.name,
      x: position.x,
      y: position.y,
      radius: PROP_RADIUS,
      carried: false,
      delivered: false,
      useCount: 0,
      tags: [...spawn.tags],
    };
  });

  return {
    props,
    heldPropId: null,
    revision: 0,
    message: "Press E near junk to pick it up.",
  };
}

export function updateCarriedProp(propState, player) {
  const held = heldProp(propState);

  if (!held) {
    return;
  }

  held.x = player.x + player.facingX * 14;
  held.y = player.y + player.facingY * 14 - 10;
}

export function interactWithProps(propState, player, world) {
  const held = heldProp(propState);

  if (held) {
    if (isInBossArea(world, player.x, player.y)) {
      deliverHeldProp(propState, held, world);
      return;
    }

    dropHeldProp(propState, held, player, world);
    return;
  }

  const nearest = nearestReachableProp(propState, player);

  if (!nearest) {
    propState.message = "Nothing useful within goblin arm range.";
    return;
  }

  nearest.carried = true;
  nearest.delivered = false;
  propState.heldPropId = nearest.id;
  touchProp(propState, nearest);
  propState.message = `Carrying ${nearest.name}. E drops it, Space uses it.`;
  updateCarriedProp(propState, player);
}

export function useHeldProp(propState) {
  const held = heldProp(propState);

  if (!held) {
    propState.message = "Empty goblin hands make dramatic empty gestures.";
    return;
  }

  held.useCount += 1;
  touchProp(propState, held);
  propState.message = `Used ${held.name}. It feels slightly more important.`;
}

export function heldProp(propState) {
  return propState.props.find((prop) => prop.id === propState.heldPropId) ?? null;
}

export function nearestReachableProp(propState, player) {
  let nearest = null;
  let nearestDistance = Infinity;

  for (const prop of propState.props) {
    if (prop.carried || prop.delivered) {
      continue;
    }

    const distance = Math.hypot(prop.x - player.x, prop.y - player.y);

    if (distance <= INTERACTION_RADIUS && distance < nearestDistance) {
      nearest = prop;
      nearestDistance = distance;
    }
  }

  return nearest;
}

export function interactionPrompt(propState, player, world) {
  const held = heldProp(propState);

  if (held) {
    if (isInBossArea(world, player.x, player.y)) {
      return `E deliver ${held.name} to the boss`;
    }

    return `E drop ${held.name} | Space use`;
  }

  const nearest = nearestReachableProp(propState, player);
  return nearest ? `E pick up ${nearest.name}` : "";
}

function dropHeldProp(propState, prop, player, world) {
  const drop = validDropPosition(player, world);

  prop.x = drop.x;
  prop.y = drop.y;
  prop.carried = false;
  propState.heldPropId = null;
  touchProp(propState, prop);
  propState.message = `Dropped ${prop.name}.`;
}

function deliverHeldProp(propState, prop, world) {
  const delivery = world.tileToWorldCenter(11, 10);
  const deliveredCount = propState.props.filter((candidate) => candidate.delivered).length;

  prop.x = delivery.x + (deliveredCount % 3) * 10;
  prop.y = delivery.y + Math.floor(deliveredCount / 3) * 8;
  prop.carried = false;
  prop.delivered = true;
  propState.heldPropId = null;
  touchProp(propState, prop);
  propState.message = `Delivered ${prop.name}. The boss grunts approvingly.`;
}

function validDropPosition(player, world) {
  const candidates = [
    {
      x: player.x + player.facingX * DROP_DISTANCE,
      y: player.y + player.facingY * DROP_DISTANCE,
    },
    { x: player.x, y: player.y },
  ];

  for (const candidate of candidates) {
    if (!world.circleIntersectsSolid(candidate.x, candidate.y, PROP_RADIUS)) {
      return candidate;
    }
  }

  return { x: player.x, y: player.y };
}

function isInBossArea(world, x, y) {
  const tile = world.worldToTile(x, y);
  return world.tileAt(tile.tx, tile.ty) === TILE_TYPES.boss;
}

function touchProp(propState, prop) {
  propState.revision += 1;
  prop.lastChangedRevision = propState.revision;
}
