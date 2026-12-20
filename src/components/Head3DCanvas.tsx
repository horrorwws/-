import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type SiteModeId = 'ai' | 'ghibli' | 'sport' | 'ops';

interface Head3DCanvasProps {
  mode: SiteModeId;
  onShatterStateChange?: (isShattered: boolean) => void;
}

const MODE_ACCENT_HEX: Record<SiteModeId, number> = {
  ai: 0x9ece6a,
  ghibli: 0xd97706,
  sport: 0xf97316,
  ops: 0xe85d75
};

const MODE_TEXT_RGB: Record<SiteModeId, [number, number, number]> = {
  ai: [0.76, 0.96, 0.60],
  ghibli: [0.22, 0.14, 0.06], // high-contrast warm espresso charcoal against parchment #f6f0e3
  sport: [1.0, 0.66, 0.30],
  ops: [1.0, 0.58, 0.68]
};

function sampleTextParticleTargets(count: number): Float32Array {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '800 84px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('吴文帅 · 应用统计 2/87', 640, 130);

  ctx.font = '800 58px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('用户 · 社区 · 产品 · 创作者运营', 640, 275);

  ctx.font = '800 58px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('数据分析师 · 游戏策划 · AI产品', 640, 415);

  ctx.font = '700 52px "JetBrains Mono", "PingFang SC", monospace';
  ctx.fillText('5W+矩阵 · +17%营收 · +45%曝光', 640, 555);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const pts: number[] = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const idx = (y * canvas.width + x) * 4;
      if (img[idx] > 140) {
        const wx = ((x / canvas.width) - 0.5) * 2.52;
        const wy = (0.5 - (y / canvas.height)) * 1.38;
        const wz = (Math.random() - 0.5) * 0.015;
        pts.push(wx, wy, wz);
      }
    }
  }

  const out = new Float32Array(count * 3);
  const total = Math.max(1, pts.length / 3);
  for (let i = 0; i < count; i++) {
    const srcIdx = Math.floor((i / count) * total) % total;
    out[i * 3] = pts[srcIdx * 3] + (Math.random() - 0.5) * 0.004;
    out[i * 3 + 1] = pts[srcIdx * 3 + 1] + (Math.random() - 0.5) * 0.004;
    out[i * 3 + 2] = pts[srcIdx * 3 + 2];
  }
  return out;
}

export const Head3DCanvas: React.FC<Head3DCanvasProps> = ({ mode, onShatterStateChange }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<SiteModeId>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30);
    camera.position.set(0, 0.04, 4.15);

    const pointsGroup = new THREE.Group();
    scene.add(pointsGroup);

    // Subtle 3D volumetric particle count matches binary export (52,000)
    const P_COUNT = 52000;
    const positions = new Float32Array(P_COUNT * 3);
    const homePos = new Float32Array(P_COUNT * 3);
    const homeCol = new Float32Array(P_COUNT * 3);
    const colors = new Float32Array(P_COUNT * 3);
    const vel = new Float32Array(P_COUNT * 3);
    const sizes = new Float32Array(P_COUNT);
    const textTargets = sampleTextParticleTargets(P_COUNT);

    for (let i = 0; i < P_COUNT; i++) {
      const phi = Math.acos(1 - 2 * Math.random());
      const theta = Math.random() * Math.PI * 2;
      const rad = 0.62;
      homePos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      homePos[i * 3 + 1] = rad * Math.cos(phi);
      homePos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
      positions[i * 3] = homePos[i * 3];
      positions[i * 3 + 1] = homePos[i * 3 + 1];
      positions[i * 3 + 2] = homePos[i * 3 + 2];
      homeCol[i * 3] = colors[i * 3] = 0.72;
      homeCol[i * 3 + 1] = colors[i * 3 + 1] = 0.76;
      homeCol[i * 3 + 2] = colors[i * 3 + 2] = 0.80;
      sizes[i] = 0.78 + Math.random() * 0.45;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPointSize: { value: 3.1 * dpr },
        uAlphaMul: { value: 0.56 }
      },
      vertexShader: `
        attribute vec3 color;
        attribute float aSize;
        varying vec3 vColor;
        uniform float uPointSize;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = uPointSize * aSize * (3.65 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        uniform float uAlphaMul;
        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d);
          if (r > 0.5) discard;
          float alpha = smoothstep(0.5, 0.14, r) * uAlphaMul;
          gl_FragColor = vec4(vColor, alpha);
        }
      `
    });

    const pointsMesh = new THREE.Points(geo, mat);
    pointsGroup.add(pointsMesh);

    // Sculpted watertight 3D Mesh (loaded cleanly from head-sculpt.bin + face-atlas.webp)
    let sculptMesh: THREE.Mesh | null = null;
    let meshGeo: THREE.BufferGeometry | null = null;
    let meshMat: THREE.ShaderMaterial | null = null;
    let atlasTex: THREE.Texture | null = null;

    // Subtle spatial 3D orbital reticle (only slightly visible in AI/Sport mode)
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * 0.96, 0, Math.sin(a) * 0.96));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const orbitMat = new THREE.LineBasicMaterial({ color: MODE_ACCENT_HEX[mode], transparent: true, opacity: 0.18 });
    const orbitRing = new THREE.LineLoop(orbitGeo, orbitMat);
    orbitRing.rotation.x = 0.34;
    orbitRing.rotation.z = -0.18;
    orbitRing.position.y = -0.06;
    scene.add(orbitRing);

    let disposed = false;

    const loadSculptAsset = async () => {
      try {
        const texLoader = new THREE.TextureLoader();
        const tex = await texLoader.loadAsync('./portrait/face-atlas.webp');
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        atlasTex = tex;

        const resp = await fetch('./portrait/head-sculpt.bin');
        if (!resp.ok || disposed) return;
        const buf = await resp.arrayBuffer();
        if (disposed) return;

        const header = new Uint32Array(buf, 0, 3);
        const mVerts = header[0];
        const mTriLen = header[1];
        const pCount = header[2];

        let off = 12;
        const mPosI16 = new Int16Array(buf.slice(off, off + mVerts * 6));
        off += mVerts * 6;
        const mNormI8 = new Int8Array(buf.slice(off, off + mVerts * 3));
        off += mVerts * 3;
        const mUvU16 = new Uint16Array(buf.slice(off, off + mVerts * 4));
        off += mVerts * 4;
        const mIdxU32 = new Uint32Array(buf.slice(off, off + mTriLen * 4));
        off += mTriLen * 4;

        const pPosI16 = new Int16Array(buf.slice(off, off + pCount * 6));
        off += pCount * 6;
        const pNormI8 = new Int8Array(buf.slice(off, off + pCount * 3));
        off += pCount * 3;
        const pRgbU8 = new Uint8Array(buf.slice(off, off + pCount * 3));

        const SCALE = 1.12;
        const meshPos = new Float32Array(mVerts * 3);
        const meshNorm = new Float32Array(mVerts * 3);
        const meshUv = new Float32Array(mVerts * 2);

        for (let i = 0; i < mVerts; i++) {
          meshPos[i * 3] = (mPosI16[i * 3] / 10000) * SCALE;
          meshPos[i * 3 + 1] = (mPosI16[i * 3 + 1] / 10000) * SCALE;
          meshPos[i * 3 + 2] = (mPosI16[i * 3 + 2] / 10000) * SCALE;
          meshNorm[i * 3] = mNormI8[i * 3] / 127;
          meshNorm[i * 3 + 1] = mNormI8[i * 3 + 1] / 127;
          meshNorm[i * 3 + 2] = mNormI8[i * 3 + 2] / 127;
          meshUv[i * 2] = mUvU16[i * 2] / 65535;
          meshUv[i * 2 + 1] = mUvU16[i * 2 + 1] / 65535;
        }

        meshGeo = new THREE.BufferGeometry();
        meshGeo.setAttribute('position', new THREE.BufferAttribute(meshPos, 3));
        meshGeo.setAttribute('normal', new THREE.BufferAttribute(meshNorm, 3));
        meshGeo.setAttribute('uv', new THREE.BufferAttribute(meshUv, 2));
        meshGeo.setIndex(new THREE.BufferAttribute(mIdxU32, 1));

        meshMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: true,
          uniforms: {
            uMap: { value: tex },
            uRimColor: { value: new THREE.Color(MODE_ACCENT_HEX[modeRef.current]) },
            uOpacity: { value: 1.0 }
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vNormalView;
            varying vec3 vViewPos;
            void main() {
              vUv = uv;
              vec4 mv = modelViewMatrix * vec4(position * 0.992, 1.0);
              vViewPos = -mv.xyz;
              vNormalView = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform sampler2D uMap;
            uniform vec3 uRimColor;
            uniform float uOpacity;
            varying vec2 vUv;
            varying vec3 vNormalView;
            varying vec3 vViewPos;
            void main() {
              if (uOpacity < 0.02) discard;
              vec3 texCol = texture2D(uMap, vUv).rgb;
              vec3 N = normalize(vNormalView);
              vec3 V = normalize(vViewPos);
              vec3 L1 = normalize(vec3(0.32, 0.45, 0.84));
              float diff = clamp(dot(N, L1), 0.0, 1.0);
              float shade = 0.86 + diff * 0.22;
              float rim = pow(1.0 - max(0.0, dot(N, V)), 2.5);
              vec3 lit = texCol * shade + vec3(0.04, 0.04, 0.045) * (1.0 - diff) + uRimColor * rim * 0.34;
              gl_FragColor = vec4(lit, uOpacity);
            }
          `
        });

        sculptMesh = new THREE.Mesh(meshGeo, meshMat);
        pointsGroup.add(sculptMesh);

        // Populate matching 52,000 tactile micro-particles flush on hair & surface shell!
        const nCopy = Math.min(P_COUNT, pCount);
        for (let i = 0; i < nCopy; i++) {
          const px = (pPosI16[i * 3] / 10000) * SCALE;
          const py = (pPosI16[i * 3 + 1] / 10000) * SCALE;
          const pz = (pPosI16[i * 3 + 2] / 10000) * SCALE;
          const nx = pNormI8[i * 3] / 127;
          const ny = pNormI8[i * 3 + 1] / 127;
          const nz = pNormI8[i * 3 + 2] / 127;
          // Give spiky hair & outer contour slightly richer tactile depth lift
          const isHair = py > 0.50 || (pz < -0.15 && py > 0.12);
          const lift = isHair ? 0.008 : 0.003;
          homePos[i * 3] = px + nx * lift;
          homePos[i * 3 + 1] = py + ny * lift;
          homePos[i * 3 + 2] = pz + nz * lift;
          homeCol[i * 3] = pRgbU8[i * 3] / 255;
          homeCol[i * 3 + 1] = pRgbU8[i * 3 + 1] / 255;
          homeCol[i * 3 + 2] = pRgbU8[i * 3 + 2] / 255;
          sizes[i] = isHair ? 1.15 : 0.72;
        }
        positions.set(homePos);
        colors.set(homeCol);
        geo.getAttribute('position').needsUpdate = true;
        geo.getAttribute('color').needsUpdate = true;
        geo.getAttribute('aSize').needsUpdate = true;
      } catch {
        // Fallback smoothly keeps sphere particles active
      }
    };
    void loadSculptAsset();

    let yaw = 0;
    let pitch = 0.02;
    let velYaw = 0;
    let velPitch = 0;
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let totalMove = 0;
    let cursorNDC = { x: 0, y: 0 };
    let pState: 'portrait' | 'exploding' | 'text' | 'reassembling' = 'portrait';
    let stateTime = 0;

    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = 'pan-y';

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      totalMove = 0;
      canvasEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      cursorNDC = {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1
      };
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      totalMove += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      if (pState === 'portrait') {
        yaw += dx * 0.011;
        pitch = Math.max(-0.30, Math.min(0.26, pitch + dy * 0.0055));
        velYaw = dx * 0.0024;
        velPitch = dy * 0.0012;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        canvasEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (totalMove < 6 && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        if (pState === 'portrait' || pState === 'reassembling') {
          pState = 'exploding';
          stateTime = 0;
          const euler = new THREE.Euler(pointsGroup.rotation.x, pointsGroup.rotation.y, 0);
          const v = new THREE.Vector3();
          for (let i = 0; i < P_COUNT; i++) {
            v.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]).applyEuler(euler);
            positions[i * 3] = v.x;
            positions[i * 3 + 1] = v.y;
            positions[i * 3 + 2] = v.z;
            const len = Math.max(0.14, Math.hypot(v.x, v.y, v.z));
            const burst = 2.0 + Math.random() * 2.8;
            vel[i * 3] = (v.x / len) * burst + (Math.random() - 0.5) * 1.4;
            vel[i * 3 + 1] = (v.y / len) * burst + (Math.random() - 0.5) * 1.2;
            vel[i * 3 + 2] = (v.z / len) * burst + (Math.random() - 0.5) * 1.4;
          }
          pointsGroup.rotation.set(0, 0, 0);
          onShatterStateChange?.(true);
        } else {
          pState = 'reassembling';
          stateTime = 0;
          onShatterStateChange?.(false);
        }
      }
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 440;
      const nh = container.clientHeight || 440;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let prev = performance.now();
    const accent = new THREE.Color();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const curMode = modeRef.current;
      accent.setHex(MODE_ACCENT_HEX[curMode]);
      orbitMat.color.copy(accent);
      orbitRing.rotation.y += dt * 0.25;

      if (meshMat) {
        meshMat.uniforms.uRimColor.value.copy(accent);
        const targetOp = pState === 'portrait' ? 1.0 : pState === 'reassembling' ? Math.min(1, stateTime / 0.55) : 0.0;
        meshMat.uniforms.uOpacity.value += (targetOp - meshMat.uniforms.uOpacity.value) * 0.18;
      }
      if (sculptMesh) {
        sculptMesh.visible = (meshMat?.uniforms.uOpacity.value ?? 1) > 0.02;
      }

      if (pState === 'portrait') {
        if (!dragging) {
          yaw += velYaw;
          pitch = Math.max(-0.30, Math.min(0.26, pitch + velPitch));
          velYaw *= 0.93;
          velPitch *= 0.93;
        }
        pointsGroup.rotation.y = yaw + (!dragging ? cursorNDC.x * 0.18 : 0);
        pointsGroup.rotation.x = pitch + (!dragging ? -cursorNDC.y * 0.08 : 0);
        pointsGroup.position.y = Math.sin(now * 0.0018) * 0.018;
        orbitRing.visible = curMode === 'ai' || curMode === 'sport';

        const targetPortSize = curMode === 'ghibli' ? 1.55 * dpr : 2.15 * dpr;
        const targetPortAlpha = curMode === 'ghibli' ? 0.14 : 0.28;
        mat.uniforms.uPointSize.value += (targetPortSize - mat.uniforms.uPointSize.value) * 0.12;
        mat.uniforms.uAlphaMul.value += (targetPortAlpha - mat.uniforms.uAlphaMul.value) * 0.12;

        // Subtle tactile cursor ripple on particle cloak when hovering without dragging
        const mx = cursorNDC.x * 0.9;
        const my = cursorNDC.y * 0.9;
        for (let i = 0; i < P_COUNT; i++) {
          const idx = i * 3;
          let tx = homePos[idx];
          let ty = homePos[idx + 1];
          const tz = homePos[idx + 2];
          if (!dragging) {
            const d = Math.hypot(tx - mx, ty - my);
            if (d < 0.28) {
              const push = (1 - d / 0.28) * 0.042;
              tx += ((tx - mx) / Math.max(0.05, d)) * push;
              ty += ((ty - my) / Math.max(0.05, d)) * push;
            }
          }
          positions[idx] += (tx - positions[idx]) * 0.22;
          positions[idx + 1] += (ty - positions[idx + 1]) * 0.22;
          positions[idx + 2] += (tz - positions[idx + 2]) * 0.22;
        }
        geo.getAttribute('position').needsUpdate = true;
      } else if (pState === 'exploding') {
        stateTime += dt;
        orbitRing.visible = false;
        mat.uniforms.uPointSize.value += (2.6 * dpr - mat.uniforms.uPointSize.value) * 0.16;
        mat.uniforms.uAlphaMul.value += (0.95 - mat.uniforms.uAlphaMul.value) * 0.18;
        for (let i = 0; i < P_COUNT; i++) {
          const idx = i * 3;
          positions[idx] += vel[idx] * dt;
          positions[idx + 1] += vel[idx + 1] * dt;
          positions[idx + 2] += vel[idx + 2] * dt;
          vel[idx] *= 0.92;
          vel[idx + 1] *= 0.92;
          vel[idx + 2] *= 0.92;
        }
        geo.getAttribute('position').needsUpdate = true;
        if (stateTime > 0.34) {
          pState = 'text';
          stateTime = 0;
        }
      } else if (pState === 'text') {
        stateTime += dt;
        orbitRing.visible = false;
        mat.uniforms.uPointSize.value += (1.75 * dpr - mat.uniforms.uPointSize.value) * 0.18;
        mat.uniforms.uAlphaMul.value += (0.98 - mat.uniforms.uAlphaMul.value) * 0.18;
        const ease = Math.min(1, dt * 9.5);
        const mx = cursorNDC.x * 1.4;
        const my = cursorNDC.y * 0.85;
        const [tr, tg, tb] = MODE_TEXT_RGB[curMode];

        for (let i = 0; i < P_COUNT; i++) {
          const idx = i * 3;
          let tx = textTargets[idx];
          let ty = textTargets[idx + 1];
          const tz = textTargets[idx + 2];
          const d = Math.hypot(tx - mx, ty - my);
          if (d < 0.24) {
            const push = (1 - d / 0.24) * 0.05;
            tx += ((tx - mx) / Math.max(0.05, d)) * push;
            ty += ((ty - my) / Math.max(0.05, d)) * push;
          }
          positions[idx] += (tx - positions[idx]) * ease;
          positions[idx + 1] += (ty - positions[idx + 1]) * ease;
          positions[idx + 2] += (tz - positions[idx + 2]) * ease;

          colors[idx] += (tr - colors[idx]) * 0.16;
          colors[idx + 1] += (tg - colors[idx + 1]) * 0.16;
          colors[idx + 2] += (tb - colors[idx + 2]) * 0.16;
        }
        geo.getAttribute('position').needsUpdate = true;
        geo.getAttribute('color').needsUpdate = true;
      } else if (pState === 'reassembling') {
        stateTime += dt;
        mat.uniforms.uPointSize.value += (2.85 * dpr - mat.uniforms.uPointSize.value) * 0.15;
        mat.uniforms.uAlphaMul.value += (0.42 - mat.uniforms.uAlphaMul.value) * 0.15;
        const ease = Math.min(1, dt * 8.5);
        for (let i = 0; i < P_COUNT; i++) {
          const idx = i * 3;
          positions[idx] += (homePos[idx] - positions[idx]) * ease;
          positions[idx + 1] += (homePos[idx + 1] - positions[idx + 1]) * ease;
          positions[idx + 2] += (homePos[idx + 2] - positions[idx + 2]) * ease;

          colors[idx] += (homeCol[idx] - colors[idx]) * ease;
          colors[idx + 1] += (homeCol[idx + 1] - colors[idx + 1]) * ease;
          colors[idx + 2] += (homeCol[idx + 2] - colors[idx + 2]) * ease;
        }
        geo.getAttribute('position').needsUpdate = true;
        geo.getAttribute('color').needsUpdate = true;
        if (stateTime > 0.62) {
          pState = 'portrait';
          yaw = 0;
          pitch = 0.02;
        }
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      meshGeo?.dispose();
      meshMat?.dispose();
      atlasTex?.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="head-3d-canvas-wrap" aria-label="吴文帅 3D 立体粒子建模头像" />;
};
