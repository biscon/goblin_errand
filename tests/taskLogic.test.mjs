import assert from "node:assert/strict";
import { createPropState } from "../src/props.js";
import {
  TASK_TEMPLATES,
  createTaskState,
  isTaskComplete,
  updateTaskState,
} from "../src/tasks.js";
import { defaultWorld } from "../src/world.js";

function propById(propState, propId) {
  return propState.props.find((prop) => prop.id === propId);
}

function fixedRng(values) {
  let index = 0;
  return () => {
    const value = values[index] ?? values[values.length - 1] ?? 0;
    index += 1;
    return value;
  };
}

function touchProp(propState, prop) {
  propState.revision += 1;
  prop.lastChangedRevision = propState.revision;
}

assert.equal(TASK_TEMPLATES.length >= 5, true);

{
  const propState = createPropState(defaultWorld);
  const taskState = createTaskState({ rng: fixedRng([0]), propState });
  const skull = propById(propState, "skull");

  assert.equal(taskState.activeTask.templateId, "skull_to_boss");
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), false);

  skull.delivered = true;
  touchProp(propState, skull);
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), true);

  const result = updateTaskState(taskState, propState, defaultWorld);
  assert.equal(result.completed, true);
  assert.equal(taskState.completedCount, 1);
  assert.notEqual(taskState.activeTask.templateId, "skull_to_boss");

  const repeated = updateTaskState(taskState, propState, defaultWorld);
  assert.equal(repeated.completed, false);
  assert.equal(taskState.completedCount, 1);
}

{
  const propState = createPropState(defaultWorld);
  const taskState = createTaskState({ rng: fixedRng([0.34]), propState });
  const suspicious = propById(propState, "suspicious_sandwich");
  const sandwich = propById(propState, "sandwich");

  assert.equal(taskState.activeTask.templateId, "sandwich_to_boss");

  suspicious.delivered = true;
  touchProp(propState, suspicious);
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), false);

  sandwich.delivered = true;
  touchProp(propState, sandwich);
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), true);
}

{
  const propState = createPropState(defaultWorld);
  const taskState = createTaskState({ rng: fixedRng([0.5]), propState });
  const treasure = propById(propState, "treasure");
  const chest = defaultWorld.tileToWorldCenter(18, 10);

  assert.equal(taskState.activeTask.templateId, "treasure_to_chest");
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), false);

  treasure.x = chest.x;
  treasure.y = chest.y;
  treasure.carried = false;
  touchProp(propState, treasure);
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), true);

  treasure.carried = true;
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), false);
}

{
  const propState = createPropState(defaultWorld);
  const treasure = propById(propState, "treasure");
  const chest = defaultWorld.tileToWorldCenter(18, 10);

  treasure.x = chest.x;
  treasure.y = chest.y;
  touchProp(propState, treasure);

  const taskState = createTaskState({ rng: fixedRng([0.5]), propState });

  assert.equal(taskState.activeTask.templateId, "treasure_to_chest");
  assert.equal(isTaskComplete(taskState.activeTask, propState, defaultWorld), false);
}

{
  const propState = createPropState(defaultWorld);
  const skull = propById(propState, "skull");

  skull.delivered = true;
  touchProp(propState, skull);

  const taskState = createTaskState({ rng: fixedRng([0]), propState });

  assert.notEqual(taskState.activeTask.templateId, "skull_to_boss");
}

console.log("task logic tests passed");
