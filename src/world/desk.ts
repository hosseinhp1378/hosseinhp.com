// The desk (DESIGN.md, sections 9 and 10): each work object is a pin, and its
// card opens with the object coming apart into how its app is built. The
// scenes load as their own chunk the first time the camera rests at the desk,
// so the world starts without them. While a part is apart the desk's pins
// hide and the room dims; with reduced motion the scene shows its end state at
// once and the card's layer list starts open.
import type { Material, PerspectiveCamera, Scene as World } from "three";
import type { Pose } from "./camera";
import type { Scenes, SceneWords } from "./scenes";
import type { Devices } from "./scenes/types";

type DeskCtx = {
  world: World;
  devices: Devices;
  shared: Set<Material>;
  box: HTMLElement;
  words: Record<string, SceneWords>;
  /** The desk's camera at rest, and the stage's width. */
  pose: () => Pose | undefined;
  width: () => number;
  reduced: () => boolean;
  animate: (step: (dt: number) => boolean) => void;
  request: () => void;
};

export function makeDesk(ctx: DeskCtx) {
  let scenes: Scenes | null = null;
  let loading: Promise<Scenes> | null = null;
  // the part asked for while the scenes were still loading
  let wanted: string | null = null;

  const load = () =>
    (loading ??= import("./scenes").then((m) => {
      scenes = m.makeScenes({ world: ctx.world, devices: ctx.devices, shared: ctx.shared, box: ctx.box, words: ctx.words });
      return scenes;
    }));

  const start = (s: Scenes, prop: string, atEnd: boolean) => {
    const pose = ctx.pose();
    if (!pose) return;
    if (s.open(prop, pose, ctx.width(), atEnd)) ctx.animate(s.step);
    ctx.request();
  };

  /** A desk card opened: its part comes apart. */
  const explode = (prop: string, card: HTMLElement) => {
    const details = card.querySelector("details");
    if (details) details.open = ctx.reduced();
    wanted = prop;
    if (scenes) start(scenes, prop, ctx.reduced());
    else
      void load().then((s) => {
        if (wanted === prop) start(s, prop, ctx.reduced());
      });
  };

  /** The card closed: the part shrinks back, at once with reduced motion. */
  const collapse = () => {
    wanted = null;
    if (scenes?.close(ctx.reduced())) ctx.animate(scenes.stepClose);
    ctx.request();
  };

  /** After a resize the free frame has moved: an open part goes back in, at rest. */
  const refit = () => {
    if (scenes?.active && wanted) start(scenes, scenes.active, true);
  };

  return {
    load,
    explode,
    collapse,
    refit,
    follow: (camera: PerspectiveCamera, W: number, H: number, on: boolean) => scenes?.follow(camera, W, H, on),
    /** How far a part is apart (0 to 1): the room dims by up to 45% with it. */
    apartness: () => scenes?.apartness() ?? 0,
    /** Whether a part is out, so the desk's pins hide. */
    get apart() {
      return wanted !== null;
    },
  };
}
