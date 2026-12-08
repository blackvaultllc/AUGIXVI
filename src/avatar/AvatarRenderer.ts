import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import type { AvatarBridge } from "./AvatarBridge";
import { proceduralBust, type ParticleSource } from "./particleSource";
import { spring, targetParams, type Params } from "./stateParams";
import { filePoints, handPoints, limbPoints, makeProp } from "./props";
import { getLegGaitAngle, getArmSwingAngle, wantsToDance } from "./particleLegs";
import { ARM, armPose, flightArmPose, handDirection, solveArm, type V3 } from "./armIK";
import { getThemePalette, type ThemeChoice, type ThemePalette } from "./themes";
import { clampFigureOffset, type FigureOffset } from "./osirisPosition";
import { stageViewCameraX, type StageView } from "./stageView";
import { eyeBrightnessFor, eyeColorFor, smoothEyePulse } from "./eyes";
import { breathCycleAt } from "./heartbeat";
import { SceneManager } from "./sceneManager";
import { WorldSceneManager } from "./worldSceneRenderer";
import { BuilderSceneManager } from "./builder/builderScene";
import type { RoomContent } from "./builder/room";
import { backdropById } from "./builder/backdrops";
import {
  DEFAULT_WORLD_SCENE,
  type PortalKind,
  type PortalTransition,
  type WorldSceneId,
} from "./worldScenes";
import type { MaterialKind } from "./worldCommands";
import { AvatarLocomotion, type LocomotionMode } from "./locomotion";
import {
  buildShape,
  morphEase,
  MORPHER,
  TRANSFORM_SHAPES,
  type TransformShape,
} from "./transforms";

export type RenderSettings = {
  maxParticles: number;
  bloom: number;
  glitch: number;
  theme: ThemeChoice;
  customColor: string;
  /**
   * DEVICE RENDER CAPS (deviceProfile.ts, owner order 2026-11-24):
   * the device-class ceilings the stage enforces no matter what the
   * saved settings say — the phone's saved copy may carry the desktop
   * numbers (account sync), and the phone must still run steady.
   * Absent = the desktop profile, byte-identical to before.
   */
  particleCap?: number;
  particleFloor?: number;
  pixelRatioCap?: number;
};

const vert = /* glsl */ `
attribute float aKind; attribute float aRand;
uniform float uTime, uBreath, uTight, uSpeech, uFlare, uSweep, uContour, uDrift, uPixel, uAttractK;
uniform vec3 uAttract; uniform vec2 uLook, uLegSwing;
varying float vKind; varying float vRand; varying float vLine; varying float vFace; varying float vVein;
attribute float aLegSide;
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){
  vec3 p = position; float kind = floor(aKind); vVein = fract(aKind) * step(0.5, aKind) * step(aKind, 1.99);
  vKind = kind; vRand = aRand;
  float headW = smoothstep(0.1, 0.45, p.y) * step(kind, 0.5) + step(1.5, kind) * step(0.3, p.y);
  if (kind < 0.5 || kind > 1.5) {
    p.x *= 1.0 + 0.012 * sin(uTime * 1.2) * uBreath * (1.0 - headW);
    p.y += 0.02 * sin(uTime * 1.2) * uBreath;
    vec3 pivot = vec3(0., 1.0, 0.);
    p = mix(p, rotY(uLook.x) * rotX(-uLook.y) * (p - pivot) + pivot, headW);
    // contour rotation shimmer
    vLine = fract(position.y * 42.0 - uTime * uContour);
    // mouth ripple
    vFace = smoothstep(0.35, 0.0, length(vec2(p.x, (p.y - 0.8) * 1.6))) * step(0.1, p.z);
    p.z += vFace * uSpeech * 0.08 * sin(length(p.xy - vec2(0., 0.8)) * 60.0 - uTime * 18.0);
    p += normalize(p - vec3(0., p.y, 0.) + 1e-4) * (aRand - 0.5) * 0.012 * (1.0 - uTight);
  } else {
    float side = sign(p.x);
    float ax = abs(p.x);
    p.y += (uFlare * 0.6 + uSweep * 0.5) * (ax - 0.9) * 0.25;
    p.x = side * (0.9 + (ax - 0.9) * (1.0 + uFlare * 0.15));
    p.y += sin(uTime * 0.6 + ax * 1.5) * 0.03;
    vLine = 0.0; vFace = 0.0;
  }
  if (abs(aLegSide) > 0.5) {
    float angle = aLegSide < 0.0 ? uLegSwing.x : uLegSwing.y;
    vec3 hip = vec3(aLegSide * 0.28, -1.48, 0.0);
    vec3 offset = p - hip;
    p.y = hip.y + cos(angle) * offset.y - sin(angle) * offset.z;
    p.z = hip.z + sin(angle) * offset.y + cos(angle) * offset.z;
  }
  // drift
  p += vec3(sin(uTime*0.5+aRand*40.), cos(uTime*0.4+aRand*30.), sin(uTime*0.3+aRand*20.)) * 0.012 * uDrift;
  // attractor
  vec3 d = uAttract - p; float dl = length(d);
  p += d / (dl + 0.0001) * uAttractK * 0.25 * exp(-dl * 1.4);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float sz = kind > 1.5 ? 5.0 : (kind > 0.5 ? 1.4 + vVein * 2.0 : 1.6);
  gl_PointSize = sz * uPixel * (4.0 / -mv.z) * (0.7 + aRand * 0.6);
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform float uTime, uCore, uWhite, uSpeech, uLight;
uniform vec3 uColA, uColB, uColCore, uColVein;
varying float vKind; varying float vRand; varying float vLine; varying float vFace; varying float vVein;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c); if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.0, r);
  vec3 col;
  if (vKind > 1.5) {
    col = mix(uColCore, vec3(1.0, 0.95, 0.85), uWhite * 0.8) * uCore * (0.8 + 0.4 * sin(uTime * 3.0 + vRand * 6.28));
    a *= 0.35;
  } else if (vKind > 0.5) {
    float travel = pow(0.5 + 0.5 * sin(uTime * 2.0 - vRand * 3.0), 6.0);
    col = mix(uColB, uColA, vRand * 0.7) * 0.7;
    col = mix(col, uColVein * 2.0, vVein * (0.35 + travel));
    a *= 0.6 + vVein;
  } else {
    float line = smoothstep(0.0, 0.5, vLine) * smoothstep(1.0, 0.5, vLine);
    col = mix(uColB, uColA, 0.4 + 0.6 * line) * (0.7 + line * 0.6);
    col = mix(col, uColCore * 1.6, vFace * (0.35 + uSpeech));
    col = mix(col, vec3(1.0), uWhite * 0.25);
  }
  // LIGHT STAGE (the Room, owner order 2026-11-22): on the white room
  // the body renders with NORMAL blending in deep blue and gold, so
  // the color must arrive un-premultiplied — additive's col*a over a
  // near-white ground washes him to a ghost. uLight swaps the output;
  // the dark stages keep the additive form untouched. The alpha is
  // fattened in light mode too (his correction, same day: the figure
  // read pale) — soft disc edges pull in toward solid so the
  // silhouette carries real density against the white.
  float alphaOut = mix(a, clamp(a * 1.8, 0.0, 1.0), uLight);
  gl_FragColor = vec4(col * mix(a, 1.0, uLight), alphaOut);
}`;

const postShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGlitch: { value: 0 },
    uAberr: { value: 0.0015 },
    uRes: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: /* glsl */ `
  uniform sampler2D tDiffuse; uniform float uTime, uGlitch, uAberr; uniform vec2 uRes; varying vec2 vUv;
  float h(float n){ return fract(sin(n) * 43758.5453); }
  void main(){
    vec2 uv = vUv;
    float band = floor(uv.y * 24.0 + floor(uTime * 12.0));
    float g = step(1.0 - uGlitch * 0.35, h(band + floor(uTime * 20.0)));
    uv.x += g * (h(band) - 0.5) * 0.08 * uGlitch;
    float ab = uAberr + uGlitch * 0.008;
    vec3 col = vec3(texture2D(tDiffuse, uv + vec2(ab, 0.)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(ab, 0.)).b);
    col *= 0.9 + 0.1 * sin(vUv.y * uRes.y * 1.6);
    col *= smoothstep(1.2, 0.35, length(vUv - 0.5));
    gl_FragColor = vec4(col, 1.0);
  }`,
};

/**
 * EYE PLACEMENT (owner order 2026-11-21): two eyes on the head, where
 * the single dot used to be. Tied to the bust profile in
 * particleSource.ts — head center (0, 1.0), surface z ≈ 0.45 at this
 * height — so the discs sit just proud of the face at (±0.175, 1.14).
 */
const EYE_X = 0.175;
const EYE_Y = 1.14;
const EYE_Z = 0.46;
/* Radius/point size raised with the RED order (2026-11-22): the eyes
   must be plainly visible across the room, not a detail he has to
   hunt for. */
const EYE_RADIUS = 0.078;
const EYE_POINTS_PER_EYE = 150;

const eyeVert = /* glsl */ `
attribute float aRand;
uniform float uPixel, uGlow;
varying float vRand;
void main(){
  vRand = aRand;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = 2.5 * uPixel * (4.0 / -mv.z) * (0.7 + aRand * 0.6) * (0.85 + uGlow * 0.25);
  gl_Position = projectionMatrix * mv;
}`;

const eyeFrag = /* glsl */ `
uniform vec3 uColor; uniform float uGlow, uTime, uLight;
varying float vRand;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c); if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.0, r);
  // A slow, shallow shimmer (±8% at ~0.4Hz) keeps the eyes alive at
  // rest; the speech pulse itself is smoothed in eyes.ts — never a strobe.
  float shimmer = 0.92 + 0.08 * sin(uTime * 2.3 + vRand * 6.28);
  vec3 col = uColor * uGlow * shimmer;
  float alphaOut = mix(a, clamp(a * 1.8, 0.0, 1.0), uLight);
  gl_FragColor = vec4(col * mix(a, 1.0, uLight), alphaOut);
}`;

type V<T> = { value: T };

/**
 * THE ROOM'S PALETTE (owner order 2026-11-22, deepened same day on
 * his correction — "I need his coloration to come out more"): on
 * the white room Osiris renders in deep, saturated royal blue and
 * strong gold — dark enough to read on warm white the way the cyan
 * glow read on the dark stages. The operator's theme still rules
 * every dark stage; the Room's light is fixed, like the room itself.
 */
const ROOM_PALETTE: ThemePalette = {
  a: [0.04, 0.16, 0.88],
  b: [0.88, 0.6, 0.04],
  core: [1.0, 0.74, 0.1],
  vein: [0.05, 0.32, 1.0],
};
type Uniforms = Record<
  | "uTime"
  | "uBreath"
  | "uTight"
  | "uSpeech"
  | "uFlare"
  | "uSweep"
  | "uContour"
  | "uDrift"
  | "uPixel"
  | "uAttractK"
  | "uCore"
  | "uWhite"
  | "uLight",
  V<number>
> & {
  uAttract: V<THREE.Vector3>;
  uLook: V<THREE.Vector2>;
  uLegSwing: V<THREE.Vector2>;
  uColA: V<THREE.Color>;
  uColB: V<THREE.Color>;
  uColCore: V<THREE.Color>;
  uColVein: V<THREE.Color>;
};
type PostU = { uTime: V<number>; uGlitch: V<number>; uRes: V<THREE.Vector2> };
const rgb = (c: THREE.Color, v: readonly number[]) => c.setRGB(v[0]!, v[1]!, v[2]!);

export type Inputs = {
  attract: THREE.Vector3;
  attractK: number;
  look: THREE.Vector2;
  sweep: number;
};

export class AvatarRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 2000);
  /**
   * THE WORLD VIEW (owner order 2026-11-23): where the camera
   * stands over the built world, in world units from the home
   * origin. The camera and its look target translate TOGETHER by
   * this offset, so travelling neither zooms nor turns — the view
   * window simply moves across the world, and every raycast
   * (builder picks, floor points, screen projections) reads the
   * same camera and stays true at any pan. Home is (0, 0).
   */
  private worldPan = { x: 0, z: 0 };
  /** The camera's home distance, set by resize for the aspect. */
  private cameraBaseZ = 11;
  /**
   * THE STAGE VIEW (owner eye-check 2026-11-23): where the camera
   * stands — front (dead-on), left, or right — switched by the
   * perspective buttons (stageView.ts). Only the camera moves;
   * the medallions are DOM and Anubis's seat is never an input.
   */
  private stageView: StageView = "front";
  /**
   * The anchor Osiris stands on. Locomotion moves avatarRoot inside
   * it; the operator's drag moves the anchor. Keeping the two
   * separate means a dragged Osiris still walks, flies and portals
   * exactly where his own feet are — the anchor never corrupts a
   * walk path or a portal check, which read avatarRoot alone.
   */
  private figureAnchor = new THREE.Group();
  private avatarRoot = new THREE.Group();
  private character = new THREE.Group();
  /**
   * CONSTRUCT ANCHOR + CONTROL (owner orders 2026-11-22): anchored
   * AUGI is set into the stage and free — locomotion runs. Unanchored
   * he is lifted out for fixing — locomotion halts and he holds.
   * While the Captain drives (clicked control), locomotion also
   * halts and the drive vector below moves the anchor directly, so
   * the two never fight over the figure.
   */
  private constructAnchored = true;
  private captainDriving = false;
  private driveVector = { x: 0, y: 0 };
  private driveJumpT = 1;
  /** True while the white Room is the stage — deep-blue/gold rendering. */
  private lightStage = false;
  private sceneManager: SceneManager;
  private worldScenes: WorldSceneManager;
  /**
   * THE ENVIRONMENT BUILDER'S RENDERED ROOM (owner order
   * 2026-11-22): the Captain's placed items inside the Room scene.
   * The room data itself lives in the stage (builder/room.ts).
   */
  private builderScenes: BuilderSceneManager;
  /** His backdrop color for the Room — the light stage clears to it. */
  private builderBackdrop: string | null = null;
  /**
   * True while one of his backdrop PICTURES is up in the Room.
   * THE HOLDER GOES BLACK (owner eye-check 2026-11-23): with a
   * picture up, the canvas clears BLACK around it — never the
   * light backdrop color — so the picture stands out and every
   * HUD readout sits on black. No picture: his chosen backdrop
   * color clears, exactly as before.
   */
  private builderBackdropPicture = false;
  private locomotion: AvatarLocomotion;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private post: ShaderPass;
  private geo: THREE.BufferGeometry;
  private mat: THREE.ShaderMaterial;
  private raf = 0;
  private clock = new THREE.Clock();
  private p: Params = targetParams("IDLE", 0);
  private alertBoost = 0;
  private v: Record<string, number> = {};
  private look = new THREE.Vector2();
  private lookV = new THREE.Vector2();
  private attract = new THREE.Vector3(0, 0.5, 2);
  private attractK = 0;
  private sweep = 0;
  private drawCount: number;
  private frameTimes: number[] = [];
  private firstFrame = false;
  private glitchBurst = 0;
  private ro: ResizeObserver;
  private hands: THREE.Points[] = [];
  private arms: THREE.Points[] = [];
  private forearms: THREE.Points[] = [];
  private eyes!: THREE.Points;
  private eyeColor = new THREE.Color(0.85, 0.1, 0.08);
  private eyeTmpColor = new THREE.Color();
  private eyePulse = 0.85;
  /** Forward pitch of the whole figure — Superman flight leans into travel. */
  private pitch = 0;
  private file!: THREE.Points;
  private cape!: THREE.Points;
  private capeBasePositions = new Float32Array();
  private handForm = 0;
  private fileForm = 0;
  private pose = 0;
  private poseV = 0;
  // TRANSFORMS: Enterprise / wolf / orb particle reshaping.
  private basePositions: Float32Array | null = null;
  private targetPositions: Float32Array | null = null;
  private morphProgress = 1;
  private activeTransform: TransformShape | null = null;
  onFrame?: (info: { fps: number; particles: number }) => void;
  /**
   * Augie's heartbeat: fired once per full breath cycle of the body
   * (see heartbeat.ts) with the running beat count. Consumers pace
   * themselves off the beats — the Wi-Fi presence watch rides this.
   */
  onHeartbeat?: (beat: number) => void;
  private heartbeatBeat = 0;
  private lastBreathCycle = 0;
  /**
   * Fired when a portal carries Augie to another office floor — the
   * stage announces the floor he landed on.
   */
  onFloorChange?: (transition: PortalTransition) => void;
  inputs: Inputs = {
    attract: new THREE.Vector3(0, 0.5, 2),
    attractK: 0,
    look: new THREE.Vector2(),
    sweep: 0,
  };

  constructor(
    private host: HTMLElement,
    private bridge: AvatarBridge,
    public settings: RenderSettings,
    source: ParticleSource = proceduralBust,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, settings.pixelRatioCap ?? 1.75),
    );
    this.renderer.setClearColor(0x02040a, 1);
    host.appendChild(this.renderer.domElement);
    this.applyCamera();
    this.scene.add(this.figureAnchor);
    // NO FLASH (owner order 2026-11-24): the construct starts
    // INVISIBLE — set here, at creation, before the first frame
    // can render. A THREE.Group is visible by default, so without
    // this line the sand figure stood on the stage for the frames
    // between construction and the stage's first visibility
    // effect — the flash of AUGI he saw at every login, before
    // Anubis. The stage's rule (presenceDoctrine's
    // constructStandsOnStage) owns his visibility from here: he
    // appears only when called.
    this.figureAnchor.visible = false;
    this.figureAnchor.add(this.avatarRoot);
    this.avatarRoot.add(this.character);
    this.locomotion = new AvatarLocomotion(this.avatarRoot);
    this.sceneManager = new SceneManager(this.scene, settings.theme, settings.customColor);
    // THE LIVING WORLD (owner order 2026-11-21): five scenes grown from
    // the same particle code — office, beach, desert, park, coffee shop.
    // The Room (owner order 2026-11-22) is the default now — a bright,
    // empty stage where he can SEE Osiris — and while a living scene
    // is active the old backdrop (mountains/pines/stars) steps aside;
    // the pines live in the park now, grown from the same builder.
    this.worldScenes = new WorldSceneManager(this.scene);
    this.worldScenes.setScene(DEFAULT_WORLD_SCENE);
    this.builderScenes = new BuilderSceneManager(this.scene);
    this.builderScenes.setVisible(DEFAULT_WORLD_SCENE === "room");
    this.sceneManager.setEnvironmentVisible(false);
    const data = source(Math.min(settings.maxParticles, settings.particleCap ?? Infinity));
    this.drawCount = data.count;
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    this.geo.setAttribute("aKind", new THREE.BufferAttribute(data.kind, 1));
    this.geo.setAttribute("aRand", new THREE.BufferAttribute(data.rand, 1));
    this.geo.setAttribute("aLegSide", new THREE.BufferAttribute(data.legSide, 1));
    const u = (v: unknown) => ({ value: v });
    this.mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: u(0),
        uBreath: u(1),
        uTight: u(0),
        uSpeech: u(0),
        uFlare: u(0),
        uSweep: u(0),
        uContour: u(0.25),
        uDrift: u(1),
        uPixel: u(this.renderer.getPixelRatio()),
        uAttract: u(new THREE.Vector3()),
        uAttractK: u(0),
        uLook: u(new THREE.Vector2()),
        uLegSwing: u(new THREE.Vector2()),
        uCore: u(1),
        uWhite: u(0),
        uLight: u(0),
        uColA: u(new THREE.Color()),
        uColB: u(new THREE.Color()),
        uColCore: u(new THREE.Color()),
        uColVein: u(new THREE.Color()),
      },
    });
    this.cape = this.createCape();
    this.applyTheme();
    this.character.add(new THREE.Points(this.geo, this.mat));
    this.character.add(this.cape);
    this.eyes = this.createEyes();
    this.character.add(this.eyes);
    for (const side of [-1, 1] as const) {
      const h = makeProp(handPoints(7000, side), 2.5);
      h.scale.setScalar(1.25);
      this.hands.push(h);
      this.character.add(h);
    }
    for (let i = 0; i < 2; i++) {
      const upper = makeProp(limbPoints(4500, 0.15, 0.12), 2.5);
      const forearm = makeProp(limbPoints(3500, 0.12, 0.075), 2.5);
      this.arms.push(upper);
      this.forearms.push(forearm);
      this.character.add(upper, forearm);
    }
    this.file = makeProp(filePoints(6000), 3);
    this.character.add(this.file);
    this.applyPropTheme();
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), settings.bloom, 0.6, 0.05);
    this.composer.addPass(this.bloom);
    this.post = new ShaderPass(postShader);
    this.composer.addPass(this.post);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    // The opening scene's look — the Room's light, on a fresh load.
    this.applyStageLook(DEFAULT_WORLD_SCENE);
    document.addEventListener("visibilitychange", this.onVis);
    this.start();
  }
  private onVis = () => {
    if (document.hidden) cancelAnimationFrame(this.raf);
    else {
      this.clock.getDelta();
      this.start();
    }
  };
  private start() {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
  }
  /** The palette the figure wears right now: the Room's deep blue and
   * gold while the white stage is up, the operator's theme elsewhere. */
  private activePalette(): ThemePalette {
    return this.lightStage
      ? ROOM_PALETTE
      : getThemePalette(this.settings.theme, this.settings.customColor);
  }
  applyTheme() {
    const t = this.activePalette();
    const U = this.mat.uniforms as unknown as Uniforms;
    rgb(U.uColA.value, t.a);
    rgb(U.uColB.value, t.b);
    rgb(U.uColCore.value, t.core);
    rgb(U.uColVein.value, t.vein);
    (this.cape.material as THREE.PointsMaterial).color.setRGB(t.a[0]!, t.a[1]!, t.a[2]!);
  }
  private createCape() {
    const rows = 30;
    const columns = 49;
    const count = rows * columns;
    this.capeBasePositions = new Float32Array(count * 3);
    let index = 0;
    for (let row = 0; row < rows; row += 1) {
      const progress = row / (rows - 1);
      const width = 0.18 + progress * 0.75;
      for (let column = 0; column < columns; column += 1) {
        const across = (column / (columns - 1)) * 2 - 1;
        this.capeBasePositions[index++] = across * width;
        this.capeBasePositions[index++] = 0.32 - progress * 2.45;
        this.capeBasePositions[index++] = -0.38 - Math.abs(across) * 0.06;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.capeBasePositions.slice(), 3));
    const palette = this.activePalette();
    const cape = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: new THREE.Color(palette.a[0]!, palette.a[1]!, palette.a[2]!),
        size: 0.035,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    cape.visible = false;
    return cape;
  }
  /** Two particle-disc eyes on the face — color/pulse driven in tick. */
  private createEyes() {
    const positions = new Float32Array(EYE_POINTS_PER_EYE * 2 * 3);
    const rand = new Float32Array(EYE_POINTS_PER_EYE * 2);
    let n = 0;
    for (const side of [-1, 1]) {
      for (let i = 0; i < EYE_POINTS_PER_EYE; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = EYE_RADIUS * Math.sqrt(Math.random());
        positions[n * 3] = side * EYE_X + Math.cos(angle) * radius;
        positions[n * 3 + 1] = EYE_Y + Math.sin(angle) * radius;
        positions[n * 3 + 2] = EYE_Z + (1 - (radius / EYE_RADIUS) ** 2) * 0.012;
        rand[n] = Math.random();
        n += 1;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    const material = new THREE.ShaderMaterial({
      vertexShader: eyeVert,
      fragmentShader: eyeFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixel: { value: this.renderer.getPixelRatio() },
        uGlow: { value: this.eyePulse },
        uTime: { value: 0 },
        uLight: { value: 0 },
        uColor: { value: this.eyeColor.clone() },
      },
    });
    return new THREE.Points(geometry, material);
  }
  private applyPropTheme() {
    const t = this.activePalette();
    for (const h of [...this.hands, ...this.arms, ...this.forearms]) {
      const U = h.material as THREE.ShaderMaterial;
      rgb(U.uniforms["uColA"]!.value, t.a);
      rgb(U.uniforms["uColB"]!.value, t.b);
      U.uniforms["uPixel"]!.value = this.renderer.getPixelRatio();
    }
    const F = this.file.material as THREE.ShaderMaterial;
    rgb(F.uniforms["uColA"]!.value, t.vein);
    rgb(F.uniforms["uColB"]!.value, t.core);
    F.uniforms["uPixel"]!.value = this.renderer.getPixelRatio();
    F.uniforms["uSize"]!.value = 1.8;
  }
  /** Place fixed-length upper-arm and forearm tubes between the solved joints. */
  private updateProps(dt: number, t: number) {
    const presenting = this.bridge.presenting !== null;
    const active = presenting || this.bridge.state !== "IDLE";
    [this.pose, this.poseV] = spring(this.pose, this.poseV, presenting ? 1 : 0, 10, dt);
    this.handForm += ((active ? 1 : 0.35) - this.handForm) * (1 - Math.exp(-2.5 * dt));
    this.fileForm +=
      ((presenting && this.pose > 0.6 ? 1 : 0) - this.fileForm) *
      (1 - Math.exp(-(presenting ? 1.6 : 4) * dt));
    const sp = this.bridge.state === "SPEAKING" ? this.bridge.speechLevel : 0;
    const p = this.pose;
    // IN FORM, THE HUMANOID PROPS GO AWAY: the old wolf rendered as a
    // blob with the bust's arm tubes and hands floating beside it —
    // "crossed sticks" (owner defect 2026-11-21). A form is the shape
    // alone; the arms/hands/file return when he does.
    const inForm = this.activeTransform !== null;
    for (const prop of [...this.hands, ...this.arms, ...this.forearms]) {
      prop.visible = !inForm;
    }
    if (inForm) {
      this.file.visible = false;
      return;
    }
    this.hands.forEach((h, i) => {
      const side = i === 0 ? -1 : 1;
      // Cruise gets the Superman arms (raised, forward); a sky-hover
      // keeps his arms relaxed at his sides; everything else uses the
      // standard pose — with the walk swing fed in while he walks.
      const pose =
        this.locomotion.currentMode === "fly" && this.locomotion.isCruising
          ? flightArmPose(side, t, sp, i)
          : armPose(side, p, t, sp, i, this.armSwings[i] ?? 0);
      const shoulder = ARM.shoulder(side);
      const { elbow, wrist } = solveArm(shoulder, pose.target, pose.pole);
      const vector = (point: V3) => new THREE.Vector3(...point);
      const placeLimb = (limb: THREE.Points, from: V3, to: V3) => {
        const direction = vector(to).sub(vector(from));
        limb.position.set(...from);
        limb.scale.set(1, direction.length(), 1);
        limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
        const uniforms = (limb.material as THREE.ShaderMaterial).uniforms;
        uniforms["uTime"]!.value = t;
        uniforms["uForm"]!.value = this.handForm;
        uniforms["uGlow"]!.value = 1.4 + p * 0.6;
        uniforms["uSize"]!.value = 2.4;
      };
      placeLimb(this.arms[i]!, shoulder, elbow);
      placeLimb(this.forearms[i]!, elbow, wrist);

      const y = vector(handDirection(elbow, wrist, side, pose.curl));
      const palm = vector(pose.palm);
      const z = palm.sub(y.clone().multiplyScalar(palm.dot(y))).normalize();
      const x = y.clone().cross(z);
      h.position.set(...wrist);
      h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
      const uniforms = (h.material as THREE.ShaderMaterial).uniforms;
      uniforms["uTime"]!.value = t;
      uniforms["uForm"]!.value = this.handForm;
      uniforms["uGlow"]!.value = 0.8 + p * 0.5;
    });
    this.file.position.set(
      0,
      -0.05 + Math.sin(t * 1.2) * 0.04,
      THREE.MathUtils.lerp(0.5, 1.5, this.fileForm),
    );
    this.file.rotation.set(-0.15, Math.sin(t * 0.6) * 0.12, 0);
    this.file.visible = this.fileForm > 0.01;
    const F = (this.file.material as THREE.ShaderMaterial).uniforms;
    F["uTime"]!.value = t;
    F["uForm"]!.value = this.fileForm;
    F["uGlow"]!.value = 1.3;
  }
  /**
   * PERSPECTIVE BY BUTTON (owner eye-check 2026-11-23): step the
   * camera to the stage's left or right, or back to the front.
   * The view changes around the medallions — no medallion geometry
   * is read or written here. The camera itself is placed by the
   * one applyCamera() below (the world-view section), which
   * composes this stage view with the world pan and the
   * resize-owned home distance.
   */
  setStageView(view: StageView) {
    if (view === this.stageView) return;
    this.stageView = view;
    this.applyCamera();
  }

  updateSettings(s: Partial<RenderSettings>) {
    Object.assign(this.settings, s);
    if (s.bloom !== undefined) this.bloom.strength = s.bloom;
    if (s.theme || s.customColor) {
      this.applyTheme();
      this.applyPropTheme();
      this.sceneManager.setTheme(this.settings.theme, this.settings.customColor);
    }
    if (s.maxParticles)
      this.drawCount = Math.min(
        this.drawCount,
        s.maxParticles,
        this.settings.particleCap ?? Infinity,
        this.geo.getAttribute("position").count,
      );
  }
  private resize() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.worldScenes.setViewAspect(w / h);
    this.cameraBaseZ = w / h < 1 ? (11 / (w / h)) * 0.75 : 11;
    this.applyCamera();
    this.camera.updateProjectionMatrix();
    (this.post.uniforms as unknown as PostU).uRes.value.set(w, h);
  }
  /**
   * THE COVERED FRAME SKIP (owner order 2026-12-08 — the phone
   * smoothness pass): on his phone's live talking screen this
   * canvas stands UNDER the opaque Matrix rain — the world is
   * not what he is looking at; Ma'at's seat is. Rendering the
   * whole scene at full rate there is work no eye is paid for.
   * The stage sets a skip of 3 while that is true (and only
   * then): two of three frames do the clock and the heartbeat
   * and nothing else — no scene step, no composer render. The
   * moment the world is what he looks at (another screen, the
   * construct docked in its window, a desktop), the skip is 0
   * and every frame renders whole, exactly as before.
   */
  private coveredSkip = 0;
  private coveredCount = 0;
  setCoveredFrameSkip(skip: number) {
    this.coveredSkip = Math.max(0, Math.floor(skip));
    this.coveredCount = 0;
  }

  private tick = () => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    // HEARTBEAT: the body shader breathes at sin(t · 1.2); each time
    // a full breath cycle completes, a heartbeat fires (heartbeat.ts).
    // It reads the stage clock, so it is frame-rate independent, and
    // it pauses with the body when the tab is hidden.
    const cycle = breathCycleAt(t);
    if (cycle > this.lastBreathCycle) {
      this.lastBreathCycle = cycle;
      this.heartbeatBeat += 1;
      this.onHeartbeat?.(this.heartbeatBeat);
    }
    // THE COVERED SKIP (see setCoveredFrameSkip): the clock
    // and the heartbeat above stay alive on skipped frames —
    // presence checks keep their cadence — but the scene,
    // the figure, and the composer do not move for an eye
    // that is not on them.
    if (this.coveredSkip > 1) {
      this.coveredCount += 1;
      if (this.coveredCount % this.coveredSkip !== 0) return;
    }
    // CAPTAIN DRIVING: WASD moves the anchor in the stage plane at a
    // steady character speed; the position saves through the same
    // clamp as a drag, so a driven spot and a dragged spot agree.
    if (this.captainDriving && (this.driveVector.x !== 0 || this.driveVector.y !== 0)) {
      const speed = 3.4;
      const length = Math.hypot(this.driveVector.x, this.driveVector.y) || 1;
      const current = this.figureOffset;
      this.setFigureOffset(
        current.x + (this.driveVector.x / length) * speed * dt,
        current.y + (this.driveVector.y / length) * speed * dt,
      );
    }
    this.moveAvatar(dt, t);
    this.updateMorph(dt);
    this.sceneManager.tick(dt);
    this.worldScenes.tick(dt);
    // PORTALS (owner order 2026-11-21): if he has walked into an office
    // portal ring, the floor has already swapped under him — land him
    // whole and full-size at the far floor's return door, facing into
    // the room, and let the stage announce where he arrived.
    const transition = this.worldScenes.checkPortals(
      this.avatarRoot.position.x,
      this.avatarRoot.position.z,
    );
    if (transition) {
      this.avatarRoot.position.x = transition.arriveX;
      this.avatarRoot.position.z = transition.arriveZ;
      this.avatarRoot.rotation.y = 0;
      this.locomotion.grow();
      this.onFloorChange?.(transition);
    }
    this.bridge.sampleAudio();
    // INTENSITY: alert boost fades out over ~4s after the operator calls him.
    this.alertBoost = Math.max(0, this.alertBoost - dt * 0.25);
    const target = targetParams(this.bridge.state, this.bridge.speechLevel, this.alertBoost);
    for (const k of Object.keys(target) as (keyof Params)[]) {
      const [x, v] = spring(
        this.p[k],
        this.v[k] ?? 0,
        target[k],
        k === "flare" || k === "core" ? 120 : 18,
        dt,
      );
      this.p[k] = x;
      this.v[k] = v;
    }
    // look/attract springs
    const tl = this.inputs.look;
    const kL = 25;
    for (const ax of ["x", "y"] as const) {
      const [x, v] = spring(this.look[ax], this.lookV[ax], tl[ax], kL, dt);
      this.look[ax] = x;
      this.lookV[ax] = v;
    }
    this.attract.lerp(this.inputs.attract, 1 - Math.exp(-6 * dt));
    this.attractK += (this.inputs.attractK - this.attractK) * (1 - Math.exp(-4 * dt));
    this.sweep += (this.inputs.sweep - this.sweep) * (1 - Math.exp(-3 * dt));
    if (Math.random() < this.settings.glitch * dt * 0.4) this.glitchBurst = 0.25;
    this.glitchBurst = Math.max(0, this.glitchBurst - dt);
    const U = this.mat.uniforms as unknown as Uniforms;
    const PU = this.post.uniforms as unknown as PostU;
    U.uTime.value = t;
    U.uBreath.value = this.p.breath;
    U.uTight.value = this.p.tight;
    U.uCore.value = this.p.core;
    U.uWhite.value = this.p.white;
    U.uContour.value = this.p.contour;
    U.uFlare.value = this.p.flare;
    U.uDrift.value = this.p.drift;
    U.uSpeech.value = this.bridge.state === "SPEAKING" ? this.bridge.speechLevel : 0;
    U.uSweep.value = this.sweep;
    (U.uAttract.value as THREE.Vector3).copy(this.attract);
    U.uAttractK.value = this.attractK;
    (U.uLook.value as THREE.Vector2).copy(this.look);
    if (!this.activeTransform && (this.locomotion.isWalking || this.locomotion.isLookingAround)) {
      U.uLook.value.x += Math.sin(t * 0.9) * 0.16;
      U.uLook.value.y += Math.sin(t * 0.55) * 0.06;
    }
    PU.uTime.value = t;
    PU.uGlitch.value = Math.min(
      1,
      this.p.glitch + (this.glitchBurst > 0 ? this.settings.glitch : 0),
    );
    // EYES: color eases toward the state's color; brightness is the
    // smoothed speech pulse from eyes.ts. Hidden while he is in a
    // transform form — the shape carries its own face.
    const eyeTarget = eyeColorFor(this.bridge.state);
    this.eyeTmpColor.setRGB(eyeTarget.r, eyeTarget.g, eyeTarget.b);
    this.eyeColor.lerp(this.eyeTmpColor, 1 - Math.exp(-6 * dt));
    this.eyePulse = smoothEyePulse(
      this.eyePulse,
      eyeBrightnessFor(this.bridge.state, this.bridge.speechLevel, this.alertBoost),
      dt,
    );
    const eyeUniforms = (this.eyes.material as THREE.ShaderMaterial).uniforms;
    (eyeUniforms["uColor"]!.value as THREE.Color)
      .copy(this.eyeColor)
      // On the white Room the bright state colors wash out; deepened
      // by half they stay themselves and stay readable.
      .multiplyScalar(this.lightStage ? 0.45 : 1);
    eyeUniforms["uGlow"]!.value = this.eyePulse;
    eyeUniforms["uTime"]!.value = t;
    this.eyes.visible = !this.activeTransform;
    this.updateProps(dt, t);
    this.adapt(dt);
    this.geo.setDrawRange(0, this.drawCount);
    this.composer.render(dt);
    if (!this.firstFrame) {
      this.firstFrame = true;
      this.onFrame?.({ fps: 0, particles: this.drawCount });
    }
  };
  private moveAvatar(dt: number, t: number) {
    // Held states: unanchored (lifted out for fixing) or Captain-driven
    // — locomotion does not run, so nothing moves him but the Captain.
    const held = !this.constructAnchored || this.captainDriving;
    if (!held) this.locomotion.tick(dt);
    const driving = this.captainDriving && (this.driveVector.x !== 0 || this.driveVector.y !== 0);
    const speaking = this.bridge.state === "SPEAKING" ? this.bridge.speechLevel : 0;
    const flying = this.locomotion.currentMode === "fly";
    const inForm = this.activeTransform !== null;
    // FLIGHT POSTURE (owner order 2026-11-21 — "fly like Superman, not
    // a pancake"): the old code rolled the figure -90° around Z, which
    // laid him sideways in the screen plane and read as spinning when
    // he turned. That roll is GONE. Flight now PITCHES him forward
    // around X — head-first into travel, like Superman — and only at
    // cruise; takeoff and the sky-hover idle keep him upright, cape
    // hanging behind him.
    const pitchTarget = !inForm && flying ? (this.locomotion.isCruising ? 0.92 : 0.12) : 0;
    this.pitch += (pitchTarget - this.pitch) * (1 - Math.exp(-3.5 * dt));
    this.character.rotation.x = this.pitch;
    const walking = !inForm && (this.locomotion.isWalking || driving);
    this.character.rotation.z =
      Math.sin(t * 1.2) * 0.012 +
      Math.sin(t * 3.2) * speaking * 0.025 +
      (walking ? Math.sin(t * 7) * 0.018 : 0); // loose hip sway on the gait
    this.character.position.x = Math.sin(t * 1.4) * 0.018 + Math.sin(t * 2.7) * speaking * 0.045;
    // BODY BOB: a hover hangs and breathes; a walk bounces lightly on
    // the stride — part of "loosen up", with the arm swing below.
    if (!inForm && flying && this.locomotion.isHovering) {
      this.character.position.y = Math.sin(t * 1.6) * 0.05;
    } else if (walking) {
      this.character.position.y = Math.abs(Math.sin(t * 7)) * 0.045;
    } else {
      this.character.position.y = 0;
    }
    // CAPTAIN'S ACTION KEY: a jump arc ridden on the character while
    // he drives — the locomotion jump cannot run because locomotion
    // is held under his hands.
    if (this.driveJumpT < 1) {
      this.driveJumpT = Math.min(1, this.driveJumpT + dt / 0.9);
      const progress = this.driveJumpT;
      this.character.position.y += 4 * 1.1 * progress * (1 - progress);
    }
    this.cape.visible = flying && !inForm;
    const capePositions = this.cape.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < this.capeBasePositions.length; i += 3) {
      const x = this.capeBasePositions[i]!;
      const y = this.capeBasePositions[i + 1]!;
      capePositions.array[i] = x + Math.sin(t * 2.3 + y * 3.2 + x * 2.4) * 0.06;
      capePositions.array[i + 1] = y;
      capePositions.array[i + 2] =
        this.capeBasePositions[i + 2]! + Math.sin(t * 2.8 + y * 2.1 + x) * 0.08;
    }
    capePositions.needsUpdate = true;
    const uniforms = this.mat.uniforms as unknown as Uniforms;
    const dancing = this.danceUntil > t;
    if (!dancing && this.locomotion.isWalking && !this.danceChecked && wantsToDance()) {
      this.danceUntil = t + 4.5; // a short groove, then back to walking
      this.danceChecked = true;
    }
    if (!this.locomotion.isWalking) this.danceChecked = false;
    uniforms.uLegSwing.value.set(
      getLegGaitAngle(walking, t, 0, speaking, dancing),
      getLegGaitAngle(walking, t, 1, speaking, dancing),
    );
    // ARM SWING: computed here, consumed in updateProps. (This value
    // used to be stored and never read — the arms hung frozen while he
    // walked. Owner defect 2026-11-21: "his arms don't move.")
    this.armSwings = [
      getArmSwingAngle(walking, t, 0, dancing),
      getArmSwingAngle(walking, t, 1, dancing),
    ];
  }
  private danceUntil = -1;
  private danceChecked = false;
  private armSwings: [number, number] = [0, 0];
  shrink() {
    this.locomotion.shrink();
  }
  grow() {
    this.locomotion.grow();
  }
  walk() {
    this.locomotion.walk();
  }
  run() {
    this.locomotion.run();
  }
  fly() {
    this.locomotion.fly();
  }
  jump() {
    this.locomotion.jump();
  }
  idle() {
    this.locomotion.idle();
  }
  setLocomotionMode(mode: LocomotionMode) {
    this.locomotion.setMode(mode);
  }
  setMovementSpeed(speed: number) {
    return this.locomotion.setSpeed(speed);
  }
  walkThroughObject(target: MaterialKind) {
    const path = this.sceneManager.getWalkThroughPath(target);
    return path ? this.locomotion.followPath(path) : false;
  }
  lookAround() {
    this.locomotion.lookAround();
  }
  comeBack() {
    this.locomotion.comeBack();
  }
  /** Called on summons — snaps to face the operator immediately. */
  faceOperator() {
    this.locomotion.faceForward();
    this.alertAttention();
  }
  /**
   * SIDE VIEW (owner order 2026-11-22): stepped aside at a side of
   * the stage, he turns in profile toward the middle — standing at
   * the left he faces right, at the right he faces left.
   */
  faceSide(side: "left" | "right") {
    this.locomotion.faceSide(side === "left" ? -1 : 1);
  }
  /**
   * Attention systems only — look, attractor, intensity — WITHOUT
   * touching locomotion. COME BACK uses this: the old code called
   * faceOperator() right after comeBack(), and faceForward() cancelled
   * the return journey on the spot, so he froze wherever he stood
   * while claiming to return (owner defect 2026-11-21). He still
   * faces the operator — on arrival, by locomotion's own rule.
   */
  alertAttention() {
    this.inputs.look.set(0, 0);
    this.inputs.attract.set(0, 0.2, 1.5);
    this.inputs.attractK = 0.6;
    this.alertBoost = 1; // intensity up — alert and focused on me
  }
  /** Dismissed — back to chill. */
  relaxOperator() {
    this.alertBoost = 0;
    this.inputs.attractK = 0;
  }
  stopWalking() {
    this.locomotion.stop();
  }
  makeObject(kind: MaterialKind) {
    return this.sceneManager.add(kind);
  }
  moveObject(
    target: MaterialKind,
    direction: "left" | "right" | "forward" | "back" | "up" | "down",
  ) {
    return this.sceneManager.move(target, direction);
  }
  reshapeObject(target: MaterialKind, kind: MaterialKind) {
    return this.sceneManager.reshape(target, kind);
  }
  removeObject(target: MaterialKind) {
    return this.sceneManager.remove(target);
  }
  driveObject(target: MaterialKind) {
    return this.sceneManager.drive(target);
  }
  stopDriving() {
    this.sceneManager.stopDriving();
  }
  /** Switch the living world scene around him — he stays himself. */
  setWorldScene(id: WorldSceneId) {
    this.worldScenes.setScene(id);
    this.applyStageLook(id);
    // The builder's placed room belongs to the Room scene only.
    this.builderScenes.setVisible(id === "room");
    // The world view belongs to the Room's built world; any other
    // scene starts from its own home framing.
    if (id !== "room") this.setWorldPan(0, 0);
  }

  /* --------------------- the world view (pan) --------------------- */

  /** Stand the camera over a point of the built world. */
  private applyCamera() {
    // THE CAMERA'S ONE DOOR (merged composition): the world pan
    // travels the view across the built world; the stage view
    // (perspective buttons, owner eye-check 2026-11-23) steps the
    // camera sideways and angles it back at the heart it stands
    // over — at home (pan 0, front) this is the stage's standing
    // framing exactly. The distance is the resize-owned base.
    this.camera.position.set(
      this.worldPan.x + stageViewCameraX(this.stageView),
      -0.75,
      this.cameraBaseZ + this.worldPan.z,
    );
    this.camera.lookAt(this.worldPan.x, -0.8, this.worldPan.z);
    // Optional-chained: applyCamera also runs in the constructor,
    // before the world scenes exist.
    this.worldScenes?.setSkyViewX(this.worldPan.x);
    this.refreshClearColor();
  }

  /**
   * Travel the view across the built world (owner order
   * 2026-11-23). Clamped to the world's edge (WORLD_BOUNDS in
   * builder/room.ts — imported as literals here to keep the
   * renderer free of the builder's data module cycle).
   */
  setWorldPan(x: number, z: number) {
    const clamp = (value: number, min: number, max: number) =>
      Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : 0;
    this.worldPan = { x: clamp(x, -120, 120), z: clamp(z, -120, 120) };
    this.applyCamera();
  }

  /** Where the view stands over the world — (0, 0) is home. */
  getWorldPan(): { x: number; z: number } {
    return { ...this.worldPan };
  }

  /**
   * The canvas clear color. In the Room at home it is the room's
   * own composition; travelled away from home, the unbuilt world
   * is darkness, so the clear goes dark too — no pale void
   * pretending to be land (owner order 2026-11-23).
   */
  private refreshClearColor() {
    if (!this.lightStage) {
      this.renderer.setClearColor(0x02040a, 1);
      return;
    }
    const away = Math.abs(this.worldPan.x) > 0.01 || Math.abs(this.worldPan.z) > 0.01;
    this.renderer.setClearColor(away ? 0x020304 : this.roomClearColor(), 1);
  }

  /**
   * THE ENVIRONMENT BUILDER (owner order 2026-11-22): hand the
   * renderer the Captain's designed room — placed items render in
   * the Room, and his surface choices (backdrop color + picture,
   * floor, wall) drive the Room's set and the light-stage clear.
   */
  setBuilderRoom(room: RoomContent) {
    this.builderScenes.setRoom(room);
    this.worldScenes.setRoomSurfaces(room.surfaces);
    this.builderBackdrop = room.surfaces.backdrop;
    this.builderBackdropPicture = backdropById(room.surfaces.backdropImage) != null;
    if (this.lightStage) this.refreshClearColor();
  }

  /** The Room's clear color: black while a backdrop picture is up —
   *  and black by default too (the black-holder composition, owner
   *  eye-check 2026-11-23); a backdrop color HE chose is the only
   *  thing that ever replaces it. */
  private roomClearColor(): string | number {
    return this.builderBackdropPicture ? 0x000000 : (this.builderBackdrop ?? 0x000000);
  }

  /** The builder's selection ring follows the stage's pick. */
  setBuilderSelected(id: string | null) {
    this.builderScenes.setSelected(id);
  }

  /** The canvas element — the stage hit-tests builder drags on it. */
  get domElement(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  /**
   * Where a pointer ray lands on the Room's floor (room coordinates
   * — the same space placed items live in), or null off the floor.
   */
  builderFloorPoint(clientX: number, clientY: number): { x: number; z: number } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.camera);
    // The floor plane in world space: the builder group stands at
    // GROUND_Y (-3.2), so the plane through y = -3.2 facing up.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 3.2);
    const hit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, hit)) return null;
    return { x: hit.x, z: hit.z };
  }

  /** The placed item under a pointer ray, or null. */
  builderPick(clientX: number, clientY: number): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.camera);
    const hits = raycaster.intersectObjects(this.builderScenes.pickRoots(), true);
    for (const hit of hits) {
      const id = hit.object.userData["itemId"];
      if (typeof id === "string") return id;
    }
    return null;
  }
  /**
   * THE STAGE LOOK (owner order 2026-11-22): the Room is a LIGHT
   * stage. Additive particle glow over a warm-white ground would
   * wash Osiris to invisibility — the exact defect he reported — so
   * in the Room every one of his materials switches to normal
   * blending with un-premultiplied color (uLight) in the deep blue
   * and gold ROOM_PALETTE, bloom steps aside (a bright ground blooms
   * to white-out), and the clear color becomes the room's warm
   * white. Any other scene restores the dark stage exactly as it
   * was, theme and all.
   */
  private applyStageLook(id: WorldSceneId) {
    const light = id === "room";
    this.lightStage = light;
    this.refreshClearColor();
    this.bloom.enabled = !light;
    const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    const setMaterial = (material: THREE.ShaderMaterial) => {
      material.blending = blending;
      material.needsUpdate = true;
      if (material.uniforms["uLight"]) material.uniforms["uLight"]!.value = light ? 1 : 0;
    };
    setMaterial(this.mat);
    setMaterial(this.eyes.material as THREE.ShaderMaterial);
    for (const prop of [...this.hands, ...this.arms, ...this.forearms, this.file]) {
      setMaterial(prop.material as THREE.ShaderMaterial);
    }
    const capeMaterial = this.cape.material as THREE.PointsMaterial;
    capeMaterial.blending = blending;
    capeMaterial.opacity = light ? 0.85 : 0.72;
    capeMaterial.needsUpdate = true;
    this.applyTheme();
    this.applyPropTheme();
  }
  /* ---------------- OSIRIS, MOVABLE (owner order 2026-11-22) ---------------- */
  /**
   * Move Osiris's anchor — the drag from the stage lands here. The
   * offset is clamped to the frame (osirisPosition.ts) so he can be
   * pulled anywhere he can still be seen whole, and no farther.
   */
  setFigureOffset(x: number, y: number) {
    const clamped = clampFigureOffset({ x, y });
    this.figureAnchor.position.set(clamped.x, clamped.y, 0);
  }
  /**
   * COMMANDED MOVES WALK (owner order 2026-11-22): bring in / step
   * aside travel on the locomotion walker — the root moves along
   * the floor with the gait playing — never as an eased slide of
   * the figure anchor across the screen (the "zoom" he called
   * weird). The target is in ROOT space (floor x/z inside the
   * anchor); the stage folds the travelled x into the anchor on
   * arrival (rebaseFigureAnchor) so the landing persists exactly
   * like a drag.
   */
  walkFigureTo(
    point: { x: number; z: number },
    options?: { fullSizeOnArrive?: boolean; onArrive?: () => void },
  ): boolean {
    return this.locomotion.walkToPoint(point, options);
  }
  /** Drop a commanded walk where it stands (a newer order rules). */
  cancelFigureWalk() {
    this.locomotion.cancelGuidedWalk();
  }
  /** A commanded walk is travelling now. */
  get isFigureWalking(): boolean {
    return this.locomotion.isGuidedWalking;
  }
  /** Where the root stands inside the anchor — floor x and depth z. */
  figureRootPosition(): { x: number; z: number } {
    return { x: this.avatarRoot.position.x, z: this.avatarRoot.position.z };
  }
  /**
   * Fold the root's travelled x into the figure anchor and zero the
   * root's x — his world spot does not change by a hair; what
   * changes is which record holds it, so the landing saves through
   * the anchor's own persistence (saveFigureOffset) like a drag.
   */
  rebaseFigureAnchor(): FigureOffset {
    const travelledX = this.avatarRoot.position.x;
    this.avatarRoot.position.x = 0;
    const current = this.figureOffset;
    this.setFigureOffset(current.x + travelledX, current.y);
    return this.figureOffset;
  }
  get figureOffset(): FigureOffset {
    const p = this.figureAnchor.position;
    return { x: p.x, y: p.y };
  }
  /** Back to the home spot at stage center. */
  resetFigureOffset() {
    this.figureAnchor.position.set(0, 0, 0);
  }
  /**
   * The construct's anchor (owner law 2026-11-22): anchored = set
   * into the stage and FREE; unanchored = lifted out to FIX — he
   * holds still. Unanchoring stops locomotion where it stands and
   * drops any Captain drive; anchoring hands him back to himself.
   */
  setConstructAnchored(anchored: boolean) {
    this.constructAnchored = anchored;
    if (!anchored) {
      this.captainDriving = false;
      this.driveVector = { x: 0, y: 0 };
      this.locomotion.stop();
    }
  }
  get isConstructAnchored(): boolean {
    return this.constructAnchored;
  }
  /**
   * Full-body hold (owner order 2026-11-22, live defect fix): the
   * load flash — full body, then collapse to the companion head
   * presentation — becomes a state the Captain throws and holds.
   * Delegates to locomotion, where the hold outranks shrink/walk
   * scaling until released.
   */
  setFullBodyHold(held: boolean) {
    this.locomotion.setFullBodyHold(held);
  }
  /**
   * CONSTRUCT ON STAGE OR IN HIS BOX (owner orders 2026-11-22,
   * tightened 2026-11-24): the sand construct holds NO default
   * place on the stage — he is invisible until he is called
   * (brought onto the stage, or his box is opened and the canvas
   * docks into it, where he stands in his own container). The
   * decision lives in presenceDoctrine.constructStandsOnStage;
   * this is only the switch. Hiding the figure anchor hides every
   * form of him (body, eyes, cape, hands, and the morph shapes,
   * which are his own particles); the world behind him keeps
   * rendering either way.
   */
  setConstructVisible(visible: boolean) {
    this.figureAnchor.visible = visible;
  }
  get constructVisible(): boolean {
    return this.figureAnchor.visible;
  }
  get isFullBodyHeld(): boolean {
    return this.locomotion.isFullBodyHeld;
  }
  /**
   * Captain control (owner order 2026-11-22): click takes the keys,
   * WASD drives, SPACEBAR acts. Taking control stops locomotion so
   * the Captain and AUGI never fight over the figure; releasing it
   * leaves him idle at the spot the Captain drove him to.
   */
  setCaptainDriving(driving: boolean) {
    this.captainDriving = driving && this.constructAnchored;
    if (this.captainDriving) this.locomotion.stop();
    if (!this.captainDriving) this.driveVector = { x: 0, y: 0 };
  }
  get isCaptainDriving(): boolean {
    return this.captainDriving;
  }
  /** Screen-plane drive direction from the held WASD keys. */
  setDriveVector(x: number, y: number) {
    this.driveVector = { x, y };
  }
  /** SPACEBAR while driving: his action — a jump. */
  captainAction() {
    if (this.captainDriving && this.driveJumpT >= 1) this.driveJumpT = 0;
  }
  /**
   * Where his center stands on the host element, in pixels — the
   * stage's drag hit-test. Follows him wherever locomotion or a
   * previous drag has put him, because it reads his real world
   * position through the camera.
   */
  figureScreenPoint(): { x: number; y: number } | null {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return null;
    const center = new THREE.Vector3();
    this.avatarRoot.getWorldPosition(center);
    center.y += 0.1;
    center.project(this.camera);
    return { x: (center.x * 0.5 + 0.5) * w, y: (-center.y * 0.5 + 0.5) * h };
  }
  /**
   * Where the construct stands in the built world, in room
   * coordinates (the same space placed items live in) — the built
   * world map's live marker reads this. Folds the figure anchor
   * and the locomotion root into one true floor spot.
   */
  figureWorldPosition(): { x: number; z: number } {
    const center = new THREE.Vector3();
    this.avatarRoot.getWorldPosition(center);
    return { x: center.x, z: center.z };
  }

  /**
   * Where a placed item stands on the host element, in pixels —
   * the stage parks the selection's control cluster beside it.
   * Null when the item is unknown or the host has no size.
   */
  builderItemScreenPoint(id: string): { x: number; y: number } | null {
    const spot = this.builderScenes.itemWorldPoint(id);
    if (!spot) return null;
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return null;
    const point = new THREE.Vector3(spot.x, -3.2 + 1.1, spot.z);
    point.project(this.camera);
    if (point.z > 1) return null; // behind the camera — no cluster
    return { x: (point.x * 0.5 + 0.5) * w, y: (-point.y * 0.5 + 0.5) * h };
  }

  /** World units per screen pixel at the figure's depth plane. */
  worldUnitsPerPixel(): number {
    const h = this.host.clientHeight || 1;
    const dist = Math.max(1, this.camera.position.z - this.figureAnchor.position.z);
    return (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * dist) / h;
  }
  get worldScene(): WorldSceneId | null {
    return this.worldScenes.currentScene;
  }
  /** The office floor he stands on (1-based), or null outside the office. */
  get worldFloor(): number | null {
    return this.worldScenes.currentFloor;
  }
  /**
   * Walk him to the active floor's portal of the given kind and
   * through it — down the front band, along the side aisle, across
   * the back (the aisles every office floor keeps clear). False when
   * this floor has no such portal (up from the top, down from the
   * ground floor, or he is not in the office at all).
   */
  goThroughPortal(kind: PortalKind): boolean {
    const portal = this.worldScenes.portalOfKind(kind);
    if (!portal) return false;
    const here = this.avatarRoot.position;
    const sideX = Math.sign(portal.x) * 7.0;
    return this.locomotion.followPath([
      { x: here.x, z: here.z },
      { x: sideX, z: -1.0 },
      { x: sideX, z: -6.6 },
      { x: portal.x, z: portal.z },
    ]);
  }
  /** Reform the particles into a real shape — Enterprise, wolf or orb. */
  transform(shape: TransformShape) {
    if (!TRANSFORM_SHAPES.includes(shape)) return false;
    const position = this.geo.getAttribute("position") as THREE.BufferAttribute;
    if (!this.basePositions) {
      this.basePositions = position.array.slice() as Float32Array;
    }
    this.targetPositions = buildShape(shape, position.count);
    this.morphStart = position.array.slice() as Float32Array;
    this.morphProgress = 0;
    this.activeTransform = shape;
    this.locomotion.hover(); // rise and hang in place — a form does not tour the route
    this.cape.visible = false;
    return true;
  }
  /** Land / transform back: morph home to Osiris. */
  transformBack() {
    if (!this.activeTransform || !this.basePositions) return false;
    this.targetPositions = this.basePositions;
    this.morphStart = (this.geo.getAttribute("position").array as Float32Array).slice();
    this.morphProgress = 0;
    this.activeTransform = null;
    this.locomotion.idle();
    return true;
  }
  get currentTransform(): TransformShape | null {
    return this.activeTransform;
  }
  /** Advance the morph each frame until complete. */
  private updateMorph(dt: number) {
    if (!this.targetPositions || this.morphProgress >= 1) return;
    const position = this.geo.getAttribute("position") as THREE.BufferAttribute;
    const eased = morphEase(Math.min(1, this.morphProgress));
    const array = position.array as Float32Array;
    const from = this.morphStart;
    const to = this.targetPositions;
    if (!from || !to) return;
    for (let i = 0; i < array.length; i++) {
      array[i] = from[i]! + (to[i]! - from[i]!) * eased;
    }
    position.needsUpdate = true;
    this.morphProgress = Math.min(1, this.morphProgress + dt / MORPHER.introSeconds);
  }
  private morphStart: Float32Array | null = null;
  private adapt(dt: number) {
    this.frameTimes.push(dt * 1000);
    if (this.frameTimes.length < 60) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes = [];
    const max = Math.min(
      this.settings.maxParticles,
      this.settings.particleCap ?? Infinity,
      this.geo.getAttribute("position").count,
    );
    if (avg > 20)
      this.drawCount = Math.max(
        this.settings.particleFloor ?? 15000,
        Math.floor(this.drawCount * 0.85),
      );
    else if (avg < 15) this.drawCount = Math.min(max, Math.floor(this.drawCount * 1.08));
    this.onFrame?.({ fps: Math.round(1000 / avg), particles: this.drawCount });
  }
  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.onVis);
    this.geo.dispose();
    this.mat.dispose();
    this.sceneManager.dispose();
    this.worldScenes.dispose();
    this.builderScenes.dispose();
    for (const o of [...this.hands, ...this.arms, ...this.forearms, this.file, this.cape, this.eyes]) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    this.bloom.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
