import { traversalScene } from "./TraversalScene";
import { districtEnemy } from "./DistrictEnemies";
import { Feel } from "./Feel";
import type { Preferences } from "../storage/Preferences";
import { poseOf, drawGhost } from "./GhostRenderer";
import { cathedral, furniture } from "./Cathedral";
import { drawBoss } from "./BossScene";
import { districts, type District } from "../campaign/Districts";
import { districtArt } from "./DistrictScene";
import {
  artFrame,
  poseFrame,
  ready,
  facade,
  cellar,
  masonry,
  type Cell,
} from "./StreetApproach";
import * as T from "three";
import type { Game } from "../core/Game";
import { physics, hz } from "../config/physics";
import { CameraController, unit, arenaSkirts } from "./CameraController";
import { Pixels } from "./Pixels";
import { awning, barista, icon, mug } from "./Sprites";
import { sunset, skyline, cafe, railing, platform } from "./Street";
import { marker, grate, beanSeal, downPrompt } from "./MorningScene";

// Interpolate world positions independently of the nearest-filtered art grid.
function spinSpark() {
  const a = new Pixels(9, 9);
  a.box(3, 0, 3, 9, "#ffb836");
  a.box(0, 3, 9, 3, "#ffb836");
  a.box(2, 2, 5, 5, "#fff6c7");
  return a;
}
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
    // Keep movement on the art grid while resolving the painted plates at display density.
    const density = Math.min(
      devicePixelRatio || 1,
      2,
      2560 / innerWidth,
      1600 / innerHeight,
    );
    this.renderer.setSize(
      Math.round(innerWidth * density),
      Math.round(innerHeight * density),
      false,
    );
  };
  private sprite(
    key: string,
    make: () => Pixels | HTMLImageElement,
    x: number,
    y: number,
    z: number,
    flip = false,
    scale = 1,
  ) {
    let material = this.frames.get(key);
    if (!material) {
      const source = make();
      const texture =
        source instanceof Pixels
          ? new T.CanvasTexture(source.canvas)
          : new T.Texture(source);
      texture.needsUpdate = true;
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
    sprite.material.rotation = 0;
    sprite.visible = true;
    sprite.renderOrder = z;
    const { width, height } = material.map!.image as HTMLCanvasElement;
    sprite.center.set(0.5, 0);
    sprite.scale.set(width * scale, height * scale, 1);
    sprite.position.set(x, y, z);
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
    return sprite;
  }
  private approach(x: number, y: number, menu: boolean, d?: District) {
    const camera = this.camera;
    const image = (d && districtArt(d.theme)) || facade;
    const aspect = image.naturalWidth / image.naturalHeight;
    const width = Math.ceil(
      Math.max(camera.right, camera.top * aspect) * (d ? 1.18 : 1.05),
    );
    const height = Math.ceil(width / aspect);
    // Pan within the overscan. Never wrap a non-tileable building across the viewport.
    const pan = menu ? 0.5 : 0.5 - 0.45 * Math.cos(x * 0.0014);
    const left = camera.position.x - (width - camera.right) * pan;
    const base =
      camera.position.y +
      T.MathUtils.clamp(
        camera.top * 0.84 -
          height * 0.845 -
          Math.max(0, y - 2.35 * unit) * 0.13,
        camera.top - height,
        0,
      );
    const plate = this.sprite(
      image.src,
      () => image,
      left + width / 2,
      base,
      -5,
    );
    plate.scale.set(width, height, 1);
    plate.position.x = left + width / 2;
    const depth = this.sprite(
      "cellar",
      cellar,
      camera.position.x + camera.right / 2,
      -192,
      -3,
    );
    depth.scale.x = camera.right + 16;
    if (this.arena) return;
    const start = camera.position.x - x * 0.08;
    for (
      let i = Math.floor((start / unit - 13) / 27);
      i * 27 + 13 < (start + camera.right + 50) / unit;
      i++
    ) {
      const pos = (13 + i * 27) * unit + x * 0.08;
      this.actor("crates", pos, 0, -1, 27);
      this.actor("plant", pos - 21, 1, -2, 34);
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
  draw({ world, alpha, state, ghosts, ghostNames, revealed, playtest }: Game, ms: number) {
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
    const detailed = ready();
    if (this.arena !== !!world.boss) {
      this.arena = !!world.boss;
      this.resize();
    }
    if (this.arena) {
      this.camera.position.x = Math.round(7 * unit - this.camera.right / 2);
      this.camera.position.y = -Math.round(
        this.camera.top * (innerHeight <= 510 ? 0.22 : 0.16),
      );
    } else this.camera.follow(x, y, menu, detailed);
    if (world.boss?.spec.id === "joel")
      cathedral(
        this.sprite.bind(this),
        x,
        this.feel.reduced ? 0 : tick,
        world.boss.phase,
      );
    else if (detailed) this.approach(x, y, menu, menu ? undefined : district);
    else this.backdrop();
    const visible = (b: { x: number; w: number }) =>
      unit * (b.x + b.w) >= this.camera.position.x - 24 &&
      unit * b.x <= this.camera.position.x + this.camera.right + 24;
    const mid = (b: { x: number; w: number }) => (b.x + b.w / 2) * unit;
    const walls = this.arena ? arenaSkirts(this.camera.right) : [];
    for (const blocks of [l.platforms, l.roofs, walls])
      for (const b of blocks) {
        if (
          !visible(b) ||
          ("id" in b && typeof b.id === "string" && e.removed.has(b.id))
        )
          continue;
        const w = Math.round(b.w * unit),
          h = Math.round(b.h * unit),
          roof =
            blocks === l.roofs ||
            ("dropThrough" in b && b.dropThrough === true);
        if (detailed) {
          // Reuse short, brick-aligned strips even on streets hundreds of units long.
          const strip = 24 * unit;
          const left = Math.round(b.x * unit);
          for (let offset = 0; offset < w; offset += strip) {
            const width = Math.min(strip, w - offset);
            const start = left + offset;
            if (
              start > this.camera.position.x + this.camera.right + 24 ||
              start + width < this.camera.position.x - 24
            )
              continue;
            this.sprite(
              `stone-${district?.theme}-${roof}-${width},${h}`,
              () => masonry(width, h, district, roof),
              start + width / 2,
              Math.round((b.y + b.h) * unit) - h,
              0,
              false,
              0.5,
            );
          }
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
    if (!e.kit || e.kit === "awning_spin")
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
          // Long catch zones use twin spring assemblies instead of stretched stripes.
          const count = Math.ceil(b.w / 4);
          const width = (b.w * unit) / count;
          for (let i = 0; i < count; i++)
            this.actor(
              "awning",
              b.x * unit + (i + 0.5) * width,
              Math.round((b.y + b.h) * unit) - height - press,
              1,
              height,
              false,
              width,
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
    const entrance = l.secretExit;
    if (
      entrance &&
      visible(entrance) &&
      (!l.secretWall || e.removed.has(l.secretWall.id))
    ) {
      const active = e.onEntrance(p);
      const top = entrance.y * unit;
      this.sprite(
        "seal-" + active,
        () => beanSeal(active),
        mid(entrance),
        top - 12,
        2,
      );
      if (active)
        this.sprite("enter-down", downPrompt, mid(entrance), top - 32, 8);
    }
    for (const b of [l.checkpoint, l.goal]) {
      if (world.boss || !b || !visible(b)) continue;
      const kind =
        b === l.goal ? "goal" : e.checkpoint ? "active" : "checkpoint";
      this.sprite(kind, () => marker(kind), mid(b), b.y * unit, 2);
      if (b === l.goal)
        this.sprite("bell", () => icon("bell"), mid(b), b.y * unit, 3);
    }
    const time = Math.max(0, tick - 1 + alpha);
    const frame = Math.floor(time / 5) % 4;
    for (const b of l.hazards) {
      if (!visible(b)) continue;
      if (detailed && b.type === "sign")
        this.actor("sign", mid(b), b.y * unit - 1, 3, 25);
      else this.sprite(b.type, () => icon(b.type), mid(b), b.y * unit, 3);
    }
    let flight = 0;
    for (const b of e.enemies) {
      const kind = b.type;
      const charged = b.charged;
      if (b.launch && !this.feel.reduced) {
        const age = Math.max(0, (time - b.launch.tick) / hz);
        if (age < 0.65) {
          const dir = b.launch.direction;
          const fx = mid(b) + dir * age * unit * 16;
          const fy = (b.y + age * (10 - 18 * age)) * unit + 16;
          const bot = this.sprite(
            `tumble-${kind}-${flight++}-${detailed}`,
            () =>
              kind !== "mug"
                ? districtEnemy(kind, 0, false)
                : detailed
                  ? artFrame("mug")
                  : mug(0),
            fx,
            fy,
            6,
          );
          bot.center.set(0.5, 0.5);
          const h = 34 * (1 - age * 0.85);
          bot.scale.set((h * bot.scale.x) / bot.scale.y, h, 1);
          bot.material.rotation = -dir * age * 17;
          if (age < 0.19) {
            for (let i = 0; i < 7; i++) {
              const angle = (i * Math.PI * 2) / 7;
              const radius = 8 + age * 108;
              const spark = this.sprite(
                "spin-spark",
                spinSpark,
                mid(b) + Math.cos(angle) * radius,
                b.y * unit + 11 + Math.sin(angle) * radius,
                7,
              );
              spark.scale.multiplyScalar(1 - age * 5);
            }
          }
        }
        continue;
      }
      if (!visible(b) || e.removed.has(b.id)) continue;
      const ex = lerp(b.previousX, b.x) + (b.w * unit) / 2;
      if (kind !== "mug") {
        this.sprite(
          `enemy-${kind}-${frame}-${charged}`,
          () => districtEnemy(kind, frame, charged),
          ex,
          b.y * unit,
          4,
          b.direction > 0,
          0.8,
        );
      } else if (detailed)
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
        if (detailed && b.kind === "whipped_cream_shield") {
          this.actor(
            "crest",
            mid(b),
            b.y * unit + Math.sin(time * 0.1 + b.x) * 1.5,
            4,
            26,
          );
          continue;
        }
        if (detailed && (b.kind === "bean" || b.kind === "golden_cup")) {
          this.actor(
            b.kind,
            mid(b),
            b.y * unit - 2 + Math.sin(time * 0.1 + b.x) * 1.5,
            4,
            b.kind === "bean" ? 18 : 25,
          );
          continue;
        }
        this.sprite(
          b.kind,
          () => icon(b.kind),
          mid(b),
          b.y * unit + Math.sin(time * 0.1 + b.x) * 1.5,
          4,
        );
      }
    traversalScene(
      world,
      this.sprite.bind(this),
      this.feel.reduced ? 0 : tick,
      visible,
      this.feel.reduced ? 1 : alpha,
    );
    furniture(world, this.sprite.bind(this), this.feel.reduced ? 0 : tick);
    if (world.boss)
      drawBoss(
        world.boss,
        tick,
        this.sprite.bind(this),
        this.feel.reduced,
        revealed || playtest?.reveal === false,
      );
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
        ghostNames.get(kind),
      );
    }
    const pose = poseOf(p);
    const spinTime = time - p.spinStart + 2.5;
    const phase =
      pose === "idle"
        ? Math.floor(tick / 32) % 4
        : pose === "spin"
          ? Math.floor(spinTime / 5) % 4
          : frame;
    const actorIndex = this.used;
    if (this.feel.reduced || !p.immunity || tick % 6 < 4) {
      if (detailed) {
        const cell = poseFrame(pose, phase);
        const h =
          pose === "stomp" ? 34 : pose === "idle" ? 48 + (phase % 2) : 51;
        const hero = this.actor(
          cell,
          x,
          y,
          6,
          menu ? h * 2 : h,
          p.facing < 0 !== (pose === "spin" && phase > 1),
        );
        if (pose === "spin" && !this.feel.reduced) {
          // Turn edge-on between front and back frames, keeping the soles anchored.
          hero.scale.x *=
            0.48 + 0.52 * Math.sin((Math.PI * (spinTime % 5)) / 5);
        }
      } else
        this.sprite(
          pose + phase,
          () => barista(pose, phase),
          x,
          y,
          6,
          p.facing < 0 !== (pose === "spin" && phase > 1),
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
