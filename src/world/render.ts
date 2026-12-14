// The renderer, its quality tiers and the tilt-shift pass (DESIGN.md, sections
// 5 and 11): the depth of field of a photo of a small model.
import {
  HalfFloatType,
  Mesh,
  NeutralToneMapping,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
  type Camera,
  type DirectionalLight,
} from "three";

export type TierName = "high" | "mid" | "low";
export const TIERS: Record<TierName, { dpr: number; shadows: number; lights: boolean; tilt: boolean }> = {
  high: { dpr: 2, shadows: 2048, lights: true, tilt: true },
  mid: { dpr: 1.5, shadows: 1024, lights: true, tilt: true },
  low: { dpr: 1, shadows: 0, lights: false, tilt: false },
};

/** Picks a tier from the device: in-app browsers and small devices get low. */
export function autoTier(): TierName {
  const ua = navigator.userAgent;
  const inApp = /LinkedInApp|FBAN|FBAV|Instagram|GSA\/|Line\//.test(ua);
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency || 4;
  if (inApp || mem <= 2 || cores <= 4) return "low";
  return matchMedia("(pointer: coarse)").matches ? "mid" : "high";
}

export function makeRenderer(canvas: HTMLCanvasElement, tier: TierName) {
  let current = tier;
  // Without WebGL there's no world: the caller shows the words alone.
  let gl: WebGLRenderer;
  try {
    gl = new WebGLRenderer({ canvas, antialias: tier !== "low", powerPreference: "high-performance" });
  } catch {
    return null;
  }
  gl.info.autoReset = false;
  // Reading each shader's log makes the first frame wait for every program to
  // link (67 ms of it at 4x CPU). Development builds keep the check.
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";

  type Post = { rt: WebGLRenderTarget; mat: ShaderMaterial; plane: PlaneGeometry; scene: Scene; cam: OrthographicCamera };
  let post: Post | null = null;

  const setupPost = () => {
    if (post) {
      post.rt.dispose();
      post.mat.dispose();
      post.plane.dispose();
      post = null;
    }
    if (!TIERS[current].tilt) return;
    const size = gl.getDrawingBufferSize(new Vector2());
    const rt = new WebGLRenderTarget(size.x, size.y, { type: HalfFloatType, samples: 4 });
    const mat = new ShaderMaterial({
      uniforms: { tDiffuse: { value: rt.texture }, uRes: { value: size.clone() }, uFocus: { value: 0.5 }, uBand: { value: 0.12 }, uMax: { value: 3 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uFocus, uBand, uMax;
        varying vec2 vUv;
        void main() {
          float d = abs(vUv.y - uFocus);
          float r = uMax * smoothstep(uBand, uBand + 0.3, d);
          vec4 c = texture2D(tDiffuse, vUv);
          if (r > 0.08) {
            vec2 px = r / uRes;
            vec4 acc = c;
            for (int i = 0; i < 12; i++) {
              float fi = float(i);
              float a = fi * 1.0472 + (i >= 6 ? 0.5236 : 0.0);
              float rr = i < 6 ? 0.55 : 1.0;
              acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * px * rr);
            }
            c = acc / 13.0;
          }
          gl_FragColor = c;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      depthTest: false,
      depthWrite: false,
    });
    const plane = new PlaneGeometry(2, 2);
    const scene = new Scene();
    scene.add(new Mesh(plane, mat));
    post = { rt, mat, plane, scene, cam: new OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  };

  const setup = (scene: Scene, sun: DirectionalLight) => {
    const t = TIERS[current];
    gl.outputColorSpace = SRGBColorSpace;
    gl.toneMapping = NeutralToneMapping;
    gl.shadowMap.enabled = t.shadows > 0;
    gl.shadowMap.type = PCFShadowMap;
    sun.castShadow = t.shadows > 0;
    sun.shadow.mapSize.set(t.shadows || 512, t.shadows || 512);
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    scene.traverse((o) => {
      if (o instanceof Mesh) {
        const m = o.material as ShaderMaterial | ShaderMaterial[];
        for (const one of Array.isArray(m) ? m : [m]) one.needsUpdate = true;
      }
    });
  };

  const resize = (W: number, H: number) => {
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, TIERS[current].dpr));
    gl.setSize(W, H, false);
    setupPost();
  };

  /** One frame: the scene, then the blur pass. `focusY` is the place's centre on screen (px). */
  const frame = (scene: Scene, camera: Camera, strength: number, focusY: number, H: number) => {
    gl.info.reset();
    if (!post) {
      gl.render(scene, camera);
      return;
    }
    const dpr = gl.getPixelRatio();
    post.mat.uniforms.uFocus.value = 1 - focusY / H;
    post.mat.uniforms.uMax.value = 6.5 * dpr * strength;
    gl.setRenderTarget(post.rt);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(post.scene, post.cam);
  };

  return {
    gl,
    get tier() {
      return current;
    },
    setTier(next: TierName) {
      current = next;
    },
    setup,
    resize,
    frame,
    /**
     * Compiles the shaders a frame uses without blocking, where the browser can
     * compile in parallel. With the blur pass, the scene draws into its target,
     * and three.js builds other shaders for a target than for the screen.
     */
    compile(scene: Scene, camera: Camera) {
      if (!post) return gl.compileAsync(scene, camera);
      gl.setRenderTarget(post.rt);
      const drawn = gl.compileAsync(scene, camera);
      gl.setRenderTarget(null);
      return Promise.all([drawn, gl.compileAsync(post.scene, post.cam)]);
    },
    /** Frees the GPU: the blur pass's target, the renderer, and the context itself. */
    dispose() {
      post?.rt.dispose();
      post?.mat.dispose();
      post?.plane.dispose();
      gl.dispose();
      gl.forceContextLoss();
    },
  };
}
