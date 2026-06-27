import { TILE_TYPES } from "./mapData.js";
import { inconvenienceAdventurer } from "./adventurers.js";

const TRAP_RADIUS = 18;
const TRAP_COOLDOWN_MS = 2600;

const TRAP_EFFECTS = [
  {
    id: "spike_trap",
    label: "Spike Trap",
    kind: "stun",
    effectMs: 1050,
    message: "Spike trap sproings under heroic boots.",
  },
  {
    id: "chandelier_drop",
    label: "Chandelier",
    kind: "stun",
    effectMs: 1450,
    message: "Chandelier drops with theatrical disrespect.",
  },
  {
    id: "slime_puddle",
    label: "Slime Puddle",
    kind: "slow",
    effectMs: 1800,
    message: "Slime makes hero footwork legally embarrassing.",
  },
];

export function createTrapState(world) {
  const markers = world.markersFor(TILE_TYPES.trap);

  return {
    traps: markers.map((marker, index) => {
      const effect = TRAP_EFFECTS[index % TRAP_EFFECTS.length];

      return {
        id: effect.id,
        label: effect.label,
        kind: effect.kind,
        x: marker.x,
        y: marker.y,
        tx: marker.tx,
        ty: marker.ty,
        radius: TRAP_RADIUS,
        effectMs: effect.effectMs,
        cooldownMs: 0,
        pulseMs: 0,
        message: effect.message,
      };
    }),
    message: "",
  };
}

export function updateTraps(trapState, adventurerState, deltaMs) {
  trapState.message = "";

  for (const trap of trapState.traps) {
    trap.cooldownMs = Math.max(0, trap.cooldownMs - deltaMs);
    trap.pulseMs = Math.max(0, trap.pulseMs - deltaMs);

    if (trap.cooldownMs > 0) {
      continue;
    }

    const adventurer = firstAdventurerInTrap(trap, adventurerState.adventurers);

    if (!adventurer) {
      continue;
    }

    inconvenienceAdventurer(adventurerState, adventurer, trap.kind, trap.effectMs);
    trap.cooldownMs = TRAP_COOLDOWN_MS;
    trap.pulseMs = 360;
    trapState.message = trap.message;
  }
}

function firstAdventurerInTrap(trap, adventurers) {
  for (const adventurer of adventurers) {
    const distance = Math.hypot(adventurer.x - trap.x, adventurer.y - trap.y);

    if (distance <= trap.radius + adventurer.radius) {
      return adventurer;
    }
  }

  return null;
}
