import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import { CameraController } from "./CameraController";
import { MorningScene } from "./MorningScene";
import { level } from "../levels/testLevel";
import type { Game } from "../core/Game";
const cream = 0xffefd0,
  green = 0x116451,
  brown = 0x502d28,
  brass = 0xffad38,
  red = 0xe45630;
export class GameRenderer {
  private renderer = new T.WebGLRenderer({ antialias: true });
  private camera = new CameraController();
  private scene = new T.Scene();
  private hero = new T.Group();
  private cube = new T.BoxGeometry();
  private ball = new T.SphereGeometry(1, 12, 8);
  private paints = new Map<number, T.MeshStandardMaterial>();
  private shadow: T.Mesh;
  private shoes: T.Mesh[] = [];
  private townGroup = new T.Group();
  private practice = new T.Group();
  private morning = new MorningScene(this.shape.bind(this));
  shape(
    parent: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rounded = false,
  ) {
    let paint = this.paints.get(color);
    if (!paint) {
      paint = new T.MeshStandardMaterial({ color, flatShading: true });
      this.paints.set(color, paint);
    }
    const mesh = new T.Mesh(rounded ? this.ball : this.cube, paint);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d).multiplyScalar(rounded ? 0.5 : 1);
    parent.add(mesh);
    return mesh;
  }
  constructor() {
    const scene = this.scene;
    scene.background = new T.Color(0xffe4ad);
    scene.fog = new T.Fog(0xffeaca, 19, 32);
    const sun = new T.DirectionalLight(0xffefd4, 2.35);
    sun.position.set(-5, 9, 6);
    scene.add(new T.AmbientLight(0xfff3e9, 1.65), sun, this.hero);
    this.town();
    this.batchScenery(this.townGroup);
    scene.add(this.townGroup, this.morning, this.practice);
    for (const { x, y, w, h } of level.platforms) {
      this.shape(scene, 0x874733, x + w / 2, y + h / 2, -0.1, w, h, 2);
      for (let row = 0; row < 6 && h > 1; row++) {
        for (let col = 0; col < w - 1; col++) {
          const dx = col + (row % 2 ? 0.5 : 1);
          this.shape(
            scene,
            (row + col) % 3 ? 0x985038 : 0x904733,
            x + dx,
            y + h - 0.84 - row * 0.56,
            0.91,
            0.96,
            0.52,
            0.2,
          );
        }
      }
      this.shape(scene, brown, x + w / 2, y + h - 0.41, 0, w, 0.26, 2.08);
      this.shape(scene, 0xd08648, x + w / 2, y + h - 0.18, 0, w, 0.24, 2.14);
      this.shape(scene, cream, x + w / 2, y + h - 0.06, 0, w, 0.12, 2.2);
      for (let i = 0.45; i < w; i += 1)
        this.shape(
          scene,
          brass,
          x + i,
          y + h - 0.41,
          1.05,
          0.085,
          0.085,
          0.05,
          true,
        );
    }
    const goal = level.goal.x + level.goal.w / 2;
    this.shape(scene, brass, goal, 1, -0.5, 0.14, 4, 0.14);
    this.shape(scene, green, goal, 2, -0.5, 2, 1.5, 0.2);
    this.cup(goal, 2, -0.34);
    this.batchScenery(this.practice);
    this.barista();
    this.shadow = this.shape(scene, brown, 0, 0, 0, 0.91, 0.03, 0.56, true);
    document.body.prepend(this.renderer.domElement);
    this.resize();
    window.addEventListener("resize", this.resize);
  }
  // The town never moves. Batch by paint to avoid one draw call per brick.
  private batchScenery(parent: T.Group) {
    const batches = new Map<T.Material, T.BufferGeometry[]>();
    for (const object of [...this.scene.children]) {
      if (!(object instanceof T.Mesh)) continue;
      object.updateMatrix();
      const pieces = batches.get(object.material) ?? [];
      pieces.push(object.geometry.clone().applyMatrix4(object.matrix));
      batches.set(object.material, pieces);
      this.scene.remove(object);
    }
    for (const [paint, pieces] of batches) {
      const geometry = mergeGeometries(pieces);
      parent.add(new T.Mesh(geometry, paint));
      pieces.forEach((g) => g.dispose());
    }
  }
  private cup(x: number, y: number, z: number) {
    this.shape(this.scene, cream, x, y, z, 0.78, 0.49, 0.1);
    this.shape(
      this.scene,
      cream,
      x + 0.42,
      y + 0.05,
      z - 0.02,
      0.4,
      0.34,
      0.1,
      true,
    );
    this.shape(this.scene, cream, x, y - 0.35, z, 1, 0.07, 0.1);
    for (const dx of [-0.17, 0, 0.17])
      this.shape(
        this.scene,
        cream,
        x + dx,
        y + 0.44,
        z,
        0.06,
        0.2,
        0.1,
      ).rotation.z = -0.28;
  }
  private town() {
    const s = this.scene;
    this.shape(s, 0xfffcda, 4, 5, -16, 3, 3, 0.3, true);
    for (let i = -6; i < 15; i++) {
      const x = i * 4,
        h = 2 + Math.cos(i * 5) * 1.5;
      this.shape(s, 0xae7765, x, h - 6, -13, 4, 12, 2);
      this.shape(s, 0xa46550, x + 1, h, -13, 0.6, 2, 0.6);
    }
    for (let i = -3; i < 9; i++) {
      const x = i * 6,
        h = i % 2 === 0 ? 3.6 : 4.7;
      this.shape(s, i % 2 ? 0xf5bb85 : 0xffd39a, x, h - 6, -7, 5.95, 12, 2);
      this.shape(s, 0x9c5236, x, h, -7, 6, 0.3, 2.5);
      this.shape(s, cream, x, h - 0.28, -7, 6, 0.16, 2.3);
      for (const dx of [-1.8, 0, 1.8]) {
        this.shape(s, 0x607774, x + dx, 0.35, -5.92, 1.48, 3.6, 0.2);
        this.shape(s, cream, x + dx, 0.35, -5.8, 0.08, 3.6, 0.1);
        this.shape(s, cream, x + dx, 1, -5.8, 1.5, 0.08, 0.1);
        if (h > 4) this.shape(s, 0x926452, x + dx, 3.65, -5.9, 1.1, 1.2, 0.2);
      }
      for (let j = 0; j < 14; j++) {
        const tint = j % 2 ? cream : i % 2 ? red : green;
        const a = x - 2.6 + j * 0.4;
        this.shape(s, tint, a, 2.3, -5.3, 0.4, 0.16, 1.7).rotation.x = 0.32;
        this.shape(s, tint, a, 1.99, -4.5, 0.43, 0.43, 0.32, true);
      }
      if (h < 4) {
        this.shape(s, green, x, 3.65, -5.6, 1.9, 1.9, 0.35, true);
        this.cup(x, 3.65, -5.37);
      }
      for (let j = 0; j < 5; j++)
        this.shape(
          s,
          j % 2 ? 0x47836a : 0x2d6957,
          x + 2.8 + j * 0.27,
          -0.7,
          -3.8,
          1,
          1.6 + Math.sin(j),
          1,
          true,
        );
    }
  }
  private barista() {
    const a = this.hero,
      skin = 0xe69761;
    for (const n of [-1, 1]) {
      this.shoes.push(
        this.shape(a, brown, n * 0.16, 0.11, 0, 0.29, 0.22, 0.38, true),
      );
      this.shape(a, cream, n * 0.305, 0.58, 0, 0.19, 0.35, 0.3, true);
      this.shape(a, skin, n * 0.31, 0.44, 0.04, 0.17, 0.2, 0.24, true);
      this.shape(a, brown, n * 0.135, 0.96, 0.295, 0.057, 0.106, 0.06, true);
    }
    this.shape(a, green, 0, 0.46, 0, 0.51, 0.54, 0.4);
    this.shape(a, brass, 0, 0.48, 0.205, 0.15, 0.19, 0.04, true).rotation.z =
      -0.5;
    this.shape(a, brown, 0, 1, -0.07, 0.8, 0.72, 0.67, true);
    this.shape(a, skin, 0, 0.965, 0.07, 0.71, 0.63, 0.54, true);
    this.shape(a, green, 0, 1.22, 0, 0.82, 0.4, 0.75, true);
    this.shape(a, green, 0, 1.19, 0.26, 0.87, 0.09, 0.64, true);
    this.shape(a, brass, 0, 1.31, 0.34, 0.12, 0.12, 0.045, true);
  }
  private resize = () => {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(innerWidth, innerHeight);
    this.camera.resize(innerWidth / innerHeight);
  };
  draw(game: Game) {
    const { player: p, tick } = game.world;
    const x = T.MathUtils.lerp(p.previous.x, p.position.x, game.alpha);
    const y = T.MathUtils.lerp(p.previous.y, p.position.y, game.alpha);
    this.hero.position.set(x, y, 0);
    this.hero.rotation.y =
      p.facing * 0.55 + (p.movement === "SpinJump" ? tick * 0.32 : 0);
    this.shoes.forEach(
      (shoe, i) =>
        (shoe.position.y =
          0.11 +
          (p.grounded
            ? Math.max(0, Math.sin(tick * 0.38 + i * Math.PI)) *
              0.019 *
              Math.abs(p.velocity.x)
            : 0)),
    );
    let floor = -Infinity;
    for (const b of game.world.level.platforms)
      if (x >= b.x && x <= b.x + b.w && b.y + b.h <= y)
        floor = Math.max(floor, b.y + b.h);
    this.shadow.visible = Number.isFinite(floor);
    if (this.shadow.visible) this.shadow.position.set(x, floor + 0.015, 0);
    this.camera.follow(x, y);
    this.practice.visible = game.world.level === level;
    this.morning.visible = !this.practice.visible;
    this.townGroup.position.x = Math.floor(x / 24) * 24;
    if (this.morning.visible) {
      this.morning.update(game, x, y);
      this.camera.position.y = 4 + Math.max(-2, y) * 0.84;
    }
    if (game.state === "MAIN_MENU")
      this.camera.position.x = -this.camera.right * 0.35;
    this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    window.removeEventListener("resize", this.resize);
    for (const mesh of [...this.townGroup.children, ...this.practice.children])
      if (mesh instanceof T.Mesh && mesh !== this.shadow)
        mesh.geometry.dispose();
    this.cube.dispose();
    this.ball.dispose();
    this.paints.forEach((m) => m.dispose());
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
