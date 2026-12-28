import { OrthographicCamera } from "three";
export const unit = 24;
export class CameraController extends OrthographicCamera {
  constructor() {
    super(0, 1, 1, 0, 0.1, 100);
    this.position.z = 50;
  }
  resize() {
    const scale = Math.max(
      1,
      Math.min(
        Math.round(innerHeight / 250),
        Math.floor(innerHeight / 185),
        Math.round(innerWidth / 280),
      ),
    );
    this.right = Math.ceil(innerWidth / scale);
    this.top = Math.ceil(innerHeight / scale);
    this.updateProjectionMatrix();
  }
  follow(x: number, y: number, menu: boolean, detailed: boolean) {
    this.position.x = x - this.right * (menu ? 0.73 : 0.34);
    // Keep the cap clear of the HUD even at the apex of a rooftop bounce.
    const ground = Math.min(
      126,
      this.top * (detailed ? (this.top < 217 ? 0.22 : 0.16) : 0.29),
    );
    const headroom = 50 + this.right * 0.12;
    // Hold street level through a normal jump so the landing remains visible.
    const track = detailed && y > 0 ? Math.max(0, y - 2.35 * unit) : y;
    this.position.y = Math.max(
      Math.max(-48, track) * 0.83 - ground,
      y + headroom - this.top,
    );
  }
}

// Extend the visual walls and foundation beyond the fixed collision bounds.
// The camera centers on x=7. Allow eight extra pixels for impact shake.
export function arenaSkirts(viewWidth: number) {
  const width = Math.ceil((viewWidth / 2 + 8) / unit) - 9;
  if (width <= 0) return [];
  return [-2 - width, 16].map((x) => ({ x, y: -4, w: width, h: 19 }));
}
