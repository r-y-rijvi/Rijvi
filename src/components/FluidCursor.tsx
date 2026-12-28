import { useEffect, useRef } from 'react';

/**
 * Exact replica of meermohsin.me's #fluid2 Navier-Stokes crimson ribbon-smoke cursor
 * shader: tight bright crimson radius ((SPLAT_RADIUS/100)*aspect), curl swirls,
 * premultiplied alpha blending (ONE, ONE_MINUS_SRC_ALPHA), mousemove + mousedown
 * burst, plus sharp crimson arrow pointer and contextual spinning "VIEW" ring.
 */
export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    const cursor = cursorRef.current;
    if (!canvas || prefersReduced) return;

    const fine = window.matchMedia('(pointer: fine)').matches;
    let cursorRaf = 0;
    const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const target = { x: pos.x, y: pos.y };

    if (fine && cursor) {
      document.body.classList.add('has-custom-cursor');
      const tickCursor = () => {
        pos.x += (target.x - pos.x) * 0.42;
        pos.y += (target.y - pos.y) * 0.42;
        cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        cursorRaf = requestAnimationFrame(tickCursor);
      };
      tickCursor();
    }

    const pointer = {
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      dx: 0,
      dy: 0,
      moved: false,
      burst: false,
      burstX: 0.5,
      burstY: 0.5,
      initialized: false,
    };

    const updateCursorTarget = (clientX: number, clientY: number) => {
      target.x = clientX;
      target.y = clientY;
      if (!cursor) return;
      const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
      const isView = Boolean(el?.closest('[data-cursor="view"]'));
      const isInteractive = Boolean(el?.closest('a, button, input, textarea, [role="button"]'));
      const isRed = Boolean(el?.closest('[data-red-band="true"], .contact-drawer, .preloader'));
      cursor.classList.toggle('is-view', isView);
      cursor.classList.toggle('is-hover', isInteractive && !isView);
      cursor.classList.toggle('is-on-red', isRed);
    };

    const onMouseMove = (e: MouseEvent) => {
      updateCursorTarget(e.clientX, e.clientY);
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight);
      if (!pointer.initialized) {
        pointer.x = nx;
        pointer.y = ny;
        pointer.prevX = nx;
        pointer.prevY = ny;
        pointer.initialized = true;
        return;
      }
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      let dx = pointer.x - pointer.prevX;
      let dy = pointer.y - pointer.prevY;
      if (aspect < 1) dx *= aspect;
      if (aspect > 1) dy /= aspect;
      pointer.dx = dx;
      pointer.dy = dy;
      pointer.moved = Math.abs(dx) > 0 || Math.abs(dy) > 0;
    };

    const onMouseDown = (e: MouseEvent) => {
      pointer.burst = true;
      pointer.burstX = e.clientX / Math.max(1, window.innerWidth);
      pointer.burstY = 1 - e.clientY / Math.max(1, window.innerHeight);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.targetTouches[0];
      if (!t) return;
      const nx = t.clientX / Math.max(1, window.innerWidth);
      const ny = 1 - t.clientY / Math.max(1, window.innerHeight);
      pointer.x = nx;
      pointer.y = ny;
      pointer.prevX = nx;
      pointer.prevY = ny;
      pointer.initialized = true;
      pointer.burst = true;
      pointer.burstX = nx;
      pointer.burstY = ny;
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.targetTouches[0];
      if (!t) return;
      onMouseMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };

    const onTouchEnd = () => {
      pointer.initialized = false;
    };

    // Subtle scroll-driven crimson wisps ONLY on touch/mobile so thumb scrolling feels alive too
    let lastScrollY = window.scrollY;
    let scrollPhase = 0;
    const onTouchScroll = () => {
      if (fine) return;
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (Math.abs(dy) < 4) return;
      scrollPhase += 0.38;
      const nx = 0.5 + Math.sin(scrollPhase) * 0.34;
      const ny = dy > 0 ? 0.28 : 0.72;
      pointer.prevX = nx;
      pointer.prevY = ny;
      pointer.x = nx;
      pointer.y = ny;
      pointer.dx = Math.cos(scrollPhase) * 0.012;
      pointer.dy = Math.max(-0.04, Math.min(0.04, dy * 0.00075));
      pointer.moved = true;
      pointer.initialized = true;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onTouchScroll, { passive: true });

    let rafId = 0;
    let cleanupFluid = () => {};

    // Ethereal fast-fading silky crimson smoke trail (never blocks portrait or text!)
    const config = {
      SIM_RESOLUTION: 64,
      DYE_RESOLUTION: 512,
      DENSITY_DISSIPATION: 4.0,
      VELOCITY_DISSIPATION: 2.8,
      PRESSURE: 0.14,
      PRESSURE_ITERATIONS: 8,
      CURL: 18,
      SPLAT_RADIUS: 0.17,
      SPLAT_FORCE: 3800,
    };

    const run2DFallback = () => {
      const fb = document.createElement('canvas');
      fb.className = 'fluid-canvas';
      fb.setAttribute('aria-hidden', 'true');
      canvas.parentNode?.insertBefore(fb, canvas.nextSibling);
      canvas.style.display = 'none';
      const ctx = fb.getContext('2d');
      if (!ctx) {
        fb.remove();
        return;
      }

      const resize2d = () => {
        fb.width = window.innerWidth;
        fb.height = window.innerHeight;
      };
      resize2d();
      window.addEventListener('resize', resize2d);

      interface Puff {
        x: number;
        y: number;
        vx: number;
        vy: number;
        r: number;
        life: number;
      }
      const puffs: Puff[] = [];
      let lx = window.innerWidth * 0.5;
      let ly = window.innerHeight * 0.5;
      let hasL = false;

      const emit = (x: number, y: number, vx: number, vy: number, burst = false) => {
        const count = burst ? 14 : 2;
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = burst ? 2 + Math.random() * 4 : 0.4 + Math.random() * 1.1;
          puffs.push({
            x,
            y,
            vx: vx * 0.22 + Math.cos(ang) * spd,
            vy: vy * 0.22 + Math.sin(ang) * spd - 0.35,
            r: burst ? 20 + Math.random() * 24 : 14 + Math.random() * 16,
            life: 1,
          });
        }
        if (puffs.length > 260) puffs.splice(0, puffs.length - 260);
      };

      const on2dMove = (e: MouseEvent) => {
        if (!hasL) {
          lx = e.clientX;
          ly = e.clientY;
          hasL = true;
          return;
        }
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        const dist = Math.hypot(dx, dy);
        const steps = Math.min(8, Math.max(1, Math.floor(dist / 10)));
        for (let s = 1; s <= steps; s++) {
          const k = s / steps;
          emit(lx + dx * k, ly + dy * k, dx / steps, dy / steps);
        }
        lx = e.clientX;
        ly = e.clientY;
      };
      const on2dDown = (e: MouseEvent) => emit(e.clientX, e.clientY, 0, 0, true);
      const on2dTouchStart = (e: TouchEvent) => {
        const t = e.targetTouches[0];
        if (!t) return;
        lx = t.clientX;
        ly = t.clientY;
        hasL = true;
        emit(t.clientX, t.clientY, 0, 0, true);
      };
      const on2dTouchMove = (e: TouchEvent) => {
        const t = e.targetTouches[0];
        if (!t) return;
        on2dMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
      };
      const on2dTouchEnd = () => {
        hasL = false;
      };
      let fbScrollY = window.scrollY;
      let fbPhase = 0;
      const on2dScroll = () => {
        if (fine) return;
        const dy = window.scrollY - fbScrollY;
        fbScrollY = window.scrollY;
        if (Math.abs(dy) < 6) return;
        fbPhase += 0.45;
        emit(
          fb.width * (0.5 + Math.sin(fbPhase) * 0.32),
          fb.height * (dy > 0 ? 0.68 : 0.32),
          Math.cos(fbPhase) * 2.5,
          dy > 0 ? -3 : 3
        );
      };

      window.addEventListener('mousemove', on2dMove, { passive: true });
      window.addEventListener('mousedown', on2dDown, { passive: true });
      window.addEventListener('touchstart', on2dTouchStart, { passive: true });
      window.addEventListener('touchmove', on2dTouchMove, { passive: true });
      window.addEventListener('touchend', on2dTouchEnd, { passive: true });
      window.addEventListener('touchcancel', on2dTouchEnd, { passive: true });
      window.addEventListener('scroll', on2dScroll, { passive: true });

      const loop = () => {
        ctx.clearRect(0, 0, fb.width, fb.height);
        ctx.globalCompositeOperation = 'lighter';
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.r += 0.72;
          p.life -= 0.022;
          if (p.life <= 0) {
            puffs.splice(i, 1);
            continue;
          }
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(255, 22, 24, ${(p.life * 0.55).toFixed(3)})`);
          g.addColorStop(0.42, `rgba(175, 0, 0, ${(p.life * 0.28).toFixed(3)})`);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);

      cleanupFluid = () => {
        window.removeEventListener('mousemove', on2dMove);
        window.removeEventListener('mousedown', on2dDown);
        window.removeEventListener('touchstart', on2dTouchStart);
        window.removeEventListener('touchmove', on2dTouchMove);
        window.removeEventListener('touchend', on2dTouchEnd);
        window.removeEventListener('touchcancel', on2dTouchEnd);
        window.removeEventListener('scroll', on2dScroll);
        window.removeEventListener('resize', resize2d);
        fb.remove();
        canvas.style.display = '';
      };
    };

    const gl = (canvas.getContext('webgl2', {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    }) ||
      canvas.getContext('webgl', {
        alpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        preserveDrawingBuffer: false,
      })) as WebGL2RenderingContext | WebGLRenderingContext | null;

    if (!gl) {
      run2DFallback();
    } else {
      try {
        const isWebGL2 = 'createVertexArray' in gl;
        let texType: number;
        let rgbaFmt: { internal: number; format: number };
        let rgFmt: { internal: number; format: number };
        let rFmt: { internal: number; format: number };
        let supportLinear = false;

        const testRT = (internal: number, format: number, type: number) => {
          const t = gl.createTexture()!;
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, internal, 4, 4, 0, format, type, null);
          const f = gl.createFramebuffer()!;
          gl.bindFramebuffer(gl.FRAMEBUFFER, f);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
          const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
          gl.deleteFramebuffer(f);
          gl.deleteTexture(t);
          return ok;
        };

        if (isWebGL2) {
          const g2 = gl as WebGL2RenderingContext;
          g2.getExtension('EXT_color_buffer_float');
          supportLinear = Boolean(g2.getExtension('OES_texture_float_linear'));
          texType = g2.HALF_FLOAT;
          const okRGBA = testRT(g2.RGBA16F, g2.RGBA, texType);
          if (!okRGBA) throw new Error('WebGL2 RGBA16F not renderable');
          rgbaFmt = { internal: g2.RGBA16F, format: g2.RGBA };
          rgFmt = testRT(g2.RG16F, g2.RG, texType) ? { internal: g2.RG16F, format: g2.RG } : rgbaFmt;
          rFmt = testRT(g2.R16F, g2.RED, texType) ? { internal: g2.R16F, format: g2.RED } : rgFmt;
        } else {
          const extHalf = gl.getExtension('OES_texture_half_float');
          supportLinear = Boolean(gl.getExtension('OES_texture_half_float_linear'));
          if (!extHalf) throw new Error('No half-float extension');
          texType = extHalf.HALF_FLOAT_OES;
          if (!testRT(gl.RGBA, gl.RGBA, texType)) throw new Error('WebGL1 half-float not renderable');
          rgbaFmt = rgFmt = rFmt = { internal: gl.RGBA, format: gl.RGBA };
        }

        const filter = supportLinear ? gl.LINEAR : gl.NEAREST;

        const resize = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
          canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
        };
        resize();

        const compile = (type: number, src: string) => {
          const s = gl.createShader(type)!;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'compile error');
          return s;
        };

        const makeProg = (vs: string, fs: string) => {
          const p = gl.createProgram()!;
          gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
          gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
          gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link error');
          const uniforms: Record<string, WebGLUniformLocation | null> = {};
          const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
          for (let i = 0; i < count; i++) {
            const info = gl.getActiveUniform(p, i);
            if (info) uniforms[info.name] = gl.getUniformLocation(p, info.name);
          }
          return { prog: p, uniforms };
        };

        const baseVert = `
          precision highp float;
          attribute vec2 aPosition;
          varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
          uniform vec2 texelSize;
          void main () {
            vUv = aPosition * 0.5 + 0.5;
            vL = vUv - vec2(texelSize.x, 0.0);
            vR = vUv + vec2(texelSize.x, 0.0);
            vT = vUv + vec2(0.0, texelSize.y);
            vB = vUv - vec2(0.0, texelSize.y);
            gl_Position = vec4(aPosition, 0.0, 1.0);
          }
        `;

        const splatProg = makeProg(
          baseVert,
          `precision highp float;
           varying vec2 vUv;
           uniform sampler2D uTarget;
           uniform float aspectRatio;
           uniform vec3 color;
           uniform vec2 point;
           uniform float radius;
           void main () {
             vec2 p = vUv - point.xy;
             p.x *= aspectRatio;
             vec3 splat = exp(-dot(p, p) / radius) * color;
             vec3 base = texture2D(uTarget, vUv).xyz;
             gl_FragColor = vec4(base + splat, 1.0);
           }`
        );

        const advectProg = makeProg(
          baseVert,
          `precision highp float;
           varying vec2 vUv;
           uniform sampler2D uVelocity;
           uniform sampler2D uSource;
           uniform vec2 texelSize;
           uniform float dt;
           uniform float dissipation;
           void main () {
             vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
             vec4 result = texture2D(uSource, coord);
             gl_FragColor = result / (1.0 + dissipation * dt);
           }`
        );

        const curlProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uVelocity;
           void main () {
             float L = texture2D(uVelocity, vL).y;
             float R = texture2D(uVelocity, vR).y;
             float T = texture2D(uVelocity, vT).x;
             float B = texture2D(uVelocity, vB).x;
             gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
           }`
        );

        const vorticityProg = makeProg(
          baseVert,
          `precision highp float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uVelocity; uniform sampler2D uCurl;
           uniform float curl; uniform float dt;
           void main () {
             float L = texture2D(uCurl, vL).x;
             float R = texture2D(uCurl, vR).x;
             float T = texture2D(uCurl, vT).x;
             float B = texture2D(uCurl, vB).x;
             float C = texture2D(uCurl, vUv).x;
             vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
             force /= length(force) + 0.0001;
             force *= curl * C;
             force.y *= -1.0;
             gl_FragColor = vec4(texture2D(uVelocity, vUv).xy + force * dt, 0.0, 1.0);
           }`
        );

        const divergeProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uVelocity;
           void main () {
             float L = texture2D(uVelocity, vL).x;
             float R = texture2D(uVelocity, vR).x;
             float T = texture2D(uVelocity, vT).y;
             float B = texture2D(uVelocity, vB).y;
             vec2 C = texture2D(uVelocity, vUv).xy;
             if (vL.x < 0.0) L = -C.x;
             if (vR.x > 1.0) R = -C.x;
             if (vT.y > 1.0) T = -C.y;
             if (vB.y < 0.0) B = -C.y;
             gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
           }`
        );

        const clearProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv;
           uniform sampler2D uTexture; uniform float value;
           void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`
        );

        const pressureProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uPressure; uniform sampler2D uDivergence;
           void main () {
             float p = (texture2D(uPressure, vL).x + texture2D(uPressure, vR).x + texture2D(uPressure, vB).x + texture2D(uPressure, vT).x - texture2D(uDivergence, vUv).x) * 0.25;
             gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
           }`
        );

        const gradSubProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uPressure; uniform sampler2D uVelocity;
           void main () {
             vec2 vel = texture2D(uVelocity, vUv).xy;
             vel.xy -= vec2(texture2D(uPressure, vR).x - texture2D(uPressure, vL).x, texture2D(uPressure, vT).x - texture2D(uPressure, vB).x);
             gl_FragColor = vec4(vel, 0.0, 1.0);
           }`
        );

        // Premultiplied scarlet display shader strictly clamped to [0, 1] (zero NaN/grey boxes)
        const displayProg = makeProg(
          baseVert,
          `precision highp float;
           varying vec2 vUv;
           uniform sampler2D uTexture;
           void main () {
             vec3 c = clamp(texture2D(uTexture, vUv).rgb, 0.0, 1.0);
             float mag = max(c.r, max(c.g, c.b));
             float a = smoothstep(0.01, 0.85, mag) * 0.92;
             gl_FragColor = vec4(c * a, a);
           }`
        );

        const qb = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, qb);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
        const ib = gl.createBuffer()!;
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);

        const makeFBO = (w: number, h: number, fmt: { internal: number; format: number }, param: number) => {
          const tex = gl.createTexture()!;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internal, w, h, 0, fmt.format, texType, null);
          const fbo = gl.createFramebuffer()!;
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
          gl.viewport(0, 0, w, h);
          gl.clear(gl.COLOR_BUFFER_BIT);
          return {
            tex, fbo, w, h,
            attach(id: number) {
              gl.activeTexture(gl.TEXTURE0 + id);
              gl.bindTexture(gl.TEXTURE_2D, tex);
              return id;
            },
          };
        };

        type FBO = ReturnType<typeof makeFBO>;
        const makeDouble = (w: number, h: number, fmt: { internal: number; format: number }, param: number) => {
          let a = makeFBO(w, h, fmt, param);
          let b = makeFBO(w, h, fmt, param);
          return {
            w, h, texelSizeX: 1 / w, texelSizeY: 1 / h,
            get read() { return a; },
            get write() { return b; },
            swap() { const t = a; a = b; b = t; },
          };
        };

        const blit = (fbo: FBO | null) => {
          if (fbo) {
            gl.viewport(0, 0, fbo.w, fbo.h);
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.fbo);
          } else {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          }
          gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        };

        const getRes = (base: number) => {
          let ar = canvas.width / Math.max(1, canvas.height);
          if (ar < 1) ar = 1 / ar;
          const min = Math.round(base);
          const max = Math.round(base * ar);
          return canvas.width > canvas.height ? { w: max, h: min } : { w: min, h: max };
        };

        const simRes = getRes(config.SIM_RESOLUTION);
        const dyeRes = getRes(config.DYE_RESOLUTION);

        const velocity = makeDouble(simRes.w, simRes.h, rgFmt, filter);
        const dye = makeDouble(dyeRes.w, dyeRes.h, rgbaFmt, filter);
        const divergence = makeFBO(simRes.w, simRes.h, rFmt, gl.NEAREST);
        const curlFbo = makeFBO(simRes.w, simRes.h, rFmt, gl.NEAREST);
        const pressure = makeDouble(simRes.w, simRes.h, rFmt, gl.NEAREST);

        const correctRadius = (rad: number) => {
          const ar = canvas.width / Math.max(1, canvas.height);
          return ar > 1 ? rad * ar : rad;
        };

        const splat = (x: number, y: number, dx: number, dy: number, r: number, g: number, b: number) => {
          gl.disable(gl.BLEND);
          gl.useProgram(splatProg.prog);
          gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
          gl.uniform1f(splatProg.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height));
          gl.uniform2f(splatProg.uniforms.point, x, y);
          gl.uniform3f(splatProg.uniforms.color, dx, dy, 0);
          gl.uniform1f(splatProg.uniforms.radius, correctRadius(config.SPLAT_RADIUS / 100));
          blit(velocity.write);
          velocity.swap();

          gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
          gl.uniform3f(splatProg.uniforms.color, r, g, b);
          blit(dye.write);
          dye.swap();
        };

        // Subtle atmospheric opening wisps so hero opens clean around the portrait & mask
        splat(0.18, 0.56, 220, 70, 0.65, 0.03, 0.02);
        splat(0.84, 0.44, -220, -60, 0.65, 0.03, 0.02);

        let lastTime = performance.now();

        const step = (now: number) => {
          const dt = Math.min(0.0166, Math.max(0.004, (now - lastTime) / 1000));
          lastTime = now;

          if (pointer.moved) {
            pointer.moved = false;
            splat(
              pointer.x,
              pointer.y,
              pointer.dx * config.SPLAT_FORCE,
              pointer.dy * config.SPLAT_FORCE,
              0.78 + Math.random() * 0.2,
              0.015 + Math.random() * 0.02,
              0.015 + Math.random() * 0.015
            );
          }

          if (pointer.burst) {
            pointer.burst = false;
            splat(
              pointer.burstX,
              pointer.burstY,
              (Math.random() - 0.5) * 800,
              (Math.random() - 0.5) * 800,
              2.6,
              0.08,
              0.06
            );
          }

          gl.disable(gl.BLEND);

          gl.useProgram(curlProg.prog);
          gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
          blit(curlFbo);

          gl.useProgram(vorticityProg.prog);
          gl.uniform2f(vorticityProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(vorticityProg.uniforms.uVelocity, velocity.read.attach(0));
          gl.uniform1i(vorticityProg.uniforms.uCurl, curlFbo.attach(1));
          gl.uniform1f(vorticityProg.uniforms.curl, config.CURL);
          gl.uniform1f(vorticityProg.uniforms.dt, dt);
          blit(velocity.write);
          velocity.swap();

          gl.useProgram(divergeProg.prog);
          gl.uniform2f(divergeProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(divergeProg.uniforms.uVelocity, velocity.read.attach(0));
          blit(divergence);

          gl.useProgram(clearProg.prog);
          gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
          gl.uniform1f(clearProg.uniforms.value, config.PRESSURE);
          blit(pressure.write);
          pressure.swap();

          gl.useProgram(pressureProg.prog);
          gl.uniform2f(pressureProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(pressureProg.uniforms.uDivergence, divergence.attach(0));
          for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
            gl.uniform1i(pressureProg.uniforms.uPressure, pressure.read.attach(1));
            blit(pressure.write);
            pressure.swap();
          }

          gl.useProgram(gradSubProg.prog);
          gl.uniform2f(gradSubProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(gradSubProg.uniforms.uPressure, pressure.read.attach(0));
          gl.uniform1i(gradSubProg.uniforms.uVelocity, velocity.read.attach(1));
          blit(velocity.write);
          velocity.swap();

          gl.useProgram(advectProg.prog);
          gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          const vId = velocity.read.attach(0);
          gl.uniform1i(advectProg.uniforms.uVelocity, vId);
          gl.uniform1i(advectProg.uniforms.uSource, vId);
          gl.uniform1f(advectProg.uniforms.dt, dt);
          gl.uniform1f(advectProg.uniforms.dissipation, config.VELOCITY_DISSIPATION);
          blit(velocity.write);
          velocity.swap();

          gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
          gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
          gl.uniform1f(advectProg.uniforms.dissipation, config.DENSITY_DISSIPATION);
          blit(dye.write);
          dye.swap();

        // Bind default screen framebuffer BEFORE clearing so dye.read isn't wiped!
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.BLEND);
        gl.useProgram(displayProg.prog);
        gl.uniform1i(displayProg.uniforms.uTexture, dye.read.attach(0));
        blit(null);

          rafId = requestAnimationFrame(step);
        };

        rafId = requestAnimationFrame(step);
        window.addEventListener('resize', resize);
        cleanupFluid = () => window.removeEventListener('resize', resize);
      } catch {
        run2DFallback();
      }
    }

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(cursorRaf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onTouchScroll);
      cleanupFluid();
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <>
      {/* Smooth billowing crimson smoke/ember trail canvas */}
      <canvas ref={canvasRef} id="fluid2" className="fluid-canvas" aria-hidden="true" />
      <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
        <svg className="custom-cursor__arrow" viewBox="0 0 28 28" fill="currentColor">
          <path d="M3 2L24 11L13.5 14L10.5 24.5L3 2Z" />
        </svg>
        <div className="custom-cursor__view-badge">
          <svg className="custom-cursor__view-ring" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i * 15 * Math.PI) / 180;
              const r1 = i % 2 === 0 ? 40 : 45;
              const r2 = i % 2 === 0 ? 58 : 51;
              return (
                <line
                  key={i}
                  x1={60 + Math.cos(a) * r1}
                  y1={60 + Math.sin(a) * r1}
                  x2={60 + Math.cos(a) * r2}
                  y2={60 + Math.sin(a) * r2}
                  stroke="currentColor"
                  strokeWidth={i % 2 === 0 ? 1.8 : 1}
                />
              );
            })}
          </svg>
          <span>VIEW</span>
        </div>
      </div>
    </>
  );
}
