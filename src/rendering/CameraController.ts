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
        Math.floor(innerHeight / 217),
        Math.round(innerWidth / 280),
      ),
    );
    this.right = Math.ceil(innerWidth / scale);
    this.top = Math.ceil(innerHeight / scale);
    this.updateProjectionMatrix();
  }
  follow(x: number, y: number, menu: boolean, detailed: boolean) {
    this.position.x = Math.round(x - this.right * (menu ? 0.73 : 0.34));
    // Keep the cap clear of the HUD even at the apex of a rooftop bounce.
    const ground = Math.min(126, this.top * (detailed ? 0.16 : 0.29));
    const headroom = 50 + (innerWidth * 0.12 * this.top) / innerHeight;
    // Hold street level through a normal jump so the landing remains visible.
    const track = detailed && y > 0 ? Math.max(0, y - 2.35 * unit) : y;
    this.position.y = Math.round(
      Math.max(Math.max(-48, track) * 0.83 - ground, y + headroom - this.top),
    );
  }
}
