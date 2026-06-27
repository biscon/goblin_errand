import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";
import { Game } from "./game.js";

const canvas = document.querySelector("#game");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Expected #game canvas element.");
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const game = new Game(canvas);
game.start();
