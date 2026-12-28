import { useEffect, useRef } from 'react';

/**
 * Real WebGL Navier-Stokes fluid dye simulation (#fluid2 replica) emitting
 * billowing crimson-red smoke/ember plumes from pointer movement, paired with
 * a crisp sharp crimson arrow cursor and contextual spinning "VIEW" ring.
 */
export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    const cursor = cursorRef.current;
    if (!canvas || prefersReduced) return;

    // --------------------------------------------------------
    // Custom Pointer Arrow / Contextual Spinning "VIEW" Ring
    // --------------------------------------------------------
    const fine = window.matchMedia('(pointer: fine)').matches;
    let cursorRaf = 0;
    const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const target = { x: pos.x, y: pos.y };

    if (fine && cursor) {
      document.body.classList.add('has-custom-cursor');
      const tickCursor = () => {
        pos.x += (target.x - pos.x) * 0.28;
        pos.y += (target.y - pos.y) * 0.28;
        cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        cursorRaf = requestAnimationFrame(tickCursor);
      };
      tickCursor();
    }

    // --------------------------------------------------------
    // WebGL Fluid Simulation (with 2D Smoke Plume Fallback)
    // --------------------------------------------------------
    let rafId = 0;
    let cleanupFluid = () => {};

    const params = {
      SIM_RESOLUTION: 128,
      DYE_RESOLUTION: 512,
      DENSITY_DISSIPATION: 0.965,
      VELOCITY_DISSIPATION: 0.975,
      PRESSURE_ITERATIONS: 16,
      CURL: 26,
      SPLAT_RADIUS: 0.0042,
      SPLAT_FORCE: 5200,
    };

    const pointer = {
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      dx: 0,
      dy: 0,
      moved: false,
    };

    const onPointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;

      const nx = e.clientX / window.innerWidth;
      const ny = 1 - e.clientY / window.innerHeight;
      pointer.dx = (nx - pointer.x) * 1.45;
      pointer.dy = (ny - pointer.y) * 1.45;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.moved = true;

      if (cursor) {
        const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const isView = Boolean(el?.closest('[data-cursor="view"]'));
        const isInteractive = Boolean(el?.closest('a, button, input, textarea, [role="button"]'));
        const isRed = Boolean(el?.closest('[data-red-band="true"], .contact-drawer, .preloader'));
        cursor.classList.toggle('is-view', isView);
        cursor.classList.toggle('is-hover', isInteractive && !isView);
        cursor.classList.toggle('is-on-red', isRed);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const gl = (canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false }) ||
      canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false })) as
      | WebGL2RenderingContext
      | WebGLRenderingContext
      | null;

    if (gl) {
      try {
        const isWebGL2 = 'createVertexArray' in gl;
        const extColorBufferFloat = isWebGL2
          ? gl.getExtension('EXT_color_buffer_float')
          : null;
        const extHalfFloat = !isWebGL2 ? gl.getExtension('OES_texture_half_float') : null;
        const linearHalf = isWebGL2
          ? gl.getExtension('OES_texture_float_linear')
          : gl.getExtension('OES_texture_half_float_linear');

        const hasFloatRT = isWebGL2 ? Boolean(extColorBufferFloat) : Boolean(extHalfFloat);
        const texType = hasFloatRT
          ? isWebGL2
            ? (gl as WebGL2RenderingContext).HALF_FLOAT
            : extHalfFloat!.HALF_FLOAT_OES
          : gl.UNSIGNED_BYTE;
        const rgbaInternal = hasFloatRT && isWebGL2 ? (gl as WebGL2RenderingContext).RGBA16F : gl.RGBA;
        const rgInternal = hasFloatRT && isWebGL2 ? (gl as WebGL2RenderingContext).RG16F : gl.RGBA;
        const rgFormat = hasFloatRT && isWebGL2 ? (gl as WebGL2RenderingContext).RG : gl.RGBA;
        const rInternal = hasFloatRT && isWebGL2 ? (gl as WebGL2RenderingContext).R16F : gl.RGBA;
        const rFormat = hasFloatRT && isWebGL2 ? (gl as WebGL2RenderingContext).RED : gl.RGBA;
        const filter = hasFloatRT && linearHalf ? gl.LINEAR : gl.NEAREST;

        if (!hasFloatRT) {
          throw new Error('Floating-point render targets unavailable; falling back to 2D smoke plumes');
        }

        const resize = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.floor(window.innerWidth * dpr);
          canvas.height = Math.floor(window.innerHeight * dpr);
        };
        resize();

        const compile = (type: number, src: string) => {
          const s = gl.createShader(type)!;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            throw new Error(gl.getShaderInfoLog(s) || 'shader error');
          }
          return s;
        };

        const makeProg = (vs: string, fs: string) => {
          const p = gl.createProgram()!;
          gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
          gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
          gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(p) || 'link error');
          }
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
          varying vec2 vUv;
          varying vec2 vL;
          varying vec2 vR;
          varying vec2 vT;
          varying vec2 vB;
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
             gl_FragColor = result * dissipation;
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
             float vorticity = R - L - T + B;
             gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
           }`
        );

        const vorticityProg = makeProg(
          baseVert,
          `precision highp float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uVelocity;
           uniform sampler2D uCurl;
           uniform float curl;
           uniform float dt;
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
             vec2 vel = texture2D(uVelocity, vUv).xy;
             gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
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
             if (vL.x < 0.0) { L = -C.x; }
             if (vR.x > 1.0) { R = -C.x; }
             if (vT.y > 1.0) { T = -C.y; }
             if (vB.y < 0.0) { B = -C.y; }
             float div = 0.5 * (R - L + T - B);
             gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
           }`
        );

        const clearProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv;
           uniform sampler2D uTexture;
           uniform float value;
           void main () {
             gl_FragColor = value * texture2D(uTexture, vUv);
           }`
        );

        const pressureProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uPressure;
           uniform sampler2D uDivergence;
           void main () {
             float L = texture2D(uPressure, vL).x;
             float R = texture2D(uPressure, vR).x;
             float T = texture2D(uPressure, vT).x;
             float B = texture2D(uPressure, vB).x;
             float div = texture2D(uDivergence, vUv).x;
             float p = (L + R + B + T - div) * 0.25;
             gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
           }`
        );

        const gradSubProg = makeProg(
          baseVert,
          `precision mediump float;
           varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
           uniform sampler2D uPressure;
           uniform sampler2D uVelocity;
           void main () {
             float L = texture2D(uPressure, vL).x;
             float R = texture2D(uPressure, vR).x;
             float T = texture2D(uPressure, vT).x;
             float B = texture2D(uPressure, vB).x;
             vec2 vel = texture2D(uVelocity, vUv).xy;
             vel.xy -= vec2(R - L, T - B);
             gl_FragColor = vec4(vel, 0.0, 1.0);
           }`
        );

        const displayProg = makeProg(
          baseVert,
          `precision highp float;
           varying vec2 vUv;
           uniform sampler2D uTexture;
           void main () {
             vec3 c = texture2D(uTexture, vUv).rgb;
             float peak = max(c.r, max(c.g, c.b));
             float alpha = clamp(peak * 1.15, 0.0, 0.92);
             // Boost bright ember core cleanly toward crimson/scarlet
             vec3 col = vec3(c.r * 1.25, c.g * 0.45, c.b * 0.42);
             gl_FragColor = vec4(col, alpha);
           }`
        );

        const quadBuf = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
        const idxBuf = gl.createBuffer()!;
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);

        const makeFBO = (w: number, h: number, intFmt: number, fmt: number, param: number) => {
          const tex = gl.createTexture()!;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, intFmt, w, h, 0, fmt, texType, null);

          const fbo = gl.createFramebuffer()!;
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
            throw new Error('Incomplete fluid FBO');
          }
          gl.viewport(0, 0, w, h);
          gl.clear(gl.COLOR_BUFFER_BIT);

          return {
            tex,
            fbo,
            w,
            h,
            attach(id: number) {
              gl.activeTexture(gl.TEXTURE0 + id);
              gl.bindTexture(gl.TEXTURE_2D, tex);
              return id;
            },
          };
        };

        type FBO = ReturnType<typeof makeFBO>;
        const makeDoubleFBO = (w: number, h: number, intFmt: number, fmt: number, param: number) => {
          let fbo1 = makeFBO(w, h, intFmt, fmt, param);
          let fbo2 = makeFBO(w, h, intFmt, fmt, param);
          return {
            w,
            h,
            texelSizeX: 1 / w,
            texelSizeY: 1 / h,
            get read() {
              return fbo1;
            },
            get write() {
              return fbo2;
            },
            swap() {
              const t = fbo1;
              fbo1 = fbo2;
              fbo2 = t;
            },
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

        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        const simW = Math.round(params.SIM_RESOLUTION * Math.max(1, aspect));
        const simH = params.SIM_RESOLUTION;
        const dyeW = Math.round(params.DYE_RESOLUTION * Math.max(1, aspect));
        const dyeH = params.DYE_RESOLUTION;

        const velocity = makeDoubleFBO(simW, simH, rgInternal, rgFormat, filter);
        const dye = makeDoubleFBO(dyeW, dyeH, rgbaInternal, gl.RGBA, filter);
        const divergence = makeFBO(simW, simH, rInternal, rFormat, gl.NEAREST);
        const curlFbo = makeFBO(simW, simH, rInternal, rFormat, gl.NEAREST);
        const pressure = makeDoubleFBO(simW, simH, rInternal, rFormat, gl.NEAREST);

        const splat = (x: number, y: number, dx: number, dy: number, r: number, g: number, b: number) => {
          gl.useProgram(splatProg.prog);
          gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
          gl.uniform1f(splatProg.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height));
          gl.uniform2f(splatProg.uniforms.point, x, y);
          gl.uniform3f(splatProg.uniforms.color, dx, dy, 0);
          gl.uniform1f(splatProg.uniforms.radius, params.SPLAT_RADIUS);
          blit(velocity.write);
          velocity.swap();

          gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
          gl.uniform3f(splatProg.uniforms.color, r, g, b);
          gl.uniform1f(splatProg.uniforms.radius, params.SPLAT_RADIUS * 1.45);
          blit(dye.write);
          dye.swap();
        };

        // Gentle opening crimson plume on mount
        splat(0.68, 0.54, -90, 40, 0.95, 0.08, 0.06);
        splat(0.32, 0.42, 80, -30, 0.72, 0.05, 0.04);

        let lastTime = performance.now();
        let ambientTick = 0;

        const step = (now: number) => {
          const dt = Math.min(0.016, Math.max(0.004, (now - lastTime) / 1000));
          lastTime = now;
          ambientTick += dt;

          if (pointer.moved) {
            pointer.moved = false;
            const speed = Math.hypot(pointer.dx, pointer.dy);
            const boost = Math.min(1.6, 0.6 + speed * 8);
            splat(
              pointer.x,
              pointer.y,
              pointer.dx * params.SPLAT_FORCE,
              pointer.dy * params.SPLAT_FORCE,
              0.92 * boost,
              0.06 * boost,
              0.05 * boost
            );
          } else if (ambientTick > 0.25) {
            // Subtle idle crimson ember halo around cursor just like meermohsin.me
            ambientTick = 0;
            const a = now * 0.003;
            splat(
              pointer.x,
              pointer.y,
              Math.cos(a) * 18,
              Math.sin(a) * 18 + 14,
              0.28,
              0.018,
              0.014
            );
          }

          gl.disable(gl.BLEND);

          // Curl
          gl.useProgram(curlProg.prog);
          gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
          blit(curlFbo);

          // Vorticity confinement
          gl.useProgram(vorticityProg.prog);
          gl.uniform2f(vorticityProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(vorticityProg.uniforms.uVelocity, velocity.read.attach(0));
          gl.uniform1i(vorticityProg.uniforms.uCurl, curlFbo.attach(1));
          gl.uniform1f(vorticityProg.uniforms.curl, params.CURL);
          gl.uniform1f(vorticityProg.uniforms.dt, dt);
          blit(velocity.write);
          velocity.swap();

          // Divergence
          gl.useProgram(divergeProg.prog);
          gl.uniform2f(divergeProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(divergeProg.uniforms.uVelocity, velocity.read.attach(0));
          blit(divergence);

          // Clear pressure
          gl.useProgram(clearProg.prog);
          gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
          gl.uniform1f(clearProg.uniforms.value, 0.8);
          blit(pressure.write);
          pressure.swap();

          // Jacobi pressure solve
          gl.useProgram(pressureProg.prog);
          gl.uniform2f(pressureProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(pressureProg.uniforms.uDivergence, divergence.attach(0));
          for (let i = 0; i < params.PRESSURE_ITERATIONS; i++) {
            gl.uniform1i(pressureProg.uniforms.uPressure, pressure.read.attach(1));
            blit(pressure.write);
            pressure.swap();
          }

          // Gradient subtract
          gl.useProgram(gradSubProg.prog);
          gl.uniform2f(gradSubProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(gradSubProg.uniforms.uPressure, pressure.read.attach(0));
          gl.uniform1i(gradSubProg.uniforms.uVelocity, velocity.read.attach(1));
          blit(velocity.write);
          velocity.swap();

          // Advect velocity
          gl.useProgram(advectProg.prog);
          gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          const vId = velocity.read.attach(0);
          gl.uniform1i(advectProg.uniforms.uVelocity, vId);
          gl.uniform1i(advectProg.uniforms.uSource, vId);
          gl.uniform1f(advectProg.uniforms.dt, dt);
          gl.uniform1f(advectProg.uniforms.dissipation, params.VELOCITY_DISSIPATION);
          blit(velocity.write);
          velocity.swap();

          // Advect dye
          gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
          gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
          gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
          gl.uniform1f(advectProg.uniforms.dissipation, params.DENSITY_DISSIPATION);
          blit(dye.write);
          dye.swap();

          // Display
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          gl.useProgram(displayProg.prog);
          gl.uniform1i(displayProg.uniforms.uTexture, dye.read.attach(0));
          blit(null);

          rafId = requestAnimationFrame(step);
        };

        rafId = requestAnimationFrame(step);
        window.addEventListener('resize', resize);
        cleanupFluid = () => {
          window.removeEventListener('resize', resize);
        };
      } catch {
        // Fresh canvas element required because a canvas locked to WebGL cannot yield a 2D context
        const fbCanvas = document.createElement('canvas');
        fbCanvas.className = 'fluid-canvas';
        fbCanvas.setAttribute('aria-hidden', 'true');
        canvas.parentNode?.insertBefore(fbCanvas, canvas.nextSibling);
        canvas.style.display = 'none';
        const ctx = fbCanvas.getContext('2d');
        if (ctx) {
          const puffs: { x: number; y: number; vx: number; vy: number; r: number; life: number }[] = [];
          const resize2d = () => {
            fbCanvas.width = window.innerWidth;
            fbCanvas.height = window.innerHeight;
          };
          resize2d();
          const push2d = (e: PointerEvent) => {
            for (let i = 0; i < 3; i++) {
              puffs.push({
                x: e.clientX,
                y: e.clientY,
                vx: (Math.random() - 0.5) * 1.8,
                vy: (Math.random() - 0.5) * 1.8 - 0.6,
                r: 22 + Math.random() * 26,
                life: 1,
              });
            }
          };
          window.addEventListener('pointermove', push2d, { passive: true });
          window.addEventListener('resize', resize2d);
          const loop2d = () => {
            ctx.clearRect(0, 0, fbCanvas.width, fbCanvas.height);
            ctx.globalCompositeOperation = 'screen';
            for (let i = puffs.length - 1; i >= 0; i--) {
              const p = puffs[i];
              p.x += p.vx;
              p.y += p.vy;
              p.r += 1.05;
              p.life -= 0.024;
              if (p.life <= 0) {
                puffs.splice(i, 1);
                continue;
              }
              const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
              g.addColorStop(0, `rgba(255, 28, 28, ${(p.life * 0.45).toFixed(3)})`);
              g.addColorStop(0.5, `rgba(153, 0, 0, ${(p.life * 0.24).toFixed(3)})`);
              g.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.fill();
            }
            rafId = requestAnimationFrame(loop2d);
          };
          rafId = requestAnimationFrame(loop2d);
          cleanupFluid = () => {
            window.removeEventListener('pointermove', push2d);
            window.removeEventListener('resize', resize2d);
            fbCanvas.remove();
            canvas.style.display = '';
          };
        } else {
          fbCanvas.remove();
          canvas.style.display = '';
        }
      }
    }

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(cursorRaf);
      window.removeEventListener('pointermove', onPointerMove);
      cleanupFluid();
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <>
      {/* Full-viewport interactive crimson fluid shader canvas */}
      <canvas ref={canvasRef} id="fluid-canvas" className="fluid-canvas" aria-hidden="true" />

      {/* Custom sharp crimson arrow + glowing orb + contextual spinning "VIEW" ring */}
      <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
        <span className="custom-cursor__halo" />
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
