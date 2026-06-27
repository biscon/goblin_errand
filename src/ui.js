export const RUN_DURATION_MS = 180000;

export function formatRunTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function createRunStats({
  taskState,
  adventurerState,
  propsThrown,
  propState,
  remainingMs,
}) {
  const suspiciousSandwich = propState.props.find((prop) => prop.id === "suspicious_sandwich");

  return {
    errandsCompleted: taskState.completedCount,
    adventurersInconvenienced: adventurerState.inconveniencedCount,
    timesSpotted: adventurerState.timesSpotted,
    propsThrown,
    suspiciousSandwichMistakes: suspiciousSandwich?.delivered ? 1 : 0,
    secondsRemaining: Math.max(0, Math.ceil(remainingMs / 1000)),
  };
}

export function scoreRun(stats) {
  return Math.max(
    0,
    stats.errandsCompleted * 100 +
      stats.adventurersInconvenienced * 20 +
      stats.propsThrown * 2 +
      stats.secondsRemaining -
      stats.timesSpotted * 15 -
      stats.suspiciousSandwichMistakes * 30,
  );
}

export function buildPerformanceReview(stats, reason) {
  const score = scoreRun(stats);

  return {
    score,
    rank: rankForScore(score, stats, reason),
    comment: commentForReview(stats, reason),
    reasonLabel: reason === "time" ? "Shift complete" : "Caught by adventurers",
  };
}

function rankForScore(score, stats, reason) {
  if (reason === "caught" && stats.errandsCompleted <= 1) {
    return "Intern Goblin";
  }

  if (score >= 520) {
    return "Legally A Hobgoblin";
  }

  if (score >= 390) {
    return "Goblin of the Month";
  }

  if (score >= 270) {
    return "Assistant Dungeon Bastard";
  }

  if (score >= 160) {
    return "Senior Coward";
  }

  if (score >= 80) {
    return "Trap Reset Goblin";
  }

  return "Intern Goblin";
}

function commentForReview(stats, reason) {
  if (stats.suspiciousSandwichMistakes > 0) {
    return "Boss notes sandwich discipline is legally distinct from food safety.";
  }

  if (reason === "caught") {
    return "Boss praises your ability to make heroes feel included.";
  }

  if (stats.errandsCompleted >= 5 && stats.timesSpotted === 0) {
    return "Boss admits you were unsettlingly competent for a goblin.";
  }

  if (stats.adventurersInconvenienced >= 4) {
    return "Boss approves of workplace hazards becoming everyone's problem.";
  }

  if (stats.errandsCompleted <= 1) {
    return "Boss recommends more errands and fewer dramatic hallway decisions.";
  }

  return "Boss files your review under adequate, sticky, and hard to replace.";
}
