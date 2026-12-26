import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { computeScrollCameraPose, stepInteractiveParticle } from '../utils/sceneMath';

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererString = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);
  } catch {
    return true;
  }
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioGridTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.065)';
    ctx.lineWidth = 1.2;
    const divisions = 8;
    const step = size / divisions;
    for (let i = 0; i <= divisions; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.14)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

const _dummy = new THREE.Object3D();
const _tint = new THREE.Color();
const _up = new THREE.Vector3(0, 1, 0);
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _quat = new THREE.Quaternion();

const PALETTE = [0x2563eb, 0x0d9488, 0x38bdf8, 0x475569];

export function CyberScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0xf8fafc, 1);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 90);
    camera.position.set(0, 0.35, 11.2);

    // Balanced daylight studio lighting with crisp royal-blue & deep-teal accents
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const cobaltFill = new THREE.PointLight(0x2563eb, 24, 34, 2);
    cobaltFill.position.set(-6, 2, 4);
    scene.add(cobaltFill);

    const tealRim = new THREE.PointLight(0x0d9488, 22, 34, 2);
    tealRim.position.set(6, -6, 4);
    scene.add(tealRim);

    const lowerAccentLight = new THREE.PointLight(0x38bdf8, 18, 30, 2);
    lowerAccentLight.position.set(-4, -12, 3);
    scene.add(lowerAccentLight);

    // =========================================================================
    // 1. HERO STAGE: Precision Orbital Gyroscope Sculpture
    // =========================================================================
    const reactorGroup = new THREE.Group();
    reactorGroup.position.set(3.6, 1.1, -6.8);
    scene.add(reactorGroup);

    const coreGeo = new THREE.TorusKnotGeometry(0.88, 0.22, 96, 18, 2, 3);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.42,
      roughness: 0.18,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    reactorGroup.add(coreMesh);

    const innerWireGeo = new THREE.IcosahedronGeometry(1.7, 1);
    const innerWireMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const innerWire = new THREE.Mesh(innerWireGeo, innerWireMat);
    reactorGroup.add(innerWire);

    const ringAGeo = new THREE.TorusGeometry(2.35, 0.048, 16, 84);
    const ringAMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      metalness: 0.68,
      roughness: 0.22,
    });
    const ringA = new THREE.Mesh(ringAGeo, ringAMat);
    ringA.rotation.x = Math.PI * 0.34;
    reactorGroup.add(ringA);

    const ringBGeo = new THREE.TorusGeometry(2.98, 0.032, 16, 84);
    const ringBMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.62,
      roughness: 0.26,
    });
    const ringB = new THREE.Mesh(ringBGeo, ringBMat);
    ringB.rotation.y = Math.PI * 0.28;
    ringB.rotation.x = -Math.PI * 0.18;
    reactorGroup.add(ringB);

    const ringCGeo = new THREE.TorusGeometry(3.62, 0.022, 12, 96);
    const ringCMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.36,
    });
    const ringC = new THREE.Mesh(ringCGeo, ringCMat);
    ringC.rotation.x = Math.PI * 0.48;
    ringC.rotation.y = -Math.PI * 0.12;
    reactorGroup.add(ringC);

    const nodeCount = 24;
    const nodeGeo = new THREE.OctahedronGeometry(0.12, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.62,
      roughness: 0.24,
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeRadii: number[] = [];
    const nodeAngles: number[] = [];
    const nodeTilts: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 2.35 + (i % 3) * 0.62;
      const tilt = ((i % 5) - 2) * 0.36;
      nodeAngles.push(angle);
      nodeRadii.push(radius);
      nodeTilts.push(tilt);
      _dummy.position.set(Math.cos(angle) * radius, Math.sin(tilt) * 0.85, Math.sin(angle) * radius);
      const s = 0.72 + (i % 4) * 0.14;
      _dummy.scale.set(s, s, s);
      _dummy.updateMatrix();
      nodeInstances.setMatrixAt(i, _dummy.matrix);
      _tint.setHex(PALETTE[i % PALETTE.length]);
      nodeInstances.setColorAt(i, _tint);
    }
    nodeInstances.instanceMatrix.needsUpdate = true;
    if (nodeInstances.instanceColor) nodeInstances.instanceColor.needsUpdate = true;
    nodeInstances.computeBoundingSphere();
    reactorGroup.add(nodeInstances);

    // Lower-left secondary faceted polyhedron (hero → about transition)
    const accentGroup = new THREE.Group();
    accentGroup.position.set(-7.6, -3.2, -7.2);
    accentGroup.scale.setScalar(0.85);
    scene.add(accentGroup);
    const accentGeo = new THREE.OctahedronGeometry(0.86, 0);
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      metalness: 0.32,
      roughness: 0.26,
      clearcoat: 0.72,
    });
    accentGroup.add(new THREE.Mesh(accentGeo, accentMat));
    const accentFrameGeo = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.18, 0));
    const accentFrameMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.42,
    });
    accentGroup.add(new THREE.LineSegments(accentFrameGeo, accentFrameMat));

    // =========================================================================
    // 2. MID-PAGE STAGE: Distributed Systems Node Lattice + Prism Assembly
    //    (visible across About, Skills, and Projects)
    // =========================================================================
    const latticeGroup = new THREE.Group();
    latticeGroup.position.set(-5.8, -5.8, -7.4);
    scene.add(latticeGroup);

    const latticeCoords: Array<[number, number, number]> = [];
    for (let i = 0; i < 20; i++) {
      const col = (i % 4) - 1.5;
      const row = Math.floor(i / 4) - 2.0;
      const depth = ((i * 7) % 3) - 1;
      latticeCoords.push([col * 1.45, row * 1.15, depth * 1.1]);
    }

    const cubeGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    const cubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.55,
      roughness: 0.24,
      clearcoat: 0.65,
    });
    const latticeCubes = new THREE.InstancedMesh(cubeGeo, cubeMat, latticeCoords.length);
    for (let i = 0; i < latticeCoords.length; i++) {
      const [x, y, z] = latticeCoords[i];
      _dummy.position.set(x, y, z);
      _dummy.rotation.set(i * 0.2, i * 0.35, 0);
      const s = 0.75 + (i % 3) * 0.22;
      _dummy.scale.set(s, s, s);
      _dummy.updateMatrix();
      latticeCubes.setMatrixAt(i, _dummy.matrix);
      _tint.setHex(PALETTE[i % PALETTE.length]);
      latticeCubes.setColorAt(i, _tint);
    }
    latticeCubes.instanceMatrix.needsUpdate = true;
    if (latticeCubes.instanceColor) latticeCubes.instanceColor.needsUpdate = true;
    latticeCubes.computeBoundingSphere();
    latticeGroup.add(latticeCubes);

    // Connect nearby lattice nodes with crisp topology hairlines
    const latticeEdgeVerts: number[] = [];
    for (let i = 0; i < latticeCoords.length; i++) {
      for (let j = i + 1; j < latticeCoords.length; j++) {
        const a = latticeCoords[i];
        const b = latticeCoords[j];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (d < 2.2) {
          latticeEdgeVerts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        }
      }
    }
    const latticeLinesGeo = new THREE.BufferGeometry();
    latticeLinesGeo.setAttribute('position', new THREE.Float32BufferAttribute(latticeEdgeVerts, 3));
    const latticeLinesMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.24,
    });
    latticeGroup.add(new THREE.LineSegments(latticeLinesGeo, latticeLinesMat));

    // Counter-flank nested architectural dodecahedron assembly (right side mid-page)
    const prismGroup = new THREE.Group();
    prismGroup.position.set(6.4, -7.2, -7.6);
    scene.add(prismGroup);

    const prismCoreGeo = new THREE.DodecahedronGeometry(1.15, 0);
    const prismCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a8a,
      metalness: 0.48,
      roughness: 0.28,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.85,
    });
    prismGroup.add(new THREE.Mesh(prismCoreGeo, prismCoreMat));

    const prismShellGeo = new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.82, 0));
    const prismShellMat = new THREE.LineBasicMaterial({
      color: 0x0d9488,
      transparent: true,
      opacity: 0.45,
    });
    prismGroup.add(new THREE.LineSegments(prismShellGeo, prismShellMat));

    const prismRingGeo = new THREE.TorusGeometry(2.35, 0.032, 12, 64);
    const prismRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.66,
      roughness: 0.25,
    });
    const prismRing = new THREE.Mesh(prismRingGeo, prismRingMat);
    prismRing.rotation.x = Math.PI * 0.4;
    prismGroup.add(prismRing);

    // =========================================================================
    // 3. LOWER-PAGE STAGE: AI/Systems Double-Helix + Architectural Wave Terrain
    //    (visible across Projects, Education, Achievements, and Contact)
    // =========================================================================
    const helixGroup = new THREE.Group();
    helixGroup.position.set(5.6, -10.8, -6.8);
    helixGroup.rotation.z = 0.24;
    scene.add(helixGroup);

    const helixSegments = 24;
    const strandAPts: THREE.Vector3[] = [];
    const strandBPts: THREE.Vector3[] = [];
    for (let i = 0; i <= helixSegments; i++) {
      const t = i / helixSegments;
      const y = (t - 0.5) * 8.2;
      const ang = t * Math.PI * 3.4;
      const rad = 1.25;
      strandAPts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
      strandBPts.push(new THREE.Vector3(Math.cos(ang + Math.PI) * rad, y, Math.sin(ang + Math.PI) * rad));
    }

    const strandACurve = new THREE.CatmullRomCurve3(strandAPts);
    const strandBCurve = new THREE.CatmullRomCurve3(strandBPts);
    const tubeAGeo = new THREE.TubeGeometry(strandACurve, 72, 0.068, 10, false);
    const tubeBGeo = new THREE.TubeGeometry(strandBCurve, 72, 0.068, 10, false);
    const tubeAMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.6,
      roughness: 0.22,
    });
    const tubeBMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      metalness: 0.6,
      roughness: 0.22,
    });
    helixGroup.add(new THREE.Mesh(tubeAGeo, tubeAMat));
    helixGroup.add(new THREE.Mesh(tubeBGeo, tubeBMat));

    const rungGeo = new THREE.CylinderGeometry(0.026, 0.026, 1, 8);
    const rungMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.72,
      roughness: 0.34,
    });
    const rungInstances = new THREE.InstancedMesh(rungGeo, rungMat, helixSegments + 1);
    for (let i = 0; i <= helixSegments; i++) {
      _vA.copy(strandAPts[i]);
      _vB.copy(strandBPts[i]);
      const dist = _vA.distanceTo(_vB);
      _dummy.position.copy(_vA).add(_vB).multiplyScalar(0.5);
      _dir.copy(_vB).sub(_vA).normalize();
      _quat.setFromUnitVectors(_up, _dir);
      _dummy.quaternion.copy(_quat);
      _dummy.scale.set(1, dist, 1);
      _dummy.updateMatrix();
      rungInstances.setMatrixAt(i, _dummy.matrix);
    }
    rungInstances.instanceMatrix.needsUpdate = true;
    rungInstances.computeBoundingSphere();
    helixGroup.add(rungInstances);

    // Subtle kinetic blueprint wave mesh rising through lower Education & Contact sections
    const waveGeo = new THREE.PlaneGeometry(38, 18, 30, 14);
    const waveBasePos = Float32Array.from(waveGeo.attributes.position.array);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.42;
    waveMesh.position.set(0, -13.4, -7.2);
    scene.add(waveMesh);

    // Subtle slate drafting floor grid under Hero
    const gridTex = createStudioGridTexture();
    gridTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorGeo = new THREE.PlaneGeometry(72, 72);
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: gridTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -4.2;
    scene.add(floorMesh);

    // =========================================================================
    // 4. INTERACTIVE CONNECTED PARTICLE NETWORK (spans full vertical scroll!)
    // =========================================================================
    const particleCount = isSoftwareGl ? 130 : 170;
    const homePos = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const hx = (Math.random() - 0.5) * 28;
      const hy = Math.random() * 24 - 16; // spans from -16 (Contact) up to +8 (Hero)
      const hz = (Math.random() - 0.5) * 14 - 4.2;
      homePos[i * 3] = hx;
      homePos[i * 3 + 1] = hy;
      homePos[i * 3 + 2] = hz;
      particlePositions[i * 3] = hx;
      particlePositions[i * 3 + 1] = hy;
      particlePositions[i * 3 + 2] = hz;
      phases[i] = Math.random() * Math.PI * 2;
      const c = _tint.setHex(PALETTE[i % PALETTE.length]);
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(particlePositions, 3);
    particleGeo.setAttribute('position', posAttr);
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    const particleTex = createSoftParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.22,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Dynamic hairline connections between nearby particles + cursor proximity links
    const maxSegments = 180;
    const linkPositions = new Float32Array(maxSegments * 2 * 3);
    const linkColors = new Float32Array(maxSegments * 2 * 3);
    const linkGeo = new THREE.BufferGeometry();
    const linkPosAttr = new THREE.BufferAttribute(linkPositions, 3);
    const linkColAttr = new THREE.BufferAttribute(linkColors, 3);
    linkGeo.setAttribute('position', linkPosAttr);
    linkGeo.setAttribute('color', linkColAttr);
    linkGeo.setDrawRange(0, 0);
    const linkMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const particleLinks = new THREE.LineSegments(linkGeo, linkMat);
    particleLinks.frustumCulled = false;
    scene.add(particleLinks);

    const state = {
      pointerX: 0,
      pointerY: 0,
      smoothX: 0,
      smoothY: 0,
      scrollProgress: 0,
      smoothScroll: 0,
      contextLost: false,
    };

    const handlePointerMove = (e: PointerEvent) => {
      state.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      state.pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      state.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      const isNarrow = w < 900;
      reactorGroup.scale.setScalar(isNarrow ? 0.44 : 0.9);
      latticeGroup.scale.setScalar(isNarrow ? 0.56 : 0.92);
      prismGroup.scale.setScalar(isNarrow ? 0.55 : 0.9);
      helixGroup.scale.setScalar(isNarrow ? 0.62 : 0.95);
      if (prefersReducedMotion) renderer.render(scene, camera);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      state.contextLost = true;
    };
    const handleContextRestored = () => {
      state.contextLost = false;
    };

    handleResize();
    handleScroll();
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    let frameId = 0;
    let isDisposed = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 100);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 110);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function updateScene(now: number) {
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) * 0.001;

      const dampFactor = 1 - Math.exp(-3.4 * dt);
      state.smoothX += (state.pointerX - state.smoothX) * dampFactor;
      state.smoothY += (state.pointerY - state.smoothY) * dampFactor;
      state.smoothScroll += (state.scrollProgress - state.smoothScroll) * dampFactor;

      const isNarrow = window.innerWidth < 900;
      const pose = computeScrollCameraPose(
        state.smoothScroll,
        state.smoothX,
        state.smoothY,
        isNarrow
      );

      camera.position.set(pose.camX, pose.camY, pose.camZ);
      camera.lookAt(pose.lookX, pose.lookY, pose.lookZ);

      // 1. Hero Gyroscope
      reactorGroup.position.x = pose.gyroOffsetX + state.smoothX * 0.25;
      reactorGroup.position.y = pose.gyroOffsetY + Math.sin(elapsed * 0.55) * 0.14;
      coreMesh.rotation.y = elapsed * 0.2 + state.smoothScroll * 2.2;
      coreMesh.rotation.x = Math.sin(elapsed * 0.24) * 0.18 + elapsed * 0.08;
      innerWire.rotation.y = -elapsed * 0.16;
      innerWire.rotation.z = elapsed * 0.1;
      ringA.rotation.z = elapsed * 0.24 + state.smoothScroll * 1.4;
      ringB.rotation.z = -elapsed * 0.18;
      ringC.rotation.z = elapsed * 0.11;

      for (let i = 0; i < nodeCount; i++) {
        const a = nodeAngles[i] + elapsed * (0.16 + (i % 3) * 0.04);
        const r = nodeRadii[i];
        const t = nodeTilts[i];
        _dummy.position.set(Math.cos(a) * r, Math.sin(t + elapsed * 0.24) * 0.85, Math.sin(a) * r);
        const s = 0.68 + (i % 4) * 0.12;
        _dummy.scale.set(s, s, s);
        _dummy.rotation.set(a, a * 0.7, 0);
        _dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstances.instanceMatrix.needsUpdate = true;

      // Hero→About polyhedron
      accentGroup.rotation.y = elapsed * 0.16 + state.smoothScroll * 2.4;
      accentGroup.rotation.x = elapsed * 0.11;
      accentGroup.position.y = -3.2 + Math.cos(elapsed * 0.45) * 0.2 - state.smoothScroll * 1.6;

      // 2. Mid-page Distributed Lattice & Prism
      latticeGroup.position.y = pose.latticeY + Math.sin(elapsed * 0.42) * 0.18;
      latticeGroup.rotation.y = elapsed * 0.11 + state.smoothScroll * 1.6 + state.smoothX * 0.16;
      latticeGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.12 + state.smoothY * 0.08;

      prismGroup.position.y = pose.latticeY - 1.4 + Math.cos(elapsed * 0.38) * 0.22;
      prismGroup.rotation.y = -elapsed * 0.14 - state.smoothScroll * 1.9;
      prismGroup.rotation.x = elapsed * 0.09 + state.smoothY * 0.12;
      prismRing.rotation.z = elapsed * 0.32;

      // 3. Lower-page Double Helix & Kinetic Blueprint Wave
      helixGroup.position.y = pose.helixY + Math.sin(elapsed * 0.35) * 0.2;
      helixGroup.rotation.y = elapsed * 0.22 + state.smoothScroll * 3.2;

      waveMesh.position.y = pose.waveY;
      const wAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      const wArr = wAttr.array as Float32Array;
      for (let i = 0; i < wArr.length; i += 3) {
        const bx = waveBasePos[i];
        const by = waveBasePos[i + 1];
        wArr[i + 2] =
          Math.sin(bx * 0.28 + elapsed * 0.9 + state.smoothScroll * 4.0) * 0.52 +
          Math.cos(by * 0.34 + elapsed * 0.72) * 0.42;
      }
      wAttr.needsUpdate = true;

      gridTex.offset.y = (elapsed * 0.03 + state.smoothScroll * 0.7) % 1;

      // 4. Interactive Particle Field + Dynamic Constellation Links
      const cursorWorldX = pose.camX + state.smoothX * 9.5;
      const cursorWorldY = pose.camY - state.smoothY * 5.8;

      for (let i = 0; i < particleCount; i++) {
        const step = stepInteractiveParticle(
          homePos[i * 3],
          homePos[i * 3 + 1],
          homePos[i * 3 + 2],
          phases[i],
          elapsed,
          cursorWorldX,
          cursorWorldY,
          4.2,
          0.95
        );
        particlePositions[i * 3] = step.x;
        particlePositions[i * 3 + 1] = step.y;
        particlePositions[i * 3 + 2] = step.z;
      }
      posAttr.needsUpdate = true;

      let seg = 0;
      const maxDistSq = 3.2 * 3.2;
      const cursorBandY = 9.0;
      for (let i = 0; i < particleCount && seg < maxSegments; i++) {
        const ix = particlePositions[i * 3];
        const iy = particlePositions[i * 3 + 1];
        if (Math.abs(iy - pose.lookY) > cursorBandY) continue;
        const iz = particlePositions[i * 3 + 2];

        for (let j = i + 1; j < particleCount && seg < maxSegments; j++) {
          const jx = particlePositions[j * 3];
          const jy = particlePositions[j * 3 + 1];
          const jz = particlePositions[j * 3 + 2];
          const dx = ix - jx;
          const dy = iy - jy;
          const dz = iz - jz;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < maxDistSq) {
            const base = seg * 6;
            linkPositions[base] = ix;
            linkPositions[base + 1] = iy;
            linkPositions[base + 2] = iz;
            linkPositions[base + 3] = jx;
            linkPositions[base + 4] = jy;
            linkPositions[base + 5] = jz;

            // Highlight links near the cursor with crisp royal blue / teal
            const cDist = Math.hypot((ix + jx) * 0.5 - cursorWorldX, (iy + jy) * 0.5 - cursorWorldY);
            if (cDist < 4.4) {
              _tint.setHex(seg % 2 === 0 ? 0x2563eb : 0x0d9488);
            } else {
              _tint.setHex(0x64748b);
            }
            linkColors[base] = _tint.r;
            linkColors[base + 1] = _tint.g;
            linkColors[base + 2] = _tint.b;
            linkColors[base + 3] = _tint.r;
            linkColors[base + 4] = _tint.g;
            linkColors[base + 5] = _tint.b;
            seg += 1;
          }
        }
      }
      linkGeo.setDrawRange(0, seg * 2);
      linkPosAttr.needsUpdate = true;
      linkColAttr.needsUpdate = true;
    }

    if (prefersReducedMotion) {
      updateScene(performance.now());
      renderer.render(scene, camera);
    } else {
      const tick = () => {
        if (isDisposed) return;
        if (!state.contextLost) {
          updateScene(performance.now());
          renderer.render(scene, camera);
        }
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      };
      tick();
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      envTarget.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      innerWireGeo.dispose();
      innerWireMat.dispose();
      ringAGeo.dispose();
      ringAMat.dispose();
      ringBGeo.dispose();
      ringBMat.dispose();
      ringCGeo.dispose();
      ringCMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
      accentFrameGeo.dispose();
      accentFrameMat.dispose();
      cubeGeo.dispose();
      cubeMat.dispose();
      latticeLinesGeo.dispose();
      latticeLinesMat.dispose();
      prismCoreGeo.dispose();
      prismCoreMat.dispose();
      prismShellGeo.dispose();
      prismShellMat.dispose();
      prismRingGeo.dispose();
      prismRingMat.dispose();
      tubeAGeo.dispose();
      tubeBGeo.dispose();
      tubeAMat.dispose();
      tubeBMat.dispose();
      rungGeo.dispose();
      rungMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      gridTex.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTex.dispose();
      linkGeo.dispose();
      linkMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      data-testid="cyber-scene-backdrop"
      aria-hidden="true"
    >
      <div ref={mountRef} className={`h-full w-full ${webglFallback ? 'hidden' : 'block'}`} />
      {webglFallback && (
        <div
          className="h-full w-full"
          style={{
            background:
              'radial-gradient(circle at 78% 22%, rgba(37, 99, 235, 0.14), transparent 44%), radial-gradient(circle at 18% 76%, rgba(13, 148, 136, 0.1), transparent 48%), #f8fafc',
          }}
        />
      )}
      {/* Balanced light readability veil keeping 3D geometry clearly visible across every section */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 46% 42%, rgba(248, 250, 252, 0.44) 0%, rgba(248, 250, 252, 0.34) 60%, rgba(241, 245, 249, 0.56) 100%)',
        }}
      />
    </div>
  );
}
