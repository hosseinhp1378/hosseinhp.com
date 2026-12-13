import type { Group, Object3D, Quaternion, Vector3 } from "three";
import type { Rect } from "../camera";

export type Side = "above" | "below" | "left" | "right";

/**
 * A scene label: a layer's name from the content, at its part. `word` names a
 * label that isn't a layer, from the view's own words in the content (Yard
 * Manager's "CLAUDE.md"). It shows from `show` seconds into the story, and
 * `dim` greys it out while its layer is off in the story.
 */
export type LabelSpec = {
  layer?: string;
  word?: string;
  at: () => Vector3;
  side: Side;
  show: number;
  dim?: (t: number) => boolean;
};

/** Where a desk part sits, in a scene's own frame. */
export type Placed = { p: Vector3; q: Quaternion; s: number };

export type Scene = {
  prop: string;
  group: Group;
  /** How long the story plays, in seconds. */
  dur: number;
  /** The scene's box in its own frame: x0, x1, y0, y1, z0, z1. */
  extent: readonly [number, number, number, number, number, number];
  /** Points to fit instead of the box's corners. */
  keys?: readonly (readonly [number, number, number])[];
  /** How far the board leans towards the camera, in degrees. */
  tilt: number;
  labels: LabelSpec[];
  /** Desk parts hidden while their copy is out in the scene. */
  hide: Object3D[];
  update: (t: number) => void;
  /** The scale the scene was fitted at. */
  k: number;
  /** The part of the frame the scene fills, with room for the labels above and below. */
  area: Rect;
  toLocal: (obj: Object3D, offset?: Vector3) => Placed;
};

/** The desk's devices by prop id: the monitor, the MacBook, the phones, the Zebra. */
export type Devices = Record<string, Group>;

export type SceneSpec = {
  dur: number;
  tilt?: number;
  extent: Scene["extent"];
  keys?: Scene["keys"];
  build: (sc: Scene, devices: Devices) => void;
};
