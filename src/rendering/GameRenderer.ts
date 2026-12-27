import { Feel } from "./Feel";
import type { Preferences } from "../storage/Preferences";
import { poseOf, drawGhost } from "./GhostRenderer";
import { drawBoss } from "./BossScene";
import { districts, type District } from "../campaign/Districts";
import { districtArt, tiles, fittings } from "./DistrictScene";
import {
  artFrame,
  poseFrame,
  ready,
  street,
  masonry,
  type Cell,
} from "./StreetApproach";
import * as T from "three";
import type { Game } from "../core/Game";
import { physics } from "../config/physics";
import { CameraController, unit } from "./CameraController";
import { Pixels } from "./Pixels";
import { awning, barista, icon, mug } from "./Sprites";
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
  readonly feel: Feel;
  constructor(prefs: Preferences) {
    this.feel = new Feel(prefs);
    document.body.prepend(this.renderer.domElement);
    this.scene.background = new T.Color("#fa9771");
    this.resize();
    window.addEventListener("resize", this.resize);
  }
  private arena = false;
  private resize = () => {
    this.camera.resize();
    if (this.arena) {
      const scale = Math.max(384 / innerWidth, 248 / innerHeight);
      this.camera.right = Math.ceil(innerWidth * scale);
      this.camera.top = Math.ceil(innerHeight * scale);
      this.camera.updateProjectionMatrix();
    }
    this.renderer.setSize(this.camera.right * 2, this.camera.top * 2, false);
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
      material = new T.SpriteMaterial({
        map: texture,
        depthWrite: false,
        alphaTest: 0.47,
      });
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
    return sprite;
  }
  private actor(
    name: Cell,
    x: number,
    y: number,
    z: number,
    height: number,
    flip = false,
    width?: number,
  ) {
    const sprite = this.sprite(
      "street-" + name,
      () => artFrame(name),
      x,
      y,
      z,
      flip,
    );
    sprite.scale.set(
      width ?? Math.round((sprite.scale.x * height) / sprite.scale.y),
      height,
      1,
    );
    sprite.position.x = Math.round(x * 2) / 2;
  }
  private approach(x: number, y: number, menu: boolean) {
    const camera = this.camera;
    const width = Math.ceil(
      Math.max(camera.right, (camera.top * 16) / 9) * 1.05,
    );
    const height = Math.ceil((width * 9) / 16);
    const offset = menu ? 0 : Math.floor(x * 0.12);
    const base =
      camera.position.y +
      Math.max(
        camera.top - height,
        Math.round(
          camera.top * 0.84 -
            height * 0.845 -
            Math.max(0, y - 2.35 * unit) * 0.13,
        ),
      );
    for (let i = -(offset % width); i < camera.right; i += width) {
      const sprite = this.sprite(
        "cafe-street",
        street,
        camera.position.x + i + width / 2,
        base,
        -5,
      );
      sprite.scale.set(width, height, 1);
      sprite.position.x = camera.position.x + i + width / 2;
    }
    for (const location of [-4, 13, 42, 70, 98]) {
      const pos = location * unit + x * 0.08;
      if (Math.abs(pos - x) < camera.right) {
        this.actor("crates", pos, 0, -1, 27);
        this.actor("plant", pos - 21, 1, -2, 34);
      }
    }
  }
  private districtBackdrop(d: District, x: number, y: number, end: number) {
    const camera = this.camera;
    const width = Math.round(camera.right * 1.22);
    const height = Math.ceil(Math.max(camera.top * 1.21, width * 0.69));
    const progress = T.MathUtils.clamp(x / (unit * end), 0, 1);
    const bottom =
      camera.position.y +
      Math.max(camera.top - height, Math.round(-camera.top * 0.07 - y * 0.17));
    const plate = this.sprite(
      d.theme,
      () => districtArt(d),
      camera.position.x +
        width / 2 -
        Math.round(progress * (width - camera.right)),
      bottom,
      -6,
    );
    plate.scale.set(width, height, 1);
    const start = Math.floor(camera.position.x * 0.71);
    for (let i = Math.floor(start / 184); i * 184 - start < camera.right; i++) {
      this.sprite(
        d.theme + "-props",
        () => fittings(d),
        camera.position.x + i * 184 - start + 92,
        -Math.max(0, y * 0.25),
        -4,
      );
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
  draw({ world, alpha, state, ghosts }: Game, ms: number) {
    this.feel.advance(world, state === "PAUSED" ? 0 : ms);
    if (state === "OVERWORLD") return;
    this.used = 0;
    const { level: l, player: p, entities: e, tick } = world;
    const lerp = (a: number, b: number) => T.MathUtils.lerp(a, b, alpha) * unit;
    const x = lerp(p.previous.x, p.position.x),
      y = lerp(p.previous.y, p.position.y);
    const menu = state === "MAIN_MENU";
    const district = districts.find(
      (d) => d.theme === l.theme && l.id !== "morning-rush-01",
    );
    const detailed =
      ready() &&
      (menu || !!district || (l.acts.length > 0 && p.position.x < l.acts[1].x));
    if (this.arena !== !!world.boss) {
      this.arena = !!world.boss;
      this.resize();
    }
    if (this.arena) {
      this.camera.position.x = Math.round(7 * unit - this.camera.right / 2);
      this.camera.position.y = -Math.round(this.camera.top * 0.16);
    } else this.camera.follow(x, y, menu, detailed);
    if (
      district &&
      document.querySelector<HTMLImageElement>("#districts")!.naturalWidth
    )
      this.districtBackdrop(district, x, y, l.goal.x);
    else if (detailed) this.approach(x, y, menu);
    else this.backdrop();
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
        if (district) {
          this.sprite(
            district.theme + "-" + w + "," + h,
            () => tiles(w, h, district),
            mid(b),
            Math.round((b.y + b.h) * unit) - h,
            0,
          );
          continue;
        }
        if (detailed) {
          this.sprite(
            "stone-" + w + "," + h,
            () => masonry(w, h),
            mid(b),
            Math.round((b.y + b.h) * unit) - h,
            0,
            false,
            0.5,
          );
          continue;
        }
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
      if (detailed) {
        const height =
          Math.round(b.h * unit + Math.min(28, b.y * unit)) - press;
        this.actor(
          "awning",
          mid(b),
          Math.round((b.y + b.h) * unit) - height - press,
          1,
          height,
          false,
          b.w * unit,
        );
        continue;
      }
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
      if (world.boss || !b || !visible(b)) continue;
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
    for (const b of l.hazards) {
      if (!visible(b)) continue;
      if (detailed && b.type === "sign")
        this.actor("sign", mid(b), b.y * unit - 1, 3, 25);
      else this.sprite(b.type, () => icon(b.type), mid(b), b.y * unit, 3);
    }
    for (const b of e.enemies) {
      if (!visible(b) || e.removed.has(b.id)) continue;
      const ex = lerp(b.previousX, b.x) + (b.w * unit) / 2;
      if (detailed)
        this.actor("mug", ex, b.y * unit, 4, 34 + (frame % 2), b.direction > 0);
      else
        this.sprite(
          "mug" + frame,
          () => mug(frame),
          ex,
          b.y * unit,
          4,
          b.direction < 0,
        );
    }
    for (const items of [l.collectibles, l.powerUps])
      for (const b of items) {
        if (!visible(b) || e.removed.has(b.id)) continue;
        if (detailed && (b.kind === "bean" || b.kind === "golden_cup")) {
          this.actor(
            b.kind,
            mid(b),
            b.y * unit - 2 + Math.sin(tick * 0.1 + b.x) * 1.5,
            4,
            b.kind === "bean" ? 18 : 25,
          );
          continue;
        }
        this.sprite(
          b.kind,
          () => icon(b.kind),
          mid(b),
          b.y * unit + Math.sin(tick * 0.1 + b.x) * 1.5,
          4,
        );
      }
    if (world.boss)
      drawBoss(world.boss, tick, this.sprite.bind(this), this.feel.reduced);
    for (const [kind, ghost] of ghosts) {
      const runner = ghost.world.player;
      drawGhost(
        this.sprite.bind(this),
        kind,
        runner,
        lerp(runner.previous.x, runner.position.x),
        lerp(runner.previous.y, runner.position.y),
        tick,
        detailed,
      );
    }
    const pose = poseOf(p);
    const phase = pose === "idle" ? Math.floor(tick / 32) % 4 : frame;
    const actorIndex = this.used;
    if (this.feel.reduced || !p.immunity || tick % 6 < 4) {
      if (detailed) {
        const cell = poseFrame(pose, phase);
        const h =
          pose === "stomp" ? 34 : pose === "idle" ? 48 + (phase % 2) : 51;
        this.actor(
          cell,
          x,
          y,
          6,
          menu ? h * 2 : h,
          p.facing < 0 !== (pose === "spin" && frame > 1),
        );
      } else
        this.sprite(
          pose + phase,
          () => barista(pose, phase),
          x,
          y,
          6,
          p.facing < 0 !== (pose === "spin" && frame > 1),
          menu ? 2 : 1,
        );
    }
    const actor = this.used > actorIndex ? this.sprites[actorIndex] : undefined;
    const offset = this.feel.draw(this.sprite.bind(this), actor);
    this.camera.position.x += offset;
    for (let i = this.used; i < this.sprites.length; i++)
      this.sprites[i].visible = false;
    this.renderer.render(this.scene, this.camera);
    this.camera.position.x -= offset;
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
