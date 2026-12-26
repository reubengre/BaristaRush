import * as T from "three";
import type { Game } from "../core/Game";
import { physics } from "../config/physics";
import { CameraController, unit } from "./CameraController";
import { Pixels } from "./Pixels";
import { awning, barista, icon, mug, type Pose } from "./Sprites";
import { sunset, skyline, cafe, railing, platform } from "./Street";
import { marker, grate } from "./MorningScene";

// All world-space positions resolve to whole art pixels before projection.
export class GameRenderer {
  private renderer = new T.WebGLRenderer({ antialias: false });
  private scene = new T.Scene();
  private camera = new CameraController();
  private frames = new Map<string, T.SpriteMaterial>();
  private sprites: T.Sprite[] = [];
  private used = 0;
  private sky = sunset();
  private roofs = skyline();
  private shops = cafe();
  private fence = railing();
  constructor() {
    document.body.prepend(this.renderer.domElement);
    this.scene.background = new T.Color("#fa9771");
    this.resize();
    window.addEventListener("resize", this.resize);
  }
  private resize = () => {
    this.camera.resize();
    this.renderer.setSize(this.camera.right, this.camera.top, false);
  };
  private sprite(
    key: string,
    make: () => Pixels,
    x: number,
    y: number,
    z: number,
    flip = false,
    scale = 1,
  ) {
    let material = this.frames.get(key);
    if (!material) {
      const source = make().canvas;
      const texture = new T.CanvasTexture(source);
      texture.colorSpace = T.SRGBColorSpace;
      texture.magFilter = texture.minFilter = T.NearestFilter;
      texture.generateMipmaps = false;
      material = new T.SpriteMaterial({ map: texture, depthWrite: false });
      this.frames.set(key, material);
    }
    let sprite = this.sprites[this.used++];
    if (!sprite) {
      sprite = new T.Sprite(material);
      this.scene.add(sprite);
      this.sprites.push(sprite);
    }
    sprite.material = material;
    sprite.visible = true;
    sprite.renderOrder = z;
    const { width, height } = material.map!.image as HTMLCanvasElement;
    sprite.center.set(0.5, 0);
    sprite.scale.set(width * scale, height * scale, 1);
    sprite.position.set(
      Math.round(x - (width * scale) / 2) + (width * scale) / 2,
      Math.round(y),
      z,
    );
    // Reflect UVs in a separate cached frame, keeping the billboard facing +Z.
    if (flip) {
      const reflected = key + "-left";
      let left = this.frames.get(reflected);
      if (!left) {
        left = material.clone();
        const map = material.map!.clone();
        map.repeat.x = -1;
        map.offset.x = 1;
        map.needsUpdate = true;
        left.map = map;
        this.frames.set(reflected, left);
      }
      sprite.material = left;
    }
  }
  private backdrop() {
    const {
      position: { x, y },
      right,
      top,
    } = this.camera;
    const ground = Math.min(126, top * 0.29);
    const layer = (
      key: string,
      a: Pixels,
      speed: number,
      base: number,
      z: number,
    ) => {
      const start = Math.floor(x * speed);
      for (
        let i = -(start - Math.floor(start / a.w) * a.w);
        i < right;
        i += a.w
      )
        this.sprite(key, () => a, x + i + a.w / 2, y + base, z);
    };
    layer("sky", this.sky, 0.06, Math.min(top - 320, ground - 70), -10);
    layer("skyline", this.roofs, 0.19, ground - 47 - (y + ground) * 0.2, -9);
    layer("shops", this.shops, 0.46, ground - 37 - (y + ground) * 0.48, -8);
    layer("fence", this.fence, 0.78, ground - 19 - (y + ground) * 0.78, -7);
  }
  draw({ world, alpha, state }: Game) {
    this.used = 0;
    const { level: l, player: p, entities: e, tick } = world;
    const lerp = (a: number, b: number) => T.MathUtils.lerp(a, b, alpha) * unit;
    const x = lerp(p.previous.x, p.position.x),
      y = lerp(p.previous.y, p.position.y);
    const menu = state === "MAIN_MENU";
    this.camera.follow(x, y, menu);
    this.backdrop();
    const visible = (b: { x: number; w: number }) =>
      unit * (b.x + b.w) >= this.camera.position.x - 24 &&
      unit * b.x <= this.camera.position.x + this.camera.right + 24;
    const mid = (b: { x: number; w: number }) => (b.x + b.w / 2) * unit;
    for (const blocks of [l.platforms, l.roofs])
      for (const b of blocks) {
        if (!visible(b)) continue;
        const w = Math.round(b.w * unit),
          h = Math.round(b.h * unit),
          roof = blocks === l.roofs;
        this.sprite(
          "floor" + w + "," + h + roof,
          () => platform(w, h, roof),
          mid(b),
          Math.round((b.y + b.h) * unit) - h,
          0,
        );
      }
    for (const b of l.awnings) {
      if (!visible(b)) continue;
      const press = Math.round(
        4 *
          Math.sin(
            (Math.PI * (e.compressed.get(b.id) ?? 0)) / physics.compression,
          ),
      );
      this.sprite(
        "stripe" + b.w + "," + press,
        () => awning(b.w * unit, press),
        mid(b),
        (b.y + b.h) * unit - 26,
        1,
      );
    }
    const grateBlock = l.grate;
    if (grateBlock && !e.removed.has(grateBlock.id) && visible(grateBlock))
      this.sprite(
        "grate",
        () => grate(grateBlock.w * unit),
        mid(grateBlock),
        grateBlock.y * unit,
        1,
      );
    for (const b of [l.checkpoint, l.secretExit, l.goal]) {
      if (!b || !visible(b)) continue;
      const kind =
        b === l.goal
          ? "goal"
          : b === l.secretExit
            ? "secret"
            : e.checkpoint
              ? "active"
              : "checkpoint";
      this.sprite(kind, () => marker(kind), mid(b), b.y * unit, 2);
      if (b === l.goal)
        this.sprite("bell", () => icon("bell"), mid(b), b.y * unit, 3);
    }
    const frame = Math.floor(tick / 6) % 4;
    for (const b of l.hazards)
      if (visible(b))
        this.sprite(b.type, () => icon(b.type), mid(b), b.y * unit, 3);
    for (const b of e.enemies)
      if (visible(b) && !e.removed.has(b.id))
        this.sprite(
          "mug" + frame,
          () => mug(frame),
          lerp(b.previousX, b.x) + (b.w * unit) / 2,
          b.y * unit,
          4,
          b.direction < 0,
        );
    for (const items of [l.collectibles, l.powerUps])
      for (const b of items) {
        if (!visible(b) || e.removed.has(b.id)) continue;
        this.sprite(
          b.kind,
          () => icon(b.kind),
          mid(b),
          b.y * unit + Math.sin(tick * 0.1 + b.x) * 1.5,
          4,
        );
      }
    const pose: Pose =
      p.movement === "ButtStomp"
        ? "stomp"
        : p.movement === "SpinJump"
          ? "spin"
          : !p.grounded
            ? p.velocity.y > 0
              ? "jump"
              : "fall"
            : Math.abs(p.velocity.x) > 0.1
              ? "run"
              : "idle";
    const phase = pose === "idle" ? Math.floor(tick / 32) % 4 : frame;
    if (!p.immunity || tick % 6 < 4)
      this.sprite(
        pose + phase,
        () => barista(pose, phase),
        x,
        y,
        6,
        p.facing < 0 !== (pose === "spin" && frame > 1),
        menu ? 2 : 1,
      );
    for (let i = this.used; i < this.sprites.length; i++)
      this.sprites[i].visible = false;
    this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    window.removeEventListener("resize", this.resize);
    for (const m of this.frames.values()) {
      m.map?.dispose();
      m.dispose();
    }
    this.scene.clear();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
