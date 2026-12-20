import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type DotMotionMode = 'flow' | 'swirl' | 'form';

export interface Entry3DSceneOptions {
  container: HTMLElement;
  reducedMotion?: boolean;
  onModeChange?: (mode: DotMotionMode) => void;
  onWebglError?: () => void;
}

export interface Entry3DController {
  setMode: (mode: DotMotionMode) => void;
  setPaused: (paused: boolean) => void;
  triggerBurst: () => void;
  replayEntry: () => void;
  dispose: () => void;
}

// Pre-allocated math helpers outside the animation loop (zero per-frame GC)
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _pointerTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface TextLayerResult {
  group: THREE.Group;
  samplePoints: Float32Array;
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}

function createTextSlabTexture(
  line: string,
  colorHex: string,
  width: number,
  height: number,
  fontSize: number,
  isFront: boolean,
  isMetallicGradient: boolean,
  letterSpacing: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif`;

  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = letterSpacing;
  }

  if (isFront && isMetallicGradient) {
    const grad = ctx.createLinearGradient(0, height * 0.16, width, height * 0.84);
    grad.addColorStop(0.0, '#fffbeb');
    grad.addColorStop(0.24, '#fde047');
    grad.addColorStop(0.48, '#f59e0b');
    grad.addColorStop(0.72, '#fef08a');
    grad.addColorStop(1.0, '#fbbf24');
    ctx.fillStyle = grad;
  } else if (isFront) {
    const grad = ctx.createLinearGradient(0, height * 0.18, 0, height * 0.82);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.5, '#f4f4f5');
    grad.addColorStop(1.0, '#d4d4d8');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = colorHex;
  }

  // Slight bold stroke on every slice to thicken letterform weight dramatically
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  if (isFront) {
    ctx.shadowColor = isMetallicGradient ? 'rgba(245, 158, 11, 0.55)' : 'rgba(255, 255, 255, 0.34)';
    ctx.shadowBlur = 28;
    ctx.strokeStyle = isMetallicGradient ? '#f59e0b' : '#ffffff';
    ctx.lineWidth = Math.max(6, fontSize * 0.036);
    ctx.strokeText(line, width / 2, height / 2);
    ctx.fillText(line, width / 2, height / 2);

    // Crisp inner highlight bevel rim
    ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(2.5, fontSize * 0.014);
    ctx.strokeStyle = isMetallicGradient ? 'rgba(255, 253, 240, 0.85)' : 'rgba(255, 255, 255, 0.78)';
    ctx.strokeText(line, width / 2, height / 2);
  } else {
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = Math.max(6, fontSize * 0.038);
    ctx.strokeText(line, width / 2, height / 2);
    ctx.fillText(line, width / 2, height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function sampleTextPoints(
  lines: { text: string; yOffset: number; fontSize: number; worldWidth: number; letterSpacing: string }[],
  maxPoints: number
): Float32Array {
  const collected: number[] = [];
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const perLineBudget = Math.floor(maxPoints / lines.length);

  for (const item of lines) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${item.fontSize}px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif`;
    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = item.letterSpacing;
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(item.text, canvas.width / 2, canvas.height / 2);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const candidates: number[] = [];
    const stepX = 4;
    const stepY = 4;
    const worldHeight = item.worldWidth * (canvas.height / canvas.width);

    for (let y = 0; y < canvas.height; y += stepY) {
      for (let x = 0; x < canvas.width; x += stepX) {
        const alpha = imgData[(y * canvas.width + x) * 4 + 3];
        if (alpha > 150) {
          const wx = ((x / canvas.width) - 0.5) * item.worldWidth;
          const wy = (0.5 - (y / canvas.height)) * worldHeight + item.yOffset;
          const wz = (Math.random() - 0.5) * 0.42;
          candidates.push(wx, wy, wz);
        }
      }
    }

    const totalCandidates = candidates.length / 3;
    const stride = Math.max(1, Math.floor(totalCandidates / perLineBudget));
    for (let i = 0; i < totalCandidates && collected.length / 3 < maxPoints; i += stride) {
      // slight jitter so the dot silhouette feels organic & alive
      const idx = i * 3;
      collected.push(
        candidates[idx] + (Math.random() - 0.5) * 0.04,
        candidates[idx + 1] + (Math.random() - 0.5) * 0.04,
        candidates[idx + 2]
      );
    }
  }

  // Pad if needed
  while (collected.length / 3 < maxPoints) {
    const pick = Math.floor(Math.random() * Math.max(1, collected.length / 3)) * 3;
    collected.push(
      (collected[pick] || 0) + (Math.random() - 0.5) * 0.15,
      (collected[pick + 1] || 0) + (Math.random() - 0.5) * 0.15,
      (collected[pick + 2] || 0) + (Math.random() - 0.5) * 0.25
    );
  }

  return new Float32Array(collected.slice(0, maxPoints * 3));
}

function buildFloatingWordGroup(
  text: string,
  width: number,
  height: number,
  fontSize: number,
  isGold: boolean,
  depthSlices: number,
  sliceGap: number,
  maxAnisotropy: number,
  letterSpacing: string
): Omit<TextLayerResult, 'samplePoints'> {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const frontTex = createTextSlabTexture(text, '#ffffff', 2048, 512, fontSize, true, isGold, letterSpacing);
  frontTex.anisotropy = maxAnisotropy;
  const sideColor = isGold ? '#78350f' : '#27272a';
  const sideMidColor = isGold ? '#b45309' : '#3f3f46';
  const sideTexDark = createTextSlabTexture(text, sideColor, 2048, 512, fontSize, false, false, letterSpacing);
  const sideTexMid = createTextSlabTexture(text, sideMidColor, 2048, 512, fontSize, false, false, letterSpacing);
  sideTexDark.anisotropy = maxAnisotropy;
  sideTexMid.anisotropy = maxAnisotropy;
  textures.push(frontTex, sideTexDark, sideTexMid);

  const planeGeo = new THREE.PlaneGeometry(width, height);
  geometries.push(planeGeo);

  // Stacked extruded 3D slices from back to front
  for (let i = 0; i < depthSlices; i++) {
    const t = i / (depthSlices - 1); // 0 = back, 1 = front
    const isFront = i === depthSlices - 1;
    const z = (t - 0.5) * depthSlices * sliceGap;

    const mat = new THREE.MeshStandardMaterial({
      map: isFront ? frontTex : t > 0.55 ? sideTexMid : sideTexDark,
      transparent: true,
      alphaTest: 0.04,
      depthWrite: isFront,
      metalness: isFront ? (isGold ? 0.55 : 0.28) : 0.88,
      roughness: isFront ? (isGold ? 0.2 : 0.24) : 0.46,
      emissive: new THREE.Color(isFront ? (isGold ? '#f59e0b' : '#a1a1aa') : (isGold ? '#92400e' : '#27272a')),
      emissiveIntensity: isFront ? (isGold ? 0.62 : 0.34) : 0.22,
      emissiveMap: isFront ? frontTex : sideTexDark,
      side: THREE.DoubleSide,
    });
    materials.push(mat);

    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.position.z = z;
    mesh.renderOrder = 2 + i;
    group.add(mesh);
  }

  return { group, textures, geometries, materials };
}

function buildCinemaApertureRig(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): THREE.Group {
  const rig = new THREE.Group();

  const outerRingMat = new THREE.MeshStandardMaterial({
    color: '#18181b',
    metalness: 0.9,
    roughness: 0.28,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: '#eab308',
    metalness: 0.95,
    roughness: 0.18,
    emissive: '#78350f',
    emissiveIntensity: 0.18,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: '#52525b',
    metalness: 0.88,
    roughness: 0.36,
  });
  materials.push(outerRingMat, goldAccentMat, titaniumMat);

  // Outer machined chassis ring
  const outerTorus = new THREE.TorusGeometry(6.8, 0.06, 16, 128);
  const innerTorus = new THREE.TorusGeometry(5.55, 0.025, 12, 128);
  const goldArc = new THREE.TorusGeometry(6.18, 0.032, 12, 80, Math.PI * 0.42);
  const tickGeo = new THREE.BoxGeometry(0.035, 0.22, 0.06);
  const finGeo = new THREE.BoxGeometry(0.55, 0.06, 0.12);
  geometries.push(outerTorus, innerTorus, goldArc, tickGeo, finGeo);

  const ringMesh = new THREE.Mesh(outerTorus, outerRingMat);
  rig.add(ringMesh);

  const innerRingMesh = new THREE.Mesh(innerTorus, titaniumMat);
  innerRingMesh.position.z = 0.25;
  rig.add(innerRingMesh);

  // Two opposing brushed-gold aperture arcs
  const arcA = new THREE.Mesh(goldArc, goldAccentMat);
  arcA.rotation.z = Math.PI * 0.18;
  arcA.position.z = 0.18;
  rig.add(arcA);

  const arcB = new THREE.Mesh(goldArc, goldAccentMat);
  arcB.rotation.z = Math.PI * 1.18;
  arcB.position.z = 0.18;
  rig.add(arcB);

  // 4 cardinal camera-barrel brackets
  const bracketsGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const fin = new THREE.Mesh(finGeo, goldAccentMat);
    fin.position.set(Math.cos(angle) * 6.8, Math.sin(angle) * 6.8, 0.05);
    fin.rotation.z = angle;
    bracketsGroup.add(fin);
  }
  rig.add(bracketsGroup);

  // 48 instanced precision focus-ring ticks
  const tickCount = 48;
  const ticks = new THREE.InstancedMesh(tickGeo, titaniumMat, tickCount);
  for (let i = 0; i < tickCount; i++) {
    const angle = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const r = isMajor ? 5.95 : 5.88;
    _dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.2);
    _dummy.rotation.set(0, 0, angle + Math.PI / 2);
    _dummy.scale.set(isMajor ? 1.5 : 0.85, isMajor ? 1.45 : 0.72, 1);
    _dummy.updateMatrix();
    ticks.setMatrixAt(i, _dummy.matrix);
    _tempColor.set(isMajor ? '#facc15' : '#52525b');
    ticks.setColorAt(i, _tempColor);
  }
  ticks.instanceMatrix.needsUpdate = true;
  if (ticks.instanceColor) ticks.instanceColor.needsUpdate = true;
  ticks.computeBoundingSphere();
  rig.add(ticks);

  rig.position.set(0, 0.15, -3.6);
  return rig;
}

export function createEntry3DScene(options: Entry3DSceneOptions): Entry3DController {
  const { container, reducedMotion = false, onWebglError } = options;
  const isSoftwareGl = detectSoftwareWebGL();

  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || 680;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    onWebglError?.();
    return {
      setMode: () => {},
      setPaused: () => {},
      triggerBurst: () => {},
      replayEntry: () => {},
      dispose: () => {},
    };
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.setClearColor(0x09090b, 1);
  renderer.shadowMap.enabled = false;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#09090b');
  scene.fog = new THREE.FogExp2('#09090b', 0.022);

  // Studio environment reflections (PMREM + RoomEnvironment) on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const getResponsiveCameraZ = (w: number, h: number) => {
    const aspect = Math.max(0.45, w / Math.max(1, h));
    // Ensure the ~9.6-unit hero phrase fits with generous side margins on portrait & desktop
    const halfFovTan = Math.tan(THREE.MathUtils.degToRad(22));
    const neededForWidth = 10.6 / (2 * halfFovTan * aspect);
    return Math.max(11.4, Math.min(24, neededForWidth));
  };

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
  camera.position.set(0, 0.25, getResponsiveCameraZ(width, height));

  // Warm / cool studio 3-point lighting rig
  const hemiLight = new THREE.HemisphereLight('#c4d3ff', '#1c150e', 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff1d6', 2.4);
  keyLight.position.set(6, 7, 9);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#f59e0b', 1.65);
  rimLight.position.set(-7, 2.5, -5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight('#93c5fd', 0.7);
  fillLight.position.set(-5, -4, 6);
  scene.add(fillLight);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [envTex];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // 1. Composite cinema aperture ring behind the text
  const apertureRig = buildCinemaApertureRig(disposableGeos, disposableMats);
  scene.add(apertureRig);

  // Subtle counter-rotating outer ring
  const backRingGeo = new THREE.TorusGeometry(8.6, 0.018, 8, 128);
  const backRingMat = new THREE.MeshStandardMaterial({
    color: '#3f3f46',
    metalness: 0.9,
    roughness: 0.4,
    transparent: true,
    opacity: 0.48,
  });
  disposableGeos.push(backRingGeo);
  disposableMats.push(backRingMat);
  const backRing = new THREE.Mesh(backRingGeo, backRingMat);
  backRing.position.set(0, 0.15, -5.8);
  backRing.rotation.x = 0.28;
  scene.add(backRing);

  // Soft warm golden studio backdrop glow so bold 3D typography pops cleanly
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 512;
  glowCanvas.height = 512;
  const gCtx = glowCanvas.getContext('2d')!;
  const glowGrad = gCtx.createRadialGradient(256, 256, 12, 256, 256, 256);
  glowGrad.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
  glowGrad.addColorStop(0.45, 'rgba(217, 119, 6, 0.08)');
  glowGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
  gCtx.fillStyle = glowGrad;
  gCtx.fillRect(0, 0, 512, 512);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  disposableTextures.push(glowTex);

  const glowPlaneGeo = new THREE.PlaneGeometry(18, 11);
  const glowPlaneMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposableGeos.push(glowPlaneGeo);
  disposableMats.push(glowPlaneMat);
  const glowPlane = new THREE.Mesh(glowPlaneGeo, glowPlaneMat);
  glowPlane.position.set(0, 0.2, -2.2);
  scene.add(glowPlane);

  // 2. Bold Sculptural Floating 3D Text: "YOUR MEMORIES" + "IN MINUTES"
  const heroTextRoot = new THREE.Group();
  scene.add(heroTextRoot);

  const line1 = buildFloatingWordGroup(
    'YOUR MEMORIES',
    11.4,
    2.85,
    186,
    true,
    18,
    0.048,
    maxAniso,
    '8px'
  );
  line1.group.position.set(0, 1.18, 0.25);
  heroTextRoot.add(line1.group);
  disposableGeos.push(...line1.geometries);
  disposableMats.push(...line1.materials);
  disposableTextures.push(...line1.textures);

  const line2 = buildFloatingWordGroup(
    'IN MINUTES',
    9.1,
    2.28,
    196,
    false,
    14,
    0.044,
    maxAniso,
    '14px'
  );
  line2.group.position.set(0, -0.82, 0.65);
  heroTextRoot.add(line2.group);
  disposableGeos.push(...line2.geometries);
  disposableMats.push(...line2.materials);
  disposableTextures.push(...line2.textures);

  // Subtle floating 3D amber divider bar beneath headline
  const dividerGeo = new THREE.BoxGeometry(3.4, 0.055, 0.12);
  const dividerMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    metalness: 0.95,
    roughness: 0.12,
    emissive: '#f59e0b',
    emissiveIntensity: 1.05,
  });
  disposableGeos.push(dividerGeo);
  disposableMats.push(dividerMat);
  const dividerMesh = new THREE.Mesh(dividerGeo, dividerMat);
  dividerMesh.position.set(0, -1.92, 0.65);
  heroTextRoot.add(dividerMesh);

  // 3. Minimal Moving 3D Dots Field (refined small count for clean luxury look)
  const DOT_COUNT = 160;
  const positions = new Float32Array(DOT_COUNT * 3);
  const basePositions = new Float32Array(DOT_COUNT * 3);
  const velocities = new Float32Array(DOT_COUNT * 3);
  const dotSizes = new Float32Array(DOT_COUNT);
  const dotPhases = new Float32Array(DOT_COUNT);
  const dotColors = new Float32Array(DOT_COUNT * 3);

  const formTargets = sampleTextPoints(
    [
      { text: 'YOUR MEMORIES', yOffset: 1.18, fontSize: 93, worldWidth: 11.4, letterSpacing: '4px' },
      { text: 'IN MINUTES', yOffset: -0.82, fontSize: 98, worldWidth: 9.1, letterSpacing: '7px' },
    ],
    DOT_COUNT
  );

  const palette = [
    new THREE.Color('#fde68a'), // champagne gold
    new THREE.Color('#fbbf24'), // warm amber
    new THREE.Color('#f59e0b'), // deep amber
    new THREE.Color('#ffffff'), // crisp highlight white
    new THREE.Color('#cbd5e1'), // cool platinum
    new THREE.Color('#fef3c7'), // soft ivory
  ];

  for (let i = 0; i < DOT_COUNT; i++) {
    const i3 = i * 3;
    // Stratified spherical/cylindrical cinema cloud for dramatic parallax depth
    const radius = 2.5 + Math.pow(Math.random(), 0.72) * 16.5;
    const theta = Math.random() * Math.PI * 2;
    const ySpread = (Math.random() - 0.5) * 14.5;
    const x = Math.cos(theta) * radius;
    const y = ySpread;
    const z = Math.sin(theta) * radius * 0.75 - 1.5;

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    basePositions[i3] = x;
    basePositions[i3 + 1] = y;
    basePositions[i3 + 2] = z;

    velocities[i3] = 0;
    velocities[i3 + 1] = 0;
    velocities[i3 + 2] = 0;

    dotSizes[i] = 1.6 + Math.pow(Math.random(), 2.2) * 7.8;
    dotPhases[i] = Math.random() * Math.PI * 2;

    const c = palette[Math.floor(Math.random() * palette.length)];
    // Weight warm gold tones more prominently near foreground
    const brightness = 0.75 + Math.random() * 0.45;
    dotColors[i3] = Math.min(1, c.r * brightness);
    dotColors[i3 + 1] = Math.min(1, c.g * brightness);
    dotColors[i3 + 2] = Math.min(1, c.b * brightness);
  }

  const dotsGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  dotsGeo.setAttribute('position', posAttr);
  dotsGeo.setAttribute('aSize', new THREE.BufferAttribute(dotSizes, 1));
  dotsGeo.setAttribute('aPhase', new THREE.BufferAttribute(dotPhases, 1));
  dotsGeo.setAttribute('aColor', new THREE.BufferAttribute(dotColors, 3));
  disposableGeos.push(dotsGeo);

  const dotsMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uBurstGlow: { value: 0 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uBurstGlow;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(1.0, -mvPosition.z);

        float twinkle = 0.72 + 0.28 * sin(uTime * 1.9 + aPhase);
        float pointSize = aSize * (28.0 / dist) * uPixelRatio * (0.9 + 0.18 * twinkle + uBurstGlow * 0.35);
        gl_PointSize = clamp(pointSize, 1.2, 42.0);
        gl_Position = projectionMatrix * mvPosition;

        vColor = aColor * (0.92 + 0.25 * uBurstGlow);
        float depthFade = smoothstep(32.0, 4.5, dist);
        float nearFade = smoothstep(0.8, 3.2, dist);
        vAlpha = depthFade * nearFade * (0.58 + 0.38 * twinkle);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float r = length(uv);
        if (r > 0.5) discard;

        // Crisp luminous core + soft bokeh halo
        float core = smoothstep(0.18, 0.0, r);
        float halo = smoothstep(0.5, 0.06, r) * 0.65;
        float alpha = (core + halo) * vAlpha;

        gl_FragColor = vec4(vColor + vec3(core * 0.22), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposableMats.push(dotsMat);

  const dotsPoints = new THREE.Points(dotsGeo, dotsMat);
  dotsPoints.frustumCulled = false;
  scene.add(dotsPoints);

  // 4. Minimal Orbiting 3D Metallic Micro-Dots (InstancedMesh catching real RoomEnvironment reflections)
  const ORB_COUNT = 18;
  const orbGeo = new THREE.SphereGeometry(0.095, 16, 16);
  const orbMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    metalness: 0.94,
    roughness: 0.14,
  });
  disposableGeos.push(orbGeo);
  disposableMats.push(orbMat);

  const orbMesh = new THREE.InstancedMesh(orbGeo, orbMat, ORB_COUNT);
  orbMesh.frustumCulled = false;
  const orbSeeds: { r: number; speed: number; yAmp: number; phase: number; scale: number; tilt: number }[] = [];

  for (let i = 0; i < ORB_COUNT; i++) {
    const isGold = i % 3 !== 0;
    orbSeeds.push({
      r: 3.8 + Math.random() * 6.8,
      speed: (0.14 + Math.random() * 0.26) * (i % 2 === 0 ? 1 : -1),
      yAmp: 0.8 + Math.random() * 3.1,
      phase: Math.random() * Math.PI * 2,
      scale: 0.45 + Math.random() * 1.15,
      tilt: (Math.random() - 0.5) * 0.6,
    });
    _tempColor.set(isGold ? (i % 2 === 0 ? '#fbbf24' : '#fde68a') : '#e4e4e7');
    orbMesh.setColorAt(i, _tempColor);
  }
  if (orbMesh.instanceColor) orbMesh.instanceColor.needsUpdate = true;
  orbMesh.computeBoundingSphere();
  scene.add(orbMesh);

  // Runtime state
  let currentMode: DotMotionMode = 'flow';
  let isPaused = reducedMotion;
  let elapsed = 0;
  let entryProgress = reducedMotion ? 1 : 0; // smooth dramatic 3D entry fly-in
  let burstEnergy = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let frameId = 0;
  let lastTimestamp = performance.now();
  let disposed = false;

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointerX = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = -(((clientY - rect.top) / rect.height) * 2 - 1);
    pointerActive = true;
  };

  const handlePointerMove = (e: PointerEvent) => {
    updatePointer(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    pointerActive = false;
  };

  const triggerBurst = () => {
    burstEnergy = 1.0;
    for (let i = 0; i < DOT_COUNT; i++) {
      const i3 = i * 3;
      const px = positions[i3];
      const py = positions[i3 + 1];
      const pz = positions[i3 + 2];
      const len = Math.sqrt(px * px + py * py + pz * pz) || 1;
      const impulse = (0.14 + Math.random() * 0.28) * (1.2 / Math.max(0.7, len * 0.14));
      velocities[i3] += (px / len) * impulse;
      velocities[i3 + 1] += (py / len) * impulse;
      velocities[i3 + 2] += (pz / len) * impulse * 0.7;
    }
  };

  const handleCanvasClick = (e: MouseEvent) => {
    updatePointer(e.clientX, e.clientY);
    triggerBurst();
  };

  const handleResize = () => {
    if (disposed) return;
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || 680;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    dotsMat.uniforms.uPixelRatio.value = pr;
  };

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };

  const handleContextRestored = () => {
    if (!disposed) {
      lastTimestamp = performance.now();
      scheduleNext();
    }
  };

  container.addEventListener('pointermove', handlePointerMove, { passive: true });
  container.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('click', handleCanvasClick);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  window.addEventListener('resize', handleResize);

  // Frame scheduling respecting software WebGL rule (`afterDraw`)
  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function scheduleNext() {
    if (disposed) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const rawDelta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
    lastTimestamp = now;

    if (!isPaused) {
      elapsed += rawDelta;
    }

    // Smooth entry zoom & reveal
    if (entryProgress < 1) {
      entryProgress = Math.min(1, entryProgress + rawDelta * 0.58);
    }
    const easeOut = 1 - Math.pow(1 - entryProgress, 3);

    // Smoothly damp pointer
    smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerActive ? pointerX : 0, 3.8, rawDelta);
    smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerActive ? pointerY : 0, 3.8, rawDelta);
    burstEnergy = THREE.MathUtils.damp(burstEnergy, 0, 2.4, rawDelta);

    // Camera subtle breathing + responsive pointer parallax
    const responsiveZ = getResponsiveCameraZ(width, height);
    const targetCamX = smoothPointerX * 1.45 + Math.sin(elapsed * 0.28) * 0.35;
    const targetCamY = 0.25 + smoothPointerY * 0.85 + Math.cos(elapsed * 0.22) * 0.18;
    const targetCamZ = responsiveZ + (1 - easeOut) * 7.5;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.0, rawDelta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.0, rawDelta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 2.6, rawDelta);
    camera.lookAt(0, 0.15, 0);

    // Floating 3D headline choreography
    line1.group.position.y = 1.18 + Math.sin(elapsed * 1.05) * 0.12 + (1 - easeOut) * 0.8;
    line1.group.position.z = 0.25 + Math.cos(elapsed * 0.78) * 0.16 - (1 - easeOut) * 5.0;
    line1.group.rotation.x = THREE.MathUtils.damp(line1.group.rotation.x, -smoothPointerY * 0.14 + Math.sin(elapsed * 0.65) * 0.025, 4.0, rawDelta);
    line1.group.rotation.y = THREE.MathUtils.damp(line1.group.rotation.y, smoothPointerX * 0.22 + Math.cos(elapsed * 0.5) * 0.04, 4.0, rawDelta);

    line2.group.position.y = -0.82 + Math.sin(elapsed * 1.05 + 1.2) * 0.1 - (1 - easeOut) * 0.65;
    line2.group.position.z = 0.65 + Math.sin(elapsed * 0.82 + 0.6) * 0.2 - (1 - easeOut) * 4.2;
    line2.group.rotation.x = THREE.MathUtils.damp(line2.group.rotation.x, -smoothPointerY * 0.17 + Math.cos(elapsed * 0.62) * 0.03, 4.0, rawDelta);
    line2.group.rotation.y = THREE.MathUtils.damp(line2.group.rotation.y, smoothPointerX * 0.26 + Math.sin(elapsed * 0.48) * 0.045, 4.0, rawDelta);

    dividerMesh.scale.x = 0.2 + 0.8 * easeOut;
    dividerMesh.position.y = -1.92 + Math.sin(elapsed * 1.05 + 2.0) * 0.05;

    // Gentle cinema aperture ring rotation
    apertureRig.rotation.z = elapsed * 0.12;
    apertureRig.rotation.y = smoothPointerX * 0.16;
    apertureRig.rotation.x = -smoothPointerY * 0.12;
    backRing.rotation.z = -elapsed * 0.07;
    backRing.rotation.x = 0.28 + Math.sin(elapsed * 0.35) * 0.08;

    // Update moving dots positions in 3D space
    _pointerTarget.set(smoothPointerX * 7.2, smoothPointerY * 4.2, 0.8);
    const springStrength = currentMode === 'form' ? 4.2 : 1.75;
    const damping = Math.exp(-3.6 * rawDelta);

    for (let i = 0; i < DOT_COUNT; i++) {
      const i3 = i * 3;
      const phase = dotPhases[i];
      let px = positions[i3];
      let py = positions[i3 + 1];
      let pz = positions[i3 + 2];

      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];

      let tx: number;
      let ty: number;
      let tz: number;

      if (currentMode === 'form') {
        // Dots smoothly glide into the floating silhouette of "YOUR MEMORIES / IN MINUTES"
        tx = formTargets[i3] + Math.sin(elapsed * 1.6 + phase) * 0.08;
        ty = formTargets[i3 + 1] + Math.cos(elapsed * 1.4 + phase) * 0.08 + Math.sin(elapsed * 1.15) * 0.12;
        tz = formTargets[i3 + 2] + 0.82 + Math.sin(elapsed * 1.2 + phase) * 0.18;
      } else if (currentMode === 'swirl') {
        const bx = basePositions[i3];
        const by = basePositions[i3 + 1];
        const bz = basePositions[i3 + 2];
        const angle = Math.atan2(bz, bx) + elapsed * (0.35 + (i % 5) * 0.06);
        const rad = Math.sqrt(bx * bx + bz * bz) * (0.78 + 0.14 * Math.sin(elapsed * 0.9 + phase));
        tx = Math.cos(angle) * rad;
        ty = by * 0.88 + Math.sin(elapsed * 1.2 + rad * 0.4 + phase) * 0.95;
        tz = Math.sin(angle) * rad * 0.72 - 0.8;
      } else {
        // Ambient drifting flow field
        const bx = basePositions[i3];
        const by = basePositions[i3 + 1];
        const bz = basePositions[i3 + 2];
        const driftAngle = elapsed * 0.14 + phase * 0.15;
        const cosA = Math.cos(driftAngle * 0.35);
        const sinA = Math.sin(driftAngle * 0.35);
        tx = bx * cosA - bz * sinA + Math.sin(elapsed * 0.72 + by * 0.25 + phase) * 0.65;
        ty = by + Math.cos(elapsed * 0.68 + bx * 0.2 + phase) * 0.68;
        tz = bx * sinA + bz * cosA + Math.sin(elapsed * 0.55 + phase) * 0.7;
      }

      if (!isPaused) {
        vx += (tx - px) * springStrength * rawDelta;
        vy += (ty - py) * springStrength * rawDelta;
        vz += (tz - pz) * springStrength * rawDelta;

        // Interactive pointer magnetic repulsion
        if (pointerActive) {
          const dx = px - _pointerTarget.x;
          const dy = py - _pointerTarget.y;
          const dz = pz - _pointerTarget.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          const radius = 3.2;
          if (distSq < radius * radius && distSq > 0.001) {
            const d = Math.sqrt(distSq);
            const push = ((radius - d) / radius) * 9.5 * rawDelta;
            vx += (dx / d) * push;
            vy += (dy / d) * push;
            vz += (dz / d) * push * 0.45;
          }
        }

        vx *= damping;
        vy *= damping;
        vz *= damping;

        px += vx;
        py += vy;
        pz += vz;

        positions[i3] = px;
        positions[i3 + 1] = py;
        positions[i3 + 2] = pz;

        velocities[i3] = vx;
        velocities[i3 + 1] = vy;
        velocities[i3 + 2] = vz;
      }
    }
    posAttr.needsUpdate = true;

    dotsMat.uniforms.uTime.value = elapsed;
    dotsMat.uniforms.uBurstGlow.value = burstEnergy;

    // Update orbiting metallic micro-spheres
    for (let i = 0; i < ORB_COUNT; i++) {
      const s = orbSeeds[i];
      const ang = elapsed * s.speed + s.phase;
      const x = Math.cos(ang) * s.r;
      const z = Math.sin(ang) * s.r * 0.72 - 0.6;
      const y = Math.sin(ang * 1.4 + s.phase) * s.yAmp + Math.cos(elapsed * 0.8 + s.phase) * 0.35;
      _dummy.position.set(x, y, z);
      const pulseScale = s.scale * (0.9 + 0.14 * Math.sin(elapsed * 1.8 + s.phase) + burstEnergy * 0.35);
      _dummy.scale.setScalar(pulseScale);
      _dummy.rotation.set(elapsed * 0.4, elapsed * 0.3, s.tilt);
      _dummy.updateMatrix();
      orbMesh.setMatrixAt(i, _dummy.matrix);
    }
    orbMesh.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
    scheduleNext();
  }

  // Pre-warm shaders on GPU devices only
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Render initial frame and start continuous loop
  lastTimestamp = performance.now();
  tick();

  return {
    setMode(mode: DotMotionMode) {
      currentMode = mode;
      options.onModeChange?.(mode);
    },
    setPaused(paused: boolean) {
      isPaused = paused;
    },
    triggerBurst,
    replayEntry() {
      entryProgress = 0;
      triggerBurst();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', handleResize);

      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    },
  };
}
