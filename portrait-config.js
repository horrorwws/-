/* ==========================================================================
   PORTRAIT CONFIGURATION — CONFIG-DRIVEN ASSETS & CALIBRATED LANDMARKS
   ========================================================================== */

window.PORTRAIT_CONFIG = {
  basePath: 'public/portrait',
  rest: 'public/portrait/rest.webp',
  fallbackPng: 'public/portrait/rest.png',
  half: 'public/portrait/half.webp',
  closed: 'public/portrait/closed.webp',
  shock: 'public/portrait/shock.webp',
  ouch: 'public/portrait/ouch.webp',
  skinMask: 'public/portrait/skin-mask.webp',
  // 16-direction gaze sprites (angle 0 = East, counterclockwise/clockwise mapped in engine)
  gaze: Array.from({ length: 16 }, (_, i) => `public/portrait/gaze-${String(i).padStart(2, '0')}.webp`),

  // Calibrated normalized UV landmarks on 1024x1024 canvas
  facialRegions: {
    leftEye:  { u: 0.4316, v: 0.4375, r: 0.042 },
    rightEye: { u: 0.5576, v: 0.4326, r: 0.042 },
    nose:     { u: 0.5030, v: 0.5185, r: 0.040 },
    mouth:    { u: 0.5010, v: 0.5762, r: 0.055 },
    leftCheek:  { u: 0.4136, v: 0.5305, r: 0.080 },
    rightCheek: { u: 0.5904, v: 0.5305, r: 0.080 }
  },

  // Physics & Shader Parameters
  physics: {
    gridN: 128,           // 129x129 vertices
    expandScale: 1.7,     // 1.7x canvas expansion to avoid drag clipping
    grabRadiusUV: 0.22,   // Gaussian pull radius
    maxDispUV: 0.24,      // Smooth capped max displacement
    omega: 2.3 * 2 * Math.PI,
    dampingRatio: 0.14,
    coupling: 220,        // Cohesive Laplacian neighbor coupling (CFL-safe at dt=1/240)
    fixedDt: 1 / 240,
    blushRx: 0.085,
    blushRy: 0.105,
    blushGain: 0.65,
    blushHoldSec: 1.0,
    blushFadeSec: 4.5,
    crossfadeMs: 70
  }
};
