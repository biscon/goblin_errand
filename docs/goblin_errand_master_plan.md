# Goblin Errand Goblin Execution Plan

## How To Use This Plan

This is a living execution plan for implementing a small game-jam-sized browser game.

When an agent is asked to execute this plan, it must:

1. Read this section first.
2. Read the `plan-state-json` block.
3. Identify the selected phase/pass.
4. Execute only that selected phase/pass.
5. Do not skip ahead.
6. Do not execute multiple phases/passes in one run unless the selected item explicitly says it is a combined pass.
7. If the selected item is too broad, update this plan with smaller child passes and stop.
8. If smaller passes are added, do not also implement source changes in the same run unless explicitly instructed.
9. After executing a phase/pass, update this plan with status, date, summary, verification results, and behavior notes.
10. Do not claim manual verification unless it was actually performed.
11. Keep this plan self-tracking so future fresh-context runs can resume from it.

The intended implementation stack is:

* Plain HTML5 Canvas.
* Vanilla JavaScript using ES modules.
* No required npm packages.
* No game engine editor.
* No build step.
* No external art or audio required for the first complete version.

The game should remain runnable by opening `index.html` through a local static server such as:

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

The game may include optional `node`-based syntax or logic checks if Node is available, but the game must not require dependency installation to run.

```plan-state-json id="goblin-errand-goblin"
{
  "plan_id": "goblin_errand_goblin_game",
  "status_values": [
    "Not Started",
    "Planned",
    "In Progress",
    "Completed",
    "Deferred",
    "Blocked",
    "Partial"
  ],
  "items": [
    {
      "id": "phase_01",
      "title": "Project Skeleton And Game Loop",
      "type": "phase",
      "status": "Completed"
    },
    {
      "id": "phase_01a",
      "title": "Create Browser Game Scaffold",
      "type": "pass",
      "parent": "phase_01",
      "status": "Completed"
    },
    {
      "id": "phase_01b",
      "title": "Add Fixed Timestep Loop And Input Snapshot",
      "type": "pass",
      "parent": "phase_01",
      "status": "Completed"
    },
    {
      "id": "phase_02",
      "title": "Dungeon World And Player Movement",
      "type": "phase",
      "status": "Completed"
    },
    {
      "id": "phase_02a",
      "title": "Add Tile Dungeon Rendering And Collision",
      "type": "pass",
      "parent": "phase_02",
      "status": "Completed"
    },
    {
      "id": "phase_02b",
      "title": "Add Goblin Player Movement And Camera",
      "type": "pass",
      "parent": "phase_02",
      "status": "Completed"
    },
    {
      "id": "phase_03",
      "title": "Errands And Interactable Props",
      "type": "phase",
      "status": "Completed"
    },
    {
      "id": "phase_03a",
      "title": "Add Prop Interaction And Carrying",
      "type": "pass",
      "parent": "phase_03",
      "status": "Completed"
    },
    {
      "id": "phase_03b",
      "title": "Add Errand Task System",
      "type": "pass",
      "parent": "phase_03",
      "status": "Completed"
    },
    {
      "id": "phase_04",
      "title": "Adventurers, Stealth, And Dungeon Mischief",
      "type": "phase",
      "status": "Completed"
    },
    {
      "id": "phase_04a",
      "title": "Add Adventurer Patrol AI",
      "type": "pass",
      "parent": "phase_04",
      "status": "Completed"
    },
    {
      "id": "phase_04b",
      "title": "Add Detection, Hiding, And Player Failure",
      "type": "pass",
      "parent": "phase_04",
      "status": "Completed"
    },
    {
      "id": "phase_04c",
      "title": "Add Traps And Throwing Mischief",
      "type": "pass",
      "parent": "phase_04",
      "status": "Completed"
    },
    {
      "id": "phase_05",
      "title": "Scoring, Game Flow, And UI",
      "type": "phase",
      "status": "Completed"
    },
    {
      "id": "phase_05a",
      "title": "Add Timer, Score, And Performance Review",
      "type": "pass",
      "parent": "phase_05",
      "status": "Completed"
    },
    {
      "id": "phase_05b",
      "title": "Add Start Screen, Pause, Restart, And Help",
      "type": "pass",
      "parent": "phase_05",
      "status": "Completed"
    },
    {
      "id": "phase_06",
      "title": "Jam Polish And Final Packaging",
      "type": "phase",
      "status": "Completed"
    },
    {
      "id": "phase_06a",
      "title": "Add Visual Polish And Juice",
      "type": "pass",
      "parent": "phase_06",
      "status": "Completed"
    },
    {
      "id": "phase_06b",
      "title": "Add README And Final Smoke Pass",
      "type": "pass",
      "parent": "phase_06",
      "status": "Completed"
    }
  ]
}
```

## Current Progress

| Phase / Pass                                         | Status      | Date | Notes                                                            |
| ---------------------------------------------------- | ----------- | ---- | ---------------------------------------------------------------- |
| Phase 1: Project Skeleton And Game Loop              | Completed   | 2026-06-27 | Phase 1A and Phase 1B completed.                                 |
| Phase 1A: Create Browser Game Scaffold               | Completed   | 2026-06-27 | Created static canvas scaffold. Checks: `git diff --check`, `bash scripts/check.sh`, `git status --short`. |
| Phase 1B: Add Fixed Timestep Loop And Input Snapshot | Completed   | 2026-06-27 | Added accumulator-based 60 Hz fixed timestep loop and keyboard input snapshots with held/pressed actions. Checks: `git diff --check`, `bash scripts/check.sh`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed. |
| Phase 2: Dungeon World And Player Movement           | Completed   | 2026-06-27 | Phase 2A and Phase 2B completed.                                 |
| Phase 2A: Add Tile Dungeon Rendering And Collision   | Completed   | 2026-06-27 | Added 24x15 character-grid dungeon rendering plus pure tile/circle collision helpers. Checks: `bash scripts/check.sh`, `node tests/collision.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed. |
| Phase 2B: Add Goblin Player Movement And Camera      | Completed   | 2026-06-27 | Added normalized WASD/arrow movement, X/Y-axis wall collision sliding, a clamped camera, and procedural player rendering with facing indicator. Checks: `bash scripts/check.sh`, `node tests/collision.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed. |
| Phase 3: Errands And Interactable Props              | Completed   | 2026-06-27 | Phase 3A and Phase 3B completed.                                 |
| Phase 3A: Add Prop Interaction And Carrying          | Completed   | 2026-06-27 | Added prop definitions/state, pickup/drop/use/delivery interactions, carried/ground prop rendering, and prompts. Checks: `bash scripts/check.sh`, `node --check src/props.js`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed. |
| Phase 3B: Add Errand Task System                     | Completed   | 2026-06-27 | Added task manager with 7 errand templates, active errand HUD, completion counter, recent-task repeat avoidance, boss delivery completion, drop-in-area completion, and a prop revision guard so newly assigned errands do not complete from stale prop placement. Checks: `bash scripts/check.sh`, `node tests/taskLogic.test.mjs`, `node --check src/tasks.js`, `node --check src/game.js`, `node --check src/props.js`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed; runtime behavior now assigns and completes errands while preserving prop pickup/drop. |
| Phase 4: Adventurers, Stealth, And Dungeon Mischief  | Completed   | 2026-06-27 | Phase 4A, Phase 4B, and Phase 4C completed.                      |
| Phase 4A: Add Adventurer Patrol AI                   | Completed   | 2026-06-27 | Added four patrolling adventurers: fighter, cleric, bard, and thief. They move directly between safe open-tile waypoints, wait briefly at each point, and advance if blocked. Checks: `bash scripts/check.sh`, `node --check src/adventurers.js`, `node --check src/game.js`, `node --check src/render.js`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed; adventurers do not detect or catch the player yet. |
| Phase 4B: Add Detection, Hiding, And Player Failure  | Completed   | 2026-06-27 | Added adventurer FOV/radius detection with wall-blocked line of sight, suspicious/shiny carried-item detection bonus, mossy hiding tiles that protect the player while sneaking, alert grace buildup/decay, caught failure freeze, detection cones, and hidden/spotted/danger/caught HUD feedback. Checks: `bash scripts/check.sh`, `node --check src/adventurers.js`, `node --check src/game.js`, `node --check src/render.js`, `node --check src/world.js`, `node tests/taskLogic.test.mjs`, `node tests/collision.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed; runtime behavior now ends the run when alert completes. |
| Phase 4C: Add Traps And Throwing Mischief            | Completed   | 2026-06-27 | Added Space-to-throw held props with wall stops and adventurer bonks, three map trap effects (spike trap, chandelier, slime puddle), adventurer stun/slow timers, trap/pro projectile rendering, and an adventurers-inconvenienced counter for later scoring. Checks: `bash scripts/check.sh`, `node --check src/adventurers.js`, `node --check src/game.js`, `node --check src/props.js`, `node --check src/render.js`, `node --check src/traps.js`, `node tests/taskLogic.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed; pickup/drop, errands, and detection/failure behavior remain intact with added stun/slow interruptions. |
| Phase 5: Scoring, Game Flow, And UI                  | Completed   | 2026-06-27 | Phase 5A and Phase 5B completed.                                 |
| Phase 5A: Add Timer, Score, And Performance Review   | Completed   | 2026-06-27 | Added 3-minute run timer, live score HUD, end-of-run performance review, score/rank/comment calculations, props-thrown tracking, times-spotted tracking, suspicious sandwich mistake stat, and run-ending on timer expiry or caught state. Checks: `bash scripts/check.sh`, `node --check src/game.js`, `node --check src/adventurers.js`, `node --check src/ui.js`, `node tests/taskLogic.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed; restart remains for Phase 5B. |
| Phase 5B: Add Start Screen, Pause, Restart, And Help | Completed   | 2026-06-27 | Added title, playing, paused, and performance review game states; Enter/Space start flow; Escape pause/resume that stops timer/gameplay updates; R restart from review with clean player, props, tasks, adventurers, traps, stats, score, and timer state; and compact controls help in-game plus README controls. Checks: `bash scripts/check.sh`, `node --check src/game.js`, `node --check src/input.js`, `node --check src/ui.js`, `node tests/taskLogic.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. Source code changed; runtime behavior now starts at a title screen and supports pause/restart flow. |
| Phase 6: Jam Polish And Final Packaging              | Completed   | 2026-06-27 | Phase 6A and Phase 6B completed.                                 |
| Phase 6A: Add Visual Polish And Juice                | Completed   | 2026-06-27 | Added goblin/adventurer bob animation, alert exclamation marks, thrown-object impact particles, trap trigger particles, floating barks, screen shake, and stronger tile presentation. Checks: `bash scripts/check.sh`, `node --check src/main.js`, `node --check src/game.js`, `node --check src/render.js`, `node tests/taskLogic.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. Audio intentionally skipped. No manual browser verification performed. Source code changed; gameplay mechanics remain unchanged. |
| Phase 6B: Add README And Final Smoke Pass            | Completed   | 2026-06-27 | Expanded README with premise, requirements, run instructions, controls, gameplay summary, known limitations, and implementation notes. Checks: `bash scripts/check.sh`, `node --check src/main.js`, `node --check src/game.js`, `node tests/taskLogic.test.mjs`, `git diff --check`, `git diff --stat`, `git status --short`. No manual browser verification performed. No source code changed; documentation and plan tracking changed. |

## Completion Notes

All planned non-deferred phases are complete as of 2026-06-27. The game remains a static, no-install HTML5 Canvas project. Final packaging documentation is in `README.md`. Known limitations are documented there; no manual browser smoke test was performed during Phase 6B.

## Goal And Desired End State

Create a small, playable, game-jam-sized browser game called **Goblin Errand Goblin**.

Theme: **goblins**.

Premise:

The player is a low-ranking goblin in a dungeon. The goblin boss keeps issuing stupid errands while heroic adventurers invade the dungeon. The player must complete errands, avoid detection, use props, trigger traps, and survive long enough to receive a ridiculous performance review.

Desired final game:

* Runs in a browser from static files.
* Uses no required package install.
* Has one compact top-down dungeon map.
* Has a controllable goblin player.
* Has props that can be picked up, carried, dropped, used, or thrown.
* Has a sequence of randomized or rotating errands.
* Has adventurers that patrol and can catch the player.
* Has hiding spots and simple stealth rules.
* Has traps or environmental hazards that can inconvenience adventurers.
* Has a timer, score, start screen, end screen, and restart flow.
* Has enough visual/audio/text polish to feel like a complete jam entry.

Minimum viable fun target:

The player should be able to start a run, receive errands, move around the dungeon, interact with props, avoid adventurers, complete several errands, fail by being caught or running out of time, and see a humorous performance review.

## Game Design Summary

Working title:

**Goblin Errand Goblin**

Core loop:

1. Boss assigns an errand.
2. Player navigates the dungeon.
3. Player avoids or distracts adventurers.
4. Player finds, carries, uses, or delivers the required object.
5. Player completes the errand and immediately receives another.
6. Score increases until time expires or the goblin is caught.

Controls:

| Action                    | Keyboard           |
| ------------------------- | ------------------ |
| Move                      | WASD or Arrow Keys |
| Interact / pick up / drop | E                  |
| Throw / use held item     | Space              |
| Sneak                     | Shift              |
| Pause                     | Escape             |
| Restart after failure     | R                  |

Jam-sized content target:

* One dungeon map.
* 8 to 12 prop instances.
* 5 to 8 errand templates.
* 2 to 4 adventurers.
* 2 to 4 traps.
* 3 to 5 hiding spots.
* 1 boss room / delivery area.
* Text barks for comedy.

Example errands:

* Bring the boss a skull.
* Bring the boss the shiny helmet.
* Feed the mimic.
* Reset the spike trap.
* Hide Steve’s bones.
* Steal the cleric’s holy symbol.
* Move treasure from one chest to another.
* Stop the bard from singing.
* Bring lunch, but not the suspicious lunch.

Example performance review stats:

* Errands completed.
* Adventurers inconvenienced.
* Times spotted.
* Coworkers exploded.
* Treasure lost.
* Boss satisfaction.

Example ranks:

* Intern Goblin.
* Trap Reset Goblin.
* Senior Coward.
* Assistant Dungeon Bastard.
* Goblin of the Month.
* Legally A Hobgoblin.

## Architecture Target

Recommended file layout:

```text
index.html
style.css
src/
  main.js
  game.js
  constants.js
  input.js
  rng.js
  math.js
  world.js
  mapData.js
  player.js
  props.js
  tasks.js
  adventurers.js
  traps.js
  ui.js
  render.js
tests/
  taskLogic.test.mjs
  collision.test.mjs
scripts/
  check.sh
README.md
docs/
  goblin_errand_goblin_plan.md
```

The exact layout may be adjusted during implementation if the selected pass explains why.

Keep the architecture simple. This is a game jam project, not an engine.

## Dependency Direction Rules

* `main.js` wires browser APIs to the game.
* `game.js` owns high-level game state and calls update/draw functions.
* `input.js` reads DOM keyboard events and exposes an input snapshot.
* Pure gameplay modules should not directly read DOM events.
* Rendering should read game/world state and draw to Canvas; rendering should not own gameplay rules.
* Task logic should be testable without Canvas.
* Collision logic should be testable without Canvas.
* Adventurer AI may depend on world/map helpers, but world/map helpers should not depend on adventurer AI.
* Avoid circular imports.
* Avoid hidden global mutable state except for the single active `Game` instance created by `main.js`.
* Do not introduce build tools, transpilers, bundlers, npm dependencies, or framework dependencies unless a later pass explicitly changes this plan and records why.

## Execution Tracking Rules

* Each phase/pass must be independently runnable and testable.
* Each phase/pass final report must state whether source code changed.
* Each implementation phase/pass must update this document before finishing.
* The update should be small and local.
* Do not rewrite unrelated phases when marking progress.
* If behavior is intended to remain unchanged, explicitly state that.
* If a phase/pass changes serialization, generated data, public APIs, runtime behavior, cache invalidation, or build/test behavior, clearly say so.
* Do not claim manual GUI verification unless it was actually performed.
* If a phase/pass produces only a plan or audit and no source changes, state that clearly.
* If a phase is too broad, add smaller passes under that phase and stop.
* Keep the JSON block and Current Progress table synchronized.
* If all non-deferred child passes under a phase are completed, mark the parent phase as `Completed`.

## General Verification Commands

Use these when relevant and available:

```bash
git diff --check
git diff --stat
git status --short
```

If `node` is available and the relevant files exist:

```bash
node --check src/main.js
node --check src/game.js
```

If `scripts/check.sh` exists:

```bash
bash scripts/check.sh
```

If the selected pass adds tests:

```bash
node tests/taskLogic.test.mjs
node tests/collision.test.mjs
```

Manual browser smoke checks are useful, but only claim them if actually performed.

Suggested local server command:

```bash
python3 -m http.server 8000
```

## Proposed Phases

### Phase 1: Project Skeleton And Game Loop

Goal:

Create the minimal static browser project and core loop foundation.

Why it helps:

Everything later needs a reliable canvas, module loading, update/draw structure, and input path.

Files/functions likely touched:

* `index.html`
* `style.css`
* `src/main.js`
* `src/game.js`
* `src/input.js`
* `src/constants.js`
* `scripts/check.sh`

Exact behavior that must remain unchanged:

* No existing behavior should be broken if the repository already contains unrelated files.
* Do not introduce required dependencies.
* Do not require a game engine editor.
* Do not add generated or binary assets.

Risks/goblins:

* ES module paths can fail when opening `index.html` directly from the filesystem.
* Browser security rules may require serving through a local static server.
* The loop can become hard to test if everything is placed in `main.js`.

Non-goals:

* No dungeon gameplay yet.
* No player movement yet.
* No AI yet.
* No scoring yet.

Suggested tests/manual smoke checks:

* `git diff --check`
* `git status --short`
* If available, `node --check` on created JavaScript files.
* Start a static server and confirm the page shows a canvas only if manual verification is actually performed.

Final report expectations:

* State which files were created.
* State whether the game can be served with `python3 -m http.server`.
* State whether any checks were run.
* State source code changed.

How to update this plan after completion:

* Mark the completed pass as `Completed` in JSON.
* Update the matching Current Progress row with date, summary, and verification.
* If both Phase 1 child passes are complete, mark Phase 1 as `Completed`.

#### Phase 1A: Create Browser Game Scaffold

Goal:

Create a minimal static browser game scaffold that displays a canvas and a basic placeholder screen.

Why it helps:

This proves the no-editor/no-dependency project can load in a browser before gameplay complexity is added.

Files/functions likely touched:

* `index.html`
* `style.css`
* `src/main.js`
* `src/game.js`
* `src/constants.js`
* `scripts/check.sh`

Implementation guidance:

* Create `index.html` with a canvas element and module script loading `src/main.js`.
* Create simple CSS that centers the canvas and uses a dark dungeon-like background.
* Use a fixed logical canvas resolution such as `960x540`.
* `src/main.js` should initialize the canvas and create/start the game.
* `src/game.js` may initially clear the screen and draw a title or placeholder text.
* `scripts/check.sh` should run simple available checks without requiring npm packages.
* If Node is unavailable, `scripts/check.sh` should not pretend checks passed; it may print a helpful message.

Exact behavior that must remain unchanged:

* The project remains static-file runnable.
* There is no required package install.
* There are no external runtime dependencies.

Risks/goblins:

* Canvas scaling may blur text if CSS and logical resolution are mixed badly.
* Shell scripts can fail on executable permissions; use `bash scripts/check.sh` in docs/checks.

Non-goals:

* No fixed timestep yet.
* No input handling yet.
* No map/gameplay yet.

Suggested checks:

* `git diff --check`
* `bash scripts/check.sh`
* `git status --short`

Final report expectations:

* State that the scaffold exists.
* State the command to serve the game.
* State checks run and results.
* Do not claim browser verification unless actually performed.

How to update this plan after completion:

* Mark `phase_01a` as `Completed`.
* Update the Current Progress row for Phase 1A.
* Leave Phase 1 parent unfinished until Phase 1B is complete.

#### Phase 1B: Add Fixed Timestep Loop And Input Snapshot

Goal:

Add a stable update/draw loop and keyboard input snapshot system.

Why it helps:

Gameplay passes need deterministic update timing and clean input state.

Files/functions likely touched:

* `src/main.js`
* `src/game.js`
* `src/input.js`
* `src/constants.js`
* `scripts/check.sh`

Implementation guidance:

* Use `requestAnimationFrame`.
* Use an accumulator-based fixed timestep update, for example 60 updates per second.
* Keep rendering separate from fixed updates.
* Track currently held keys.
* Expose helpers such as `isDown(action)` and edge-triggered `wasPressed(action)` if useful.
* Map WASD and arrow keys to movement.
* Map `E`, `Space`, `Shift`, `Escape`, and `R`.
* Draw a small input/debug hint on screen for now.

Exact behavior that must remain unchanged:

* The scaffold still runs with no package install.
* Existing placeholder rendering still appears or is replaced by an equivalent placeholder.

Risks/goblins:

* Repeated keydown events can make edge-triggered actions fire repeatedly.
* Browser focus can steal key events.
* Pausing update but still rendering can create confusing state if not explicit.

Non-goals:

* No player entity yet.
* No collision yet.
* No UI menus yet beyond debug text.

Suggested checks:

* `git diff --check`
* `bash scripts/check.sh`
* Optional browser smoke: keys update debug display.

Final report expectations:

* State how input is represented.
* State fixed timestep frequency.
* State checks run.
* State source code changed.

How to update this plan after completion:

* Mark `phase_01b` as `Completed`.
* If Phase 1A and Phase 1B are complete, mark `phase_01` as `Completed`.
* Update the matching Current Progress rows.

### Phase 2: Dungeon World And Player Movement

Goal:

Add a tile-based dungeon and controllable goblin movement.

Why it helps:

This creates the core physical play space.

Files/functions likely touched:

* `src/world.js`
* `src/mapData.js`
* `src/player.js`
* `src/math.js`
* `src/render.js`
* `src/game.js`
* `src/constants.js`
* `tests/collision.test.mjs`

Exact behavior that must remain unchanged:

* Game remains static-file runnable.
* Input loop remains separated from browser event collection.
* No required dependencies.

Risks/goblins:

* Collision can get sticky at corners.
* World coordinates versus tile coordinates can become inconsistent.
* Camera transforms can make interaction coordinates confusing later.

Non-goals:

* No props yet.
* No errands yet.
* No enemies yet.

Suggested tests/manual smoke checks:

* Syntax checks.
* Collision helper tests if collision helpers are added.
* Manual browser smoke for wall blocking if actually performed.

Final report expectations:

* State how map data is represented.
* State how collision works.
* State checks run.

How to update this plan after completion:

* Mark completed child pass.
* Mark parent Phase 2 complete only after both child passes are complete.

#### Phase 2A: Add Tile Dungeon Rendering And Collision

Goal:

Add one small dungeon map with wall/floor tiles and collision helpers.

Why it helps:

The game needs a bounded environment before adding player, props, tasks, and AI.

Files/functions likely touched:

* `src/mapData.js`
* `src/world.js`
* `src/render.js`
* `src/math.js`
* `src/game.js`
* `tests/collision.test.mjs`
* `scripts/check.sh`

Implementation guidance:

* Represent the map as a compact grid of characters or numbers.
* Include floor, wall, boss/delivery area, hiding spots, trap tiles, and prop spawn markers if useful.
* Render walls and floors using Canvas rectangles or simple procedural shapes.
* Add helpers:

  * `isSolidTile(tx, ty)`
  * `worldToTile(x, y)`
  * `tileToWorldCenter(tx, ty)`
  * `circleIntersectsSolid(x, y, radius)`
* Add simple tests for tile lookup and collision helpers if Node is available.

Exact behavior that must remain unchanged:

* Existing game loop and input remain intact.
* Placeholder screen can be replaced by dungeon rendering.

Risks/goblins:

* Tile size and world coordinate units must be consistent.
* Tests should not depend on Canvas.

Non-goals:

* No moving player yet.
* No object interaction yet.

Suggested checks:

* `bash scripts/check.sh`
* `node tests/collision.test.mjs` if created
* `git diff --check`
* `git status --short`

Final report expectations:

* State map dimensions.
* State collision helper names.
* State checks run.

How to update this plan after completion:

* Mark `phase_02a` as `Completed`.
* Update Current Progress.

#### Phase 2B: Add Goblin Player Movement And Camera

Goal:

Add a controllable goblin character with collision-aware movement and a simple camera.

Why it helps:

This makes the project playable at the basic navigation level.

Files/functions likely touched:

* `src/player.js`
* `src/game.js`
* `src/render.js`
* `src/input.js`
* `src/world.js`
* `src/constants.js`

Implementation guidance:

* Player has position, radius, speed, facing direction, and basic state.
* Movement uses normalized input vector from WASD/arrow keys.
* Collision resolves separately on X/Y axes for simple sliding.
* Camera follows player but clamps or remains simple enough for a single compact map.
* Render goblin as procedural pixel-art-like Canvas shapes for now.
* Include a visible facing indicator or shadow if useful.

Exact behavior that must remain unchanged:

* Dungeon map remains visible.
* Collision helpers remain pure/testable.
* No new required dependencies.

Risks/goblins:

* Diagonal movement must not be faster than cardinal movement.
* Camera transform must be consistently applied to world rendering.
* Player can spawn inside a wall if map coordinates are wrong.

Non-goals:

* No animation polish beyond a simple readable goblin.
* No stealth/detection yet.
* No interactions yet.

Suggested checks:

* `bash scripts/check.sh`
* `node tests/collision.test.mjs` if present
* Manual smoke: move around, collide with walls, camera follows.

Final report expectations:

* State controls.
* State collision behavior.
* State manual verification only if performed.
* State checks run.

How to update this plan after completion:

* Mark `phase_02b` as `Completed`.
* If Phase 2A and 2B are complete, mark `phase_02` as `Completed`.
* Update Current Progress.

### Phase 3: Errands And Interactable Props

Goal:

Add the core goblin errand gameplay loop.

Why it helps:

This turns movement into a game objective.

Files/functions likely touched:

* `src/props.js`
* `src/tasks.js`
* `src/player.js`
* `src/game.js`
* `src/ui.js`
* `src/render.js`
* `src/rng.js`
* `tests/taskLogic.test.mjs`

Exact behavior that must remain unchanged:

* Player movement and collision remain functional.
* No required dependencies.
* The game still runs even without external assets.

Risks/goblins:

* Task completion can become ambiguous if multiple props share names.
* Carry/drop interaction can overlap with trap/use interactions.
* Errands should be funny but mechanically clear.

Non-goals:

* No adventurer AI yet.
* No full scoring/end screen yet.

Suggested checks/manual smoke checks:

* Task logic tests.
* Manual smoke for pickup/drop and task completion if actually performed.

Final report expectations:

* State task types added.
* State prop interaction rules.
* State checks run.

How to update this plan after completion:

* Mark completed child pass.
* Mark parent complete only after both child passes complete.

#### Phase 3A: Add Prop Interaction And Carrying

Goal:

Add interactable props the goblin can pick up, carry, drop, and deliver.

Why it helps:

Props are the mechanical building blocks for errands and mischief.

Files/functions likely touched:

* `src/props.js`
* `src/player.js`
* `src/game.js`
* `src/render.js`
* `src/ui.js`
* `src/mapData.js`

Implementation guidance:

* Add prop definitions with id, type, name, position, radius, carried state, and optional tags.
* Spawn several props in the dungeon:

  * skull
  * shiny helmet
  * sandwich
  * suspicious sandwich
  * bones
  * holy symbol
  * treasure
  * bucket
* `E` should pick up the nearest valid prop if not carrying.
* `E` should drop the carried prop if carrying and not in a special delivery interaction.
* Render carried prop near player.
* Draw a simple interaction prompt.
* Keep interaction radius clear and forgiving.

Exact behavior that must remain unchanged:

* Movement/collision remains unaffected while not carrying.
* Carrying should not let the player pass through walls.
* No errands required yet.

Risks/goblins:

* Nearest-object selection can feel bad if prompts do not match actual selection.
* Dropped props can land inside walls if not checked.

Non-goals:

* No throwing yet.
* No task completion yet except possibly placeholder delivery prompt.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: pick up and drop props if actually performed.

Final report expectations:

* State prop structure.
* State interaction controls.
* State checks run.
* Do not claim manual verification unless done.

How to update this plan after completion:

* Mark `phase_03a` as `Completed`.
* Update Current Progress.

#### Phase 3B: Add Errand Task System

Goal:

Add the goblin boss errand system with active objective, completion, and next-task selection.

Why it helps:

This creates the primary gameplay loop.

Files/functions likely touched:

* `src/tasks.js`
* `src/props.js`
* `src/game.js`
* `src/ui.js`
* `src/render.js`
* `src/rng.js`
* `tests/taskLogic.test.mjs`

Implementation guidance:

* Add a task manager with:

  * active task
  * completed task count
  * recent task history to avoid immediate repeats if simple
  * task text
  * completion predicate
* Start with 5 to 8 task templates.
* Use deterministic or simple random selection.
* Examples:

  * Deliver skull to boss area.
  * Deliver shiny helmet to boss area.
  * Deliver sandwich to boss area.
  * Do not deliver suspicious sandwich when regular sandwich is requested.
  * Move treasure to chest area.
  * Hide bones in storage.
* Draw active task in UI.
* On completion, increment counter, show short bark, and assign next task.

Exact behavior that must remain unchanged:

* Prop pickup/drop remains functional.
* Game remains playable without adventurers.

Risks/goblins:

* Task completion should not fire every frame after success.
* Active task UI must be clear.
* Avoid hardcoding object references that break when prop arrays change.

Non-goals:

* No end-game performance review yet.
* No enemy pressure yet.
* No advanced quest scripting.

Suggested checks:

* `bash scripts/check.sh`
* `node tests/taskLogic.test.mjs` if created
* Manual smoke: complete at least two errands if actually performed.

Final report expectations:

* State task templates added.
* State how completion is detected.
* State checks run.

How to update this plan after completion:

* Mark `phase_03b` as `Completed`.
* If Phase 3A and 3B are complete, mark `phase_03` as `Completed`.
* Update Current Progress.

### Phase 4: Adventurers, Stealth, And Dungeon Mischief

Goal:

Add invading adventurers and simple systems for stealth, failure, traps, and slapstick interference.

Why it helps:

The errands need pressure and comedy.

Files/functions likely touched:

* `src/adventurers.js`
* `src/traps.js`
* `src/player.js`
* `src/props.js`
* `src/world.js`
* `src/game.js`
* `src/render.js`
* `src/ui.js`

Exact behavior that must remain unchanged:

* Errands remain completable.
* Props remain interactable.
* Player movement/collision remains stable.
* No required dependencies.

Risks/goblins:

* AI pathing can become too broad for a jam.
* Detection cones can be confusing if not visualized.
* Traps can accidentally make errands impossible.

Non-goals:

* No complex pathfinding.
* No combat system.
* No advanced enemy tactics.
* No procedural stealth simulation.

Suggested checks/manual smoke checks:

* Syntax checks.
* Manual smoke for detection/failure if actually performed.
* Manual smoke for trap interactions if actually performed.

Final report expectations:

* State enemy behavior added.
* State stealth rules.
* State checks run.

How to update this plan after completion:

* Mark completed child pass.
* Mark parent complete only after all child passes complete.

#### Phase 4A: Add Adventurer Patrol AI

Goal:

Add simple adventurer NPCs that patrol through dungeon waypoints.

Why it helps:

Adventurers provide moving obstacles and theme pressure.

Files/functions likely touched:

* `src/adventurers.js`
* `src/game.js`
* `src/render.js`
* `src/mapData.js`
* `src/constants.js`

Implementation guidance:

* Add 2 to 4 adventurers.
* Each adventurer has position, patrol waypoints, speed, wait timer, facing direction, and state.
* Use direct movement toward the next waypoint.
* Waypoints should be placed in open areas to avoid pathfinding needs.
* If blocked, either wait briefly or advance to next waypoint.
* Render adventurers with simple distinct colors/shapes and labels/classes:

  * fighter
  * cleric
  * bard
  * thief

Exact behavior that must remain unchanged:

* Player can still move and complete errands.
* Adventurers do not yet need to catch the player in this pass.

Risks/goblins:

* Waypoints inside walls cause stuck NPCs.
* Direct movement is okay only if route segments are manually safe.

Non-goals:

* No detection yet.
* No pathfinding.
* No combat.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: adventurers visibly patrol if actually performed.

Final report expectations:

* State number/types of adventurers.
* State patrol behavior.
* State checks run.

How to update this plan after completion:

* Mark `phase_04a` as `Completed`.
* Update Current Progress.

#### Phase 4B: Add Detection, Hiding, And Player Failure

Goal:

Add stealth rules so adventurers can spot the goblin, while hiding spots protect the player.

Why it helps:

This creates risk and tension during errands.

Files/functions likely touched:

* `src/adventurers.js`
* `src/player.js`
* `src/world.js`
* `src/game.js`
* `src/render.js`
* `src/ui.js`
* `src/mapData.js`

Implementation guidance:

* Add detection radius and simple field-of-view angle.
* Visualize detection cones or awareness circles.
* If player is in a hiding spot and holding sneak, reduce or block detection.
* If player is carrying a noisy/suspicious object, detection may be easier if simple.
* On detection, add a short alert grace timer.
* If alert completes, end the run with caught state.
* Show clear UI feedback:

  * hidden
  * spotted
  * danger
  * caught

Exact behavior that must remain unchanged:

* Player movement and task completion remain functional.
* Adventurer patrols continue working.
* Game still runs with no external assets.

Risks/goblins:

* Instant failure can feel unfair without a warning.
* Detection through walls can feel bad. Use line-of-sight blocking if simple, or reduce scope and clearly visualize detection.
* Hiding rules must be obvious to the player.

Non-goals:

* No complex stealth AI.
* No sound propagation.
* No fighting.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: hide successfully and get caught when exposed if actually performed.

Final report expectations:

* State detection rules.
* State hiding rules.
* State failure state.
* State checks run.

How to update this plan after completion:

* Mark `phase_04b` as `Completed`.
* Update Current Progress.

#### Phase 4C: Add Traps And Throwing Mischief

Goal:

Add simple traps and object throwing so the player can inconvenience adventurers.

Why it helps:

This adds the comic “goblin problem solving” layer.

Files/functions likely touched:

* `src/traps.js`
* `src/props.js`
* `src/player.js`
* `src/adventurers.js`
* `src/game.js`
* `src/render.js`
* `src/ui.js`

Implementation guidance:

* `Space` throws held object in facing direction.
* Thrown props move briefly, collide with walls, and stop.
* If a thrown prop hits an adventurer, stun or distract the adventurer briefly.
* Add 2 to 4 trap objects/tiles:

  * spike trap
  * chandelier drop zone
  * slime puddle
  * bee jar or suspicious barrel
* Traps can stun, slow, or redirect adventurers.
* At least one errand should involve resetting or using a trap if easy.
* Track “adventurers inconvenienced” count for later scoring.

Exact behavior that must remain unchanged:

* Pickup/drop still works.
* Errands remain completable.
* Detection/failure remains understandable.

Risks/goblins:

* Throwing physics can become too complex. Keep it arcade-simple.
* Traps should not permanently soft-lock required props.
* Stun timers should be visible enough to understand.

Non-goals:

* No damage/health system.
* No enemy death required.
* No physics engine.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: throw prop, stun/distract adventurer, trigger trap if actually performed.

Final report expectations:

* State throw behavior.
* State traps added.
* State scoring counters added if any.
* State checks run.

How to update this plan after completion:

* Mark `phase_04c` as `Completed`.
* If Phase 4A, 4B, and 4C are complete, mark `phase_04` as `Completed`.
* Update Current Progress.

### Phase 5: Scoring, Game Flow, And UI

Goal:

Turn the prototype into a complete start-to-finish game loop.

Why it helps:

A jam game needs clear start, play, fail/succeed, review, and restart states.

Files/functions likely touched:

* `src/game.js`
* `src/ui.js`
* `src/tasks.js`
* `src/adventurers.js`
* `src/traps.js`
* `src/render.js`
* `src/input.js`
* `README.md`

Exact behavior that must remain unchanged:

* Core gameplay systems remain usable.
* No package install.
* No engine/editor requirement.

Risks/goblins:

* UI state can become tangled with gameplay state.
* Restart must reset all mutable gameplay objects.
* Pause should not advance timers.

Non-goals:

* No persistent save system.
* No online leaderboard.
* No settings menu beyond basic controls/help.

Suggested checks/manual smoke checks:

* Syntax checks.
* Manual full run if actually performed.

Final report expectations:

* State game states added.
* State scoring formula.
* State checks run.

How to update this plan after completion:

* Mark completed child pass.
* Mark parent complete only after both child passes complete.

#### Phase 5A: Add Timer, Score, And Performance Review

Goal:

Add a timed run, score tracking, and humorous end-of-run performance review.

Why it helps:

This gives the game a complete arcade/jam structure.

Files/functions likely touched:

* `src/game.js`
* `src/tasks.js`
* `src/ui.js`
* `src/adventurers.js`
* `src/traps.js`

Implementation guidance:

* Add run timer, for example 3 minutes.
* Track:

  * errands completed
  * adventurers inconvenienced
  * times spotted
  * props thrown
  * suspicious sandwich mistakes if implemented
* End run when:

  * timer reaches zero
  * player is caught
* Show performance review with:

  * stats
  * rank title
  * boss comment
  * restart prompt
* Score formula can be simple:

  * errands completed is primary
  * inconvenienced adventurers adds bonus
  * times spotted subtracts or changes boss comment

Exact behavior that must remain unchanged:

* Being caught still ends the run.
* Existing task completion still works.
* Restart does not need to be implemented until Phase 5B, but end state should be clear.

Risks/goblins:

* End state can still update gameplay if not guarded.
* Timer should not advance while paused once pause exists.

Non-goals:

* No start menu yet.
* No persistent high score.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: complete task, get caught or wait timer, see review if actually performed.

Final report expectations:

* State timer length.
* State score/stat fields.
* State end conditions.
* State checks run.

How to update this plan after completion:

* Mark `phase_05a` as `Completed`.
* Update Current Progress.

#### Phase 5B: Add Start Screen, Pause, Restart, And Help

Goal:

Add complete player-facing game flow and controls explanation.

Why it helps:

This makes the game understandable and replayable.

Files/functions likely touched:

* `src/game.js`
* `src/ui.js`
* `src/input.js`
* `src/main.js`
* `README.md`

Implementation guidance:

* Add game states:

  * title
  * playing
  * paused
  * performance_review
* Title screen shows premise and controls.
* Press Enter or Space to start.
* Escape pauses/unpauses during play.
* R restarts after performance review.
* Restart should recreate clean game state:

  * player position
  * props
  * tasks
  * adventurers
  * traps
  * score/stats/timer
* Add in-game help text or a compact controls panel.

Exact behavior that must remain unchanged:

* Existing scoring/end screen remains.
* Core gameplay systems reset cleanly.
* No required dependencies.

Risks/goblins:

* Input edge events can leak across state transitions.
* Restart can accidentally reuse mutated arrays/objects.

Non-goals:

* No options menu.
* No remappable controls.
* No save data.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: title start, pause, caught/end, restart if actually performed.

Final report expectations:

* State game states.
* State restart behavior.
* State checks run.

How to update this plan after completion:

* Mark `phase_05b` as `Completed`.
* If Phase 5A and 5B are complete, mark `phase_05` as `Completed`.
* Update Current Progress.

### Phase 6: Jam Polish And Final Packaging

Goal:

Add enough presentation polish and documentation for a complete jam-style submission.

Why it helps:

The game should feel intentionally finished, not just mechanically complete.

Files/functions likely touched:

* `src/render.js`
* `src/ui.js`
* `src/game.js`
* `src/player.js`
* `src/adventurers.js`
* `src/props.js`
* `style.css`
* `README.md`

Exact behavior that must remain unchanged:

* All gameplay systems remain functional.
* No required package install.
* No external assets required unless embedded or gracefully optional.

Risks/goblins:

* Polish can accidentally destabilize the game.
* Audio autoplay browser restrictions can make sound unreliable.
* Adding assets can create path/loading problems.

Non-goals:

* No large art pipeline.
* No procedural generation.
* No new major mechanics.

Suggested checks/manual smoke checks:

* Full syntax/check script.
* Manual full playthrough if actually performed.

Final report expectations:

* State polish added.
* State final smoke results.
* State remaining known issues.

How to update this plan after completion:

* Mark completed child pass.
* Mark parent complete only after both child passes complete.

#### Phase 6A: Add Visual Polish And Juice

Goal:

Add small, safe polish improvements: animation, screen shake, particles, barks, and stronger game feel.

Why it helps:

Jam games benefit heavily from readable feedback and jokes.

Files/functions likely touched:

* `src/render.js`
* `src/ui.js`
* `src/game.js`
* `src/player.js`
* `src/adventurers.js`
* `src/props.js`
* `src/traps.js`
* `style.css`

Implementation guidance:

Add a limited set of low-risk polish:

* Goblin walk bob or squash.
* Adventurer alert exclamation mark.
* Thrown-object impact particles.
* Trap trigger particles.
* Small screen shake on trap activation.
* Floating text barks:

  * “NOTHING HERE!”
  * “UNIONIZE LATER!”
  * “WRONG SKULL!”
  * “MANAGEMENT MATERIAL!”
* Better dungeon colors and readable silhouettes.
* Optional simple WebAudio beeps if implemented safely and user-gesture gated.

Exact behavior that must remain unchanged:

* Mechanics should not be broadened.
* No new major systems.
* Game remains runnable with static files.

Risks/goblins:

* Too much polish can introduce bugs near the end.
* Screen shake should not break camera math.
* Audio should not throw errors if blocked.

Non-goals:

* No imported asset packs.
* No music requirement.
* No advanced animation framework.

Suggested checks:

* `bash scripts/check.sh`
* Manual smoke: play and observe feedback if actually performed.

Final report expectations:

* State polish changes.
* State checks run.
* State whether audio was added or intentionally skipped.

How to update this plan after completion:

* Mark `phase_06a` as `Completed`.
* Update Current Progress.

#### Phase 6B: Add README And Final Smoke Pass

Goal:

Add final documentation and perform a final verification pass.

Why it helps:

The project should be easy for a human to run and review.

Files/functions likely touched:

* `README.md`
* `docs/goblin_errand_goblin_plan.md`
* possibly small source fixes only if found during final smoke

Implementation guidance:

* README should include:

  * game title
  * premise
  * controls
  * how to run locally
  * no-dependency note
  * browser recommendation
  * known limitations
  * credits/implementation note if desired
* Run available checks.
* Perform a short manual smoke test only if possible.
* If a tiny issue is found, fix it if it is clearly within final packaging scope.
* Do not add new mechanics in this pass.
* Update this plan with final status.

Exact behavior that must remain unchanged:

* No gameplay broadening.
* No new dependency requirements.
* No new engine/editor.

Risks/goblins:

* Final cleanup can become feature creep.
* README can claim support that was not verified.

Non-goals:

* No new levels.
* No new enemy types.
* No asset pipeline changes.

Suggested checks:

* `bash scripts/check.sh`
* `git diff --check`
* `git diff --stat`
* `git status --short`
* Manual full smoke if actually performed:

  * start game
  * move
  * pick up/drop
  * complete errand
  * encounter adventurer
  * trigger end state
  * restart

Final report expectations:

* State README created/updated.
* State all checks run.
* State final manual smoke results only if actually performed.
* State known limitations.
* Confirm source code changed only if final fixes were made.

How to update this plan after completion:

* Mark `phase_06b` as `Completed`.
* If Phase 6A and 6B are complete, mark `phase_06` as `Completed`.
* If all phases are complete, add a final note under Current Progress or a new Completion Notes section.

## Deferred Decisions For Later Phases

These decisions are intentionally not blocking the first pass.

* Whether to add WebAudio sound effects.
* Whether to add a second dungeon map.
* Whether to add procedural task generation beyond simple random selection.
* Whether adventurers should have line-of-sight blocked by walls or only radius/cone detection.
* Whether traps can affect the player or only adventurers.
* Whether the suspicious sandwich should be a full mechanic or just a joke prop.
* Whether to add persistent high score using `localStorage`.
* Whether to support touch/mobile controls.
* Whether to add gamepad support.
* Whether to package the game as a zip or leave as static files.

## First Selected Item

The runner should select:

```text
phase_01a — Create Browser Game Scaffold
```

Why this is safe to execute first:

* It creates only the minimal static project foundation.
* It does not require dependency installation.
* It does not require an engine editor.
* It does not introduce gameplay architecture that later passes cannot revise.
* It gives future passes a runnable canvas target.

## Plan Completion Notes

This section is reserved for future agent runs.

Each completed pass should add a short dated note here only when useful. Keep notes concise and do not duplicate the entire Current Progress table.
