import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sound } from '../game/audio';
import {
  ActivePowerUpHUD,
  CharacterId,
  HARD_MODE_SCORE,
  HudSnapshot,
  MAX_MYSTERY_BOXES_PER_RUN,
  ObstacleKind,
  PowerUpType,
  TrainStyle,
  UpgradeKey,
  getUpgradeDuration,
} from '../game/types';
import {
  CharacterRig,
  createCoinMesh,
  createFlowerShrub,
  createFullBarrier,
  createHighBarrier,
  createLowBarrier,
  createLushTree,
  createMysteryBoxMesh,
  createPoliceRig,
  createPowerUpMesh,
  createRailwayStation,
  createRunnerRig,
  createScenicHouse,
  createTrainGroup,
  createTunnelBridgeGroup,
} from './models';
import { ProceduralTextures, createProceduralTextures } from './textures';

interface Biome3D {
  name: string;
  skyTop: number;
  skyMid: number;
  sky: number;
  fog: number;
  hemiSky: number;
  hemiGround: number;
  sunColor: number;
  sunIntensity: number;
  rimColor: number;
  rimIntensity: number;
}

const BIOMES_3D: Biome3D[] = [
  {
    name: 'Sunny Junction',
    skyTop: 0x1e6fb8,
    skyMid: 0x4ca9eb,
    sky: 0x93d5fa,
    fog: 0x9ed7f7,
    hemiSky: 0xdff2ff,
    hemiGround: 0x70584d,
    sunColor: 0xfff3d1,
    sunIntensity: 2.35,
    rimColor: 0x7dd3fc,
    rimIntensity: 0.9,
  },
  {
    name: 'Golden Sunset',
    skyTop: 0x432371,
    skyMid: 0xc24c70,
    sky: 0xf4a261,
    fog: 0xe89968,
    hemiSky: 0xffd6a5,
    hemiGround: 0x4b3b47,
    sunColor: 0xffbe76,
    sunIntensity: 2.15,
    rimColor: 0xf9a8d4,
    rimIntensity: 1.0,
  },
  {
    name: 'Aurora Metro',
    skyTop: 0x0b1640,
    skyMid: 0x0e6e8f,
    sky: 0x2c4b7d,
    fog: 0x334d82,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x2b2840,
    sunColor: 0xdbeafe,
    sunIntensity: 1.85,
    rimColor: 0x22d3ee,
    rimIntensity: 1.25,
  },
  {
    name: 'Festive Night',
    skyTop: 0x070e28,
    skyMid: 0x13386b,
    sky: 0x182b54,
    fog: 0x1b2d56,
    hemiSky: 0x5ea8e8,
    hemiGround: 0x1e182e,
    sunColor: 0xfff0c4,
    sunIntensity: 1.55,
    rimColor: 0x38bdf8,
    rimIntensity: 1.3,
  },
];

const LANE_WIDTH = 3.0;
const PLAYER_Z = 2.0;
const SPAWN_Z = -96;
const CULL_Z = 18;
const BASE_SPEED = 24;
const MAX_SPEED = 52;
const HARD_MAX_SPEED = 66;
const LANE_SPEED = 12;
const GRAVITY = 22;
const JUMP_VEL = 9.0;
const SUPER_JUMP_VEL = 13.8;
const SLIDE_TIME = 1.0;
const TRAIN_HEIGHT = 3.18;
const JETPACK_HEIGHT = 12.0;
const JETPACK_UP_SPEED = 7.0;
const JETPACK_FALL_SPEED = 5.0;
const TUNNEL_DISTANCE_STEP = 1900;
const FIRST_STATION_DISTANCE = 150;
const STATION_DISTANCE_STEP = 500;
const STATIONS_LIST: { name: string; color: number }[] = [
  { name: 'CENTRAL STATION', color: 0xe11d48 },
  { name: 'CITY JUNCTION', color: 0x0284c7 },
  { name: 'SUNSET TERMINAL', color: 0xea580c },
  { name: 'METRO PLAZA', color: 0x059669 },
  { name: 'GOLDEN GATE', color: 0xd97706 },
];
const RAINBOW_FIRE = [0xff3b30, 0xff9500, 0xffcc00, 0x34c759, 0x38bdf8, 0x8b5cf6, 0xec4899];

interface WorldObstacle {
  mesh: THREE.Group;
  kind: ObstacleKind;
  lane: number;
  length: number;
  height: number;
  speed: number;
  rampLen: number;
  hornPlayed: boolean;
  collided: boolean;
}

interface WorldCoin {
  mesh: THREE.Mesh;
  lane: number;
  baseY: number;
  reward: number;
  collected: boolean;
  magnetized: boolean;
  phase: number;
}

interface WorldPickup {
  mesh: THREE.Group;
  type: PowerUpType;
  lane: number;
  baseY: number;
  collected: boolean;
  phase: number;
}

interface WorldMysteryBox {
  mesh: THREE.Group;
  lane: number;
  baseY: number;
  collected: boolean;
  phase: number;
}

interface WorldTunnel {
  mesh: THREE.Group;
  openLane: number;
  length: number;
  collided: boolean;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export interface Engine3DCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onCoinCollected?: (amount: number) => void;
  onCaughtSequence?: (stage: 'fall' | 'catch' | 'scold') => void;
  onGameOver: (snapshot: HudSnapshot) => void;
}

const _mat4 = new THREE.Matrix4();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _vec3 = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class SubwayRunner3DEngine {
  private container: HTMLElement;
  private callbacks: Engine3DCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial;
  private fog: THREE.Fog;
  private textures: ProceduralTextures;

  private sleepersMesh: THREE.InstancedMesh;
  private sleeperZ: number[] = [];
  private gantries: THREE.Group[] = [];
  private signalLamps: THREE.Group[] = [];
  private buildings: THREE.Group[] = [];
  private trees: THREE.Group[] = [];
  private shrubs: THREE.Group[] = [];
  private oceanRipples: THREE.Mesh[] = [];
  private sparkles: THREE.Points;

  private rigs: Record<CharacterId, CharacterRig>;
  private policeRig: CharacterRig;

  private obstacles: WorldObstacle[] = [];
  private coins: WorldCoin[] = [];
  private pickups: WorldPickup[] = [];
  private mysteryBoxes: WorldMysteryBox[] = [];
  private tunnels: WorldTunnel[] = [];
  private stations: { mesh: THREE.Group; length: number }[] = [];
  private particles: Particle3D[] = [];
  private particleGeo: THREE.SphereGeometry;
  private particleMats: Map<number, THREE.MeshBasicMaterial> = new Map();

  private frameId = 0;
  private running = false;
  private usingTimeout = false;
  private lastTime = 0;
  private mode: 'DEMO' | 'PLAYING' | 'PAUSED' | 'CAUGHT_CUTSCENE' | 'GAME_OVER' = 'DEMO';

  private character: CharacterId = 'babita';
  private upgrades: Record<UpgradeKey, number> = {
    magnet: 0,
    jetpack: 0,
    sneakers: 0,
    multiplier: 0,
    shield: 0,
  };
  private highScore = 0;

  // Player kinematics
  private lane = 1;
  private prevLane = 1;
  private playerX = 0;
  private playerY = 0;
  private vy = 0;
  private groundY = 0;
  private jumping = false;
  private slideTimer = 0;
  private invulnTimer = 0;
  private bufferedAction: 'jump' | 'slide' | 'left' | 'right' | null = null;
  private bufferTimer = 0;
  private runTime = 0;

  // Police officer
  private policeZ = 5.4;
  private policeTargetZ = 5.4;
  private policeX = 0;
  private policeAlertTimer = 0;

  // Game progress
  private speed = BASE_SPEED;
  private distance = 0;
  private score = 0;
  private coinsCollected = 0;
  private mysteryBoxesCollected = 0;
  private combo = 0;
  private comboTimer = 0;
  private spawnTimer = 0;
  private waveCount = 0;
  private shake = 0;
  private camBank = 0;
  private hudEmitTimer = 0;
  private jetpackCoinRefillTimer = 0;
  private jetpackDescending = false;
  private jetpackStartGroundY = 0;
  private rainbowIdx = 0;
  private elapsedPlayTime = 0;
  private playerInsideTunnel = false;
  private tunnelSafeUntil = 0;
  private nextTunnelDistance = TUNNEL_DISTANCE_STEP;
  private nextStationDistance = FIRST_STATION_DISTANCE;
  private stationIndex = 0;
  private trainSpawnerTimer = 0;
  private advObstacleTimer = 0;
  private advCoinTimer = 0;
  private endlessSpawnDist = 80;
  private hardModeTriggered = false;
  private hitCount = 0;
  private catchTimer = 0;
  private catchStage: 'fall' | 'catch' | 'scold' = 'fall';
  private gameOverReason: string | null = null;
  private activePowerUps: Map<PowerUpType, { remaining: number; duration: number }> = new Map();

  // Touch swipe state
  private touchStartX = 0;
  private touchStartY = 0;
  private swipeConsumed = false;

  constructor(container: HTMLElement, callbacks: Engine3DCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(280, container.clientWidth || window.innerWidth);
    const h = Math.max(400, container.clientHeight || window.innerHeight);
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // Scene & Atmospheric Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(BIOMES_3D[0].sky);
    this.fog = new THREE.Fog(BIOMES_3D[0].fog, 34, 118);
    this.scene.fog = this.fog;

    // HD Atmospheric Gradient Sky Dome Shader
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(BIOMES_3D[0].skyTop) },
        uMid: { value: new THREE.Color(BIOMES_3D[0].skyMid) },
        uBottom: { value: new THREE.Color(BIOMES_3D[0].sky) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 col = mix(uBottom, uMid, smoothstep(0.0, 0.28, h));
          col = mix(col, uTop, smoothstep(0.28, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(148, 24, 16), this.skyMat);
    skyDome.frustumCulled = false;
    this.scene.add(skyDome);

    // Procedural Studio Environment Map (PMREM + RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.2, 185);
    this.camera.position.set(0, 5.2, 10.6);
    this.camera.lookAt(0, 1.4, -10);

    // HD 3-Point Lighting Rig: Hemisphere bounce + warm key sun + cool rim light
    this.hemiLight = new THREE.HemisphereLight(
      BIOMES_3D[0].hemiSky,
      BIOMES_3D[0].hemiGround,
      1.35
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(BIOMES_3D[0].sunColor, BIOMES_3D[0].sunIntensity);
    this.sunLight.position.set(14, 26, 16);
    this.sunLight.castShadow = !this.isSoftwareGl;
    const shadowRes = this.isSoftwareGl ? 512 : 2048;
    this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 96;
    this.sunLight.shadow.camera.left = -18;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 26;
    this.sunLight.shadow.camera.bottom = -22;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(BIOMES_3D[0].rimColor, BIOMES_3D[0].rimIntensity);
    this.rimLight.position.set(-16, 12, -26);
    this.scene.add(this.rimLight);

    // Procedural HD PBR textures
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    // Shared particle geometry
    this.particleGeo = new THREE.SphereGeometry(0.14, 8, 8);

    // Floating golden ambient sparkle motes for depth
    const spCount = 90;
    const spPos = new Float32Array(spCount * 3);
    for (let i = 0; i < spCount; i++) {
      spPos[i * 3] = (Math.random() - 0.5) * 26;
      spPos[i * 3 + 1] = 1.2 + Math.random() * 8.5;
      spPos[i * 3 + 2] = -95 + Math.random() * 112;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.28,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.sparkles = new THREE.Points(spGeo, spMat);
    this.scene.add(this.sparkles);

    // Build static & recycled 3D world
    this.sleepersMesh = this.buildEnvironment();

    // Create composite 3D characters (all 8 selectable runners, 1 visible at a time)
    const allIds: CharacterId[] = [
      'babita',
      'gynu',
      'princess',
      'kim',
      'snowman',
      'beanie_girl',
      'ninja',
      'alien',
    ];
    this.rigs = {} as Record<CharacterId, CharacterRig>;
    for (const id of allIds) {
      const rig = createRunnerRig(id);
      rig.root.userData.tag = 'Player';
      rig.root.position.set(0, 0, PLAYER_Z);
      this.scene.add(rig.root);
      this.rigs[id] = rig;
    }
    this.policeRig = createPoliceRig();
    this.policeRig.root.position.set(0, 0, 5.4);
    this.scene.add(this.policeRig.root);

    this.updateCharacterVisibility();

    // Pre-compile shaders on GPU for stutter-free first frame
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.attachEvents();
  }

  private buildEnvironment(): THREE.InstancedMesh {
    // Lush green meadow terrain extending to the right & horizon
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({ color: 0x3f9b42, roughness: 0.92, metalness: 0 })
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.set(16, -0.35, -60);
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    // Sparkling blue ocean along the left horizon (inspired by SceneBuilder)
    const oceanMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 200),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.55,
      })
    );
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(-68, -0.22, -62);
    oceanMesh.receiveShadow = true;
    this.scene.add(oceanMesh);

    // Crisp sandy shoreline border & soft cyan ocean foam strip
    const sandStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.22, 184),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88 })
    );
    sandStrip.position.set(-22.2, -0.26, -62);
    this.scene.add(sandStrip);

    const foamMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 });
    const rippleGeo = new THREE.BoxGeometry(1.4, 0.04, 14);
    for (let i = 0; i < 16; i++) {
      const rp = new THREE.Mesh(rippleGeo, foamMat);
      rp.position.set(-24.2 - (i % 4) * 5.2, -0.18, 12 - i * 9.5);
      this.scene.add(rp);
      this.oceanRipples.push(rp);
    }

    // Subway Surfers–style 3 distinct railway tracks:
    // Recessed concrete trench underneath so every lane reads with razor clarity
    this.textures.ballast.repeat.set(1, 26);
    this.textures.ballastBump.repeat.set(1, 26);

    const trenchMesh = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 0.24, 174),
      new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.92, metalness: 0.04 })
    );
    trenchMesh.position.set(0, -0.31, -62);
    trenchMesh.receiveShadow = true;
    this.scene.add(trenchMesh);

    const ballastMat = new THREE.MeshStandardMaterial({
      map: this.textures.ballast,
      bumpMap: this.textures.ballastBump,
      bumpScale: 0.1,
      roughness: 0.88,
      metalness: 0.04,
    });
    const bedGeo = new THREE.BoxGeometry(2.38, 0.22, 174);
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 });
    const curbGeo = new THREE.BoxGeometry(0.12, 0.08, 174);

    // Individual raised gravel bed per lane
    for (const lane of [0, 1, 2]) {
      const cx = (lane - 1) * LANE_WIDTH;
      const laneBed = new THREE.Mesh(bedGeo, ballastMat);
      laneBed.position.set(cx, -0.17, -62);
      laneBed.receiveShadow = true;
      this.scene.add(laneBed);

      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(curbGeo, curbMat);
        curb.position.set(cx + side * 1.22, -0.12, -62);
        curb.receiveShadow = true;
        this.scene.add(curb);
      }
    }

    // Crisp concrete drainage divider strips between Lane 0 | Lane 1 | Lane 2
    const divBaseMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.86 });
    const divRidgeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 });
    for (const dx of [-1.5, 1.5]) {
      const divBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 174), divBaseMat);
      divBase.position.set(dx, -0.2, -62);
      divBase.receiveShadow = true;
      this.scene.add(divBase);

      const divRidge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 174), divRidgeMat);
      divRidge.position.set(dx, -0.13, -62);
      this.scene.add(divRidge);
    }

    // Bold mirror-sheen steel rails (2 per lane) with dark iron tie plates
    const railMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.94 });
    const railGeo = new THREE.BoxGeometry(0.19, 0.16, 174);
    const flangeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.6 });
    const flangeGeo = new THREE.BoxGeometry(0.28, 0.04, 174);
    for (const lane of [0, 1, 2]) {
      const cx = (lane - 1) * LANE_WIDTH;
      for (const ox of [-0.78, 0.78]) {
        const flange = new THREE.Mesh(flangeGeo, flangeMat);
        flange.position.set(cx + ox, -0.005, -62);
        this.scene.add(flange);

        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(cx + ox, 0.055, -62);
        rail.receiveShadow = true;
        this.scene.add(rail);
      }
    }

    // Per-lane instanced warm oak wooden sleepers (68 rows x 3 lanes = 204, still 1 draw call!)
    const sleeperCount = 68;
    const sleeperGeo = new THREE.BoxGeometry(2.12, 0.13, 0.38);
    const sleeperMat = new THREE.MeshStandardMaterial({
      map: this.textures.woodPlank,
      roughness: 0.84,
      metalness: 0.02,
    });
    const sleepersMesh = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount * 3);
    sleepersMesh.receiveShadow = true;
    sleepersMesh.frustumCulled = false;
    this.sleeperZ = [];
    for (let i = 0; i < sleeperCount; i++) {
      const z = 14 - i * 2.1;
      this.sleeperZ.push(z);
      for (let lane = 0; lane < 3; lane++) {
        _mat4.makeTranslation((lane - 1) * LANE_WIDTH, -0.02, z);
        sleepersMesh.setMatrixAt(i * 3 + lane, _mat4);
      }
    }
    sleepersMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(sleepersMesh);

    // Concrete station platforms on both sides with bump relief + glowing yellow safety stripe
    const platMat = new THREE.MeshStandardMaterial({
      map: this.textures.platform,
      bumpMap: this.textures.platformBump,
      bumpScale: 0.06,
      roughness: 0.78,
      metalness: 0.06,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    for (const side of [-1, 1]) {
      const plat = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.05, 174), platMat);
      plat.position.set(side * 8.6, 0.25, -62);
      plat.receiveShadow = true;
      this.scene.add(plat);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 174), edgeMat);
      stripe.position.set(side * 5.65, 0.79, -62);
      this.scene.add(stripe);
    }

    // Trackside railway signal poles with glowing red/green lamps
    const sigPoleMat = new THREE.MeshStandardMaterial({ map: this.textures.barrierRed, roughness: 0.45 });
    const sigBoxMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.65 });
    const redBulbMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const greenBulbMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sg = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.1, 10), sigPoleMat);
      pole.position.y = 2.05;
      sg.add(pole);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.3), sigBoxMat);
      box.position.y = 3.65;
      sg.add(box);
      const rBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), redBulbMat);
      rBulb.position.set(0, 3.84, 0.16);
      sg.add(rBulb);
      const gBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), greenBulbMat);
      gBulb.position.set(0, 3.46, 0.16);
      sg.add(gBulb);
      sg.position.set(side * 5.05, 0, 2 - i * 24);
      this.scene.add(sg);
      this.signalLamps.push(sg);
    }

    // Overhead steel catenary gantries & wires (tall clearance above train-roof & super-sneaker jumps!)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfff8d6,
      emissive: 0xffd166,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 10.8, 0.32), steelMat);
        pillar.position.set(side * 6.0, 5.4, 0);
        g.add(pillar);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lampMat);
        bulb.position.set(side * 5.4, 8.4, 0);
        g.add(bulb);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.28, 0.28), steelMat);
      beam.position.set(0, 10.6, 0);
      g.add(beam);
      g.position.z = 8 - i * 24;
      this.scene.add(g);
      this.gantries.push(g);
    }

    // Overhead catenary contact wires raised well above every jump height
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    for (const lane of [0, 1, 2]) {
      const wire = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 170), wireMat);
      wire.position.set((lane - 1) * LANE_WIDTH, 10.38, -62);
      this.scene.add(wire);
    }

    // Gorgeous colorful houses & modern buildings flanking both sides of the corridor
    for (let i = 0; i < 16; i++) {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const facadeTex = this.textures.buildingFacades[i % this.textures.buildingFacades.length];
      const w = 5.4 + (i % 3) * 1.6;
      const h = 7.5 + ((i * 5) % 10);
      const d = 6.6 + (i % 2) * 2.4;
      const bg = createScenicHouse(i, side, w, h, d, facadeTex);
      bg.position.set(side * (16.4 + (i % 2) * 2.2), 0, 6 - i * 9);
      this.scene.add(bg);
      this.buildings.push(bg);
    }

    // Lush layered trees (oak, pine, cherry blossom) between platforms and houses
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tg = createLushTree(i);
      tg.position.set(side * (11.2 + (i % 2) * 1.2), 0.1, 4 - i * 9);
      this.scene.add(tg);
      this.trees.push(tg);
    }

    // Bright flowering shrubs lining the platform edges
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sh = createFlowerShrub(i);
      sh.position.set(side * 9.8, 0.48, 8 - i * 8);
      this.scene.add(sh);
      this.shrubs.push(sh);
    }

    return sleepersMesh;
  }

  private updateCharacterVisibility() {
    (Object.keys(this.rigs) as CharacterId[]).forEach((id) => {
      this.rigs[id].root.visible = id === this.character;
    });
  }

  setConfig(opts: { character: CharacterId; upgrades: Record<UpgradeKey, number>; highScore: number }) {
    this.character = opts.character;
    this.upgrades = { ...opts.upgrades };
    this.highScore = opts.highScore;
    this.updateCharacterVisibility();
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.scheduleNext();
  }

  private scheduleNext() {
    if (!this.running) return;
    if (this.isSoftwareGl) {
      this.usingTimeout = true;
      this.afterDraw(() => this.tick());
    } else {
      this.usingTimeout = false;
      this.frameId = window.requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!this.running) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick() {
    if (!this.running) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNext();
  }

  destroy() {
    this.running = false;
    if (this.usingTimeout) {
      window.clearTimeout(this.frameId);
    } else {
      window.cancelAnimationFrame(this.frameId);
    }
    sound.stopMusic();
    this.detachEvents();
    this.clearEntities();
    this.textures.dispose();
    this.particleGeo.dispose();
    this.particleMats.forEach((m) => m.dispose());
    this.particleMats.clear();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  private clearEntities() {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.coins.forEach((c) => this.scene.remove(c.mesh));
    this.pickups.forEach((p) => this.scene.remove(p.mesh));
    this.mysteryBoxes.forEach((b) => this.scene.remove(b.mesh));
    this.tunnels.forEach((t) => this.scene.remove(t.mesh));
    this.stations.forEach((s) => this.scene.remove(s.mesh));
    this.particles.forEach((p) => this.scene.remove(p.mesh));
    this.obstacles = [];
    this.coins = [];
    this.pickups = [];
    this.mysteryBoxes = [];
    this.tunnels = [];
    this.stations = [];
    this.particles = [];
  }

  enterDemoMode() {
    this.mode = 'DEMO';
    this.clearEntities();
    this.activePowerUps.clear();
    this.lane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.groundY = 0;
    this.speed = 16;
    this.policeZ = 5.4;
    this.policeTargetZ = 5.4;
    this.updateCharacterVisibility();
    sound.stopMusic();
  }

  startGame() {
    sound.unlock();
    this.clearEntities();
    this.activePowerUps.clear();
    this.mode = 'PLAYING';
    this.lane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.vy = 0;
    this.groundY = 0;
    this.jumping = false;
    this.slideTimer = 0;
    this.invulnTimer = 0;
    this.bufferedAction = null;
    this.bufferTimer = 0;

    this.policeZ = 4.6;
    this.policeTargetZ = 4.8;
    this.policeAlertTimer = 3.2;
    this.policeX = 0;

    this.speed = BASE_SPEED;
    this.distance = 0;
    this.score = 0;
    this.coinsCollected = 0;
    this.mysteryBoxesCollected = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.waveCount = 0;
    this.spawnTimer = 0.25;
    this.elapsedPlayTime = 0;
    this.playerInsideTunnel = false;
    this.tunnelSafeUntil = 0;
    this.nextTunnelDistance = TUNNEL_DISTANCE_STEP;
    this.nextStationDistance = FIRST_STATION_DISTANCE;
    this.stationIndex = 0;
    this.trainSpawnerTimer = 0;
    this.advObstacleTimer = 0;
    this.advCoinTimer = 0;
    this.endlessSpawnDist = 80;
    this.hardModeTriggered = false;
    this.jetpackDescending = false;
    this.jetpackStartGroundY = 0;
    this.hitCount = 0;
    this.catchTimer = 0;
    this.catchStage = 'fall';
    this.shake = 0;
    this.camBank = 0;
    this.gameOverReason = null;

    this.updateCharacterVisibility();

    // Welcoming line of golden coins right down the center lane leading to a Mystery Box
    for (let i = 0; i < 6; i++) {
      this.spawnCoin(1, 1.05, -14 - i * 3.4);
    }
    this.spawnMysteryBox(1, 1.45, -36);
    this.spawnWave(-54);
    this.spawnWave(-88);

    sound.playWhistle();
    sound.startMusic();
    this.emitHud();
  }

  pauseGame() {
    if (this.mode !== 'PLAYING') return;
    this.mode = 'PAUSED';
    sound.stopMusic();
  }

  resumeGame() {
    if (this.mode !== 'PAUSED') return;
    this.mode = 'PLAYING';
    this.lastTime = performance.now();
    sound.startMusic();
  }

  triggerAction(action: 'left' | 'right' | 'jump' | 'slide') {
    if (this.mode !== 'PLAYING') return;
    sound.unlock();
    this.executeAction(action, true);
  }

  private executeAction(action: 'left' | 'right' | 'jump' | 'slide', allowBuffer: boolean) {
    if (action === 'left') {
      if (this.lane > 0) {
        this.prevLane = this.lane;
        this.lane -= 1;
        this.camBank = 0.055;
        sound.playLaneSwitch();
        this.spawnBurst(this.playerX, this.playerY + 0.3, PLAYER_Z, 0xe2e8f0, 5);
      } else if (allowBuffer) {
        this.bufferedAction = 'left';
        this.bufferTimer = 0.14;
      }
      return;
    }

    if (action === 'right') {
      if (this.lane < 2) {
        this.prevLane = this.lane;
        this.lane += 1;
        this.camBank = -0.055;
        sound.playLaneSwitch();
        this.spawnBurst(this.playerX, this.playerY + 0.3, PLAYER_Z, 0xe2e8f0, 5);
      } else if (allowBuffer) {
        this.bufferedAction = 'right';
        this.bufferTimer = 0.14;
      }
      return;
    }

    if (action === 'jump') {
      if (this.activePowerUps.has('jetpack')) return;
      const onGround = !this.jumping || this.playerY <= this.groundY + 0.35;
      if (onGround) {
        const superShoes = this.activePowerUps.has('sneakers');
        this.vy = superShoes ? SUPER_JUMP_VEL : JUMP_VEL;
        this.jumping = true;
        this.slideTimer = 0;
        sound.playJump(superShoes);
        this.spawnBurst(this.playerX, this.playerY + 0.15, PLAYER_Z, superShoes ? 0x4ade80 : 0xfde68a, 7);
      } else if (allowBuffer) {
        this.bufferedAction = 'jump';
        this.bufferTimer = 0.18;
      }
      return;
    }

    if (action === 'slide') {
      if (this.activePowerUps.has('jetpack')) return;
      if (this.jumping) {
        this.vy = Math.min(this.vy, -30);
        this.slideTimer = SLIDE_TIME;
        sound.playSlide();
      } else {
        this.slideTimer = SLIDE_TIME;
        sound.playSlide();
        this.spawnBurst(this.playerX, this.groundY + 0.15, PLAYER_Z, 0xfcd34d, 6);
      }
    }
  }

  private getLaneX(lane: number): number {
    return (lane - 1) * LANE_WIDTH;
  }

  private spawnCoin(lane: number, y: number, z: number, reward = 1) {
    this.spawnCoinAt(this.getLaneX(lane), y, z, reward, lane);
  }

  private spawnCoinAt(x: number, y: number, z: number, reward = 1, lane = 1) {
    const mesh = createCoinMesh(this.textures);
    mesh.position.set(x, y, z);
    mesh.userData.reward = reward;
    mesh.userData.tag = 'Coin';
    this.scene.add(mesh);
    this.coins.push({
      mesh,
      lane,
      baseY: y,
      reward,
      collected: false,
      magnetized: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private spawnFlyingCoins(count = 40, startZ = -16) {
    // Matches FlyingCoins at the 12m Jetpack cruising altitude: X [-3, 3], Y [target-1.5, target+1.5]
    const baseAlt = this.jetpackStartGroundY + JETPACK_HEIGHT;
    for (let i = 0; i < count; i++) {
      const x = THREE.MathUtils.randFloat(-3, 3);
      const y = THREE.MathUtils.randFloat(baseAlt - 1.5, baseAlt + 1.5);
      const z = startZ - i * 3.0;
      const nearestLane = x < -1 ? 0 : x > 1 ? 2 : 1;
      this.spawnCoinAt(x, y, z, 1, nearestLane);
    }
  }

  private spawnPowerUp(type: PowerUpType, lane: number, z: number) {
    const mesh = createPowerUpMesh(type);
    mesh.position.set(this.getLaneX(lane), 1.35, z);
    mesh.userData.tag = type === 'jetpack' ? 'Jetpack' : type;
    this.scene.add(mesh);
    this.pickups.push({
      mesh,
      type,
      lane,
      baseY: 1.35,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private spawnMysteryBox(lane: number, y: number, z: number) {
    // Enforce strict per-run Mystery/Magic Box limit (collected + currently on track)
    if (this.mysteryBoxesCollected + this.mysteryBoxes.length >= MAX_MYSTERY_BOXES_PER_RUN) {
      return;
    }
    const mesh = createMysteryBoxMesh(this.textures);
    mesh.position.set(this.getLaneX(lane), y, z);
    this.scene.add(mesh);
    this.mysteryBoxes.push({
      mesh,
      lane,
      baseY: y,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private overlapsAnyTunnel(frontZ: number, length: number, padding = 4): boolean {
    const backZ = frontZ - length;
    for (const t of this.tunnels) {
      const tFront = t.mesh.position.z + padding;
      const tBack = t.mesh.position.z - t.length - padding;
      if (frontZ >= tBack && backZ <= tFront) {
        return true;
      }
    }
    return false;
  }

  private spawnTunnel(openLane: number, z: number, length = 25) {
    // Keep the tracks completely empty BEFORE, INSIDE, and AFTER the tunnel/bridge
    const tFront = z + 20;
    const tBack = z - length - 36;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      const oFront = obs.mesh.position.z;
      const oBack = oFront - obs.length;
      if (oFront >= tBack && oBack <= tFront) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    const mesh = createTunnelBridgeGroup(openLane, length, this.textures);
    mesh.position.set(0, 0, z);

    // Add red-and-white striped guard barriers directly in front of the blocked side lanes
    for (let l = 0; l < 3; l++) {
      if (l === openLane) continue;
      const barrier = createLowBarrier(this.textures);
      barrier.position.set(this.getLaneX(l), 0, 1.35);
      mesh.add(barrier);
    }

    this.scene.add(mesh);
    this.tunnels.push({
      mesh,
      openLane,
      length,
      collided: false,
    });

    // Trail of golden coins guiding the player through the completely clear 25m tunnel
    for (let i = 0; i < 8; i++) {
      this.spawnCoin(openLane, 1.05, z + 3 - i * 3.3);
    }
    // Zero trains spawned near, inside, or outside the tunnel — tracks stay completely empty
    // until 3 full seconds after the player has exited the tunnel!
  }

  private canTrainEnter(): boolean {
    // Matches TunnelTrainSafety.CanTrainEnter(): block trains while player is inside or within 3s safe cooldown
    return !this.playerInsideTunnel && this.elapsedPlayTime >= this.tunnelSafeUntil;
  }

  private countBlockedTrainLanesAround(z: number, length: number, padding = 10): number {
    const backZ = z - length - padding;
    const frontZ = z + padding;
    const lanes = new Set<number>();
    for (const o of this.obstacles) {
      if (o.kind !== 'train' && o.kind !== 'train_moving' && o.kind !== 'train_ramp' && o.kind !== 'barrier_full') {
        continue;
      }
      const oFront = o.mesh.position.z;
      const oBack = oFront - o.length;
      if (oFront >= backZ && oBack <= frontZ) {
        lanes.add(o.lane);
      }
    }
    return lanes.size;
  }

  private findOpenEscapeLane(excludeLane: number): number {
    const candidates = [0, 1, 2].filter((l) => l !== excludeLane);
    candidates.sort((a, b) => Math.abs(a - this.lane) - Math.abs(b - this.lane));
    for (const lane of candidates) {
      const blocked = this.obstacles.some(
        (o) =>
          o.lane === lane &&
          PLAYER_Z <= o.mesh.position.z + 3.0 &&
          PLAYER_Z >= o.mesh.position.z - o.length - 6.0
      );
      if (!blocked) return lane;
    }
    return candidates[0] ?? 1;
  }

  private spawnStation(z: number, length = 38) {
    // Keep clear of 1900m tunnels
    if (this.overlapsAnyTunnel(z, length, 32)) return;

    const info = STATIONS_LIST[this.stationIndex % STATIONS_LIST.length];
    this.stationIndex += 1;
    const mesh = createRailwayStation(info.name, info.color, length);
    mesh.position.set(0, 0, z);
    this.scene.add(mesh);
    this.stations.push({ mesh, length });

    // Keep the station tracks crisp by clearing any stray prior obstacles inside this station zone
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      const oFront = o.mesh.position.z;
      const oBack = oFront - o.length;
      if (oFront >= z - length - 10 && oBack <= z + 10) {
        this.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Place iconic Subway Surfers Station Rooftop Express trains under the canopy:
    // 1 open coin lane + 1 ramp train + 1 adjacent parallel train to hop roof-to-roof!
    if (!this.canTrainEnter()) return;
    const openLane = Math.random() < 0.5 ? 0 : 2;
    const rampLane = 1;
    const sideTrainLane = openLane === 0 ? 2 : 0;
    const styles: TrainStyle[] = ['blue', 'yellow', 'crimson', 'metro'];
    const pickStyle = () => styles[Math.floor(Math.random() * styles.length)];

    // Open express lane lined with golden coins through the station
    for (let i = 0; i < 9; i++) {
      this.spawnCoin(openLane, 1.15, z - 2 - i * 3.8);
    }

    // Center ramp train leading up onto the station train roof
    const trainZ = z - 8;
    const trainLen = 24;
    this.spawnTrain(rampLane, trainZ, pickStyle(), trainLen, false, true, false, true);
    for (let i = 0; i < 7; i++) {
      this.spawnCoin(rampLane, TRAIN_HEIGHT + 1.05, trainZ - 1.5 - i * 3.2);
    }

    // Adjacent parked express train for sideways roof-to-roof running!
    this.spawnTrain(sideTrainLane, trainZ, pickStyle(), trainLen, false, false, false, true);
    for (let i = 0; i < 6; i++) {
      this.spawnCoin(sideTrainLane, TRAIN_HEIGHT + 1.05, trainZ - 2.5 - i * 3.4);
    }
    if (Math.random() < 0.65) {
      this.spawnMysteryBox(sideTrainLane, TRAIN_HEIGHT + 1.45, trainZ - 12);
    }

    // Give the station entrance clean breathing room before the next wave spawns
    this.spawnTimer = Math.max(this.spawnTimer, 2.2);
  }

  private spawnTrain(
    lane: number,
    z: number,
    style: TrainStyle,
    length: number,
    isMoving: boolean,
    hasRamp: boolean,
    allowChain = false,
    allowParallel = false
  ) {
    // Strictly empty tracks inside and outside every tunnel/bridge
    if (this.overlapsAnyTunnel(z, length, 24)) return;
    // Block ALL trains (parked, ramp, moving) while inside any tunnel or during 3s safe cooldown after exiting
    if (!this.canTrainEnter()) return;
    // Never wall off all 3 lanes — allow same-lane roof chaining & optional 2-lane rooftop pairs only!
    if (allowChain) {
      const otherBlockedLanes = new Set<number>();
      for (const o of this.obstacles) {
        if (o.lane === lane) continue;
        if (o.kind !== 'train' && o.kind !== 'train_moving' && o.kind !== 'train_ramp' && o.kind !== 'barrier_full') {
          continue;
        }
        const oFront = o.mesh.position.z;
        const oBack = oFront - o.length;
        if (oFront >= z - length - 8 && oBack <= z + 8) {
          otherBlockedLanes.add(o.lane);
        }
      }
      if (otherBlockedLanes.size >= 2) return;
    } else if (allowParallel) {
      // Allow up to 2 lanes occupied so at least 1 full track always stays open!
      if (this.countBlockedTrainLanesAround(z, length, 8) >= 2) return;
    } else if (this.countBlockedTrainLanesAround(z, length, 10) >= 1) {
      return;
    }

    const mesh = createTrainGroup(style, length, isMoving, hasRamp, this.textures);
    mesh.position.set(this.getLaneX(lane), 0, z);
    this.scene.add(mesh);
    const isHardMode = this.score >= HARD_MODE_SCORE;
    const baseMovingSpeed = isHardMode
      ? 28 + Math.min(20, this.distance * 0.01)
      : 20 + Math.min(18, this.distance * 0.01);
    this.obstacles.push({
      mesh,
      kind: isMoving ? 'train_moving' : hasRamp ? 'train_ramp' : 'train',
      lane,
      length,
      height: TRAIN_HEIGHT,
      speed: isMoving ? baseMovingSpeed : 0,
      rampLen: hasRamp ? 5.6 : 0,
      hornPlayed: false,
      collided: false,
    });
  }

  private spawnBarrier(kind: 'barrier_low' | 'barrier_high' | 'barrier_full', lane: number, z: number) {
    const length = kind === 'barrier_full' ? 0.8 : 0.45;
    // Keep tracks empty inside and outside every tunnel/bridge
    if (this.overlapsAnyTunnel(z, length, 18)) return;
    // Never seal off the remaining escape lane next to a train with a solid barrier
    if (kind === 'barrier_full' && this.countBlockedTrainLanesAround(z, length, 8) >= 1) return;

    const mesh =
      kind === 'barrier_low'
        ? createLowBarrier(this.textures)
        : kind === 'barrier_high'
        ? createHighBarrier(this.textures)
        : createFullBarrier(this.textures);
    mesh.position.set(this.getLaneX(lane), 0, z);
    this.scene.add(mesh);
    this.obstacles.push({
      mesh,
      kind,
      lane,
      length,
      height: kind === 'barrier_low' ? 1.15 : kind === 'barrier_high' ? 3.05 : 2.3,
      speed: 0,
      rampLen: 0,
      hornPlayed: false,
      collided: false,
    });
  }

  private spawnWave(z: number = SPAWN_Z) {
    this.waveCount += 1;

    const easy = this.waveCount <= 3;
    const safeLane = Math.floor(Math.random() * 3);
    const styles: TrainStyle[] = ['blue', 'yellow', 'crimson', 'metro'];
    const pickStyle = () => styles[Math.floor(Math.random() * styles.length)];

    // During a tunnel crossing or the 3s post-tunnel safe cooldown, spawn only open golden coin trails!
    if (!this.canTrainEnter()) {
      for (let i = 0; i < 6; i++) {
        this.spawnCoin(safeLane, 1.05, z - i * 3.1);
      }
      return;
    }

    const roll = easy ? Math.floor(Math.random() * 4) : Math.floor(Math.random() * 8);

    if (roll === 0) {
      // Jump barrier with golden coin arc
      const bLane = Math.floor(Math.random() * 3);
      this.spawnBarrier('barrier_low', bLane, z);
      for (let i = -2; i <= 2; i++) {
        this.spawnCoin(bLane, 1.0 + Math.max(0, 1.9 - Math.abs(i) * 0.55), z + i * 2.4);
      }
      if (!easy) {
        this.spawnBarrier('barrier_high', (bLane + 1) % 3, z - 1);
      }
    } else if (roll === 1) {
      // Overhead slide gate + second barrier on harder runs
      const gLane = Math.floor(Math.random() * 3);
      this.spawnBarrier('barrier_high', gLane, z);
      for (let i = 0; i < 4; i++) {
        this.spawnCoin(gLane, 0.72, z + 2 - i * 2.8);
      }
      if (!easy) {
        this.spawnBarrier('barrier_low', (gLane + 2) % 3, z - 2);
      }
    } else if (roll === 2) {
      // Single parked train + optional barrier + wide open coin lane
      const tLane = (safeLane + 1) % 3;
      this.spawnTrain(tLane, z, pickStyle(), 16, false, false);
      if (!easy) {
        this.spawnBarrier('barrier_low', (safeLane + 2) % 3, z - 2);
      }
      for (let i = 0; i < 5; i++) {
        this.spawnCoin(safeLane, 1.05, z - i * 3.1);
      }
    } else if (roll === 3 || roll === 7) {
      // Subway Surfers Rooftop Express: ramp up, dash/leap across chained & parallel train roofs!
      const rLane = Math.floor(Math.random() * 3);
      const car1Style = pickStyle();
      const car1Z = z - 6;
      const car1Len = 20;
      this.spawnTrain(rLane, car1Z, car1Style, car1Len, false, true);

      // Lead-in coins straight up the ramp onto Car 1's roof
      for (let i = 0; i < 6; i++) {
        this.spawnCoin(rLane, TRAIN_HEIGHT + 1.05, car1Z - 1 - i * 3.1);
      }

      // 50% chance to spawn a parallel adjacent train car for sideways roof-to-roof hopping!
      const parallelLane = rLane === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1;
      if (!easy && Math.random() < 0.55) {
        this.spawnTrain(parallelLane, car1Z - 2, pickStyle(), 22, false, false, false, true);
        for (let i = 0; i < 5; i++) {
          this.spawnCoin(parallelLane, TRAIN_HEIGHT + 1.05, car1Z - 5 - i * 3.2);
        }
      }

      // Chain a second rooftop car directly behind in the same lane (coupled or thrilling roof-to-roof jump!)
      const leapGap = Math.random() < 0.55 ? 1.2 : 4.8;
      const car2Z = car1Z - car1Len - leapGap;
      const car2Len = 18;
      if (!this.overlapsAnyTunnel(car2Z, car2Len, 24)) {
        this.spawnTrain(rLane, car2Z, pickStyle(), car2Len, false, false, true);
        if (leapGap > 2.0) {
          // Coin arc over the roof-to-roof jump gap
          this.spawnCoin(rLane, TRAIN_HEIGHT + 1.9, car1Z - car1Len - leapGap * 0.5);
        }
        for (let i = 0; i < 5; i++) {
          this.spawnCoin(rLane, TRAIN_HEIGHT + 1.05, car2Z - 1.5 - i * 3.1);
        }
        // Soft descending coins guiding back down onto the track
        const dropStartZ = car2Z - car2Len - 1.8;
        this.spawnCoin(rLane, TRAIN_HEIGHT * 0.68, dropStartZ);
        this.spawnCoin(rLane, 1.35, dropStartZ - 2.6);
      }

      if (Math.random() < 0.65) {
        this.spawnMysteryBox(rLane, TRAIN_HEIGHT + 1.45, car1Z - 12);
      }
    } else if (roll === 4) {
      // Single parked train + jumpable low barrier (never trap player between 2 trains!)
      const tLane = (safeLane + 1) % 3;
      const bLane = (safeLane + 2) % 3;
      this.spawnTrain(tLane, z, pickStyle(), 16, false, false);
      this.spawnBarrier('barrier_low', bLane, z - 3);
      for (let i = 0; i < 5; i++) {
        this.spawnCoin(safeLane, 1.05, z - i * 3.1);
      }
    } else if (roll === 5) {
      // Oncoming moving express train with fast reaction needed!
      const mLane = (safeLane + 1 + Math.floor(Math.random() * 2)) % 3;
      this.spawnTrain(mLane, z - 10, pickStyle(), 18, true, false);
      if (!easy) {
        const bLane = [0, 1, 2].find((l) => l !== safeLane && l !== mLane);
        if (bLane !== undefined) {
          this.spawnBarrier('barrier_high', bLane, z - 2);
        }
      }
      for (let i = 0; i < 5; i++) {
        this.spawnCoin(safeLane, 1.05, z - i * 3.2);
      }
    } else {
      // Mixed barrier gauntlet leaving safeLane wide open
      this.spawnBarrier('barrier_full', (safeLane + 1) % 3, z);
      this.spawnBarrier(
        Math.random() < 0.5 ? 'barrier_low' : 'barrier_high',
        (safeLane + 2) % 3,
        z - 3
      );
      for (let i = 0; i < 4; i++) {
        this.spawnCoin(safeLane, 1.05, z - i * 3.1);
      }
    }

    // Periodic power-up spawn (first bonus wave offers a Sky Jetpack so flying is easy to experience)
    if (this.waveCount === 3) {
      this.spawnPowerUp('jetpack', safeLane, z + 5);
    } else if (!easy && this.waveCount % 4 === 0 && Math.random() < 0.85) {
      const types: PowerUpType[] = ['magnet', 'jetpack', 'sneakers', 'multiplier', 'shield'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      this.spawnPowerUp(chosen, safeLane, z + 5);
    } else if (this.waveCount % 6 === 0) {
      // Periodic Mystery Box on a safe track lane
      this.spawnMysteryBox(safeLane, 1.45, z + 6);
    }
  }

  private spawnBurst(x: number, y: number, z: number, color: number, count: number) {
    let mat = this.particleMats.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color });
      this.particleMats.set(color, mat);
    }
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 6,
        vy: 1.8 + Math.random() * 4.5,
        vz: (Math.random() - 0.5) * 4,
        life: 0.42 + Math.random() * 0.2,
        maxLife: 0.62,
      });
    }
  }

  private activatePowerUp(type: PowerUpType) {
    const level = this.upgrades[type] || 0;
    const duration = getUpgradeDuration(type, level);
    this.activePowerUps.set(type, { remaining: duration, duration });
    sound.playPowerUp();
    this.spawnBurst(this.playerX, this.playerY + 1.2, PLAYER_Z, 0xfde047, 12);

    if (type === 'jetpack') {
      this.jetpackStartGroundY = Math.max(0, this.groundY);
      this.jetpackDescending = false;
      this.spawnFlyingCoins(40, -24);
      this.jetpackCoinRefillTimer = 4.2;
    }
    this.emitHud();
  }

  private updateBiome(dt: number) {
    const segLen = 450;
    const prog = (this.distance / segLen) % BIOMES_3D.length;
    const i0 = Math.floor(prog);
    const i1 = (i0 + 1) % BIOMES_3D.length;
    const t = Math.max(0, (prog - i0 - 0.68) / 0.32);
    const a = BIOMES_3D[i0];
    const b = BIOMES_3D[i1];

    _colorA.setHex(a.sky).lerp(_colorB.setHex(b.sky), t);
    (this.scene.background as THREE.Color).lerp(_colorA, dt * 3);
    this.skyMat.uniforms.uBottom.value.lerp(_colorA, dt * 3);

    _colorA.setHex(a.skyMid).lerp(_colorB.setHex(b.skyMid), t);
    this.skyMat.uniforms.uMid.value.lerp(_colorA, dt * 3);

    _colorA.setHex(a.skyTop).lerp(_colorB.setHex(b.skyTop), t);
    this.skyMat.uniforms.uTop.value.lerp(_colorA, dt * 3);

    _colorA.setHex(a.fog).lerp(_colorB.setHex(b.fog), t);
    this.fog.color.lerp(_colorA, dt * 3);

    _colorA.setHex(a.hemiSky).lerp(_colorB.setHex(b.hemiSky), t);
    this.hemiLight.color.lerp(_colorA, dt * 3);

    _colorA.setHex(a.sunColor).lerp(_colorB.setHex(b.sunColor), t);
    this.sunLight.color.lerp(_colorA, dt * 3);
    this.sunLight.intensity = THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, t);

    _colorA.setHex(a.rimColor).lerp(_colorB.setHex(b.rimColor), t);
    this.rimLight.color.lerp(_colorA, dt * 3);
    this.rimLight.intensity = THREE.MathUtils.lerp(a.rimIntensity, b.rimIntensity, t);
  }

  private updateEnvironment(dz: number) {
    // Scroll procedural PBR textures seamlessly
    this.textures.ballast.offset.y -= dz * 0.165;
    this.textures.ballastBump.offset.y -= dz * 0.165;
    this.textures.platform.offset.y -= dz * 0.188;
    this.textures.platformBump.offset.y -= dz * 0.188;

    // Recycle per-lane sleepers instanced mesh (68 rows x 3 lanes)
    for (let i = 0; i < this.sleeperZ.length; i++) {
      this.sleeperZ[i] += dz;
      if (this.sleeperZ[i] > 14) this.sleeperZ[i] -= 142.8;
      for (let lane = 0; lane < 3; lane++) {
        _mat4.makeTranslation((lane - 1) * LANE_WIDTH, -0.02, this.sleeperZ[i]);
        this.sleepersMesh.setMatrixAt(i * 3 + lane, _mat4);
      }
    }
    this.sleepersMesh.instanceMatrix.needsUpdate = true;

    // Recycle overhead gantries & trackside signal lamps
    for (const g of this.gantries) {
      g.position.z += dz;
      if (g.position.z > 16) g.position.z -= 144;
    }
    for (const sg of this.signalLamps) {
      sg.position.z += dz;
      if (sg.position.z > 16) sg.position.z -= 144;
    }

    // Recycle floating golden sparkles
    const spArr = this.sparkles.geometry.attributes.position.array as Float32Array;
    for (let i = 2; i < spArr.length; i += 3) {
      spArr[i] += dz * 0.55;
      if (spArr[i] > 18) spArr[i] -= 114;
    }
    this.sparkles.geometry.attributes.position.needsUpdate = true;

    // Recycle colorful houses, trees, flower shrubs & ocean wave foam
    for (const b of this.buildings) {
      b.position.z += dz;
      if (b.position.z > 18) b.position.z -= 144;
    }
    for (const t of this.trees) {
      t.position.z += dz;
      if (t.position.z > 18) t.position.z -= 144;
    }
    for (const sh of this.shrubs) {
      sh.position.z += dz;
      if (sh.position.z > 18) sh.position.z -= 144;
    }
    for (const rp of this.oceanRipples) {
      rp.position.z += dz * 0.72;
      if (rp.position.z > 20) rp.position.z -= 152;
    }
  }

  private animateRig(
    rig: CharacterRig,
    x: number,
    y: number,
    z: number,
    isSliding: boolean,
    isAir: boolean,
    hasJetpack: boolean,
    hasSuperShoes: boolean,
    hasShield: boolean,
    phaseOffset: number
  ) {
    rig.root.position.set(x, y, z);
    const freq = this.runTime * 1.15 + phaseOffset;
    const swing = Math.sin(freq);
    const bob = isAir || hasJetpack ? 0 : Math.abs(Math.sin(freq)) * 0.14;

    if (hasJetpack) {
      // Lie horizontally forward in mid-air floating on the jetpack — zero leg running!
      rig.bodyGroup.scale.set(1, 1, 1);
      rig.bodyGroup.position.y = 0.55 + Math.sin(freq * 0.25) * 0.08;
      rig.bodyGroup.rotation.x = -1.28;
      rig.head.rotation.x = 0.88;
      rig.legL.rotation.x = 0.04;
      rig.legR.rotation.x = -0.04;
      rig.armL.rotation.x = -0.35;
      rig.armR.rotation.x = -0.35;
    } else if (isSliding) {
      rig.bodyGroup.scale.set(1.06, 0.56, 1.06);
      rig.bodyGroup.position.y = -0.04;
      rig.bodyGroup.rotation.x = -0.45;
      rig.head.rotation.x = 0.12;
      rig.legL.rotation.x = 0.25;
      rig.legR.rotation.x = -0.25;
      rig.armL.rotation.x = -0.4;
      rig.armR.rotation.x = 0.4;
    } else {
      rig.bodyGroup.scale.set(1, 1, 1);
      rig.bodyGroup.position.y = bob;
      rig.bodyGroup.rotation.x = 0.14;
      rig.head.rotation.x = 0;
      rig.legL.rotation.x = isAir ? 0.45 : swing * 0.92;
      rig.legR.rotation.x = isAir ? -0.35 : -swing * 0.92;
      rig.armL.rotation.x = -swing * 0.85;
      rig.armR.rotation.x = swing * 0.85;
    }

    if (rig.ponytail) {
      rig.ponytail.rotation.z = hasJetpack ? Math.sin(freq * 0.35) * 0.08 : swing * 0.18;
      rig.ponytail.rotation.x = hasJetpack ? -0.9 : -0.2 - Math.abs(swing) * 0.18;
    }
    if (rig.cape) {
      rig.cape.rotation.x = hasJetpack ? 0.85 + Math.sin(freq * 0.4) * 0.08 : 0.25 + Math.abs(swing) * 0.28;
      rig.cape.rotation.z = hasJetpack ? 0 : swing * 0.12;
    }
    if (rig.jetpack) {
      rig.jetpack.visible = hasJetpack;
    }
    if (rig.shield) {
      rig.shield.visible = hasShield;
      if (hasShield) rig.shield.rotation.y += 0.04;
    }
    const shoeHex = hasSuperShoes ? 0x22c55e : rig.defaultShoeColor;
    (rig.shoeL.material as THREE.MeshStandardMaterial).color.setHex(shoeHex);
    (rig.shoeR.material as THREE.MeshStandardMaterial).color.setHex(shoeHex);
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const sc = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.setScalar(sc);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  private update(dt: number) {
    this.shake = Math.max(0, this.shake - dt * 2.5);
    this.camBank = THREE.MathUtils.damp(this.camBank, 0, 8, dt);

    if (this.mode === 'PAUSED' || this.mode === 'GAME_OVER') {
      this.updateParticles(dt * 0.35);
      return;
    }

    if (this.mode === 'CAUGHT_CUTSCENE') {
      this.updateCatchCutscene(dt);
      this.updateParticles(dt);
      return;
    }

    if (this.mode === 'DEMO') {
      const dz = this.speed * dt;
      this.runTime += dt * 11;
      this.updateEnvironment(dz);
      this.playerX = Math.sin(this.runTime * 0.14) * 1.4;
      const activeDemoRig = this.rigs[this.character];
      this.animateRig(activeDemoRig, this.playerX, 0, PLAYER_Z, false, false, false, false, false, 0);
      this.animateRig(this.policeRig, this.playerX + 0.3, 0, 5.4, false, false, false, false, false, 0.7);
      this.camera.position.set(
        THREE.MathUtils.damp(this.camera.position.x, this.playerX * 0.25, 4, dt),
        5.1,
        10.5
      );
      this.camera.lookAt(this.playerX * 0.2, 1.4, -12);
      return;
    }

    // PLAYING mode (faster difficulty ramp for harder Subway Surfers feel)
    const diff = Math.min(1, this.distance / 1200);
    const jetpackActive = this.activePowerUps.has('jetpack');
    const magnetActive = this.activePowerUps.has('magnet');
    const sneakersActive = this.activePowerUps.has('sneakers');
    const shieldActive = this.activePowerUps.has('shield');
    const isHardMode = this.score >= HARD_MODE_SCORE;
    const targetSpeed = isHardMode
      ? THREE.MathUtils.lerp(MAX_SPEED, HARD_MAX_SPEED, Math.min(1, (this.score - HARD_MODE_SCORE) / 60000))
      : THREE.MathUtils.lerp(BASE_SPEED, MAX_SPEED, diff);
    this.speed = THREE.MathUtils.damp(this.speed, jetpackActive ? targetSpeed * 1.28 : targetSpeed, 2.2, dt);

    const dz = this.speed * dt;
    this.elapsedPlayTime += dt;
    this.distance += dz;

    // Spawn a 25m RailwayTunnel strictly every 1900m (1900, 3800, 5700, ...)
    if (this.distance >= this.nextTunnelDistance) {
      const openLane = Math.floor(Math.random() * 3);
      this.spawnTunnel(openLane, SPAWN_Z, 25);
      this.nextTunnelDistance += TUNNEL_DISTANCE_STEP;
    }

    // Spawn grand Subway Surfers–style Railway Stations periodically (150m, 650m, 1150m, ...)
    if (this.distance >= this.nextStationDistance) {
      if (Math.abs(this.nextStationDistance - this.nextTunnelDistance) < 110) {
        this.nextStationDistance += 170;
      } else {
        this.spawnStation(SPAWN_Z, 38);
        this.nextStationDistance += STATION_DISTANCE_STEP;
      }
    }
    const mult = this.activePowerUps.has('multiplier') ? 2 : 1;
    this.score += dz * 2.0 * mult;
    if (!this.hardModeTriggered && this.score >= HARD_MODE_SCORE) {
      this.hardModeTriggered = true;
      this.shake = Math.max(this.shake, 0.35);
      sound.playWhistle();
    }
    this.runTime += dt * (this.speed * 0.55);

    this.updateBiome(dt);
    this.updateEnvironment(dz);

    // Power-up timers
    for (const [type, info] of Array.from(this.activePowerUps.entries())) {
      info.remaining -= dt;
      if (info.remaining <= 0) {
        this.activePowerUps.delete(type);
        if (type === 'jetpack') {
          // Stop rainbow fire and begin smooth gentle descent (fallingSpeed = 5)
          this.jetpackDescending = true;
          this.vy = 0;
          this.jumping = false;
          this.invulnTimer = Math.max(this.invulnTimer, 2.8);
        }
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.slideTimer > 0) this.slideTimer = Math.max(0, this.slideTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    // Lane lateral smoothing matching RunnerController (MoveTowards at laneSpeed = 12)
    const targetX = this.getLaneX(this.lane);
    const laneDelta = targetX - this.playerX;
    const laneStep = LANE_SPEED * dt;
    this.playerX =
      Math.abs(laneDelta) <= laneStep ? targetX : this.playerX + Math.sign(laneDelta) * laneStep;

    // Police officer distance
    if (this.policeAlertTimer > 0) {
      this.policeAlertTimer -= dt;
      this.policeTargetZ = 4.25;
    } else {
      this.policeTargetZ = 7.8;
    }
    this.policeZ = THREE.MathUtils.damp(this.policeZ, this.policeTargetZ, 3.2, dt);
    this.policeX = THREE.MathUtils.damp(this.policeX, this.playerX, 5.5, dt);

    // Ground / train roof height check (forgiving landing & smooth rooftop chaining!)
    let supportY = 0;
    if (!jetpackActive) {
      for (const obs of this.obstacles) {
        if (obs.kind !== 'train' && obs.kind !== 'train_moving' && obs.kind !== 'train_ramp') continue;
        if (Math.abs(this.playerX - obs.mesh.position.x) > 1.62) continue;
        const frontZ = obs.mesh.position.z;
        const backZ = frontZ - obs.length;
        if (obs.kind === 'train_ramp' && obs.rampLen > 0) {
          const rampStartZ = frontZ + obs.rampLen;
          if (PLAYER_Z <= rampStartZ + 0.35 && PLAYER_Z >= frontZ) {
            const t = THREE.MathUtils.clamp((rampStartZ - PLAYER_Z) / obs.rampLen, 0, 1);
            supportY = Math.max(supportY, obs.height * t);
          } else if (PLAYER_Z < frontZ && PLAYER_Z >= backZ - 0.45) {
            supportY = Math.max(supportY, obs.height);
          }
        } else if (PLAYER_Z <= frontZ + 0.45 && PLAYER_Z >= backZ - 0.45) {
          if (this.playerY >= obs.height - 0.85) {
            supportY = Math.max(supportY, obs.height);
          }
        }
      }
    }
    this.groundY = supportY;

    // Vertical physics matching CharacterController grounded stick (-2) & crisp gravity
    if (jetpackActive) {
      // JetpackFlying: linear MoveTowards upward to groundHeight + 12 at flyUpSpeed = 7
      const targetHeight = this.jetpackStartGroundY + JETPACK_HEIGHT;
      if (this.playerY < targetHeight) {
        this.playerY = Math.min(targetHeight, this.playerY + JETPACK_UP_SPEED * dt);
      } else {
        this.playerY = targetHeight;
      }
      this.vy = 0;
      this.jumping = false;
      this.slideTimer = 0;

      // Twin rainbow fire streams (leftFire & rightFire) roaring behind the horizontal runner!
      const leftColor = RAINBOW_FIRE[this.rainbowIdx % RAINBOW_FIRE.length];
      const rightColor = RAINBOW_FIRE[(this.rainbowIdx + 3) % RAINBOW_FIRE.length];
      this.rainbowIdx = (this.rainbowIdx + 1) % RAINBOW_FIRE.length;
      this.spawnBurst(this.playerX - 0.24, this.playerY + 0.58, PLAYER_Z + 0.82, leftColor, 1);
      this.spawnBurst(this.playerX + 0.24, this.playerY + 0.58, PLAYER_Z + 0.82, rightColor, 1);

      // Keep sky coins flowing if flight duration exceeds the initial 40-coin batch
      const jpInfo = this.activePowerUps.get('jetpack');
      if (jpInfo && jpInfo.remaining > 2.2) {
        this.jetpackCoinRefillTimer -= dt;
        if (this.jetpackCoinRefillTimer <= 0) {
          this.spawnFlyingCoins(25, -42);
          this.jetpackCoinRefillTimer = 3.8;
        }
      }
    } else if (this.jetpackDescending) {
      // JetpackFlying: stop rainbow fire & descend slowly via MoveTowards at fallingSpeed = 5
      this.playerY = Math.max(this.groundY, this.playerY - JETPACK_FALL_SPEED * dt);
      this.vy = 0;
      this.jumping = false;
      if (this.playerY <= this.groundY + 0.08) {
        this.playerY = this.groundY;
        this.vy = -2;
        this.jetpackDescending = false;
      }
    } else if (this.playerY > this.groundY || this.vy > 0) {
      this.vy -= GRAVITY * dt;
      this.playerY += this.vy * dt;
      if (this.playerY <= this.groundY) {
        this.playerY = this.groundY;
        this.vy = -2;
        this.jumping = false;
      }
    } else {
      this.playerY = this.groundY;
      this.vy = -2;
      this.jumping = false;
    }

    // Consume buffered action
    if (this.bufferedAction) {
      this.bufferTimer -= dt;
      if (this.bufferTimer <= 0) {
        this.bufferedAction = null;
      } else if (
        (this.bufferedAction === 'jump' && !this.jumping) ||
        this.bufferedAction === 'left' ||
        this.bufferedAction === 'right'
      ) {
        const act = this.bufferedAction;
        this.bufferedAction = null;
        this.executeAction(act, false);
      }
    }

    // Animate the single active runner character
    const isSliding = this.slideTimer > 0;
    const activeRig = this.rigs[this.character];
    this.animateRig(
      activeRig,
      this.playerX,
      this.playerY,
      PLAYER_Z,
      isSliding,
      this.jumping,
      jetpackActive,
      sneakersActive,
      shieldActive,
      0
    );
    if (
      (this.character === 'princess' ||
        this.character === 'snowman' ||
        this.character === 'alien' ||
        this.character === 'ninja') &&
      Math.random() < 0.28
    ) {
      const trailColor =
        this.character === 'princess'
          ? Math.random() < 0.5 ? 0xfde047 : 0xf472b6
          : this.character === 'snowman'
          ? 0xe0f2fe
          : this.character === 'alien'
          ? Math.random() < 0.5 ? 0x22d3ee : 0x4ade80
          : 0xef4444;
      this.spawnBurst(
        this.playerX + (Math.random() - 0.5) * 0.6,
        this.playerY + 0.8 + Math.random() * 0.9,
        PLAYER_Z + 0.45,
        trailColor,
        1
      );
    }
    this.policeRig.root.visible = this.policeZ < 7.6;
    this.animateRig(this.policeRig, this.policeX, 0, this.policeZ, false, false, false, false, false, 0.8);

    // Move obstacles & check collisions
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      let stepZ = dz + obs.speed * dt;

      // Hard rule: a moving train can approach in front of the bridge,
      // but it MUST stop outside and can NEVER enter inside any tunnel/bridge!
      if (
        (obs.kind === 'train_moving' || obs.kind === 'train' || obs.kind === 'train_ramp') &&
        obs.speed > 0 &&
        this.tunnels.length > 0
      ) {
        const curFront = obs.mesh.position.z;
        const nextFront = curFront + stepZ;
        for (const t of this.tunnels) {
          const tunnelBackAfter = t.mesh.position.z + dz - t.length;
          const stopLimitZ = tunnelBackAfter - 2.4;
          // Train is behind the tunnel exit and trying to catch up into it
          if (curFront <= tunnelBackAfter && nextFront > stopLimitZ) {
            stepZ = Math.max(dz, stopLimitZ - curFront);
            // Once holding outside the bridge exit, stay synchronized outside until the bridge passes
            if (nextFront >= stopLimitZ) {
              stepZ = dz;
            }
          }
        }
      }

      obs.mesh.position.z += stepZ;

      if (obs.kind === 'train_moving' && !obs.hornPlayed && obs.mesh.position.z > -66 && obs.mesh.position.z < -14) {
        obs.hornPlayed = true;
        sound.playTrainHorn();
      }

      if (!jetpackActive && this.invulnTimer <= 0 && !obs.collided) {
        const dx = Math.abs(this.playerX - obs.mesh.position.x);
        const frontZ = obs.mesh.position.z;
        const backZ = frontZ - obs.length;
        if (dx < 1.18 && PLAYER_Z <= frontZ + 0.55 && PLAYER_Z >= backZ - 0.55) {
          if (obs.kind === 'train' || obs.kind === 'train_moving' || obs.kind === 'train_ramp') {
            // Never crash on the climbing ramp front of a ramp train — lift smoothly up onto the roof!
            if (obs.kind === 'train_ramp' && PLAYER_Z > frontZ - 0.3) {
              continue;
            }
            if (this.playerY < obs.height - 0.85) {
              const sideClip = PLAYER_Z < frontZ - 0.7 && dx > 0.72;
              if (sideClip) {
                this.handleStumble(obs);
              } else {
                this.handleCrash(
                  obs,
                  obs.kind === 'train_moving'
                    ? 'Hit an oncoming express train!'
                    : 'Crashed into a parked train!'
                );
                return;
              }
            }
          } else if (obs.kind === 'barrier_low') {
            if (this.playerY < 0.92) {
              this.handleCrash(obs, 'Tripped over a railway barrier!');
              return;
            }
          } else if (obs.kind === 'barrier_high') {
            const pTop = this.playerY + (isSliding ? 1.05 : 2.1);
            if (pTop > 1.52 && this.playerY < 2.9) {
              this.handleCrash(obs, 'Ran into an overhead signal gate!');
              return;
            }
          } else if (obs.kind === 'barrier_full') {
            if (this.playerY < 2.0) {
              this.handleCrash(obs, 'Blocked by a track barricade!');
              return;
            }
          }
        }
      }

      if (obs.mesh.position.z - obs.length > CULL_Z) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Move coins & collect
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      if (c.collected) continue;
      c.mesh.position.z += dz;
      c.mesh.rotation.y += dt * 4.2;

      if (magnetActive && c.mesh.position.z > -22 && c.mesh.position.z < PLAYER_Z + 3) {
        c.magnetized = true;
      }

      if (c.magnetized) {
        _vec3.set(this.playerX, this.playerY + 1.1, PLAYER_Z);
        c.mesh.position.lerp(_vec3, Math.min(1, dt * 15));
      } else {
        c.mesh.position.y = c.baseY + Math.sin(this.runTime * 0.45 + c.phase) * 0.14;
      }

      const dist = c.mesh.position.distanceTo(_vec3.set(this.playerX, this.playerY + 1.05, PLAYER_Z));
      const isPlayerCollider = this.rigs[this.character].root.userData.tag === 'Player';
      const pickupRadius = jetpackActive ? 2.65 : 1.55;
      if (isPlayerCollider && dist < pickupRadius) {
        c.collected = true;
        const reward = c.reward;
        this.coinsCollected += reward;
        this.score += 10 * reward * mult;
        this.combo += 1;
        this.comboTimer = 1.4;
        sound.playCoin();
        this.callbacks.onCoinCollected?.(reward);
        this.spawnBurst(c.mesh.position.x, c.mesh.position.y, c.mesh.position.z, 0xfde047, 5);
        this.scene.remove(c.mesh);
        this.coins.splice(i, 1);
        this.emitHud();
        continue;
      }

      if (c.mesh.position.z > CULL_Z) {
        this.scene.remove(c.mesh);
        this.coins.splice(i, 1);
      }
    }

    // Move power-up pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.mesh.position.z += dz;
      p.mesh.rotation.y += dt * 2.8;
      p.mesh.position.y = p.baseY + Math.sin(this.runTime * 0.5 + p.phase) * 0.18;

      const dist = p.mesh.position.distanceTo(_vec3.set(this.playerX, this.playerY + 1.1, PLAYER_Z));
      if (dist < 1.75) {
        const tag = p.mesh.userData.tag;
        this.activatePowerUp(tag === 'Jetpack' ? 'jetpack' : p.type);
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.mesh.position.z > CULL_Z) {
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
      }
    }

    // Move & collect Mystery Boxes (? golden-framed cube -> Radio reveal after run!)
    for (let i = this.mysteryBoxes.length - 1; i >= 0; i--) {
      const b = this.mysteryBoxes[i];
      if (b.collected) continue;
      b.mesh.position.z += dz;
      b.mesh.rotation.y += dt * 1.9;
      b.mesh.rotation.x = Math.sin(this.runTime * 0.25 + b.phase) * 0.14;
      b.mesh.position.y = b.baseY + Math.sin(this.runTime * 0.45 + b.phase) * 0.22;

      const dist = b.mesh.position.distanceTo(_vec3.set(this.playerX, this.playerY + 1.1, PLAYER_Z));
      if (dist < 1.95) {
        b.collected = true;
        if (this.mysteryBoxesCollected < MAX_MYSTERY_BOXES_PER_RUN) {
          this.mysteryBoxesCollected += 1;
        }
        this.score += 50 * mult;
        sound.playBoxPickup();
        this.spawnBurst(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, 0xfde047, 10);
        this.spawnBurst(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, 0x38bdf8, 8);
        this.scene.remove(b.mesh);
        this.mysteryBoxes.splice(i, 1);

        // Once the run cap is hit, remove any stray uncollected boxes from the track
        if (this.mysteryBoxesCollected >= MAX_MYSTERY_BOXES_PER_RUN) {
          for (let j = this.mysteryBoxes.length - 1; j >= 0; j--) {
            this.scene.remove(this.mysteryBoxes[j].mesh);
            this.mysteryBoxes.splice(j, 1);
          }
        }
        this.emitHud();
        break;
      }

      if (b.mesh.position.z > CULL_Z) {
        this.scene.remove(b.mesh);
        this.mysteryBoxes.splice(i, 1);
      }
    }

    // Move 3D glowing Tunnel / Bridge Arches & check blocked lane collisions
    for (let i = this.tunnels.length - 1; i >= 0; i--) {
      const t = this.tunnels[i];
      t.mesh.position.z += dz;

      if (!jetpackActive && this.invulnTimer <= 0 && !t.collided) {
        const frontZ = t.mesh.position.z;
        const backZ = frontZ - t.length;
        // Include the front striped guard barriers (+1.35) when checking blocked lanes
        if (PLAYER_Z <= frontZ + 1.6 && PLAYER_Z >= backZ - 0.3) {
          const openX = this.getLaneX(t.openLane);
          if (Math.abs(this.playerX - openX) > 1.32 && this.playerY < 6.0) {
            this.handleCrash(t, 'Hit the tunnel bridge wall!');
            return;
          }
        }
      }

      if (t.mesh.position.z - t.length > CULL_Z) {
        this.scene.remove(t.mesh);
        this.tunnels.splice(i, 1);
      }
    }

    // Move Subway Surfers–style Railway Stations seamlessly along the tracks
    for (let i = this.stations.length - 1; i >= 0; i--) {
      const st = this.stations[i];
      st.mesh.position.z += dz;
      if (st.mesh.position.z - st.length > CULL_Z) {
        this.scene.remove(st.mesh);
        this.stations.splice(i, 1);
      }
    }

    // Track TunnelTrainSafety enter/exit state (3s safeTime cooldown after exiting any tunnel)
    const wasInsideTunnel = this.playerInsideTunnel;
    let nowInsideTunnel = false;
    if (!jetpackActive) {
      for (const t of this.tunnels) {
        const frontZ = t.mesh.position.z;
        const backZ = frontZ - t.length;
        if (PLAYER_Z <= frontZ + 0.4 && PLAYER_Z >= backZ - 0.4) {
          nowInsideTunnel = true;
          break;
        }
      }
    }
    this.playerInsideTunnel = nowInsideTunnel;
    if (wasInsideTunnel && !nowInsideTunnel) {
      this.tunnelSafeUntil = this.elapsedPlayTime + 3.0;
    }

    // Spawn special setpieces (tunnels, ramp trains, power-ups, mystery boxes) smoothly scaled with speed
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave(SPAWN_Z);
      this.spawnTimer = isHardMode
        ? THREE.MathUtils.clamp(42 / this.speed, 1.35, 2.05)
        : THREE.MathUtils.clamp(56 / this.speed, 1.85, 2.75);
    }

    // EndlessTrackSpawner: faster structured row rhythm (1.18s normal, 0.86s at 100,000+ score Hard Mode!)
    // Guarantees >= 1 completely open safeLane & includes ramp trains with rooftop coins!
    const rowInterval = isHardMode ? 0.86 : 1.18;
    this.advObstacleTimer += dt;
    if (this.advObstacleTimer >= rowInterval) {
      const rowZ = PLAYER_Z - this.endlessSpawnDist;
      const safeLane = Math.floor(Math.random() * 3);
      const otherLanes = [0, 1, 2].filter((l) => l !== safeLane);
      const styles: TrainStyle[] = ['blue', 'yellow', 'crimson', 'metro'];
      let trainPlacedInRow = false;

      if (this.canTrainEnter() && !this.overlapsAnyTunnel(rowZ, 18, 22)) {
        for (const lane of otherLanes) {
          const typeRoll = Math.floor(Math.random() * 3);
          const blockedHere = this.obstacles.some(
            (o) => o.lane === lane && o.mesh.position.z < rowZ + 18 && o.mesh.position.z > rowZ - 20
          );
          if (blockedHere) continue;

          if (typeRoll === 0 && !trainPlacedInRow && this.countBlockedTrainLanesAround(rowZ, 18, 10) === 0) {
            const style = styles[Math.floor(Math.random() * styles.length)];
            const movingChance = isHardMode ? 0.85 : 0.58;
            const isMoving = Math.random() < movingChance;
            const hasRamp = !isMoving && Math.random() < 0.6;
            this.spawnTrain(lane, rowZ, style, 18, isMoving, hasRamp);
            if (hasRamp) {
              for (let c = 0; c < 5; c++) {
                this.spawnCoin(lane, TRAIN_HEIGHT + 1.05, rowZ - 1.5 - c * 3.0, 1);
              }
            }
            trainPlacedInRow = true;
          } else if (typeRoll === 1) {
            this.spawnBarrier(isHardMode ? 'barrier_full' : 'barrier_low', lane, rowZ);
          } else {
            this.spawnBarrier('barrier_high', lane, rowZ);
          }
        }
      }

      // Always place 8 golden coins (y = 1.3, spaced 2m apart) strictly in the guaranteed OPEN safeLane
      const baseSkyY = this.jetpackStartGroundY + JETPACK_HEIGHT;
      const coinY = jetpackActive ? THREE.MathUtils.randFloat(baseSkyY - 1.5, baseSkyY + 1.5) : 1.3;
      if (jetpackActive || !this.overlapsAnyTunnel(rowZ, 16, 4)) {
        for (let i = 0; i < 8; i++) {
          this.spawnCoin(safeLane, coinY, rowZ - i * 2.0, 1);
        }
      }

      this.endlessSpawnDist = Math.min(120, Math.max(80, this.endlessSpawnDist + (isHardMode ? 0.6 : 0.4)));
      this.advObstacleTimer = 0;
    }

    this.updateParticles(dt);

    // Dynamic chase camera: smoothly dip lower inside tunnels so the roof never blocks the forward view!
    let inOrEnteringTunnel = false;
    let activeTunnelOpenX = this.playerX * 0.42;
    if (!jetpackActive) {
      for (const t of this.tunnels) {
        const frontZ = t.mesh.position.z;
        const backZ = frontZ - t.length;
        if (PLAYER_Z <= frontZ + 12.0 && PLAYER_Z >= backZ - 1.5) {
          inOrEnteringTunnel = true;
          activeTunnelOpenX = this.getLaneX(t.openLane);
          break;
        }
      }
    }

    const targetFov = jetpackActive ? 74 : inOrEnteringTunnel ? 68 : THREE.MathUtils.lerp(62, 71, diff);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4, dt);
      this.camera.updateProjectionMatrix();
    }
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const targetCamX = inOrEnteringTunnel ? activeTunnelOpenX : this.playerX * 0.42;
    const targetCamY = jetpackActive
      ? this.playerY + 2.4
      : inOrEnteringTunnel
      ? 2.55 + this.playerY * 0.25
      : 5.2 + this.playerY * 0.58;
    const targetCamZ = jetpackActive ? 11.4 : inOrEnteringTunnel ? 7.6 : 10.6;
    const targetLookY = jetpackActive
      ? this.playerY - 0.35
      : inOrEnteringTunnel
      ? 1.85 + this.playerY * 0.2
      : 1.35 + this.playerY * 0.45;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, inOrEnteringTunnel ? 9 : 7, dt) + sx;
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamY, inOrEnteringTunnel ? 9 : 6, dt) + sy;
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 7, dt);
    this.camera.lookAt(
      inOrEnteringTunnel ? activeTunnelOpenX : this.playerX * 0.3,
      targetLookY,
      -12
    );
    this.camera.rotation.z = this.camBank;

    // Emit HUD snapshot ~15fps
    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.065) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  public addCoins(amount = 1) {
    this.coinsCollected += amount;
    this.callbacks.onCoinCollected?.(amount);
    this.emitHud();
  }

  public playerHit(reason = 'Hit an obstacle!') {
    if (this.mode !== 'PLAYING') return;
    this.handleCrash({ collided: false }, reason);
  }

  private handleStumble(obs: WorldObstacle) {
    obs.collided = true;
    // Automatically guide the runner safely out into the nearest clear escape lane so they never get trapped!
    this.lane = this.findOpenEscapeLane(obs.lane);
    this.playerX = THREE.MathUtils.lerp(this.playerX, this.getLaneX(this.lane), 0.35);
    this.invulnTimer = 1.15;
    this.shake = 0.3;
    this.policeAlertTimer = 4.5;
    sound.playStumble();
    sound.playWhistle();
  }

  private handleCrash(obs: { collided: boolean; lane?: number }, reason: string) {
    obs.collided = true;
    if (this.activePowerUps.has('shield')) {
      this.activePowerUps.delete('shield');
      this.invulnTimer = 1.8;
      this.shake = 0.45;
      sound.playShieldBreak();
      this.spawnBurst(this.playerX, this.playerY + 1.1, PLAYER_Z, 0x38bdf8, 14);
      return;
    }

    // GameOverRewards.PlayerHit(): 1st hit stumbles with close police chase; 2nd hit triggers PoliceCatch!
    this.hitCount += 1;
    if (this.hitCount === 1) {
      if (typeof obs.lane === 'number') {
        this.lane = this.findOpenEscapeLane(obs.lane);
        this.playerX = THREE.MathUtils.lerp(this.playerX, this.getLaneX(this.lane), 0.45);
      }
      this.invulnTimer = 1.5;
      this.shake = 0.45;
      this.policeAlertTimer = 6.5;
      this.policeZ = Math.min(this.policeZ, 4.1);
      sound.playStumble();
      sound.playWhistle();
      this.spawnBurst(this.playerX, this.playerY + 1.0, PLAYER_Z, 0xfbbf24, 10);
      return;
    }

    // 2nd hit -> dramatic 3D PoliceCatch cutscene (Fall -> Catch -> Scold -> Reward Screen)
    this.mode = 'CAUGHT_CUTSCENE';
    this.gameOverReason = reason;
    this.catchTimer = 0;
    this.catchStage = 'fall';
    this.policeZ = PLAYER_Z + 5.2;
    this.policeX = this.playerX + 0.55;
    this.policeRig.root.visible = false;
    this.shake = 0.65;
    sound.stopMusic();
    sound.playCrash();
    this.spawnBurst(this.playerX, this.playerY + 1.0, PLAYER_Z, 0xf87171, 14);
    this.callbacks.onCaughtSequence?.('fall');
  }

  private updateCatchCutscene(dt: number) {
    this.catchTimer += dt;
    const t = this.catchTimer;
    const activeRig = this.rigs[this.character];

    // Runner stays fallen flat on the track (Fall pose)
    activeRig.root.position.set(this.playerX, Math.max(0, this.groundY), PLAYER_Z);
    activeRig.bodyGroup.scale.set(1, 1, 1);
    activeRig.bodyGroup.position.y = -0.32;
    activeRig.bodyGroup.rotation.x = THREE.MathUtils.lerp(
      activeRig.bodyGroup.rotation.x,
      1.32,
      Math.min(1, dt * 8)
    );
    activeRig.head.rotation.x = -0.35;
    activeRig.legL.rotation.x = -0.25;
    activeRig.legR.rotation.x = 0.2;
    activeRig.armL.rotation.x = -1.1;
    activeRig.armR.rotation.x = 0.8;

    if (t >= 1.0 && this.catchStage === 'fall') {
      this.catchStage = 'catch';
      this.policeRig.root.visible = true;
      sound.playWhistle();
      this.callbacks.onCaughtSequence?.('catch');
    }

    if (t >= 2.35 && this.catchStage === 'catch') {
      this.catchStage = 'scold';
      sound.playWhistle();
      this.callbacks.onCaughtSequence?.('scold');
    }

    // Police animation per stage
    if (this.catchStage === 'catch' || this.catchStage === 'scold') {
      this.policeRig.root.visible = true;
      this.policeZ = THREE.MathUtils.damp(this.policeZ, PLAYER_Z + 1.25, 6, dt);
      this.policeX = THREE.MathUtils.damp(this.policeX, this.playerX + 0.55, 6, dt);
      this.policeRig.root.position.set(this.policeX, Math.max(0, this.groundY), this.policeZ);
      this.policeRig.bodyGroup.scale.set(1, 1, 1);
      this.policeRig.bodyGroup.position.y = Math.abs(Math.sin(t * 9)) * 0.06;

      if (this.catchStage === 'catch') {
        this.policeRig.bodyGroup.rotation.x = -0.28;
        this.policeRig.armL.rotation.x = -1.15;
        this.policeRig.armR.rotation.x = -1.15;
        this.policeRig.legL.rotation.x = Math.sin(t * 12) * 0.45;
        this.policeRig.legR.rotation.x = -Math.sin(t * 12) * 0.45;
      } else {
        // Scolding pose wagging right arm energetically!
        this.policeRig.bodyGroup.rotation.x = -0.08;
        this.policeRig.armL.rotation.x = 0.25;
        this.policeRig.armR.rotation.x = -1.35 + Math.sin(t * 16) * 0.55;
        this.policeRig.head.rotation.y = Math.sin(t * 10) * 0.26;
        this.policeRig.legL.rotation.x = 0.05;
        this.policeRig.legR.rotation.x = -0.05;
      }
    }

    // Smooth cinematic orbit closer to the runner & police officer
    const targetX = this.playerX + 1.9;
    const targetY = 2.75 + Math.max(0, this.groundY);
    const targetZ = PLAYER_Z + 4.9;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetX, 4.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetY, 4.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetZ, 4.5, dt);
    this.camera.lookAt(this.playerX + 0.2, Math.max(0, this.groundY) + 0.85, PLAYER_Z + 0.2);

    if (t >= 3.7) {
      this.policeRig.head.rotation.y = 0;
      this.mode = 'GAME_OVER';
      this.callbacks.onGameOver(this.buildSnapshot());
    }
  }

  private buildSnapshot(): HudSnapshot {
    const list: ActivePowerUpHUD[] = [];
    this.activePowerUps.forEach((v, k) => {
      list.push({ type: k, remaining: v.remaining, duration: v.duration });
    });
    const segLen = 450;
    const biomeIdx = Math.floor((this.distance / segLen) % BIOMES_3D.length);
    return {
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      coins: this.coinsCollected,
      mysteryBoxes: this.mysteryBoxesCollected,
      multiplier: this.activePowerUps.has('multiplier') ? 2 : 1,
      speedKmh: Math.round(this.speed * 2.2),
      combo: this.combo,
      policeAlert: THREE.MathUtils.clamp(1 - (this.policeZ - 4.0) / 3.8, 0, 1),
      hasShield: this.activePowerUps.has('shield'),
      activePowerUps: list,
      gameOverReason: this.gameOverReason,
      newBest: Math.floor(this.score) > this.highScore && this.score > 0,
      biomeName: BIOMES_3D[biomeIdx].name,
    };
  }

  private emitHud() {
    this.callbacks.onHudUpdate(this.buildSnapshot());
  }

  private handleResize = () => {
    const w = Math.max(280, this.container.clientWidth || window.innerWidth);
    const h = Math.max(400, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (this.mode !== 'PLAYING') return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      this.triggerAction('left');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      this.triggerAction('right');
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
      e.preventDefault();
      this.triggerAction('jump');
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      this.triggerAction('slide');
    }
  };

  private handleTouchStart = (e: TouchEvent) => {
    if (this.mode !== 'PLAYING' || e.touches.length === 0) return;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.swipeConsumed = false;
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (this.mode !== 'PLAYING' || this.swipeConsumed || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - this.touchStartX;
    const dy = e.touches[0].clientY - this.touchStartY;
    if (Math.hypot(dx, dy) < 22) return;
    this.swipeConsumed = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.triggerAction(dx > 0 ? 'right' : 'left');
    } else {
      this.triggerAction(dy < 0 ? 'jump' : 'slide');
    }
  };

  private handleTouchEnd = () => {
    this.swipeConsumed = false;
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private handleContextRestored = () => {
    this.handleResize();
  };

  private attachEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    const dom = this.renderer.domElement;
    dom.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    dom.addEventListener('touchmove', this.handleTouchMove, { passive: true });
    dom.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private detachEvents() {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    const dom = this.renderer.domElement;
    dom.removeEventListener('touchstart', this.handleTouchStart);
    dom.removeEventListener('touchmove', this.handleTouchMove);
    dom.removeEventListener('touchend', this.handleTouchEnd);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
  }
}
