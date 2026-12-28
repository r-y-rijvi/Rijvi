import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, Layers, Pause, Play, RotateCcw, Zap } from 'lucide-react';

type LfrCameraMode = 'hero' | 'chase' | 'sensors' | 'power' | 'top';

function makePcbTexture(base: string, trace: string, cols: number, rows: number, withPads = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle fiberglass weave
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 1024; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Perforated copper/silver pads
  const stepX = 1024 / cols;
  const stepY = 1024 / rows;
  if (withPads) {
    for (let r = 1; r < rows; r++) {
      for (let c = 1; c < cols; c++) {
        const x = c * stepX;
        const y = r * stepY;
        ctx.fillStyle = trace;
        ctx.beginPath();
        ctx.arc(x, y, Math.min(stepX, stepY) * 0.27, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0d0d0d';
        ctx.beginPath();
        ctx.arc(x, y, Math.min(stepX, stepY) * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.strokeStyle = trace;
    ctx.lineWidth = 4;
    for (let i = 0; i < 28; i++) {
      const y = (i / 28) * 1024;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(300 + (i % 5) * 90, y);
      ctx.lineTo(340 + (i % 5) * 90, y + 36);
      ctx.lineTo(1024, y + 36);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeWheelTreadTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const mapC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  mapC.width = bumpC.width = 512;
  mapC.height = bumpC.height = 512;
  const m = mapC.getContext('2d')!;
  const b = bumpC.getContext('2d')!;

  m.fillStyle = '#d9b51c';
  m.fillRect(0, 0, 512, 512);
  b.fillStyle = '#303030';
  b.fillRect(0, 0, 512, 512);

  // Dimpled grip pattern matching user's real yellow wheels
  const rows = 14;
  const cols = 18;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ((c + (r % 2) * 0.5) / cols) * 512;
      const y = (r / rows) * 512 + 16;
      m.fillStyle = '#8b7518';
      m.beginPath();
      m.arc(x, y, 8.5, 0, Math.PI * 2);
      m.fill();
      m.fillStyle = '#efd243';
      m.beginPath();
      m.arc(x - 1.5, y - 1.5, 6.2, 0, Math.PI * 2);
      m.fill();

      b.fillStyle = '#e8e8e8';
      b.beginPath();
      b.arc(x, y, 8.2, 0, Math.PI * 2);
      b.fill();
    }
  }

  const map = new THREE.CanvasTexture(mapC);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bump = new THREE.CanvasTexture(bumpC);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 1);
  return { map, bump };
}

function makeUltrasonicMeshTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#18181c';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#5c616c';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLipoTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(0, 34, 512, 118);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('LIPO POWER', 32, 96);
  ctx.fillStyle = '#991b1b';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('11.1V  ·  3S  ·  100C', 32, 134);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('CIRCUITসৈনিক CELL', 32, 206);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildTrackCurve(): THREE.CatmullRomCurve3 {
  const pts = [
    new THREE.Vector3(0, 0.01, 4.4),
    new THREE.Vector3(4.6, 0.01, 4.2),
    new THREE.Vector3(6.8, 0.01, 1.5),
    new THREE.Vector3(5.4, 0.01, -2.8),
    new THREE.Vector3(1.8, 0.01, -4.4),
    new THREE.Vector3(-2.4, 0.01, -3.9),
    new THREE.Vector3(-5.8, 0.01, -1.6),
    new THREE.Vector3(-6.4, 0.01, 2.2),
    new THREE.Vector3(-3.8, 0.01, 4.2),
  ];
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5);
}

interface LfrModel3DProps {
  compact?: boolean;
}

export function LfrModel3D({ compact = false }: LfrModel3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cameraMode, setCameraMode] = useState<LfrCameraMode>('hero');
  const [driving, setDriving] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [fast, setFast] = useState(false);

  const stateRef = useRef({
    cameraMode: 'hero' as LfrCameraMode,
    driving: true,
    exploded: false,
    fast: false,
  });

  useEffect(() => {
    stateRef.current = { cameraMode, driving, exploded, fast };
  }, [cameraMode, driving, exploded, fast]);

  const controlsRef = useRef<OrbitControls | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070709');
    scene.fog = new THREE.Fog('#070709', 14, 34);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(2.9, 1.95, 3.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // PMREM studio environment for realistic metallic HC-SR04 barrels & copper inductor
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 1.3;
    controls.maxDistance = 14;
    controlsRef.current = controls;

    // Dramatic Red & White Studio Lighting
    const ambient = new THREE.AmbientLight('#1f1214', 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.8);
    keyLight.position.set(6, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const crimsonRim = new THREE.DirectionalLight('#e11d48', 2.4);
    crimsonRim.position.set(-7, 4.5, -6);
    scene.add(crimsonRim);

    const redBack = new THREE.PointLight('#d60407', 16, 18, 1.5);
    redBack.position.set(-3, 2.2, -5);
    scene.add(redBack);

    const pcbCoolFill = new THREE.DirectionalLight('#7dd3fc', 0.55);
    pcbCoolFill.position.set(3, 1.5, -4);
    scene.add(pcbCoolFill);

    // Pure matte obsidian competition floor (zero grazing white glare!)
    const floorGeo = new THREE.PlaneGeometry(46, 46);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#050507',
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(32, 32, 0x6b0000, 0x190505);
    grid.position.y = 0.002;
    scene.add(grid);

    // Competition Line-Following Track Loop (DoubleSide so winding never culls!)
    const trackCurve = buildTrackCurve();
    const trackPoints = trackCurve.getPoints(280);
    const trackShapeRibbon = (halfWidth: number, y: number, color: string, emissive = '#000000', eInt = 0) => {
      const positions: number[] = [];
      const indices: number[] = [];
      const up = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < trackPoints.length; i++) {
        const p = trackPoints[i];
        const next = trackPoints[(i + 1) % trackPoints.length];
        const tangent = new THREE.Vector3().subVectors(next, p).normalize();
        const normal = new THREE.Vector3().crossVectors(up, tangent).normalize();
        const l = new THREE.Vector3().copy(p).addScaledVector(normal, halfWidth);
        const r = new THREE.Vector3().copy(p).addScaledVector(normal, -halfWidth);
        positions.push(l.x, y, l.z, r.x, y, r.z);
        const a = i * 2;
        const b = a + 1;
        const c = ((i + 1) % trackPoints.length) * 2;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.45,
        metalness: 0.08,
        envMapIntensity: 0.12,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(emissive),
        emissiveIntensity: eInt,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      return mesh;
    };

    // Dark track lane, crisp glowing white guide strip, blazing crimson center trace
    scene.add(trackShapeRibbon(0.72, 0.006, '#141418'));
    scene.add(trackShapeRibbon(0.68, 0.009, '#08080b'));
    scene.add(trackShapeRibbon(0.095, 0.015, '#ffffff', '#e5e7eb', 0.95));
    scene.add(trackShapeRibbon(0.028, 0.018, '#ff2b2b', '#d60407', 2.2));

    // ======================================================
    // BUILD circuitসৈনিক LFR ROBOT (faithful to user's photos)
    // Facing +Z direction
    // ======================================================
    const robot = new THREE.Group();
    scene.add(robot);

    const upperDeckGroup = new THREE.Group();
    const sensorArcGroup = new THREE.Group();
    const batteryGroup = new THREE.Group();
    const powerStackGroup = new THREE.Group();
    const ultrasonicGroup = new THREE.Group();
    const wiresGroup = new THREE.Group();
    robot.add(upperDeckGroup, sensorArcGroup, batteryGroup, powerStackGroup, ultrasonicGroup, wiresGroup);

    const lowerPcbTex = makePcbTexture('#8fa399', '#cbd5cf', 24, 18, true);
    const upperPcbTex = makePcbTexture('#9e5725', '#d9a441', 26, 20, true);
    const bluePcbTex = makePcbTexture('#102b6b', '#4d7ad9', 16, 12, false);
    const wheelTex = makeWheelTreadTexture();
    const meshTex = makeUltrasonicMeshTexture();
    const lipoTex = makeLipoTexture();

    const metalSilver = new THREE.MeshStandardMaterial({
      color: '#d4d8df',
      metalness: 0.92,
      roughness: 0.2,
    });
    const darkAnodized = new THREE.MeshStandardMaterial({
      color: '#17191d',
      metalness: 0.65,
      roughness: 0.35,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: '#d97736',
      metalness: 0.92,
      roughness: 0.24,
    });
    const bluePcbMat = new THREE.MeshStandardMaterial({
      map: bluePcbTex,
      roughness: 0.36,
      metalness: 0.18,
      envMapIntensity: 0.28,
    });
    const greenTerminalMat = new THREE.MeshStandardMaterial({
      color: '#15803d',
      roughness: 0.45,
      metalness: 0.1,
    });

    // 1. Lower grey-green protoboard chassis baseplate
    const lowerPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.032, 1.32),
      new THREE.MeshStandardMaterial({ map: lowerPcbTex, roughness: 0.56, metalness: 0.1, envMapIntensity: 0.2 })
    );
    lowerPlate.position.set(0, 0.22, -0.05);
    lowerPlate.castShadow = true;
    lowerPlate.receiveShadow = true;
    robot.add(lowerPlate);

    // Underside glowing microcontroller status module (seen glowing blue in user's side photo)
    const mcuBoard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), bluePcbMat);
    mcuBoard.position.set(0.28, 0.26, 0.08);
    robot.add(mcuBoard);
    const mcuLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#3b82f6' })
    );
    mcuLed.position.set(0.42, 0.29, 0.18);
    robot.add(mcuLed);

    // Front low-friction metallic caster ball
    const casterMount = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 16), darkAnodized);
    casterMount.position.set(0, 0.14, 0.56);
    robot.add(casterMount);
    const casterBall = new THREE.Mesh(new THREE.SphereGeometry(0.068, 24, 24), metalSilver);
    casterBall.position.set(0, 0.068, 0.56);
    robot.add(casterBall);

    // Brass standoffs between lower and upper deck
    const standoffGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.28, 6);
    const standoffMat = new THREE.MeshStandardMaterial({ color: '#d4a438', metalness: 0.85, roughness: 0.25 });
    [
      [-0.48, 0.36, -0.58],
      [0.48, 0.36, -0.58],
      [-0.48, 0.36, 0.36],
      [0.48, 0.36, 0.36],
    ].forEach(([x, y, z]) => {
      const s = new THREE.Mesh(standoffGeo, standoffMat);
      s.position.set(x, y, z);
      robot.add(s);
    });

    // 2. Rear chunky yellow dimpled wheels & motors
    const wheels: THREE.Group[] = [];
    const buildWheel = (side: -1 | 1) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(side * 0.78, 0.29, -0.44);

      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.285, 0.285, 0.32, 36),
        new THREE.MeshStandardMaterial({
          map: wheelTex.map,
          bumpMap: wheelTex.bump,
          bumpScale: 0.025,
          roughness: 0.65,
          metalness: 0.05,
        })
      );
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wGroup.add(tire);

      // Dark side rim + silver center axle nut
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.33, 28), darkAnodized);
      rim.rotation.z = Math.PI / 2;
      wGroup.add(rim);

      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.35, 16), metalSilver);
      nut.rotation.z = Math.PI / 2;
      wGroup.add(nut);

      // Subtle yellow-spoke indicator so rotation reads clearly
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.36), new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.4 }));
      wGroup.add(spoke);

      // Motor gearbox bracket
      const gear = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.24), darkAnodized);
      gear.position.set(side * 0.52, 0.27, -0.44);
      gear.castShadow = true;
      robot.add(gear);

      robot.add(wGroup);
      wheels.push(wGroup);
    };
    buildWheel(-1);
    buildWheel(1);

    // 3. Upper amber/brown perfboard deck
    const upperPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.032, 1.18),
      new THREE.MeshStandardMaterial({ map: upperPcbTex, roughness: 0.52, metalness: 0.16, envMapIntensity: 0.28 })
    );
    upperPlate.position.set(0, 0.51, -0.02);
    upperPlate.castShadow = true;
    upperPlate.receiveShadow = true;
    upperDeckGroup.add(upperPlate);

    // 4. Curved Dark-Blue Front 16-Channel IR Sensor Array (signature feature!)
    const arcShape = new THREE.Shape();
    const innerR = 0.72;
    const outerR = 0.94;
    const startA = -Math.PI * 0.44;
    const endA = Math.PI * 0.44;
    arcShape.absarc(0, 0, outerR, startA, endA, false);
    arcShape.absarc(0, 0, innerR, endA, startA, true);
    arcShape.closePath();

    const arcGeo = new THREE.ExtrudeGeometry(arcShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 48,
    });
    const arcMesh = new THREE.Mesh(arcGeo, bluePcbMat);
    arcMesh.rotation.x = Math.PI / 2;
    arcMesh.rotation.z = Math.PI / 2;
    arcMesh.position.set(0, 0.145, 0.36);
    arcMesh.castShadow = true;
    sensorArcGroup.add(arcMesh);

    // Bridge PCB linking curved sensor arc to 16-channel MUX
    const bridgePcb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.56), bluePcbMat);
    bridgePcb.position.set(0, 0.18, 0.86);
    bridgePcb.castShadow = true;
    sensorArcGroup.add(bridgePcb);

    // 16-channel MUX IC chip on bridge PCB
    const muxChip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.18), darkAnodized);
    muxChip.position.set(0, 0.2, 0.92);
    sensorArcGroup.add(muxChip);

    // 16 Glowing IR Emitter LEDs underneath/along the curved arc
    const irLeds: THREE.Mesh[] = [];
    const irLightPool = new THREE.PointLight('#ffffff', 2.6, 2.2, 2);
    irLightPool.position.set(0, 0.09, 1.18);
    sensorArcGroup.add(irLightPool);

    const irRedPool = new THREE.PointLight('#ff1e2d', 1.5, 1.8, 2);
    irRedPool.position.set(0, 0.09, 1.18);
    sensorArcGroup.add(irRedPool);

    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const angle = startA + (endA - startA) * t;
      const rad = (innerR + outerR) * 0.5;
      const lx = Math.sin(angle) * rad;
      const lz = Math.cos(angle) * rad + 0.36;

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.032, 0.026, 0.032),
        new THREE.MeshBasicMaterial({ color: i >= 6 && i <= 9 ? '#ff3344' : '#e0f2fe' })
      );
      led.position.set(lx, 0.112, lz);
      sensorArcGroup.add(led);
      irLeds.push(led);

      // Tiny SMD resistor dots on top
      const topDot = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.015, 0.036),
        metalSilver
      );
      topDot.position.set(lx, 0.155, lz);
      sensorArcGroup.add(topDot);
    }

    // 5. Three HC-SR04 Ultrasonic Sensors (Front, Left angled, Right angled)
    const sonarRings: THREE.Mesh[] = [];
    const buildUltrasonic = (pos: [number, number, number], rotY: number) => {
      const u = new THREE.Group();
      u.position.set(...pos);
      u.rotation.y = rotY;

      const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.028), bluePcbMat);
      pcb.castShadow = true;
      u.add(pcb);

      // Dual silver acoustic transducer cans
      [-0.125, 0.125].forEach((ox) => {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.14, 28), metalSilver);
        can.rotation.x = Math.PI / 2;
        can.position.set(ox, 0, 0.075);
        can.castShadow = true;
        u.add(can);

        const cap = new THREE.Mesh(
          new THREE.CircleGeometry(0.068, 24),
          new THREE.MeshStandardMaterial({ map: meshTex, roughness: 0.7, metalness: 0.3 })
        );
        cap.position.set(ox, 0, 0.146);
        u.add(cap);
      });

      // Crystal oscillator between cans
      const crystal = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.038, 0.045), metalSilver);
      crystal.position.set(0, -0.04, 0.032);
      u.add(crystal);

      // Animated subtle ultrasonic pulse wave ring
      const pulseRing = new THREE.Mesh(
        new THREE.RingGeometry(0.11, 0.126, 28),
        new THREE.MeshBasicMaterial({
          color: '#ef4444',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45,
        })
      );
      pulseRing.position.set(0, 0, 0.22);
      u.add(pulseRing);
      sonarRings.push(pulseRing);

      ultrasonicGroup.add(u);
    };
    buildUltrasonic([0, 0.65, 0.56], 0);
    buildUltrasonic([-0.48, 0.65, 0.34], -0.82);
    buildUltrasonic([0.48, 0.65, 0.34], 0.82);

    // 6. Dual L298N Motor Driver Heatsinks & Red PCB
    [-0.24, 0.24].forEach((ox) => {
      const driverBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.03, 0.4),
        new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.38, metalness: 0.25 })
      );
      driverBase.position.set(ox, 0.545, -0.35);
      powerStackGroup.add(driverBase);

      // Black finned heatsink block
      const hs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.09), darkAnodized);
      hs.position.set(ox, 0.68, -0.33);
      hs.castShadow = true;
      powerStackGroup.add(hs);

      // Heatsink cooling fins
      for (let f = 0; f < 5; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.26, 0.12), darkAnodized);
        fin.position.set(ox - 0.1 + f * 0.05, 0.68, -0.39);
        powerStackGroup.add(fin);
      }

      // Green screw terminal blocks
      const term = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.18), greenTerminalMat);
      term.position.set(ox + 0.14, 0.59, -0.2);
      powerStackGroup.add(term);
    });

    // 7. Side-mounted Buck Converter Module (copper toroidal coil + caps + teal trimmer)
    const buck = new THREE.Group();
    buck.position.set(0.48, 0.55, -0.02);
    const buckPcb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.54), bluePcbMat);
    buck.add(buckPcb);

    // Copper toroidal inductor coil
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.028, 16, 36), copperMat);
    coil.position.set(-0.02, 0.09, -0.1);
    coil.rotation.y = Math.PI / 2;
    coil.castShadow = true;
    buck.add(coil);

    // Dual cylindrical electrolytic capacitors
    [-0.18, 0.14].forEach((oz) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.13, 20), darkAnodized);
      cap.position.set(0.04, 0.08, oz);
      buck.add(cap);
      const top = new THREE.Mesh(new THREE.CircleGeometry(0.042, 18), metalSilver);
      top.rotation.x = -Math.PI / 2;
      top.position.set(0.04, 0.146, oz);
      buck.add(top);
    });

    // Teal trimmer pot
    const pot = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.085, 0.07),
      new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.4 })
    );
    pot.position.set(-0.04, 0.06, 0.04);
    buck.add(pot);

    // Green terminals + glowing red LED
    const buckTermL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.12), greenTerminalMat);
    buckTermL.position.set(0, 0.055, -0.22);
    buck.add(buckTermL);
    const buckTermR = buckTermL.clone();
    buckTermR.position.z = 0.22;
    buck.add(buckTermR);

    const buckLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ff2b2b' })
    );
    buckLed.position.set(0.08, 0.045, 0.02);
    buck.add(buckLed);
    powerStackGroup.add(buck);

    // 8. Top-Rear Red & Silver LiPo Battery Pack
    const lipo = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.19, 0.34),
      new THREE.MeshStandardMaterial({ map: lipoTex, roughness: 0.32, metalness: 0.28 })
    );
    lipo.position.set(0, 0.92, -0.34);
    lipo.castShadow = true;
    batteryGroup.add(lipo);

    // Battery strap
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.21, 0.36), darkAnodized);
    strap.position.set(0, 0.92, -0.34);
    batteryGroup.add(strap);

    // 9. Curved Multi-Color Jumper Wire Loom
    const wireColors = ['#ef4444', '#f97316', '#facc15', '#e5e7eb', '#1f2937', '#dc2626', '#fb923c'];
    const addWire = (pts: [number, number, number][], color: string, r = 0.011) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, 24, r, 8, false);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1 });
      const m = new THREE.Mesh(geo, mat);
      wiresGroup.add(m);
    };
    // Clean curved jumper harness routed neatly under the deck edge (never blocking HC-SR04 eyes)
    for (let i = 0; i < 8; i++) {
      const ox = (i - 3.5) * 0.055;
      addWire(
        [
          [ox * 0.5, 0.2, 0.88],
          [ox * 0.72, 0.31, 0.72],
          [ox * 0.92, 0.42, 0.46],
          [ox * 0.86, 0.53, 0.2],
        ],
        wireColors[i % wireColors.length]
      );
    }
    // LiPo heavy red/black power leads
    addWire([[0.34, 0.92, -0.3], [0.52, 0.88, -0.22], [0.56, 0.7, -0.18], [0.48, 0.6, -0.22]], '#dc2626', 0.02);
    addWire([[0.34, 0.88, -0.34], [0.58, 0.82, -0.3], [0.62, 0.64, -0.22], [0.5, 0.59, -0.26]], '#111827', 0.02);
    // Side ultrasonic harnesses
    addWire([[-0.42, 0.58, 0.3], [-0.36, 0.62, 0.06], [-0.22, 0.55, -0.18]], '#f97316', 0.012);
    addWire([[0.42, 0.58, 0.3], [0.36, 0.62, 0.06], [0.22, 0.55, -0.18]], '#facc15', 0.012);

    // Camera reset helper
    resetCamRef.current = () => {
      stateRef.current.cameraMode = 'hero';
      setCameraMode('hero');
      controls.target.set(0, 0.45, 0);
      camera.position.set(2.8, 1.85, 3.2);
      controls.update();
    };

    // Animation Loop
    let progressT = 0.06;
    let clockTime = 0;
    let explodeLerp = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const robotWorldPos = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const lookAhead = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const sideVec = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      clockTime += dt;

      const { driving: isDriving, exploded: isExploded, fast: isFast, cameraMode: mode } = stateRef.current;

      // Advance along track curve safely wrapped into [0, 1)
      if (isDriving) {
        const speed = isFast ? 0.115 : 0.055;
        progressT = (((progressT + dt * speed) % 1) + 1) % 1;
      }

      const p = trackCurve.getPointAt(progressT);
      const pNext = trackCurve.getPointAt(((progressT + 0.012) % 1 + 1) % 1);
      const pPrev = trackCurve.getPointAt(((progressT - 0.012) % 1 + 1) % 1);

      robot.position.set(p.x, 0, p.z);
      forward.subVectors(pNext, p).normalize();
      const angle = Math.atan2(forward.x, forward.z);
      robot.rotation.y = angle;

      // Spin rear wheels at speed + subtle differential feel
      if (isDriving) {
        const spin = dt * (isFast ? 14 : 7.5);
        wheels[0].rotation.x += spin;
        wheels[1].rotation.x += spin * 1.02;
      }

      // Dynamic IR sensor wave pulse across the 16 LEDs reacting to track curvature
      const turnDir = new THREE.Vector3().subVectors(pNext, pPrev).cross(forward).y;
      const centerIdx = Math.max(2, Math.min(13, 7.5 + turnDir * 28 + Math.sin(clockTime * 3) * 0.4));
      irLeds.forEach((led, idx) => {
        const dist = Math.abs(idx - centerIdx);
        const mat = led.material as THREE.MeshBasicMaterial;
        if (dist < 1.8) {
          mat.color.set('#ff2b2b');
        } else if (dist < 3.2) {
          mat.color.set('#ffffff');
        } else {
          mat.color.set('#93c5fd');
        }
      });

      // Subtle ultrasonic scan pulses
      sonarRings.forEach((ring, i) => {
        const phase = (clockTime * 1.4 + i * 0.33) % 1;
        ring.position.z = 0.2 + phase * 1.1;
        const sc = 0.9 + phase * 1.8;
        ring.scale.set(sc, sc, 1);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.42;
      });

      // Smooth Exploded-View Separation
      const targetExplode = isExploded ? 1 : 0;
      explodeLerp += (targetExplode - explodeLerp) * 0.08;
      upperDeckGroup.position.y = explodeLerp * 0.32;
      ultrasonicGroup.position.y = explodeLerp * 0.72;
      powerStackGroup.position.y = explodeLerp * 0.56;
      batteryGroup.position.y = explodeLerp * 1.12;
      sensorArcGroup.position.z = explodeLerp * 0.48;
      wiresGroup.position.y = explodeLerp * 0.46;

      // Subtle MCU beacon pulse
      mcuLed.scale.setScalar(0.85 + Math.sin(clockTime * 6) * 0.28);

      // Camera Choreography relative to moving robot
      robot.getWorldPosition(robotWorldPos);
      sideVec.set(Math.cos(angle), 0, -Math.sin(angle));

      if (mode === 'chase') {
        desiredCamPos
          .copy(robotWorldPos)
          .addScaledVector(forward, -3.1)
          .addScaledVector(sideVec, 0.9)
          .add(new THREE.Vector3(0, 1.45, 0));
        desiredTarget.copy(robotWorldPos).addScaledVector(forward, 1.2).add(new THREE.Vector3(0, 0.35, 0));
        camera.position.lerp(desiredCamPos, 0.06);
        controls.target.lerp(desiredTarget, 0.08);
      } else if (mode === 'sensors') {
        desiredCamPos
          .copy(robotWorldPos)
          .addScaledVector(forward, 2.3)
          .addScaledVector(sideVec, 0.75)
          .add(new THREE.Vector3(0, 0.82, 0));
        desiredTarget.copy(robotWorldPos).addScaledVector(forward, 0.55).add(new THREE.Vector3(0, 0.34, 0));
        camera.position.lerp(desiredCamPos, 0.07);
        controls.target.lerp(desiredTarget, 0.09);
      } else if (mode === 'power') {
        desiredCamPos
          .copy(robotWorldPos)
          .addScaledVector(sideVec, 2.45)
          .addScaledVector(forward, -0.35)
          .add(new THREE.Vector3(0, 1.05, 0));
        desiredTarget.copy(robotWorldPos).add(new THREE.Vector3(0, 0.62, 0));
        camera.position.lerp(desiredCamPos, 0.07);
        controls.target.lerp(desiredTarget, 0.09);
      } else if (mode === 'top') {
        desiredCamPos.set(0, 12.2, 4.2);
        desiredTarget.set(0, 0, 0);
        camera.position.lerp(desiredCamPos, 0.06);
        controls.target.lerp(desiredTarget, 0.08);
      } else {
        // Hero free-orbit follows robot softly so user can spin around it seamlessly
        lookAhead.copy(robotWorldPos).add(new THREE.Vector3(0, 0.45, 0));
        const delta = new THREE.Vector3().subVectors(lookAhead, controls.target);
        if (isDriving) {
          camera.position.addScaledVector(delta, 0.08);
          controls.target.addScaledVector(delta, 0.08);
        }
      }

      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    // Place camera nicely framed showing the full robot + glowing track loop
    const p0 = trackCurve.getPointAt(progressT);
    const p1 = trackCurve.getPointAt((progressT + 0.015) % 1);
    const dir0 = new THREE.Vector3().subVectors(p1, p0).normalize();
    const right0 = new THREE.Vector3(dir0.z, 0, -dir0.x);
    controls.target.set(p0.x, 0.42, p0.z);
    camera.position.copy(p0).addScaledVector(dir0, 3.2).addScaledVector(right0, 2.95).add(new THREE.Vector3(0, 1.95, 0));
    controls.update();
    // Synchronous initial frame prevents black mount flash
    robot.position.set(p0.x, 0, p0.z);
    robot.rotation.y = Math.atan2(dir0.x, dir0.z);
    renderer.render(scene, camera);

    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`model3d-shell ${compact ? 'model3d-shell--compact' : ''}`}>
      <div className="model3d-stage" ref={mountRef} aria-label="Interactive 3D Line-Following Robot" />

      <div className="model3d-hud-top">
        <div className="model3d-badge">
          <span className="model3d-dot" />
          WEBGL · INTERACTIVE 3D RIG
        </div>
        <div className="model3d-spec">CIRCUITসৈনিক · 16-CH IR MUX · HC-SR04 ×3</div>
      </div>

      <div className="model3d-hud-bottom">
        <div className="model3d-controls">
          <button
            type="button"
            className={`model3d-btn ${driving ? 'is-active' : ''}`}
            onClick={() => setDriving((d) => !d)}
          >
            {driving ? <Pause size={13} /> : <Play size={13} />}
            {driving ? 'Driving' : 'Paused'}
          </button>
          <button
            type="button"
            className={`model3d-btn ${fast ? 'is-active' : ''}`}
            onClick={() => setFast((f) => !f)}
          >
            <Zap size={13} /> {fast ? '2× Speed' : '1× Speed'}
          </button>
          <button
            type="button"
            className={`model3d-btn ${exploded ? 'is-active' : ''}`}
            onClick={() => setExploded((e) => !e)}
          >
            <Layers size={13} /> {exploded ? 'Assemble' : 'Explode'}
          </button>
        </div>

        <div className="model3d-controls">
          {(
            [
              ['hero', 'Orbit'],
              ['chase', 'Chase'],
              ['sensors', 'IR Array'],
              ['power', 'Power Deck'],
              ['top', 'Track Map'],
            ] as [LfrCameraMode, string][]
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={`model3d-btn ${cameraMode === mode ? 'is-active' : ''}`}
              onClick={() => setCameraMode(mode)}
            >
              <Eye size={12} /> {label}
            </button>
          ))}
          <button
            type="button"
            className="model3d-btn"
            onClick={() => resetCamRef.current?.()}
            aria-label="Reset camera"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
