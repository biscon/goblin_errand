export const TASK_TEMPLATES = [
  {
    id: "skull_to_boss",
    text: "Bring the boss a skull for desk ambiance.",
    completionText: "The boss nods at the skull's executive presence.",
    targetPropId: "skull",
    mode: "bossDelivery",
  },
  {
    id: "helmet_to_boss",
    text: "Deliver the shiny helmet to the boss.",
    completionText: "The boss squints proudly at the helmet shine.",
    targetPropId: "shiny_helmet",
    mode: "bossDelivery",
  },
  {
    id: "sandwich_to_boss",
    text: "Fetch the regular sandwich. Not the suspicious one.",
    completionText: "Correct sandwich delivered. Suspicion postponed.",
    targetPropId: "sandwich",
    mode: "bossDelivery",
  },
  {
    id: "treasure_to_chest",
    text: "Move the treasure to the chest nook.",
    completionText: "Treasure relocated. Accounting remains confused.",
    targetPropId: "treasure",
    mode: "dropInArea",
    area: { label: "chest nook", tx: 18, ty: 10, radius: 42 },
  },
  {
    id: "bones_to_storage",
    text: "Hide the bones in storage.",
    completionText: "Bones hidden. Plausible deniability improved.",
    targetPropId: "bones",
    mode: "dropInArea",
    area: { label: "storage", tx: 2, ty: 10, radius: 42 },
  },
  {
    id: "bucket_to_trap",
    text: "Leave the bucket by the west trap.",
    completionText: "Bucket staged. Slapstick probability rising.",
    targetPropId: "bucket",
    mode: "dropInArea",
    area: { label: "west trap", tx: 3, ty: 13, radius: 42 },
  },
  {
    id: "holy_symbol_to_hideout",
    text: "Stash the holy symbol in the north hideout.",
    completionText: "Holy symbol stashed where heroes never check.",
    targetPropId: "holy_symbol",
    mode: "dropInArea",
    area: { label: "north hideout", tx: 18, ty: 1, radius: 42 },
  },
];

const RECENT_TASK_LIMIT = 2;

export function createTaskState({ rng = Math.random, propState = null } = {}) {
  const taskState = {
    activeTask: null,
    completedCount: 0,
    recentTaskIds: [],
    rng,
    nextTaskNumber: 1,
    bark: "Boss: errands build character. Mostly resentment.",
  };

  assignNextTask(taskState, propState);
  return taskState;
}

export function updateTaskState(taskState, propState, world) {
  if (!taskState.activeTask) {
    assignNextTask(taskState, propState);
    return { completed: false, activeTask: taskState.activeTask };
  }

  if (!isTaskComplete(taskState.activeTask, propState, world)) {
    return { completed: false, activeTask: taskState.activeTask };
  }

  const completedTask = taskState.activeTask;
  taskState.completedCount += 1;
  taskState.recentTaskIds = [
    completedTask.templateId,
    ...taskState.recentTaskIds.filter((templateId) => templateId !== completedTask.templateId),
  ].slice(0, RECENT_TASK_LIMIT);
  taskState.bark = completedTask.completionText;
  assignNextTask(taskState, propState);

  return {
    completed: true,
    completedTask,
    activeTask: taskState.activeTask,
    bark: taskState.bark,
  };
}

export function isTaskComplete(task, propState, world) {
  const prop = propState.props.find((candidate) => candidate.id === task.targetPropId);

  if (!prop) {
    return false;
  }

  if (task.mode === "bossDelivery") {
    return prop.delivered === true && changedAfterTaskStarted(prop, task);
  }

  if (task.mode === "dropInArea") {
    return (
      !prop.carried &&
      !prop.delivered &&
      changedAfterTaskStarted(prop, task) &&
      isPropInTaskArea(prop, task, world)
    );
  }

  return false;
}

export function taskTargetPosition(task, world) {
  if (!task?.area) {
    return null;
  }

  return world.tileToWorldCenter(task.area.tx, task.area.ty);
}

function assignNextTask(taskState, propState) {
  const template = selectTaskTemplate(taskState.rng, taskState.recentTaskIds, propState);

  taskState.activeTask = {
    ...template,
    taskNumber: taskState.nextTaskNumber,
    startedRevision: propState?.revision ?? 0,
    templateId: template.id,
  };
  taskState.nextTaskNumber += 1;
}

function selectTaskTemplate(rng, recentTaskIds, propState) {
  const available = TASK_TEMPLATES.filter((template) => isTaskTemplateAvailable(template, propState));
  const eligible = available.filter((template) => !recentTaskIds.includes(template.id));
  const pool = eligible.length > 0 ? eligible : available;
  const index = Math.floor(rng() * pool.length) % pool.length;

  return pool[index];
}

function isTaskTemplateAvailable(template, propState) {
  if (template.mode !== "bossDelivery") {
    return true;
  }

  const prop = propState?.props.find((candidate) => candidate.id === template.targetPropId);
  return prop?.delivered !== true;
}

function isPropInTaskArea(prop, task, world) {
  const target = taskTargetPosition(task, world);

  if (!target) {
    return false;
  }

  return Math.hypot(prop.x - target.x, prop.y - target.y) <= task.area.radius;
}

function changedAfterTaskStarted(prop, task) {
  return (prop.lastChangedRevision ?? 0) > task.startedRevision;
}
