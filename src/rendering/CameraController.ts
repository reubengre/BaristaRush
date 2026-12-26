import { OrthographicCamera } from "three";
export class CameraController extends OrthographicCamera {
  resize(aspect: number) {
    this.top = Math.max(5, 5 / aspect);
    this.bottom = -this.top;
    this.right = this.top * aspect;
    this.left = -this.right;
    this.updateProjectionMatrix();
  }
  follow(x: number, y: number) {
    this.position.set(x + this.right * 0.26, 3.65 + Math.max(-2, y) * 0.55, 18);
    this.rotation.x = -0.105;
  }
}
