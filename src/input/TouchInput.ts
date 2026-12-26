import type { Action, InputManager } from "./InputManager";
export class TouchInput {
  constructor(private input: InputManager) {}
  press(id: number, action: Action) {
    this.input.down("touch:" + id, action);
  }
  release(id: number) {
    this.input.up("touch:" + id);
  }
  cancel(id: number) {
    this.input.cancel("touch:" + id);
  }
}
