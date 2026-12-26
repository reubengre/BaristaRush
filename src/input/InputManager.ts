export type Action = "left" | "right" | "jump" | "spin" | "sprint" | "stomp";
export interface InputFrame {
  move: number;
  jump: boolean;
  held: boolean;
  spin: boolean;
  sprint: boolean;
  stomp: boolean;
}
export class InputManager {
  private keys = new Map<string, Action>();
  private edges = new Set<Action>();
  private held(action: Action) {
    return [...this.keys.values()].includes(action);
  }
  down(code: string, action: Action) {
    if (!this.held(action)) this.edges.add(action);
    this.keys.set(code, action);
  }
  up(code: string) {
    this.keys.delete(code);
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
      sprint: this.held("sprint"),
      stomp: this.edges.has("stomp"),
    };
    this.edges.clear();
    return frame;
  }
}
