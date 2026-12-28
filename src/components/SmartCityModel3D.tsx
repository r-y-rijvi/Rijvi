import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, Pause, Play, Sun, Moon } from 'lucide-react';

type CityCam = 'hero' | 'skyline' | 'turbines' | 'aerial';

function makeSolarTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#1e1b2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Crisp silver photovoltaic busbars
  ctx.strokeStyle = 'rgba(226,232,240,0.48)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }
  for (let j = 0; j <= 512; j += 128) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(512, j);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,38,38,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 504, 504);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeFacadeTexture(crimsonNight: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = crimsonNight ? '#111116' : '#262930';
  ctx.fillRect(0, 0, 512, 1024);

  for (let r = 0; r < 34; r++) {
    for (let col = 0; col < 10; col++) {
      const lit = ((r * 7 + col * 13) % 11) < (crimsonNight ? 4 : 6);
      if (lit) {
        ctx.fillStyle = (r + col) % 5 === 0 ? '#ef4444' : '#f8fafc';
        ctx.globalAlpha = crimsonNight ? ((r + col) % 5 === 0 ? 0.8 : 0.45) : 0.28;
      } else {
        ctx.fillStyle = '#07070a';
        ctx.globalAlpha = 0.72;
      }
      ctx.fillRect(20 + col * 48, 20 + r * 29, 32, 17);
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

interface SmartCityModel3DProps {
  compact?: boolean;
}

export function SmartCityModel3D({ compact = false }: SmartCityModel3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [nightMode, setNightMode] = useState(true);
  const [spinning, setSpinning] = useState(true);
  const [camPreset, setCamPreset] = useState<CityCam>('hero');

  const stateRef = useRef({
    nightMode: true,
    spinning: true,
    camPreset: 'hero' as CityCam,
  });

  useEffect(() => {
    stateRef.current = { nightMode, spinning, camPreset };
  }, [nightMode, spinning, camPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070709');
    scene.fog = new THREE.Fog('#070709', 16, 36);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(11.5, 8.2, 12.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minDistance = 6;
    controls.maxDistance = 26;
    controls.target.set(0, 1.0, 0);

    // Lighting Rig
    const hemi = new THREE.HemisphereLight('#ffffff', '#300000', 0.65);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffffff', 2.4);
    key.position.set(12, 16, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    scene.add(key);

    const crimsonRim = new THREE.DirectionalLight('#d60407', 2.2);
    crimsonRim.position.set(-10, 6, -10);
    scene.add(crimsonRim);

    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: '#050507', roughness: 1.0, metalness: 0.0, envMapIntensity: 0.0 })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -0.78;
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);

    const city = new THREE.Group();
    scene.add(city);

    const solarTex = makeSolarTexture();
    const facadeNightTex = makeFacadeTexture(true);
    const facadeDuskTex = makeFacadeTexture(false);

    const solarMat = new THREE.MeshStandardMaterial({
      map: solarTex,
      metalness: 0.78,
      roughness: 0.16,
    });
    const facadeMat = new THREE.MeshStandardMaterial({
      map: facadeNightTex,
      emissiveMap: facadeNightTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.62,
      roughness: 0.35,
      metalness: 0.55,
    });
    const whiteArchMat = new THREE.MeshStandardMaterial({
      color: '#c9cdd4',
      roughness: 0.65,
      metalness: 0.08,
      envMapIntensity: 0.35,
    });
    const darkArchMat = new THREE.MeshStandardMaterial({
      color: '#18181f',
      roughness: 0.4,
      metalness: 0.45,
    });
    const redGlowMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });

    // Layered Obsidian Architectural Plinth with glowing crimson edge line
    const plinthBottom = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.45, 9.6), darkArchMat);
    plinthBottom.position.y = -0.55;
    plinthBottom.receiveShadow = true;
    city.add(plinthBottom);

    const plinthStrip = new THREE.Mesh(new THREE.BoxGeometry(11.66, 0.06, 9.66), redGlowMat);
    plinthStrip.position.y = -0.3;
    city.add(plinthStrip);

    const plinthTop = new THREE.Mesh(
      new THREE.BoxGeometry(11.1, 0.32, 9.1),
      new THREE.MeshStandardMaterial({ color: '#14151a', roughness: 0.65, metalness: 0.25 })
    );
    plinthTop.position.y = -0.14;
    plinthTop.receiveShadow = true;
    city.add(plinthTop);

    // Smart Asphalt Road Loop
    const roadMat = new THREE.MeshStandardMaterial({ color: '#0d0e12', roughness: 0.78 });
    const outerRoad = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.04, 7.2), roadMat);
    outerRoad.position.y = 0.03;
    city.add(outerRoad);

    const innerPark = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.06, 5.6),
      new THREE.MeshStandardMaterial({ color: '#15181b', roughness: 0.85 })
    );
    innerPark.position.y = 0.04;
    city.add(innerPark);

    // Water Canal running cleanly through the front boulevard
    const canalGeo = new THREE.PlaneGeometry(10.8, 1.24, 64, 16);
    const canalMat = new THREE.MeshPhysicalMaterial({
      color: '#11141d',
      roughness: 0.06,
      metalness: 0.72,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 0.85,
      emissive: new THREE.Color('#4a0004'),
      emissiveIntensity: 0.55,
    });
    const canal = new THREE.Mesh(canalGeo, canalMat);
    canal.rotation.x = -Math.PI / 2;
    canal.position.set(0, 0.075, 2.08);
    city.add(canal);

    // Twin sleek arch bridges across canal
    [-2.4, 2.4].forEach((bx) => {
      const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 1.56), whiteArchMat);
      bridgeDeck.position.set(bx, 0.16, 2.08);
      bridgeDeck.castShadow = true;
      city.add(bridgeDeck);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 10, 28, Math.PI), redGlowMat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(bx, 0.14, 2.08);
      city.add(arch);
    });

    // Architectural Buildings with Angled Solar Roof Arrays
    const beacons: THREE.Mesh[] = [];
    const buildings: [number, number, number, number, number, boolean][] = [
      // [x, z, w, h, d, isTower]
      [-2.8, -1.6, 1.25, 4.4, 1.15, true],
      [-1.0, -1.7, 1.3, 5.4, 1.25, true],
      [0.7, -1.6, 1.15, 3.8, 1.1, true],
      [-3.1, 0.1, 1.2, 2.2, 1.1, false],
      [-1.3, 0.2, 1.5, 1.9, 1.1, false],
      [0.6, 0.2, 1.25, 2.6, 1.15, false],
      [2.2, -0.1, 1.1, 1.7, 1.0, false],
      [2.3, -1.7, 1.15, 3.1, 1.1, true],
      [-3.6, -1.6, 0.75, 1.8, 0.9, false],
      [3.5, 0.4, 0.9, 1.5, 1.1, false],
    ];

    buildings.forEach(([x, z, w, h, d, isTower], idx) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        idx % 2 === 0
          ? facadeMat
          : new THREE.MeshStandardMaterial({ color: '#b4b8c2', roughness: 0.58, metalness: 0.12, envMapIntensity: 0.3 })
      );
      b.position.set(x, h / 2 + 0.06, z);
      b.castShadow = true;
      b.receiveShadow = true;
      city.add(b);

      // Angled Photovoltaic Solar Panel Canopy on every roof
      const solar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.055, d * 0.78), solarMat);
      solar.position.set(x, h + 0.16, z);
      solar.rotation.x = 0.22;
      solar.castShadow = true;
      city.add(solar);

      // Crimson edge trim on tallest skyscrapers
      if (isTower) {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.04, d + 0.04), redGlowMat);
        trim.position.set(x, h + 0.06, z);
        city.add(trim);

        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.85, 8), whiteArchMat);
        spire.position.set(x + w * 0.28, h + 0.48, z - d * 0.22);
        city.add(spire);

        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), redGlowMat);
        beacon.position.set(x + w * 0.28, h + 0.92, z - d * 0.22);
        city.add(beacon);
        beacons.push(beacon);
      }
    });

    // 4 Rotating 3-Blade Wind Turbines on the East Ridge
    const rotors: THREE.Group[] = [];
    [
      [4.2, -1.8],
      [4.6, -0.5],
      [4.3, 0.9],
      [3.9, 2.2],
    ].forEach(([tx, tz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.095, 2.4, 14), whiteArchMat);
      mast.position.set(tx, 1.25, tz);
      mast.castShadow = true;
      city.add(mast);

      const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.14), darkArchMat);
      nacelle.position.set(tx, 2.46, tz);
      city.add(nacelle);

      const rotor = new THREE.Group();
      rotor.position.set(tx - 0.14, 2.46, tz);
      for (let k = 0; k < 3; k++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.95, 0.09), whiteArchMat);
        blade.position.y = 0.46;
        const pivot = new THREE.Group();
        pivot.rotation.x = (k * Math.PI * 2) / 3;
        pivot.add(blade);
        rotor.add(pivot);
      }
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), redGlowMat);
      rotor.add(hub);
      city.add(rotor);
      rotors.push(rotor);
    });

    // Solar Smart Streetlamps along canal
    [-4.1, -2.9, -1.4, 0, 1.4, 2.9].forEach((lx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.72, 8), darkArchMat);
      pole.position.set(lx, 0.42, 1.38);
      city.add(pole);
      const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.04, 0.08),
        new THREE.MeshBasicMaterial({ color: '#ff3b3b' })
      );
      bulb.position.set(lx, 0.79, 1.44);
      city.add(bulb);
    });

    // Stylized minimalist trees along park & canal
    [
      [-3.5, 1.2],
      [-2.1, 1.15],
      [-0.7, 1.18],
      [0.8, 1.18],
      [2.1, 1.15],
      [3.1, -2.4],
      [-4.1, -0.4],
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.25, 8), darkArchMat);
      trunk.position.set(tx, 0.19, tz);
      city.add(trunk);
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 14, 14),
        new THREE.MeshStandardMaterial({ color: '#33363f', roughness: 0.78 })
      );
      crown.position.set(tx, 0.42, tz);
      crown.castShadow = true;
      city.add(crown);
    });

    // Autonomous Electric Shuttles orbiting road perimeter
    const shuttlePath = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-4.2, 0.13, -3.2),
        new THREE.Vector3(3.9, 0.13, -3.2),
        new THREE.Vector3(3.9, 0.13, 3.2),
        new THREE.Vector3(-4.2, 0.13, 3.2),
      ],
      true,
      'centripetal',
      0.12
    );

    const shuttles: { group: THREE.Group; offset: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const sg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.46), whiteArchMat);
      sg.add(body);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.03), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      head.position.set(0, 0.02, 0.24);
      sg.add(head);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.03), redGlowMat);
      tail.position.set(0, 0.02, -0.24);
      sg.add(tail);
      city.add(sg);
      shuttles.push({ group: sg, offset: i / 6 });
    }

    // Subtle energy pulse orbs streaming along road strip
    const energyOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), redGlowMat);
      city.add(orb);
      energyOrbs.push(orb);
    }

    let tClock = 0;
    let last = performance.now();
    let rafId = 0;
    const camGoal = new THREE.Vector3();
    const targetGoal = new THREE.Vector3(0, 1.1, 0);

    const animate = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      tClock += dt;

      const { nightMode: isNight, spinning: isSpinning, camPreset: preset } = stateRef.current;

      // Smooth Day Dusk / Crimson Night Theme transition
      const bgTarget = new THREE.Color(isNight ? '#070709' : '#1e2028');
      (scene.background as THREE.Color).lerp(bgTarget, 0.08);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.lerp(bgTarget, 0.08);
      facadeMat.map = isNight ? facadeNightTex : facadeDuskTex;
      facadeMat.emissiveIntensity = isNight ? 0.65 : 0.2;
      hemi.intensity = isNight ? 0.55 : 1.35;
      crimsonRim.intensity = isNight ? 2.4 : 1.2;

      // Wind turbines spinning
      rotors.forEach((r, idx) => {
        r.rotation.x += dt * (2.2 + idx * 0.25);
      });

      // Shuttles moving smoothly (strictly wrapped into [0, 1) to prevent CatmullRom crash)
      shuttles.forEach(({ group, offset }) => {
        const u = (((offset + tClock * 0.055) % 1) + 1) % 1;
        const un = (((u + 0.01) % 1) + 1) % 1;
        const p = shuttlePath.getPointAt(u);
        const pn = shuttlePath.getPointAt(un);
        group.position.copy(p);
        group.lookAt(pn);
      });

      // Energy pulses
      energyOrbs.forEach((orb, idx) => {
        const u = (((idx / energyOrbs.length + tClock * 0.14) % 1) + 1) % 1;
        const p = shuttlePath.getPointAt(u);
        orb.position.set(p.x, 0.065, p.z);
      });

      // Subtle animated water ripples
      const posAttr = canalGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        posAttr.setZ(i, Math.sin(vx * 1.4 + tClock * 2.2) * Math.cos(vy * 2.5 - tClock * 1.6) * 0.025);
      }
      posAttr.needsUpdate = true;

      // Beacons blink
      beacons.forEach((b, i) => {
        b.scale.setScalar(0.75 + Math.max(0, Math.sin(tClock * 4 + i)) * 0.55);
      });

      if (isSpinning && preset === 'hero') {
        city.rotation.y += dt * 0.14;
      }

      if (preset === 'skyline') {
        camGoal.set(-2.5, 4.4, 9.2);
        targetGoal.set(-0.6, 2.0, -1.0);
        camera.position.lerp(camGoal, 0.06);
        controls.target.lerp(targetGoal, 0.08);
      } else if (preset === 'turbines') {
        camGoal.set(9.4, 4.0, 2.8);
        targetGoal.set(3.8, 1.8, 0.2);
        camera.position.lerp(camGoal, 0.06);
        controls.target.lerp(targetGoal, 0.08);
      } else if (preset === 'aerial') {
        camGoal.set(0.4, 15.6, 4.6);
        targetGoal.set(0, 0.2, 0);
        camera.position.lerp(camGoal, 0.06);
        controls.target.lerp(targetGoal, 0.08);
      }

      controls.update();
      renderer.render(scene, camera);
      controls.update();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
    };

    controls.update();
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
      <div className="model3d-stage" ref={mountRef} aria-label="Interactive 3D Solar Smart City" />

      <div className="model3d-hud-top">
        <div className="model3d-badge">
          <span className="model3d-dot" />
          WEBGL · 3D SMART CITY
        </div>
        <div className="model3d-spec">SOLAR GRID · WIND TURBINES · AUTO SHUTTLES</div>
      </div>

      <div className="model3d-hud-bottom">
        <div className="model3d-controls">
          <button
            type="button"
            className={`model3d-btn ${spinning ? 'is-active' : ''}`}
            onClick={() => setSpinning((s) => !s)}
          >
            {spinning ? <Pause size={13} /> : <Play size={13} />}
            {spinning ? 'Rotate' : 'Hold'}
          </button>
          <button
            type="button"
            className={`model3d-btn ${nightMode ? 'is-active' : ''}`}
            onClick={() => setNightMode((n) => !n)}
          >
            {nightMode ? <Moon size={13} /> : <Sun size={13} />}
            {nightMode ? 'Crimson Night' : 'Steel Dusk'}
          </button>
        </div>

        <div className="model3d-controls">
          {(
            [
              ['hero', 'Hero 3/4'],
              ['skyline', 'Solar Skyline'],
              ['turbines', 'Turbines'],
              ['aerial', 'Aerial'],
            ] as [CityCam, string][]
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={`model3d-btn ${camPreset === mode ? 'is-active' : ''}`}
              onClick={() => setCamPreset(mode)}
            >
              <Eye size={12} /> {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
