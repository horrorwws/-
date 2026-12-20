/* ==========================================================================
   ELASTIC BIG-HEAD WEBGL PORTRAIT ENGINE
   128x128 Deformable Mesh · Damped Spring Wave · 16-Dir Gaze · Skin-Mask Blush
   ========================================================================== */

class ElasticPortraitEngine {
  constructor(containerEl, config) {
    this.container = containerEl;
    this.config = config;
    this.P = config.physics;
    this.N = this.P.gridN;
    this.vertsPerSide = this.N + 1;
    this.numVerts = this.vertsPerSide * this.vertsPerSide;

    // Physics arrays (per vertex)
    this.restX = new Float32Array(this.numVerts);
    this.restY = new Float32Array(this.numVerts);
    this.uvArr = new Float32Array(this.numVerts * 2);
    this.dispX = new Float32Array(this.numVerts);
    this.dispY = new Float32Array(this.numVerts);
    this.velX = new Float32Array(this.numVerts);
    this.velY = new Float32Array(this.numVerts);
    this.posArr = new Float32Array(this.numVerts * 2);

    // Grab state
    this.isGrabbing = false;
    this.activePointerId = null;
    this.grabStartUV = { u: 0.5, v: 0.5 };
    this.grabDeltaUV = { u: 0, v: 0 };
    this.grabWeights = new Float32Array(this.numVerts);
    this.grabBaseDispX = new Float32Array(this.numVerts);
    this.grabBaseDispY = new Float32Array(this.numVerts);
    this.maxDragDistUV = 0;

    // Blush state (material UV)
    this.blushCenter = { u: 0.5, v: 0.5 };
    this.blushLevel = 0;
    this.blushPhase = 'idle'; // 'idle' | 'drag' | 'peak_hold' | 'fade'
    this.blushTimer = 0;

    // Expression & Gaze state
    this.textures = {};
    this.texReady = {};
    this.currentKey = 'rest';
    this.prevKey = 'rest';
    this.crossfade = 1.0;
    this.blinkPhase = 'idle';
    this.blinkTimer = 2.6;
    this.pokeTimer = 0;
    this.pokeExpr = 'shock';
    this.gazeIndex = -1;
    this.pointerInWindow = false;
    this.lastPointerClient = { x: 0, y: 0 };

    // Hit-test alpha canvas
    this.hitCanvas = document.createElement('canvas');
    this.hitCtx = this.hitCanvas.getContext('2d', { willReadFrequently: true });
    this.hitData = null;

    this.rafId = null;
    this.lastTime = performance.now();
    this.accTime = 0;
    this.contextLost = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._buildDOM();
    this._initMeshData();
    this._initWebGL();
    this._bindEvents();
    this._loadAssets();
    this._startLoop();
  }

  _buildDOM() {
    this.container.innerHTML = '';
    this.container.style.position = 'relative';
    this.container.style.touchAction = 'pan-y'; // mobile vertical scroll safe until hitting opaque skin

    this.fallbackImg = document.createElement('img');
    this.fallbackImg.src = this.config.fallbackPng || this.config.rest;
    this.fallbackImg.alt = '吴文帅 互动头像';
    this.fallbackImg.className = 'portrait-fallback-img';
    this.fallbackImg.draggable = false;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'portrait-webgl-canvas';
    this.canvas.setAttribute('aria-label', '可拖拽弹性大头互动头像');

    this.container.appendChild(this.fallbackImg);
    this.container.appendChild(this.canvas);
  }

  _initMeshData() {
    const N = this.N;
    const S = this.P.expandScale; // 1.7
    // Map mesh vertex i,j in [0..N] to expanded UV [-0.35 .. 1.35]
    const minUV = 0.5 - S * 0.5;
    for (let j = 0; j <= N; j++) {
      const tY = j / N;
      const v = minUV + tY * S;
      // NDC Y: +1 top, -1 bottom
      const ndcY = 1.0 - tY * 2.0;
      for (let i = 0; i <= N; i++) {
        const tX = i / N;
        const u = minUV + tX * S;
        const ndcX = tX * 2.0 - 1.0;
        const idx = j * this.vertsPerSide + i;
        this.restX[idx] = ndcX;
        this.restY[idx] = ndcY;
        this.posArr[idx * 2] = ndcX;
        this.posArr[idx * 2 + 1] = ndcY;
        this.uvArr[idx * 2] = u;
        this.uvArr[idx * 2 + 1] = v;
      }
    }

    // Build triangle indices
    const indices = new Uint16Array(N * N * 6);
    let ptr = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * this.vertsPerSide + i;
        const b = a + 1;
        const c = a + this.vertsPerSide;
        const d = c + 1;
        indices[ptr++] = a;
        indices[ptr++] = c;
        indices[ptr++] = b;
        indices[ptr++] = b;
        indices[ptr++] = c;
        indices[ptr++] = d;
      }
    }
    this.indices = indices;
  }

  _initWebGL() {
    const gl = this.canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    if (!gl) {
      this.canvas.style.display = 'none';
      return;
    }
    this.gl = gl;

    const vsSrc = `
      attribute vec2 aPos;
      attribute vec2 aUV;
      varying vec2 vUV;
      void main() {
        vUV = aUV;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 vUV;
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform sampler2D uSkinMask;
      uniform float uCrossfade;
      uniform vec2 uBlushCenter;
      uniform vec2 uBlushRadius;
      uniform float uBlushIntensity;

      vec4 samplePortrait(sampler2D tex, vec2 uv) {
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          return vec4(0.0);
        }
        return texture2D(tex, uv);
      }

      void main() {
        vec4 colA = samplePortrait(uTexA, vUV);
        vec4 colB = samplePortrait(uTexB, vUV);
        vec4 col = mix(colA, colB, clamp(uCrossfade, 0.0, 1.0));
        if (col.a < 0.004) discard;

        // Un-premultiply safely to apply skin-hugging blush without dark borders
        vec3 baseRgb = col.rgb / max(col.a, 0.004);

        // Skin mask & material-UV elliptical Gaussian blush
        float skin = 0.0;
        if (vUV.x >= 0.0 && vUV.x <= 1.0 && vUV.y >= 0.0 && vUV.y <= 1.0) {
          skin = texture2D(uSkinMask, vUV).r;
        }
        vec2 d = (vUV - uBlushCenter) / max(uBlushRadius, vec2(0.001));
        float gauss = exp(-0.5 * dot(d, d));
        float blushAmt = clamp(gauss * skin * uBlushIntensity, 0.0, 0.72);

        // Warm rosy flush preserving skin texture luminance
        vec3 warmFlush = vec3(
          min(1.0, baseRgb.r * 1.18 + 0.14),
          baseRgb.g * 0.80,
          baseRgb.b * 0.74
        );
        vec3 finalRgb = mix(baseRgb, warmFlush, blushAmt);

        // Re-premultiply alpha
        gl_FragColor = vec4(finalRgb * col.a, col.a);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('Shader compile error:', gl.getShaderInfoLog(s));
      }
      return s;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.program = prog;

    // Buffers
    this.posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.posArr, gl.DYNAMIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    this.uvBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.uvArr, gl.STATIC_DRAW);
    const aUV = gl.getAttribLocation(prog, 'aUV');
    gl.enableVertexAttribArray(aUV);
    gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0);

    this.idxBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);

    // Uniforms
    this.uTexA = gl.getUniformLocation(prog, 'uTexA');
    this.uTexB = gl.getUniformLocation(prog, 'uTexB');
    this.uSkinMask = gl.getUniformLocation(prog, 'uSkinMask');
    this.uCrossfade = gl.getUniformLocation(prog, 'uCrossfade');
    this.uBlushCenter = gl.getUniformLocation(prog, 'uBlushCenter');
    this.uBlushRadius = gl.getUniformLocation(prog, 'uBlushRadius');
    this.uBlushIntensity = gl.getUniformLocation(prog, 'uBlushIntensity');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    this._resizeCanvas();
  }

  _resizeCanvas() {
    if (!this.gl) return;
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(200, Math.round(Math.min(rect.width, rect.height) * this.P.expandScale));
    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  _uploadTexture(key, img, premultiply = true) {
    const gl = this.gl;
    if (!gl || this.contextLost) return;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    this.textures[key] = tex;
    this.texReady[key] = true;
  }

  _loadImage(src, onload) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => onload(img);
    img.src = src;
  }

  _loadAssets() {
    // 1. Load Rest + SkinMask immediately for first paint
    this._loadImage(this.config.rest, (img) => {
      this._buildHitCanvas(img);
      this._uploadTexture('rest', img, true);
      this.fallbackImg.style.opacity = '0';
      // 2. Batch-preload essential expressions next
      const core = ['half', 'closed', 'shock', 'ouch'];
      core.forEach(k => {
        if (this.config[k]) {
          this._loadImage(this.config[k], (im) => this._uploadTexture(k, im, true));
        }
      });
      // 3. Stagger 16-direction gaze textures gently
      if (Array.isArray(this.config.gaze)) {
        this.config.gaze.forEach((url, idx) => {
          setTimeout(() => {
            this._loadImage(url, (im) => this._uploadTexture(`gaze-${idx}`, im, true));
          }, 40 + idx * 25);
        });
      }
    });

    this._loadImage(this.config.skinMask, (img) => {
      this._uploadTexture('skinMask', img, false);
    });
  }

  _buildHitCanvas(img) {
    this.hitCanvas.width = 256;
    this.hitCanvas.height = 256;
    this.hitCtx.clearRect(0, 0, 256, 256);
    this.hitCtx.drawImage(img, 0, 0, 256, 256);
    this.hitData = this.hitCtx.getImageData(0, 0, 256, 256).data;
  }

  _sampleAlphaAtUV(u, v) {
    if (!this.hitData || u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const x = Math.min(255, Math.max(0, Math.floor(u * 255)));
    const y = Math.min(255, Math.max(0, Math.floor(v * 255)));
    return this.hitData[(y * 256 + x) * 4 + 3] / 255;
  }

  // Convert client pointer position to expanded mesh NDC & portrait UV (accounting for current deformation approx)
  _clientToCanvasUV(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;   // 0..1 across expanded canvas
    const ny = (clientY - rect.top) / rect.height;   // 0..1 across expanded canvas
    const S = this.P.expandScale;
    const minUV = 0.5 - S * 0.5;
    const u = minUV + nx * S;
    const v = minUV + ny * S;
    const ndcX = nx * 2 - 1;
    const ndcY = 1 - ny * 2;
    return { u, v, ndcX, ndcY };
  }

  // Nearest deformed node -> material UV hit test
  _findHitMaterialUV(ndcX, ndcY) {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.numVerts; i++) {
      const cx = this.restX[i] + this.dispX[i];
      const cy = this.restY[i] + this.dispY[i];
      const d = (cx - ndcX) ** 2 + (cy - ndcY) ** 2;
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return null;
    const u = this.uvArr[bestIdx * 2];
    const v = this.uvArr[bestIdx * 2 + 1];
    return { u, v, alpha: this._sampleAlphaAtUV(u, v) };
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._resizeCanvas());

    window.addEventListener('mousemove', (e) => {
      this.pointerInWindow = true;
      this.lastPointerClient = { x: e.clientX, y: e.clientY };
      this._updateGazeDirection(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const pt = this._clientToCanvasUV(e.clientX, e.clientY);
      const hit = this._findHitMaterialUV(pt.ndcX, pt.ndcY);
      if (!hit || hit.alpha < 0.12) return; // Transparent region passes through

      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      this.activePointerId = e.pointerId;
      this.isGrabbing = true;
      this.maxDragDistUV = 0;
      this.grabStartUV = { u: pt.u, v: pt.v };
      this.grabDeltaUV = { u: 0, v: 0 };

      // Record material UV blush center (deforms with face)
      this.blushCenter = { u: hit.u, v: hit.v };

      // Precompute Gaussian weights around grabbed material UV & take over seamlessly from current displacement
      const r2 = 2 * this.P.grabRadiusUV * this.P.grabRadiusUV;
      for (let i = 0; i < this.numVerts; i++) {
        const du = this.uvArr[i * 2] - hit.u;
        const dv = this.uvArr[i * 2 + 1] - hit.v;
        const w = Math.exp(-(du * du + dv * dv) / r2);
        this.grabWeights[i] = w > 0.005 ? w : 0;
        this.grabBaseDispX[i] = this.dispX[i];
        this.grabBaseDispY[i] = this.dispY[i];
      }

      // Check landmark click reaction
      this._checkLandmarkReaction(hit.u, hit.v);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isGrabbing || e.pointerId !== this.activePointerId) return;
      const pt = this._clientToCanvasUV(e.clientX, e.clientY);
      const rawDu = pt.u - this.grabStartUV.u;
      const rawDv = pt.v - this.grabStartUV.v;
      const rawLen = Math.hypot(rawDu, rawDv);
      if (rawLen > this.maxDragDistUV) this.maxDragDistUV = rawLen;

      // Smooth asymptotic cap (~0.24 UV max displacement)
      const maxD = this.P.maxDispUV;
      const scale = rawLen > 1e-5 ? (maxD * Math.tanh(rawLen / maxD)) / rawLen : 0;
      this.grabDeltaUV = { u: rawDu * scale, v: rawDv * scale };

      // Convert UV delta to NDC delta (S = expandScale -> 2 NDC units = S UV units)
      const uvToNdc = 2.0 / this.P.expandScale;
      const targetNdcDx = this.grabDeltaUV.u * uvToNdc;
      const targetNdcDy = -this.grabDeltaUV.v * uvToNdc;

      for (let i = 0; i < this.numVerts; i++) {
        const w = this.grabWeights[i];
        if (w > 0) {
          this.dispX[i] = this.grabBaseDispX[i] + (targetNdcDx - this.grabBaseDispX[i] * 0.35) * w;
          this.dispY[i] = this.grabBaseDispY[i] + (targetNdcDy - this.grabBaseDispY[i] * 0.35) * w;
          this.velX[i] = 0;
          this.velY[i] = 0;
        }
      }

      // Activate blush only after genuine drag motion (> 0.008 UV)
      if (this.maxDragDistUV > 0.008) {
        this.blushPhase = 'drag';
        const targetBlush = Math.min(0.85, (this.maxDragDistUV / 0.14) * this.P.blushGain);
        this.blushLevel = Math.max(this.blushLevel, targetBlush);
      }
    });

    const releaseGrab = (e) => {
      if (!this.isGrabbing) return;
      if (e && e.pointerId !== undefined && this.canvas.hasPointerCapture(e.pointerId)) {
        try { this.canvas.releasePointerCapture(e.pointerId); } catch {}
      }
      this.isGrabbing = false;
      this.activePointerId = null;

      // Trigger release blush peak + hold + 4.5s fade only if an actual drag occurred
      if (this.maxDragDistUV > 0.008) {
        this.blushPhase = 'peak_hold';
        this.blushTimer = 0;
        this.blushLevel = Math.max(this.blushLevel, this.P.blushGain);
        this.pokeExpr = this.maxDragDistUV > 0.09 ? 'ouch' : 'shock';
        this.pokeTimer = 0.42;
      }
    };

    this.canvas.addEventListener('pointerup', releaseGrab);
    this.canvas.addEventListener('pointercancel', releaseGrab);
    this.canvas.addEventListener('lostpointercapture', releaseGrab);
    window.addEventListener('blur', () => releaseGrab());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) releaseGrab();
      else this.lastTime = performance.now();
    });

    // WebGL context loss / restore handling
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.fallbackImg.style.opacity = '1';
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this._initWebGL();
      this._loadAssets();
    });
  }

  _checkLandmarkReaction(u, v) {
    const R = this.config.facialRegions;
    const hitDist = (reg) => Math.hypot(u - reg.u, v - reg.v) <= reg.r;
    if (hitDist(R.leftEye) || hitDist(R.rightEye)) {
      this.pokeExpr = 'closed';
      this.pokeTimer = 0.25;
    } else if (hitDist(R.mouth) || hitDist(R.nose)) {
      this.pokeExpr = 'shock';
      this.pokeTimer = 0.35;
    }
  }

  _updateGazeDirection(clientX, clientY) {
    const rect = this.container.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.44;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 28) {
      this.gazeIndex = -1;
      return;
    }
    let ang = Math.atan2(dy, dx);
    if (ang < 0) ang += Math.PI * 2;
    this.gazeIndex = Math.round((ang / (Math.PI * 2)) * 16) % 16;
  }

  _stepPhysics(dt) {
    if (this.isGrabbing) return;
    const { omega, dampingRatio, coupling } = this.P;
    const omega2 = omega * omega;
    const gamma = 2 * dampingRatio * omega;
    const V = this.vertsPerSide;
    const N = this.N;

    // Pass 1 (Jacobi): compute all velocities from current displacements (no in-place read/write skew)
    for (let j = 1; j < N; j++) {
      const row = j * V;
      for (let i = 1; i < N; i++) {
        const idx = row + i;
        const dx = this.dispX[idx];
        const dy = this.dispY[idx];
        const vx = this.velX[idx];
        const vy = this.velY[idx];

        // 4-neighbor discrete Laplacian
        const lapX = 0.25 * (this.dispX[idx - 1] + this.dispX[idx + 1] + this.dispX[idx - V] + this.dispX[idx + V]) - dx;
        const lapY = 0.25 * (this.dispY[idx - 1] + this.dispY[idx + 1] + this.dispY[idx - V] + this.dispY[idx + V]) - dy;

        const ax = -omega2 * dx - gamma * vx + coupling * lapX;
        const ay = -omega2 * dy - gamma * vy + coupling * lapY;

        this.velX[idx] = vx + ax * dt;
        this.velY[idx] = vy + ay * dt;
      }
    }

    // Pass 2: integrate displacements synchronously + gentle magnitude safety guard
    for (let j = 1; j < N; j++) {
      const row = j * V;
      for (let i = 1; i < N; i++) {
        const idx = row + i;
        let nx = this.dispX[idx] + this.velX[idx] * dt;
        let ny = this.dispY[idx] + this.velY[idx] * dt;
        if (nx > 0.45) { nx = 0.45; this.velX[idx] *= 0.25; }
        else if (nx < -0.45) { nx = -0.45; this.velX[idx] *= 0.25; }
        if (ny > 0.45) { ny = 0.45; this.velY[idx] *= 0.25; }
        else if (ny < -0.45) { ny = -0.45; this.velY[idx] *= 0.25; }
        this.dispX[idx] = nx;
        this.dispY[idx] = ny;
      }
    }
  }

  _enforceMonotonicityAndWritePositions() {
    // Prevent triangle flip / row-col inversion without injecting energy
    const V = this.vertsPerSide;
    const N = this.N;
    const minStep = (2.0 / N) * 0.15;

    for (let j = 0; j <= N; j++) {
      for (let i = 0; i <= N; i++) {
        const idx = j * V + i;
        let px = this.restX[idx] + this.dispX[idx];
        let py = this.restY[idx] + this.dispY[idx];

        if (i > 0) {
          const leftX = this.posArr[(idx - 1) * 2];
          if (px < leftX + minStep) {
            px = leftX + minStep;
            this.dispX[idx] = px - this.restX[idx];
            this.velX[idx] *= 0.2;
          }
        }
        if (j > 0) {
          const topY = this.posArr[(idx - V) * 2 + 1];
          if (py > topY - minStep) {
            py = topY - minStep;
            this.dispY[idx] = py - this.restY[idx];
            this.velY[idx] *= 0.2;
          }
        }

        this.posArr[idx * 2] = px;
        this.posArr[idx * 2 + 1] = py;
      }
    }
  }

  _updateExpressionAndBlush(dt) {
    // Blush lifecycle
    if (this.blushPhase === 'peak_hold') {
      this.blushTimer += dt;
      // Peak smoothly near first rebound (~0.18s) then hold ~1s
      if (this.blushTimer >= this.P.blushHoldSec + 0.18) {
        this.blushPhase = 'fade';
        this.blushTimer = 0;
      }
    } else if (this.blushPhase === 'fade') {
      this.blushTimer += dt;
      const t = Math.min(1, this.blushTimer / this.P.blushFadeSec);
      this.blushLevel = this.P.blushGain * (1 - t) * (1 - t * 0.35);
      if (t >= 1) {
        this.blushLevel = 0;
        this.blushPhase = 'idle';
      }
    }

    // Blink scheduler
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0 && this.blinkPhase === 'idle') {
      this.blinkPhase = 'closing';
      this.blinkTimer = 0.055;
    } else if (this.blinkTimer <= 0 && this.blinkPhase === 'closing') {
      this.blinkPhase = 'closed';
      this.blinkTimer = 0.07;
    } else if (this.blinkTimer <= 0 && this.blinkPhase === 'closed') {
      this.blinkPhase = 'opening';
      this.blinkTimer = 0.055;
    } else if (this.blinkTimer <= 0 && this.blinkPhase === 'opening') {
      this.blinkPhase = 'idle';
      this.blinkTimer = 2.6 + Math.random() * 2.8;
    }

    if (this.pokeTimer > 0) this.pokeTimer = Math.max(0, this.pokeTimer - dt);

    // Expression priority: Drag > Release/Poke > Blink > 16-dir Gaze > Rest
    let desired = 'rest';
    if (this.isGrabbing && this.maxDragDistUV > 0.012) {
      desired = this.maxDragDistUV > 0.09 ? 'ouch' : 'shock';
    } else if (this.pokeTimer > 0) {
      desired = this.pokeExpr;
    } else if (this.blinkPhase === 'closing' || this.blinkPhase === 'opening') {
      desired = 'half';
    } else if (this.blinkPhase === 'closed') {
      desired = 'closed';
    } else if (this.pointerInWindow && this.gazeIndex >= 0 && !this.reducedMotion) {
      desired = `gaze-${this.gazeIndex}`;
    }

    if (!this.texReady[desired]) desired = 'rest';

    if (desired !== this.currentKey) {
      this.prevKey = this.currentKey;
      this.currentKey = desired;
      this.crossfade = 0;
    }

    if (this.crossfade < 1) {
      this.crossfade = Math.min(1, this.crossfade + (dt * 1000) / this.P.crossfadeMs);
    }
  }

  _render() {
    const gl = this.gl;
    if (!gl || this.contextLost || !this.texReady.rest) return;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.posArr);

    const texA = this.textures[this.prevKey] || this.textures.rest;
    const texB = this.textures[this.currentKey] || this.textures.rest;
    const maskTex = this.textures.skinMask || this.textures.rest;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.uniform1i(this.uTexA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(this.uTexB, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.uniform1i(this.uSkinMask, 2);

    gl.uniform1f(this.uCrossfade, this.crossfade);
    gl.uniform2f(this.uBlushCenter, this.blushCenter.u, this.blushCenter.v);
    gl.uniform2f(this.uBlushRadius, this.P.blushRx, this.P.blushRy);
    gl.uniform1f(this.uBlushIntensity, this.blushLevel);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
    gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);
  }

  _startLoop() {
    const tick = (now) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this.accTime += rawDt;
      const fixed = this.P.fixedDt;
      let steps = 0;
      while (this.accTime >= fixed && steps < 14) {
        this._stepPhysics(fixed);
        this.accTime -= fixed;
        steps++;
      }

      this._enforceMonotonicityAndWritePositions();
      this._updateExpressionAndBlush(rawDt);
      this._render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  // Public helper for testing / quick demo wobble button
  triggerDemoPull() {
    const R = this.config.facialRegions.rightCheek;
    const uvToNdc = 2.0 / this.P.expandScale;
    const r2 = 2 * this.P.grabRadiusUV * this.P.grabRadiusUV;
    for (let i = 0; i < this.numVerts; i++) {
      const du = this.uvArr[i * 2] - R.u;
      const dv = this.uvArr[i * 2 + 1] - R.v;
      const w = Math.exp(-(du * du + dv * dv) / r2);
      if (w > 0.01) {
        this.dispX[i] += 0.14 * uvToNdc * w;
        this.dispY[i] -= 0.04 * uvToNdc * w;
      }
    }
    this.blushCenter = { u: R.u, v: R.v };
    this.blushPhase = 'peak_hold';
    this.blushTimer = 0;
    this.blushLevel = this.P.blushGain;
    this.pokeExpr = 'shock';
    this.pokeTimer = 0.45;
  }
}

window.ElasticPortraitEngine = ElasticPortraitEngine;
