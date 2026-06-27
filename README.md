# Goblin Errand Goblin

Goblin Errand Goblin is a tiny static HTML5 Canvas game about doing dungeon
errands while adventurers patrol the halls.

You are a low-ranking dungeon goblin. The boss keeps issuing bad errands, heroic
adventurers keep invading the workplace, and your only career path is to finish
tasks, hide in the moss, throw suspicious objects, trigger traps, and survive
long enough to receive a performance review.

## Requirements

The game has no install step, package manager, build tool, external art pack, or
engine editor requirement. It runs from static files in a modern desktop browser
with JavaScript enabled.

Recommended browsers: current Chrome, Firefox, Edge, or Safari.

## Run

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Any static file server can be used. Serving over HTTP is recommended because the
game uses ES modules.

## Controls

| Action | Keyboard |
| --- | --- |
| Start | Enter or Space |
| Move | WASD or Arrow Keys |
| Interact / pick up / drop | E |
| Throw held item | Space |
| Sneak | Shift |
| Pause / resume | Escape |
| Restart after performance review | R |

## How It Plays

Complete the current errand shown in the HUD, then collect the next one from the
boss. Adventurers patrol the dungeon and can catch you if they spot you for too
long. Sneaking on mossy hiding tiles helps avoid detection. Props can be picked
up, dropped, delivered, used, or thrown. Traps and thrown items can inconvenience
adventurers and improve your final review.

The run ends when the timer expires or the goblin is caught. The performance
review reports your score, rank, errands completed, times spotted, and other
workplace-relevant mistakes.

## Known Limitations

* The game is keyboard-only.
* Mobile and gamepad controls are not implemented.
* There is one fixed dungeon map and no procedural level generation.
* Audio is intentionally omitted.
* Progress and high scores are not saved between runs.

## Implementation Notes

This is a jam-sized vanilla JavaScript project using Canvas and ES modules. The
source is organized under `src/`, with lightweight logic tests under `tests/`
and a dependency-free check script at `scripts/check.sh`.
