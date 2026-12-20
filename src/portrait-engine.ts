import { PORTRAIT_PHYSICS, PortraitProfileConfig } from './portrait-config';

export class ElasticPortraitEngine {
  private container: HTMLElement;
  private config: PortraitProfileConfig;
  private P = PORTRAIT_PHYSICS;
  private N = PORTRAIT_PHYSICS.gridN;
  private vertsPerSide = PORTRAIT_PHYSICS.gridN + 1;
  private numVerts = (PORTRAIT_PHYSICS.gridN + 1) * (PORTRAIT_PHYSICS.gridN + 1);

  private restX: Float32Array;
  private restY: Float32Array;
  private uvArr: Float32Array;
  private dispX: Float32Array;
  private dispY: Float32Array;
  private velX: Float32Array;
  private velY: Float32Array;
  private posArr: Float32Array;
  private indices: Uint16Array;

  private isGrabbing = false;
  private activePointerId: number | null = null;
  private grabStartUV = { u: 0.5, v: 0.5 };
  private grabWeights: Float32Array;
  private grabBaseDispX: Float32Array;
  private grabBaseDispY: Float32Array;
  private maxDragDistUV = 0;

  private blushCenter = { u: 0.5, v: 0.5 };
  private blushLevel = 0;
  private blushPhase: 'idle' | 'drag' | 'peak_hold' | 'fade' = 'idle';
  private blushTimer = 0;

  // 3D volumetric tilt state (smoothed mouse offset -1..+1)
  private targetTilt = { x: 0, y: 0 };
  private currentTilt = { x: 0, y: 0 };

  private textures: Record<string, WebGLTexture> = {};
  private texReady: Record<string, boolean> = {};
  private currentKey = 'rest';
  private prevKey = 'rest';
  private crossfade = 1.0;
  private blinkPhase: 'idle' | 'closing' | 'closed' | 'opening' = 'idle';
  private blinkTimer = 2.6;
  private pokeTimer = 0;
  private pokeExpr = 'shock';
  private gazeIndex = -1;
  private pointerInWindow = false;

  private hitCanvas = document.createElement('canvas');
  private hitCtx = this.hitCanvas.getContext('2d', { willReadFrequently: true });
  private hitData: Uint8ClampedArray | null = null;

  private fallbackImg!: HTMLImageElement;
  private canvas!: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private posBuffer: WebGLBuffer | null = null;
  private uvBuffer: WebGLBuffer | null = null;
  private idxBuffer: WebGLBuffer | null = null;

  private uTexA: WebGLUniformLocation | null = null;
  private uTexB: WebGLUniformLocation | null = null;
  private uSkinMask: WebGLUniformLocation | null = null;
  private uDepthMap: WebGLUniformLocation | null = null;
  private uCrossfade: WebGLUniformLocation | null = null;
  private uBlushCenter: WebGLUniformLocation | null = null;
  private uBlushRadius: WebGLUniformLocation | null = null;
  private uBlushIntensity: WebGLUniformLocation | null = null;
  private uTilt: WebGLUniformLocation | null = null;

  private rafId = 0;
  private lastTime = performance.now();
  private accTime = 0;
  private contextLost = false;
  private destroyed = false;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private loadEpoch = 0;

  constructor(containerEl: HTMLElement, config: PortraitProfileConfig) {
    this.container = containerEl;
    this.config = config;

    this.restX = new Float32Array(this.numVerts);
    this.restY = new Float32Array(this.numVerts);
    this.uvArr = new Float32Array(this.numVerts * 2);
    this.dispX = new Float32Array(this.numVerts);
    this.dispY = new Float32Array(this.numVerts);
    this.velX = new Float32Array(this.numVerts);
    this.velY = new Float32Array(this.numVerts);
    this.posArr = new Float32Array(this.numVerts * 2);
    this.grabWeights = new Float32Array(this.numVerts);
    this.grabBaseDispX = new Float32Array(this.numVerts);
    this.grabBaseDispY = new Float32Array(this.numVerts);
    this.indices = new Uint16Array(this.N * this.N * 6);

    this._buildDOM();
    this._initMeshData();
    this._initWebGL();
    this._bindEvents();
    this._loadAssets();
    this._startLoop();
  }

  public switchProfile(nextConfig: PortraitProfileConfig): void {
    this.config = nextConfig;
    this.fallbackImg.src = nextConfig.fallbackPng || nextConfig.rest;
    this.currentKey = 'rest';
    this.prevKey = 'rest';
    this.crossfade = 1.0;
    this.texReady = {};
    this._loadAssets();
    this.triggerDemoPull(0.08);
  }

  public updateLandmarks(landmarks: PortraitProfileConfig['facialRegions']): void {
    this.config = { ...this.config, facialRegions: landmarks };
  }

  public triggerDemoPull(strength = 0.14): void {
    const R = this.config.facialRegions.rightCheek;
    const uvToNdc = 2.0 / this.P.expandScale;
    const r2 = 2 * this.P.grabRadiusUV * this.P.grabRadiusUV;
    for (let i = 0; i < this.numVerts; i++) {
      const du = this.uvArr[i * 2] - R.u;
      const dv = this.uvArr[i * 2 + 1] - R.v;
      const w = Math.exp(-(du * du + dv * dv) / r2);
      if (w > 0.01) {
        this.dispX[i] += strength * uvToNdc * w;
        this.dispY[i] -= strength * 0.28 * uvToNdc * w;
      }
    }
    this.blushCenter = { u: R.u, v: R.v };
    this.blushPhase = 'peak_hold';
    this.blushTimer = 0;
    this.blushLevel = this.P.blushGain;
    this.pokeExpr = 'shock';
    this.pokeTimer = 0.45;
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('blur', this._onWindowBlur);
    document.removeEventListener('visibilitychange', this._onVisChange);
  }

  private _buildDOM(): void {
    this.container.innerHTML = '';
    this.container.style.position = 'relative';

    this.fallbackImg = document.createElement('img');
    this.fallbackImg.src = this.config.fallbackPng || this.config.rest;
    this.fallbackImg.alt = '吴文帅 3D 互动头像';
    this.fallbackImg.className = 'portrait-fallback-img';
    this.fallbackImg.draggable = false;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'portrait-webgl-canvas';
    this.canvas.setAttribute('aria-label', '可拖拽 3D 立体弹性大头头像');

    this.container.appendChild(this.fallbackImg);
    this.container.appendChild(this.canvas);
  }

  private _initMeshData(): void {
    const N = this.N;
    const S = this.P.expandScale;
    const minUV = 0.5 - S * 0.5;
    for (let j = 0; j <= N; j++) {
      const tY = j / N;
      const v = minUV + tY * S;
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

    let ptr = 0;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * this.vertsPerSide + i;
        const b = a + 1;
        const c = a + this.vertsPerSide;
        const d = c + 1;
        this.indices[ptr++] = a;
        this.indices[ptr++] = c;
        this.indices[ptr++] = b;
        this.indices[ptr++] = b;
        this.indices[ptr++] = c;
        this.indices[ptr++] = d;
      }
    }
  }

  private _initWebGL(): void {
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

    // 3D Volumetric Parallax Vertex Shader + Dynamic Normal-Mapped Rim Lighting Fragment Shader
    const vsSrc = `
      attribute vec2 aPos;
      attribute vec2 aUV;
      varying vec2 vUV;
      uniform sampler2D uDepthMap;
      uniform vec2 uTilt;

      void main() {
        vUV = aUV;
        float depth = 0.0;
        if (aUV.x >= 0.0 && aUV.x <= 1.0 && aUV.y >= 0.0 && aUV.y <= 1.0) {
          depth = texture2D(uDepthMap, aUV).r;
        }
        // True 2.5D/3D volumetric parallax: nose/cheeks shift slightly more than outer hair/collar
        vec2 parallax = uTilt * (depth * 0.028 - 0.008);
        gl_Position = vec4(aPos + parallax, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 vUV;
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform sampler2D uSkinMask;
      uniform sampler2D uDepthMap;
      uniform float uCrossfade;
      uniform vec2 uBlushCenter;
      uniform vec2 uBlushRadius;
      uniform float uBlushIntensity;
      uniform vec2 uTilt;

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

        vec3 baseRgb = col.rgb / max(col.a, 0.004);

        // Compute dynamic 3D surface normal from depth map for volumetric key/rim lighting
        float eps = 0.006;
        float dL = texture2D(uDepthMap, clamp(vUV - vec2(eps, 0.0), 0.0, 1.0)).r;
        float dR = texture2D(uDepthMap, clamp(vUV + vec2(eps, 0.0), 0.0, 1.0)).r;
        float dU = texture2D(uDepthMap, clamp(vUV - vec2(0.0, eps), 0.0, 1.0)).r;
        float dD = texture2D(uDepthMap, clamp(vUV + vec2(0.0, eps), 0.0, 1.0)).r;
        vec3 normal = normalize(vec3((dL - dR) * 2.4, (dD - dU) * 2.4, 1.0));

        vec3 lightDir = normalize(vec3(uTilt.x * 0.75 + 0.25, -uTilt.y * 0.65 + 0.35, 1.0));
        float diff = max(dot(normal, lightDir), 0.0);
        // Subtle dynamic rim specular highlight enhancing 3D sculpted volume
        float rim = pow(1.0 - max(normal.z, 0.0), 2.2);
        baseRgb = baseRgb * (0.94 + diff * 0.10) + vec3(0.0, 0.12, 0.16) * rim * 0.38;

        // Skin-hugging material-UV blush
        float skin = 0.0;
        if (vUV.x >= 0.0 && vUV.x <= 1.0 && vUV.y >= 0.0 && vUV.y <= 1.0) {
          skin = texture2D(uSkinMask, vUV).r;
        }
        vec2 d = (vUV - uBlushCenter) / max(uBlushRadius, vec2(0.001));
        float gauss = exp(-0.5 * dot(d, d));
        float blushAmt = clamp(gauss * skin * uBlushIntensity, 0.0, 0.72);

        vec3 warmFlush = vec3(
          min(1.0, baseRgb.r * 1.18 + 0.14),
          baseRgb.g * 0.80,
          baseRgb.b * 0.74
        );
        vec3 finalRgb = mix(baseRgb, warmFlush, blushAmt);

        gl_FragColor = vec4(finalRgb * col.a, col.a);
      }
    `;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('WebGL shader error:', gl.getShaderInfoLog(s));
      }
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.program = prog;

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

    this.uTexA = gl.getUniformLocation(prog, 'uTexA');
    this.uTexB = gl.getUniformLocation(prog, 'uTexB');
    this.uSkinMask = gl.getUniformLocation(prog, 'uSkinMask');
    this.uDepthMap = gl.getUniformLocation(prog, 'uDepthMap');
    this.uCrossfade = gl.getUniformLocation(prog, 'uCrossfade');
    this.uBlushCenter = gl.getUniformLocation(prog, 'uBlushCenter');
    this.uBlushRadius = gl.getUniformLocation(prog, 'uBlushRadius');
    this.uBlushIntensity = gl.getUniformLocation(prog, 'uBlushIntensity');
    this.uTilt = gl.getUniformLocation(prog, 'uTilt');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    this._resizeCanvas();
  }

  private _resizeCanvas(): void {
    if (!this.gl) return;
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(200, Math.round(Math.min(rect.width, rect.height) * this.P.expandScale));
    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private _uploadTexture(key: string, img: HTMLImageElement, premultiply = true): void {
    const gl = this.gl;
    if (!gl || this.contextLost) return;
    if (this.textures[key]) gl.deleteTexture(this.textures[key]);
    const tex = gl.createTexture()!;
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

  private _loadImage(src: string, epoch: number, onload: (img: HTMLImageElement) => void): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (epoch === this.loadEpoch && !this.destroyed) onload(img);
    };
    img.src = src;
  }

  private _loadAssets(): void {
    const epoch = ++this.loadEpoch;
    const cfg = this.config;

    this._loadImage(cfg.rest, epoch, (img) => {
      this._buildHitCanvas(img);
      this._uploadTexture('rest', img, true);
      this.fallbackImg.style.opacity = '0';

      (['half', 'closed', 'shock', 'ouch'] as const).forEach((k) => {
        if (cfg[k] && cfg[k] !== cfg.rest) {
          this._loadImage(cfg[k], epoch, (im) => this._uploadTexture(k, im, true));
        }
      });

      cfg.gaze.forEach((url, idx) => {
        setTimeout(() => {
          if (epoch === this.loadEpoch && !this.destroyed) {
            this._loadImage(url, epoch, (im) => this._uploadTexture(`gaze-${idx}`, im, true));
          }
        }, 35 + idx * 22);
      });
    });

    this._loadImage(cfg.skinMask, epoch, (img) => this._uploadTexture('skinMask', img, false));
    this._loadImage(cfg.depthMap, epoch, (img) => this._uploadTexture('depthMap', img, false));
  }

  private _buildHitCanvas(img: HTMLImageElement): void {
    if (!this.hitCtx) return;
    this.hitCanvas.width = 256;
    this.hitCanvas.height = 256;
    this.hitCtx.clearRect(0, 0, 256, 256);
    this.hitCtx.drawImage(img, 0, 0, 256, 256);
    this.hitData = this.hitCtx.getImageData(0, 0, 256, 256).data;
  }

  private _sampleAlphaAtUV(u: number, v: number): number {
    if (!this.hitData || u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const x = Math.min(255, Math.max(0, Math.floor(u * 255)));
    const y = Math.min(255, Math.max(0, Math.floor(v * 255)));
    return this.hitData[(y * 256 + x) * 4 + 3] / 255;
  }

  private _clientToCanvasUV(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    const S = this.P.expandScale;
    const minUV = 0.5 - S * 0.5;
    return {
      u: minUV + nx * S,
      v: minUV + ny * S,
      ndcX: nx * 2 - 1,
      ndcY: 1 - ny * 2
    };
  }

  private _findHitMaterialUV(ndcX: number, ndcY: number) {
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

  private _onResize = () => this._resizeCanvas();
  private _onMouseMove = (e: MouseEvent) => {
    this.pointerInWindow = true;
    this._updateGazeAndTilt(e.clientX, e.clientY);
  };
  private _onWindowBlur = () => this._releaseGrab();
  private _onVisChange = () => {
    if (document.hidden) this._releaseGrab();
    else this.lastTime = performance.now();
  };

  private _releaseGrab = (e?: PointerEvent) => {
    if (!this.isGrabbing) return;
    if (e && e.pointerId !== undefined && this.canvas.hasPointerCapture(e.pointerId)) {
      try { this.canvas.releasePointerCapture(e.pointerId); } catch {}
    }
    this.isGrabbing = false;
    this.activePointerId = null;

    if (this.maxDragDistUV > 0.008) {
      this.blushPhase = 'peak_hold';
      this.blushTimer = 0;
      this.blushLevel = Math.max(this.blushLevel, this.P.blushGain);
      this.pokeExpr = this.maxDragDistUV > 0.09 ? 'ouch' : 'shock';
      this.pokeTimer = 0.42;
    }
  };

  private _bindEvents(): void {
    window.addEventListener('resize', this._onResize);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('blur', this._onWindowBlur);
    document.addEventListener('visibilitychange', this._onVisChange);

    this.canvas.addEventListener('pointerdown', (e) => {
      const pt = this._clientToCanvasUV(e.clientX, e.clientY);
      const hit = this._findHitMaterialUV(pt.ndcX, pt.ndcY);
      if (!hit || hit.alpha < 0.12) return;

      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      this.activePointerId = e.pointerId;
      this.isGrabbing = true;
      this.maxDragDistUV = 0;
      this.grabStartUV = { u: pt.u, v: pt.v };
      this.blushCenter = { u: hit.u, v: hit.v };

      const r2 = 2 * this.P.grabRadiusUV * this.P.grabRadiusUV;
      for (let i = 0; i < this.numVerts; i++) {
        const du = this.uvArr[i * 2] - hit.u;
        const dv = this.uvArr[i * 2 + 1] - hit.v;
        const w = Math.exp(-(du * du + dv * dv) / r2);
        this.grabWeights[i] = w > 0.005 ? w : 0;
        this.grabBaseDispX[i] = this.dispX[i];
        this.grabBaseDispY[i] = this.dispY[i];
      }

      const R = this.config.facialRegions;
      const hitDist = (reg: { u: number; v: number; r: number }) => Math.hypot(hit.u - reg.u, hit.v - reg.v) <= reg.r;
      if (hitDist(R.leftEye) || hitDist(R.rightEye)) {
        this.pokeExpr = 'closed';
        this.pokeTimer = 0.25;
      } else if (hitDist(R.mouth) || hitDist(R.nose)) {
        this.pokeExpr = 'shock';
        this.pokeTimer = 0.35;
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isGrabbing || e.pointerId !== this.activePointerId) return;
      const pt = this._clientToCanvasUV(e.clientX, e.clientY);
      const rawDu = pt.u - this.grabStartUV.u;
      const rawDv = pt.v - this.grabStartUV.v;
      const rawLen = Math.hypot(rawDu, rawDv);
      if (rawLen > this.maxDragDistUV) this.maxDragDistUV = rawLen;

      const maxD = this.P.maxDispUV;
      const scale = rawLen > 1e-5 ? (maxD * Math.tanh(rawLen / maxD)) / rawLen : 0;
      const uvToNdc = 2.0 / this.P.expandScale;
      const targetNdcDx = rawDu * scale * uvToNdc;
      const targetNdcDy = -rawDv * scale * uvToNdc;

      for (let i = 0; i < this.numVerts; i++) {
        const w = this.grabWeights[i];
        if (w > 0) {
          this.dispX[i] = this.grabBaseDispX[i] + (targetNdcDx - this.grabBaseDispX[i] * 0.35) * w;
          this.dispY[i] = this.grabBaseDispY[i] + (targetNdcDy - this.grabBaseDispY[i] * 0.35) * w;
          this.velX[i] = 0;
          this.velY[i] = 0;
        }
      }

      if (this.maxDragDistUV > 0.008) {
        this.blushPhase = 'drag';
        const targetBlush = Math.min(0.85, (this.maxDragDistUV / 0.14) * this.P.blushGain);
        this.blushLevel = Math.max(this.blushLevel, targetBlush);
      }
    });

    this.canvas.addEventListener('pointerup', this._releaseGrab);
    this.canvas.addEventListener('pointercancel', this._releaseGrab);
    this.canvas.addEventListener('lostpointercapture', this._releaseGrab);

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

  private _updateGazeAndTilt(clientX: number, clientY: number): void {
    const rect = this.container.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.44;
    const dx = clientX - cx;
    const dy = clientY - cy;

    // Normalized 3D tilt target (-1..1)
    this.targetTilt = {
      x: Math.max(-1, Math.min(1, dx / Math.max(240, window.innerWidth * 0.35))),
      y: Math.max(-1, Math.min(1, -dy / Math.max(200, window.innerHeight * 0.35)))
    };

    const dist = Math.hypot(dx, dy);
    if (dist < 28) {
      this.gazeIndex = -1;
      return;
    }
    let ang = Math.atan2(dy, dx);
    if (ang < 0) ang += Math.PI * 2;
    this.gazeIndex = Math.round((ang / (Math.PI * 2)) * 16) % 16;
  }

  private _stepPhysics(dt: number): void {
    if (this.isGrabbing) return;
    const { omega, dampingRatio, coupling } = this.P;
    const omega2 = omega * omega;
    const gamma = 2 * dampingRatio * omega;
    const V = this.vertsPerSide;
    const N = this.N;

    for (let j = 1; j < N; j++) {
      const row = j * V;
      for (let i = 1; i < N; i++) {
        const idx = row + i;
        const dx = this.dispX[idx];
        const dy = this.dispY[idx];
        const vx = this.velX[idx];
        const vy = this.velY[idx];
        const lapX = 0.25 * (this.dispX[idx - 1] + this.dispX[idx + 1] + this.dispX[idx - V] + this.dispX[idx + V]) - dx;
        const lapY = 0.25 * (this.dispY[idx - 1] + this.dispY[idx + 1] + this.dispY[idx - V] + this.dispY[idx + V]) - dy;
        this.velX[idx] = vx + (-omega2 * dx - gamma * vx + coupling * lapX) * dt;
        this.velY[idx] = vy + (-omega2 * dy - gamma * vy + coupling * lapY) * dt;
      }
    }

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

  private _enforceMonotonicityAndWritePositions(): void {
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

  private _updateExpressionAndBlush(dt: number): void {
    // Smooth 3D tilt damping
    const tiltEase = Math.min(1, dt * 8.5);
    this.currentTilt.x += (this.targetTilt.x - this.currentTilt.x) * tiltEase;
    this.currentTilt.y += (this.targetTilt.y - this.currentTilt.y) * tiltEase;

    if (this.blushPhase === 'peak_hold') {
      this.blushTimer += dt;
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

  private _render(): void {
    const gl = this.gl;
    if (!gl || this.contextLost || !this.texReady.rest) return;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.posArr);

    const texA = this.textures[this.prevKey] || this.textures.rest;
    const texB = this.textures[this.currentKey] || this.textures.rest;
    const maskTex = this.textures.skinMask || this.textures.rest;
    const depthTex = this.textures.depthMap || this.textures.rest;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.uniform1i(this.uTexA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(this.uTexB, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.uniform1i(this.uSkinMask, 2);

    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, depthTex);
    gl.uniform1i(this.uDepthMap, 3);

    gl.uniform1f(this.uCrossfade, this.crossfade);
    gl.uniform2f(this.uBlushCenter, this.blushCenter.u, this.blushCenter.v);
    gl.uniform2f(this.uBlushRadius, this.P.blushRx, this.P.blushRy);
    gl.uniform1f(this.uBlushIntensity, this.blushLevel);
    gl.uniform2f(this.uTilt, this.reducedMotion ? 0 : this.currentTilt.x, this.reducedMotion ? 0 : this.currentTilt.y);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
    gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);
  }

  private _startLoop(): void {
    const tick = (now: number) => {
      if (this.destroyed) return;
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
}
