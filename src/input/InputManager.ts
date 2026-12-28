export type Action = "left" | "right" | "jump" | "spin" | "stomp";
export interface InputFrame {
  move: number;
  jump: boolean;
  held: boolean;
  spin: boolean;
  sprint: boolean;
  stomp: boolean;
  drop?: boolean;
}
export class InputManager {
  private keys = new Map<string, Action>();
  private edges = new Map<Action, string>();
  private held(action: Action) {
    return [...this.keys.values()].includes(action);
  }
  down(code: string, action: Action) {
    if (!this.held(action)) this.edges.set(action, code);
    this.keys.set(code, action);
  }
  up(code: string) {
    this.keys.delete(code);
  }
  cancel(code: string) {
    this.up(code);
    for (const [action, source] of this.edges)
      if (source === code) this.edges.delete(action);
  }
  clear() {
    this.keys.clear();
    this.edges.clear();
  }
  sample(): InputFrame {
    const frame = {
      move: Number(this.held("right")) - Number(this.held("left")),
      jump: this.edges.has("jump"),
      held: this.held("jump"),
      spin: this.edges.has("spin"),
      sprint: true, // Preserve the run bit in recorded inputs.
      stomp: this.edges.has("stomp"),
      drop:
        this.edges.has("jump") &&
        (this.held("stomp") || this.edges.has("stomp")),
    };
    this.edges.clear();
    return frame;
  }
}
