const KEY_ACTIONS = new Map([
  ["KeyW", "moveUp"],
  ["ArrowUp", "moveUp"],
  ["KeyA", "moveLeft"],
  ["ArrowLeft", "moveLeft"],
  ["KeyS", "moveDown"],
  ["ArrowDown", "moveDown"],
  ["KeyD", "moveRight"],
  ["ArrowRight", "moveRight"],
  ["KeyE", "interact"],
  ["Space", "use"],
  ["Enter", "start"],
  ["ShiftLeft", "sneak"],
  ["ShiftRight", "sneak"],
  ["Escape", "pause"],
  ["KeyR", "restart"],
]);

const ACTIONS = [...new Set(KEY_ACTIONS.values())];

export class InputManager {
  constructor(target = window) {
    this.target = target;
    this.downActions = new Set();
    this.pressedActions = new Set();

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleBlur = this.handleBlur.bind(this);

    this.target.addEventListener("keydown", this.handleKeyDown);
    this.target.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  snapshot() {
    const snapshot = new InputSnapshot(this.downActions, this.pressedActions);
    this.pressedActions.clear();
    return snapshot;
  }

  destroy() {
    this.target.removeEventListener("keydown", this.handleKeyDown);
    this.target.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
  }

  handleKeyDown(event) {
    const action = KEY_ACTIONS.get(event.code);

    if (!action) {
      return;
    }

    event.preventDefault();

    if (!this.downActions.has(action)) {
      this.pressedActions.add(action);
    }

    this.downActions.add(action);
  }

  handleKeyUp(event) {
    const action = KEY_ACTIONS.get(event.code);

    if (!action) {
      return;
    }

    event.preventDefault();
    this.downActions.delete(action);
  }

  handleBlur() {
    this.downActions.clear();
    this.pressedActions.clear();
  }
}

export class InputSnapshot {
  constructor(downActions, pressedActions) {
    this.downActions = new Set(downActions);
    this.pressedActions = new Set(pressedActions);
  }

  isDown(action) {
    return this.downActions.has(action);
  }

  wasPressed(action) {
    return this.pressedActions.has(action);
  }

  movementVector() {
    const x = Number(this.isDown("moveRight")) - Number(this.isDown("moveLeft"));
    const y = Number(this.isDown("moveDown")) - Number(this.isDown("moveUp"));

    if (x === 0 && y === 0) {
      return { x: 0, y: 0 };
    }

    const length = Math.hypot(x, y);
    return { x: x / length, y: y / length };
  }

  downList() {
    return ACTIONS.filter((action) => this.isDown(action));
  }

  pressedList() {
    return ACTIONS.filter((action) => this.wasPressed(action));
  }
}
