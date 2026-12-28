import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { COMPETITION_CARDS, type CompetitionCardData } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

function makeMonolithTexture(card: CompetitionCardData): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 960;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = card.bg;
  ctx.fillRect(0, 0, 768, 960);

  // Subtle architectural sheen gradient
  const grad = ctx.createLinearGradient(0, 0, 768, 960);
  grad.addColorStop(0, 'rgba(255,255,255,0.12)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 960);

  // Top mark emblem
  ctx.fillStyle = card.accent;
  ctx.font = 'bold 34px "Outfit", sans-serif';
  ctx.fillText(card.id === 'codechef' ? 'CC★' : 'R.', 62, 100);

  ctx.fillStyle = card.subText;
  ctx.font = '600 22px "Outfit", sans-serif';
  ctx.fillText(card.eyebrow, 62, 195);

  // Main title
  ctx.fillStyle = card.text;
  ctx.font = 'bold 70px "Outfit", sans-serif';
  ctx.fillText(card.title, 62, 310);

  ctx.fillStyle = card.accent;
  ctx.font = 'bold 78px "Outfit", sans-serif';
  ctx.fillText(card.headline, 62, 398);

  // Divider
  ctx.fillStyle = card.subText;
  ctx.fillRect(62, 444, 160, 4);

  // Subline
  ctx.fillStyle = card.text;
  ctx.font = '500 38px "Outfit", sans-serif';
  ctx.fillText(card.subline, 62, 514);

  // Wrapped metadata description
  ctx.fillStyle = card.subText;
  ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
  const words = card.meta.split(' ');
  let line = '';
  let y = 602;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 640) {
      ctx.fillText(line, 62, y);
      line = w;
      y += 40;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 62, y);

  // Footer
  ctx.fillStyle = card.subText;
  ctx.fillRect(62, 822, 644, 2);

  ctx.fillStyle = card.text;
  ctx.font = '600 24px "Outfit", sans-serif';
  ctx.fillText(card.footerLeft, 62, 882);

  ctx.fillStyle = card.accent;
  ctx.font = 'bold 34px "Outfit", sans-serif';
  const rw = ctx.measureText(card.footerRight).width;
  ctx.fillText(card.footerRight, 706 - rw, 884);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Exact replica of meermohsin.me's rec_140944 (0.0s–13.7s):
 * - Massive dual-layer lockup: "COMPETITIONS &" (Ruthie) over "RECOGNITIONS" (bold red)
 * - Vertical slit opens down the middle like two heavy theater curtains!
 * - Reveals an interactive Three.js 3D jagged crimson-lit obsidian terrain
 *   with 5 standing monolith cards showcasing CodeChef 2★ (Peak 1513),
 *   6th Intl. Robo Tech Olympiad, Take-Off 12th Place, EcoSentinel, and AI Hackathons!
 * - Camera sweeps left -> right -> center -> pull back -> curtains close smoothly!
 */
export function RecognitionsSection() {
  const secRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    const host = canvasHostRef.current;
    if (!sec || !host) return;

    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040000');
    scene.fog = new THREE.Fog('#040000', 3.4, 9.2);

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 40);
    camera.position.set(0, 0.42, 3.15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    // Dramatic crimson lighting rig matching ref_bundle.js awards scene
    scene.add(new THREE.AmbientLight('#2e0002', 1.4));
    const topRed = new THREE.PointLight('#ff1e24', 28, 12, 1.4);
    topRed.position.set(0, 2.5, 0.5);
    scene.add(topRed);
    const backRed = new THREE.PointLight('#d60407', 22, 14, 1.5);
    backRed.position.set(-2.2, 1.4, -2.5);
    scene.add(backRed);
    const rightCool = new THREE.PointLight('#f8fafc', 6, 10, 1.6);
    rightCool.position.set(2.4, 1.8, 2.2);
    scene.add(rightCool);

    // Jagged faceted dark crystalline floor terrain (matches floor-Bfx8nsPH.glb!)
    const floorGeo = new THREE.PlaneGeometry(16, 10, 44, 28);
    const posAttr = floorGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const ridge =
        Math.sin(x * 2.1 + y * 1.4) * 0.12 +
        Math.cos(x * 3.8 - y * 2.7) * 0.08 +
        ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 0.07;
      posAttr.setZ(i, ridge);
    }
    floorGeo.computeVertexNormals();
    const nonIndexed = floorGeo.toNonIndexed();
    nonIndexed.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: '#110405',
      roughness: 0.42,
      metalness: 0.65,
      flatShading: true,
    });
    const terrain = new THREE.Mesh(nonIndexed, terrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.58;
    scene.add(terrain);

    // Thin crimson wireframe overlay accentuating the jagged facets
    const wire = new THREE.Mesh(
      nonIndexed,
      new THREE.MeshBasicMaterial({ color: '#8a0004', wireframe: true, transparent: true, opacity: 0.36 })
    );
    wire.rotation.x = -Math.PI / 2;
    wire.position.y = -0.575;
    scene.add(wire);

    // 5 Standing 3D Competition & CodeChef 2★ Monolith Cards arranged in a grand arc
    const cardPlacements: [number, number, number, number][] = [
      [0, 0.25, -0.35, 0], // Center Hero: CodeChef 2★ Peak 1513
      [-1.32, 0.2, 0.18, 0.56], // Left: 6th Intl. Robo Tech Olympiad (circuitসৈনিক)
      [1.32, 0.2, 0.18, -0.56], // Right: Take-Off Preliminary 12th Place
      [-2.42, 0.18, 1.02, 0.88], // Outer Left: EcoSentinel DIU Sustainable
      [2.42, 0.18, 1.02, -0.88], // Outer Right: AI Builder Congress & AI Dev Fest
    ];

    const cardGeo = new THREE.PlaneGeometry(0.92, 1.15);
    const meshes: THREE.Mesh[] = [];
    const textures: THREE.CanvasTexture[] = [];

    COMPETITION_CARDS.forEach((data, idx) => {
      const tex = makeMonolithTexture(data);
      textures.push(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.32,
        roughness: 0.35,
        metalness: 0.15,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(cardGeo, mat);
      const [x, y, z, ry] = cardPlacements[idx];
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      scene.add(mesh);
      meshes.push(mesh);
    });

    let rafId = 0;
    const render = () => {
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(render);
    };
    render();

    // Pinned Split-Curtain Portal + Camera Sweep matching rec_140944 frame-by-frame (desktop & mobile!)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      camera.fov = 44;
      camera.position.set(0, 0.42, 3.15);
      camera.rotation.set(0, 0, 0);
      camera.updateProjectionMatrix();
      gsap.set('.split-left', { xPercent: 0 });
      gsap.set('.split-right', { xPercent: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: '+=420%',
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 2) Sweep camera gracefully while keeping CodeChef 2★ hero & neighbors framed cleanly
      tl.to('.split-left', { xPercent: -102, duration: 1.2, ease: 'power3.inOut' }, 0.25)
        .to('.split-right', { xPercent: 102, duration: 1.2, ease: 'power3.inOut' }, 0.25)
        .to(camera.position, { x: -0.78, y: 0.36, z: 3.35, duration: 1.3, ease: 'power1.inOut' }, 1.2)
        .to(camera.rotation, { y: 0.22, duration: 1.3, ease: 'power1.inOut' }, 1.2)
        .to(camera.position, { x: 0.78, y: 0.36, z: 3.35, duration: 1.5, ease: 'power1.inOut' }, 2.6)
        .to(camera.rotation, { y: -0.22, duration: 1.5, ease: 'power1.inOut' }, 2.6)
        .to(camera.position, { x: 0, y: 0.38, z: 3.25, duration: 1.0, ease: 'power1.inOut' }, 4.2)
        .to(camera.rotation, { y: 0, duration: 1.0, ease: 'power1.inOut' }, 4.2)
        .to('.split-left', { xPercent: 0, duration: 1.0, ease: 'power3.inOut' }, 5.3)
        .to('.split-right', { xPercent: 0, duration: 1.0, ease: 'power3.inOut' }, 5.3);

      return () => tl.kill();
    });

    mm.add('(max-width: 860px)', () => {
      // Slightly wider FOV & farther Z on narrow portrait phones so monolith arc frames cleanly!
      camera.fov = 56;
      camera.position.set(0, 0.36, 4.1);
      camera.rotation.set(0, 0, 0);
      camera.updateProjectionMatrix();
      gsap.set('.split-left', { xPercent: 0 });
      gsap.set('.split-right', { xPercent: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: '+=360%',
          pin: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to('.split-left', { xPercent: -102, duration: 1.15, ease: 'power3.inOut' }, 0.25)
        .to('.split-right', { xPercent: 102, duration: 1.15, ease: 'power3.inOut' }, 0.25)
        .to(camera.position, { x: -1.45, y: 0.32, z: 3.65, duration: 1.4, ease: 'power1.inOut' }, 1.15)
        .to(camera.rotation, { y: 0.45, duration: 1.4, ease: 'power1.inOut' }, 1.15)
        .to(camera.position, { x: 0, y: 0.36, z: 3.35, duration: 1.2, ease: 'power1.inOut' }, 2.6)
        .to(camera.rotation, { y: 0, duration: 1.2, ease: 'power1.inOut' }, 2.6)
        .to(camera.position, { x: 1.45, y: 0.32, z: 3.65, duration: 1.4, ease: 'power1.inOut' }, 3.85)
        .to(camera.rotation, { y: -0.45, duration: 1.4, ease: 'power1.inOut' }, 3.85)
        .to(camera.position, { x: 0, y: 0.38, z: 4.15, duration: 1.0, ease: 'power1.inOut' }, 5.3)
        .to(camera.rotation, { y: 0, duration: 1.0, ease: 'power1.inOut' }, 5.3)
        .to('.split-left', { xPercent: 0, duration: 0.95, ease: 'power3.inOut' }, 6.35)
        .to('.split-right', { xPercent: 0, duration: 0.95, ease: 'power3.inOut' }, 6.35);

      return () => tl.kill();
    });

    const onResize = () => {
      const rw = host.clientWidth || window.innerWidth;
      const rh = host.clientHeight || window.innerHeight;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      mm.revert();
      textures.forEach((t) => t.dispose());
      cardGeo.dispose();
      floorGeo.dispose();
      nonIndexed.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const Lockup = () => (
    <div className="rec-lockup-content">
      <span className="recognitions__script">COMPETITIONS &amp;</span>
      <h2 className="recognitions__heading">RECOGNITIONS</h2>
      <p className="recognitions__sub">
        Forged in obsession, tested on robotics arenas, AI showcases, and competitive programming
        floors—led by CodeChef 2★ (Peak 1513).
      </p>
    </div>
  );

  return (
    <section ref={secRef} className="recognitions-portal" aria-label="Competitions and CodeChef Star">
      {/* Underlying Fullscreen 3D Low-Poly Jagged Terrain + 5 Competition & CodeChef Cards */}
      <div ref={canvasHostRef} className="rec-portal-canvas" aria-hidden="true" />

      {/* Left & Right Splitting Theater Doors displaying the Dual-Layer Typographic Lockup */}
      <div className="split-door split-left" aria-hidden="true">
        <Lockup />
      </div>
      <div className="split-door split-right" aria-hidden="true">
        <Lockup />
      </div>

      {/* Mobile clean scrollable cards */}
      <div className="rec-mobile-cards">
        <Lockup />
        <div className="rec-mobile-grid">
          {COMPETITION_CARDS.map((card) => (
            <article key={card.id} className="rec-mobile-card" style={{ background: card.bg, color: card.text }}>
              <div className="rec-mobile-eyebrow" style={{ color: card.subText }}>{card.eyebrow}</div>
              <h3>{card.title} — {card.headline}</h3>
              <p style={{ color: card.subText }}>{card.subline} · {card.meta}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
