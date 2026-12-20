export interface FacialRegion {
  u: number;
  v: number;
  r: number;
}

export interface PortraitProfileConfig {
  id: 'stylized3d' | 'realFront' | 'real34' | 'realProfile';
  label: string;
  rest: string;
  fallbackPng: string;
  half: string;
  closed: string;
  shock: string;
  ouch: string;
  skinMask: string;
  depthMap: string;
  gaze: string[];
  facialRegions: {
    leftEye: FacialRegion;
    rightEye: FacialRegion;
    nose: FacialRegion;
    mouth: FacialRegion;
    leftCheek: FacialRegion;
    rightCheek: FacialRegion;
  };
}

export const PORTRAIT_PHYSICS = {
  gridN: 128,
  expandScale: 1.7,
  grabRadiusUV: 0.22,
  maxDispUV: 0.24,
  omega: 2.3 * 2 * Math.PI,
  dampingRatio: 0.14,
  coupling: 220,
  fixedDt: 1 / 240,
  blushRx: 0.085,
  blushRy: 0.105,
  blushGain: 0.65,
  blushHoldSec: 1.0,
  blushFadeSec: 4.5,
  crossfadeMs: 70
};

export const PORTRAIT_PROFILES: Record<PortraitProfileConfig['id'], PortraitProfileConfig> = {
  stylized3d: {
    id: 'stylized3d',
    label: '3D 立体人像',
    rest: './portrait/3d-rest.webp',
    fallbackPng: './portrait/3d-rest.png',
    half: './portrait/3d-half.webp',
    closed: './portrait/3d-closed.webp',
    shock: './portrait/3d-shock.webp',
    ouch: './portrait/3d-ouch.webp',
    skinMask: './portrait/3d-skin-mask.webp',
    depthMap: './portrait/3d-depth-map.webp',
    gaze: Array.from({ length: 16 }, (_, i) => `./portrait/3d-gaze-${String(i).padStart(2, '0')}.webp`),
    facialRegions: {
      leftEye: { u: 0.4404, v: 0.3623, r: 0.048 },
      rightEye: { u: 0.5723, v: 0.3613, r: 0.048 },
      nose: { u: 0.5063, v: 0.4499, r: 0.045 },
      mouth: { u: 0.5063, v: 0.5029, r: 0.055 },
      leftCheek: { u: 0.4111, v: 0.4655, r: 0.085 },
      rightCheek: { u: 0.6016, v: 0.4655, r: 0.085 }
    }
  },
  realFront: {
    id: 'realFront',
    label: '真人正面立体',
    rest: './portrait/rest.webp',
    fallbackPng: './portrait/rest.png',
    half: './portrait/half.webp',
    closed: './portrait/closed.webp',
    shock: './portrait/shock.webp',
    ouch: './portrait/ouch.webp',
    skinMask: './portrait/skin-mask.webp',
    depthMap: './portrait/depth-map.webp',
    gaze: Array.from({ length: 16 }, (_, i) => `./portrait/gaze-${String(i).padStart(2, '0')}.webp`),
    facialRegions: {
      leftEye: { u: 0.4248, v: 0.4307, r: 0.042 },
      rightEye: { u: 0.5410, v: 0.4258, r: 0.042 },
      nose: { u: 0.4829, v: 0.5164, r: 0.040 },
      mouth: { u: 0.4829, v: 0.5625, r: 0.052 },
      leftCheek: { u: 0.3975, v: 0.5282, r: 0.080 },
      rightCheek: { u: 0.5684, v: 0.5282, r: 0.080 }
    }
  },
  real34: {
    id: 'real34',
    label: '真人 3/4 视角',
    rest: './portrait/view-34.webp',
    fallbackPng: './portrait/view-34.webp',
    half: './portrait/view-34.webp',
    closed: './portrait/view-34.webp',
    shock: './portrait/view-34.webp',
    ouch: './portrait/view-34.webp',
    skinMask: './portrait/skin-mask.webp',
    depthMap: './portrait/depth-map.webp',
    gaze: [],
    facialRegions: {
      leftEye: { u: 0.40, v: 0.42, r: 0.045 },
      rightEye: { u: 0.52, v: 0.42, r: 0.045 },
      nose: { u: 0.43, v: 0.50, r: 0.042 },
      mouth: { u: 0.44, v: 0.56, r: 0.052 },
      leftCheek: { u: 0.39, v: 0.52, r: 0.08 },
      rightCheek: { u: 0.55, v: 0.52, r: 0.08 }
    }
  },
  realProfile: {
    id: 'realProfile',
    label: '真人侧面轮廓',
    rest: './portrait/view-profile.webp',
    fallbackPng: './portrait/view-profile.webp',
    half: './portrait/view-profile.webp',
    closed: './portrait/view-profile.webp',
    shock: './portrait/view-profile.webp',
    ouch: './portrait/view-profile.webp',
    skinMask: './portrait/skin-mask.webp',
    depthMap: './portrait/depth-map.webp',
    gaze: [],
    facialRegions: {
      leftEye: { u: 0.42, v: 0.42, r: 0.045 },
      rightEye: { u: 0.42, v: 0.42, r: 0.045 },
      nose: { u: 0.36, v: 0.50, r: 0.045 },
      mouth: { u: 0.39, v: 0.57, r: 0.052 },
      leftCheek: { u: 0.45, v: 0.52, r: 0.085 },
      rightCheek: { u: 0.45, v: 0.52, r: 0.085 }
    }
  }
};
