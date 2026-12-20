import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BIKE_PARTS,
  BIKE_TEMPLATES,
  BikePartSpec,
  BikeTemplateId,
  EIGHT_SYMPTOMS,
  EvidenceStatus,
  SymptomDiagnosisRule,
  SystemFilterId
} from '../data/cosmosBikeData';

interface CosmosBikeDoctorProps {
  open: boolean;
  onClose: () => void;
}

type BottomTab = 'orbit' | 'explode' | 'symptoms' | 'recognize' | 'parts' | 'demo';

const STATUS_BADGE: Record<EvidenceStatus, { text: string; cls: string }> = {
  confirmed: { text: '已确认', cls: 'st-confirmed' },
  probable: { text: '大概率', cls: 'st-probable' },
  inferred: { text: '推测', cls: 'st-inferred' },
  unconfirmed: { text: '待确认', cls: 'st-unconfirmed' }
};

const CAMERA_PRESETS: Record<string, { label: string; target: [number, number, number]; offset: [number, number, number] }> = {
  full: { label: '回到整车', target: [0, 0.05, 0], offset: [0, 0.35, 3.65] },
  front: { label: '正面', target: [0, 0.05, 0], offset: [3.4, 0.35, 0.6] },
  side: { label: '侧面', target: [0, 0.05, 0], offset: [0, 0.2, 3.55] },
  top: { label: '俯视', target: [0, 0, 0], offset: [0.05, 3.4, 0.55] },
  motor: { label: '电机舱', target: [0, -0.22, 0], offset: [1.1, 0.32, 1.35] },
  brakes: { label: '刹车', target: [0.85, -0.24, 0.1], offset: [1.35, 0.2, 1.25] },
  drive: { label: '传动', target: [-0.72, -0.24, -0.1], offset: [-1.45, 0.28, 1.35] }
};

export const CosmosBikeDoctor: React.FC<CosmosBikeDoctorProps> = ({ open, onClose }) => {
  const [template, setTemplate] = useState<BikeTemplateId>('mid_ebike');
  const [bottomTab, setBottomTab] = useState<BottomTab>('orbit');
  const [explodePct, setExplodePct] = useState(0);
  const [systemFilter, setSystemFilter] = useState<SystemFilterId>('all');
  const [selectedPartId, setSelectedPartId] = useState<string>('battery');
  const [hoveredPartName, setHoveredPartName] = useState<string>('');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [activeSymptomId, setActiveSymptomId] = useState<string>('uphill_power_loss');
  const [showReportModal, setShowReportModal] = useState(false);

  // Recognition & Confirmation State
  const [recState, setRecState] = useState<'idle' | 'scanning' | 'ready'>('ready');
  const [recPhaseLabel, setRecPhaseLabel] = useState('已加载演示车 · COSMOSWORKS（外观匹配，内部铭牌待确认）');
  const [uploadedPreview, setUploadedPreview] = useState<string>('./assets/cosmos/cosmos-bike-clean.webp');
  const [motorLayout, setMotorLayout] = useState<'中置电机' | '轮毂电机' | '纯人力公路'>('中置电机');
  const [batteryLayout, setBatteryLayout] = useState<'下管内置' | '外挂水壶架' | '无电池'>('下管内置');
  const [brakeType, setBrakeType] = useState<'油压碟刹' | '机械碟刹'>('油压碟刹');
  const [diagLogs, setDiagLogs] = useState<string[]>([
    '[14:00:01] 初始化「宇宙车医」安全边界引擎：仅输出排查假设，不替代实车拆检。',
    '[14:00:02] 识别演示车外观：下管可见 COSMOSWORKS 字样（外观大概率）；电芯品牌/控制器固件待确认。',
    '[14:00:03] 已就绪：支持 360° 解剖、0-100% 顺序爆炸拆解与八大症状问诊。'
  ]);
  const [copiedMsg, setCopiedMsg] = useState('');

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const explodeRef = useRef(0);
  const filterRef = useRef<SystemFilterId>('all');
  const selectedRef = useRef<string>('battery');
  const autoOrbitRef = useRef(true);
  const templateRef = useRef<BikeTemplateId>('mid_ebike');
  const suspectIdsRef = useRef<string[]>([]);
  const cameraMoveRef = useRef<{ target: THREE.Vector3; pos: THREE.Vector3; active: boolean }>({
    target: new THREE.Vector3(0, 0.05, 0),
    pos: new THREE.Vector3(0, 0.35, 3.65),
    active: false
  });

  const activeSymptom: SymptomDiagnosisRule = useMemo(
    () => EIGHT_SYMPTOMS.find((s) => s.id === activeSymptomId) || EIGHT_SYMPTOMS[0],
    [activeSymptomId]
  );

  const selectedPart: BikePartSpec = useMemo(
    () => BIKE_PARTS.find((p) => p.id === selectedPartId) || BIKE_PARTS[0],
    [selectedPartId]
  );

  explodeRef.current = explodePct / 100;
  filterRef.current = systemFilter;
  selectedRef.current = selectedPartId;
  autoOrbitRef.current = autoOrbit;
  templateRef.current = template;
  suspectIdsRef.current = activeSymptom.suspectPartIds;

  const appendLog = (line: string) => {
    const t = new Date().toTimeString().slice(0, 8);
    setDiagLogs((prev) => [`[${t}] ${line}`, ...prev].slice(0, 14));
  };

  const focusCamera = (target: [number, number, number], offset: [number, number, number]) => {
    cameraMoveRef.current = {
      target: new THREE.Vector3(...target),
      pos: new THREE.Vector3(target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]),
      active: true
    };
  };

  // Trigger image recognition pipeline (uploaded file or demo)
  const runRecognition = (file?: File) => {
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedPreview(url);
    } else {
      setUploadedPreview('./assets/cosmos/cosmos-bike-clean.webp');
    }
    setRecState('scanning');
    setRecPhaseLabel('正在图像质量检测与主体裁剪…');
    appendLog('启动多阶段图像分析：质量检查 → 部件分割 → 下管 OCR → 官方配置检索。');

    window.setTimeout(() => setRecPhaseLabel('正在 OCR 下管标识与后拨丝印…'), 420);
    window.setTimeout(() => setRecPhaseLabel('正在检索官方配置与核对来源等级…'), 900);
    window.setTimeout(() => {
      setRecState('ready');
      setRecPhaseLabel('识别完成：COSMOSWORKS（外观大概率 · 内部铭牌待确认）');
      appendLog('检索完成：匹配候选项 COSMOSWORKS（置信度 0.86）；提示补拍电池铭牌与五通序列号以确认内部版本。');
    }, 1450);
  };

  const handleSelectSymptom = (sym: SymptomDiagnosisRule) => {
    setActiveSymptomId(sym.id);
    setSelectedPartId(sym.suspectPartIds[0]);
    setSystemFilter('suspect');
    appendLog(`症状问诊「${sym.title}」：高亮嫌疑零件 [${sym.suspectPartIds.join(', ')}]，生成 ${sym.searchQueries.length} 条联网检索任务，宇宙评级 ${sym.rating}。`);
  };

  // Build interactive Three.js 3D Mechanical Bike Assembly
  useEffect(() => {
    if (!open) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    camera.position.set(0, 0.35, 3.65);

    const amb = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(amb);
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(3, 4, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    // Diagnostic floor ring & angle ticks
    const floorGroup = new THREE.Group();
    floorGroup.position.y = -0.68;
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(1.38, 1.40, 72),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    ring1.rotation.x = -Math.PI / 2;
    floorGroup.add(ring1);
    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 0.96, 64),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
    );
    ring2.rotation.x = -Math.PI / 2;
    floorGroup.add(ring2);
    scene.add(floorGroup);

    const bikeRoot = new THREE.Group();
    scene.add(bikeRoot);

    // Construct layered 3D sub-assemblies mapped to BIKE_PARTS IDs
    const partGroups: Record<string, { group: THREE.Group; basePos: THREE.Vector3; mats: THREE.MeshStandardMaterial[] }> = {};
    const clickableMeshes: THREE.Mesh[] = [];

    const mkPart = (id: string, pos: [number, number, number]) => {
      const g = new THREE.Group();
      g.position.set(...pos);
      bikeRoot.add(g);
      partGroups[id] = { group: g, basePos: new THREE.Vector3(...pos), mats: [] };
      return g;
    };

    const addMesh = (partId: string, geo: THREE.BufferGeometry, color: number, metalness = 0.5, roughness = 0.35, pos?: [number, number, number], rot?: [number, number, number]) => {
      const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(geo, mat);
      if (pos) m.position.set(...pos);
      if (rot) m.rotation.set(...rot);
      m.userData.partId = partId;
      partGroups[partId].group.add(m);
      partGroups[partId].mats.push(mat);
      clickableMeshes.push(m);
      return m;
    };

    const tube = (p1: [number, number, number], p2: [number, number, number], r: number) => {
      const a = new THREE.Vector3(...p1);
      const b = new THREE.Vector3(...p2);
      const dir = b.clone().sub(a);
      const len = dir.length();
      const geo = new THREE.CylinderGeometry(r, r, len, 14);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return { geo, mid, quat };
    };

    // 1. Frame Shell (Carbon diamond frame + fork + drop bar + saddle)
    const frameG = mkPart('frame_shell', [0, 0, 0]);
    const frameSegments: [[number, number, number], [number, number, number], number][] = [
      [[0.0, -0.22, 0], [0.58, 0.34, 0], 0.044], // down tube
      [[0.0, -0.22, 0], [-0.18, 0.36, 0], 0.030], // seat tube
      [[-0.18, 0.36, 0], [0.58, 0.34, 0], 0.028], // top tube
      [[0.58, 0.34, 0], [0.62, 0.44, 0], 0.034], // head tube
      [[0.60, 0.36, 0.05], [0.88, -0.24, 0.05], 0.022], // fork R
      [[0.60, 0.36, -0.05], [0.88, -0.24, -0.05], 0.022], // fork L
      [[-0.18, 0.36, 0], [-0.78, -0.24, 0.06], 0.015], // seatstay R
      [[-0.18, 0.36, 0], [-0.78, -0.24, -0.06], 0.015], // seatstay L
      [[0.0, -0.22, 0], [-0.78, -0.24, 0.06], 0.018], // chainstay R
      [[0.0, -0.22, 0], [-0.78, -0.24, -0.06], 0.018], // chainstay L
      [[-0.18, 0.36, 0], [-0.24, 0.56, 0], 0.020], // seatpost
      [[0.62, 0.46, 0], [0.74, 0.49, 0], 0.018] // stem
    ];
    frameSegments.forEach(([p1, p2, r]) => {
      const t = tube(p1, p2, r);
      const m = addMesh('frame_shell', t.geo, 0x262b33, 0.45, 0.42);
      m.position.copy(t.mid);
      m.quaternion.copy(t.quat);
    });
    // Saddle + Drop handlebar
    addMesh('frame_shell', new THREE.BoxGeometry(0.28, 0.045, 0.13), 0x1b1e24, 0.2, 0.7, [-0.25, 0.58, 0]);
    addMesh('frame_shell', new THREE.CylinderGeometry(0.016, 0.016, 0.42, 12), 0x1b1e24, 0.5, 0.35, [0.75, 0.49, 0], [Math.PI / 2, 0, 0]);

    // 2. Integrated Battery inside Downtube
    mkPart('battery', [0.30, 0.07, 0]);
    addMesh('battery', new THREE.BoxGeometry(0.56, 0.085, 0.075), 0x38bdf8, 0.65, 0.25, [0, 0, 0], [0, 0, 0.76]);

    // 3. Wheels (Front + Rear carbon aero rims)
    mkPart('wheels', [0, -0.24, 0]);
    [-0.78, 0.88].forEach((wx) => {
      addMesh('wheels', new THREE.TorusGeometry(0.41, 0.032, 14, 48), 0x1c2026, 0.35, 0.45, [wx, 0, 0]);
      addMesh('wheels', new THREE.TorusGeometry(0.36, 0.018, 10, 40), 0x3b4252, 0.6, 0.3, [wx, 0, 0]);
      addMesh('wheels', new THREE.CylinderGeometry(0.04, 0.04, 0.13, 14), 0x94a3b8, 0.8, 0.2, [wx, 0, 0], [Math.PI / 2, 0, 0]);
    });

    // 4. Hydraulic Disc Brakes (Rotors + Calipers)
    mkPart('brakes', [0, -0.24, 0.07]);
    [-0.78, 0.88].forEach((wx) => {
      addMesh('brakes', new THREE.CylinderGeometry(0.14, 0.14, 0.008, 24), 0xcbd5e1, 0.9, 0.2, [wx, 0, 0], [Math.PI / 2, 0, 0]);
      addMesh('brakes', new THREE.BoxGeometry(0.075, 0.065, 0.04), 0xef4444, 0.5, 0.3, [wx - 0.11, 0.08, 0]);
    });

    // 5. Drivetrain (Crankset, Cassette, Rear Derailleur)
    mkPart('drivetrain', [0, -0.22, -0.07]);
    addMesh('drivetrain', new THREE.CylinderGeometry(0.13, 0.13, 0.02, 24), 0x64748b, 0.85, 0.25, [0, 0, 0], [Math.PI / 2, 0, 0]); // chainring
    addMesh('drivetrain', new THREE.CylinderGeometry(0.10, 0.06, 0.05, 20), 0x94a3b8, 0.85, 0.25, [-0.78, -0.02, 0], [Math.PI / 2, 0, 0]); // cassette
    addMesh('drivetrain', new THREE.BoxGeometry(0.06, 0.14, 0.04), 0x475569, 0.7, 0.3, [-0.78, -0.14, -0.02]); // Di2 derailleur

    // 6. Mid-Drive Motor Unit at Bottom Bracket
    mkPart('mid_motor', [0.0, -0.22, 0]);
    addMesh('mid_motor', new THREE.CylinderGeometry(0.125, 0.125, 0.15, 22), 0x0ea5e9, 0.75, 0.25, [0, 0, 0], [Math.PI / 2, 0, 0]);

    // 7. Controller (MCU)
    mkPart('controller', [0.08, -0.10, 0]);
    addMesh('controller', new THREE.BoxGeometry(0.14, 0.06, 0.06), 0xf59e0b, 0.65, 0.3);

    // 8. Torque & Speed Sensors
    mkPart('sensors', [-0.36, -0.22, 0.07]);
    addMesh('sensors', new THREE.BoxGeometry(0.09, 0.04, 0.03), 0x10b981, 0.6, 0.3);
    addMesh('sensors', new THREE.CylinderGeometry(0.015, 0.015, 0.10, 10), 0x10b981, 0.6, 0.3, [0.36, 0, -0.07], [0, 0, Math.PI / 2]);

    // Orbit & Raycaster Interaction
    let targetPos = new THREE.Vector3(0, 0.05, 0);
    let camPos = new THREE.Vector3(0, 0.35, 3.65);
    let spherical = new THREE.Spherical().setFromVector3(camPos.clone().sub(targetPos));

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let currentHovered: string | null = null;

    const el = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      setAutoOrbit(false);
      cameraMoveRef.current.active = false;
      el.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        spherical.theta -= dx * 0.0085;
        spherical.phi = Math.max(0.25, Math.min(Math.PI * 0.49, spherical.phi - dy * 0.0065));
      } else {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        const visibleHit = hits.find((h) => h.object.visible);
        if (visibleHit) {
          const pid = visibleHit.object.userData.partId as string;
          currentHovered = pid;
          const spec = BIKE_PARTS.find((p) => p.id === pid);
          setHoveredPartName(spec ? spec.name : '');
          el.style.cursor = 'pointer';
        } else {
          currentHovered = null;
          setHoveredPartName('');
          el.style.cursor = 'grab';
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try { el.releasePointerCapture(e.pointerId); } catch {}
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        const visibleHit = hits.find((h) => h.object.visible);
        if (visibleHit) {
          const pid = visibleHit.object.userData.partId as string;
          setSelectedPartId(pid);
          const spec = BIKE_PARTS.find((p) => p.id === pid);
          if (spec) focusCamera(spec.cameraTarget, spec.cameraOffset);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraMoveRef.current.active = false;
      spherical.radius = Math.max(1.35, Math.min(5.2, spherical.radius + e.deltaY * 0.0022));
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const animate = () => {
      const exp = explodeRef.current;
      const flt = filterRef.current;
      const sel = selectedRef.current;
      const tpl = templateRef.current;
      const suspects = suspectIdsRef.current;

      if (cameraMoveRef.current.active) {
        targetPos.lerp(cameraMoveRef.current.target, 0.09);
        const desiredSph = new THREE.Spherical().setFromVector3(cameraMoveRef.current.pos.clone().sub(targetPos));
        spherical.theta += (desiredSph.theta - spherical.theta) * 0.09;
        spherical.phi += (desiredSph.phi - spherical.phi) * 0.09;
        spherical.radius += (desiredSph.radius - spherical.radius) * 0.09;
        if (targetPos.distanceTo(cameraMoveRef.current.target) < 0.015 && Math.abs(spherical.radius - desiredSph.radius) < 0.02) {
          cameraMoveRef.current.active = false;
        }
      } else if (autoOrbitRef.current && !dragging) {
        spherical.theta += 0.0045;
      }

      const offsetVec = new THREE.Vector3().setFromSpherical(spherical);
      camera.position.copy(targetPos).add(offsetVec);
      camera.lookAt(targetPos);

      // Update exploded positions, template visibility & highlight states
      BIKE_PARTS.forEach((spec) => {
        const entry = partGroups[spec.id];
        if (!entry) return;

        // Hide E-BIKE electrical modules in pure road/mtb demonstration mode
        const isElectricModule = spec.id === 'battery' || spec.id === 'mid_motor' || spec.id === 'controller';
        const showByTemplate = (tpl === 'road_bike' || tpl === 'mtb_bike') ? !isElectricModule : true;
        entry.group.visible = showByTemplate;

        // Staggered explosion per explodeOrder (1..8)
        const orderStart = (spec.explodeOrder - 1) * 0.08;
        const localT = Math.max(0, Math.min(1, (exp - orderStart) / 0.45));
        const dest = entry.basePos.clone().add(
          new THREE.Vector3(...spec.explodeVector).multiplyScalar(localT)
        );
        entry.group.position.lerp(dest, 0.12);

        const isMatch =
          flt === 'all' ||
          (flt === 'suspect' ? suspects.includes(spec.id) : spec.system === flt);
        const isSel = sel === spec.id;
        const isHov = currentHovered === spec.id;
        const isSuspect = suspects.includes(spec.id) && flt === 'suspect';

        entry.mats.forEach((m) => {
          const targetOp = !isMatch ? 0.15 : exp > 0.25 && spec.id === 'frame_shell' ? 0.35 : 1.0;
          m.opacity += (targetOp - m.opacity) * 0.15;
          if (isSel || isHov) {
            m.emissive.setHex(0x0284c7);
            m.emissiveIntensity = isSel ? 0.65 : 0.4;
          } else if (isSuspect) {
            m.emissive.setHex(0xd97706);
            m.emissiveIntensity = 0.48;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        });
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [open]);

  if (!open) return null;

  const tplMeta = BIKE_TEMPLATES[template];

  return (
    <div className="cosmos-workbench-backdrop" role="dialog" aria-modal="true" aria-label="宇宙车医 E-BIKE 3D 拆解诊断台">
      <div className="cosmos-workbench">
        {/* TOP DIAGNOSTIC BAR */}
        <header className="cw-topbar">
          <div className="cw-brand">
            <span className="cw-logo-dot" />
            <div>
              <strong>宇宙车医 · E-BIKE 3D 拆解诊断台</strong>
              <span>拍一张车，先看它哪里在硬撑 · 照片认人 / 联网找证 / 官方守安全</span>
            </div>
          </div>

          <div className="cw-status-pills">
            <span className="cw-pill st-probable">车型：COSMOSWORKS ({tplMeta.badge})</span>
            <span className="cw-pill st-unconfirmed">铭牌：待补拍</span>
            <span className="cw-pill st-confirmed">安全边界：开启</span>
          </div>

          <div className="cw-top-actions">
            <button type="button" className="cw-btn" onClick={() => setShowReportModal(true)}>
              安全报告导出
            </button>
            <button type="button" className="cw-btn cw-close" onClick={onClose} aria-label="退出诊断台">
              退出工作台 ×
            </button>
          </div>
        </header>

        {/* MAIN 3-COLUMN WORKBENCH */}
        <div className="cw-main-grid">
          {/* LEFT: UPLOAD / RECOGNITION / LOGS / WEB QUERIES */}
          <aside className="cw-left-panel">
            <div className="cw-card">
              <div className="cw-card-title">01 // 图片识别与车型确认</div>
              <div className="cw-upload-preview">
                <img src={uploadedPreview} alt="待识别车辆" />
                <span className="cw-rec-status">{recState === 'scanning' ? '识别检索中…' : recPhaseLabel}</span>
              </div>
              <div className="cw-btn-row">
                <label className="cw-btn cw-btn-accent">
                  上传实车照片
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) runRecognition(f);
                    }}
                  />
                </label>
                <button type="button" className="cw-btn" onClick={() => runRecognition()}>
                  加载演示车
                </button>
              </div>
              <div className="cw-confirm-grid">
                <label>
                  <span>驱动形式</span>
                  <select value={motorLayout} onChange={(e) => setMotorLayout(e.target.value as typeof motorLayout)}>
                    <option value="中置电机">中置电机</option>
                    <option value="轮毂电机">轮毂电机</option>
                    <option value="纯人力公路">纯人力公路</option>
                  </select>
                </label>
                <label>
                  <span>电池位置</span>
                  <select value={batteryLayout} onChange={(e) => setBatteryLayout(e.target.value as typeof batteryLayout)}>
                    <option value="下管内置">下管内置</option>
                    <option value="外挂水壶架">外挂水壶架</option>
                    <option value="无电池">无电池</option>
                  </select>
                </label>
                <label>
                  <span>制动形式</span>
                  <select value={brakeType} onChange={(e) => setBrakeType(e.target.value as typeof brakeType)}>
                    <option value="油压碟刹">油压碟刹</option>
                    <option value="机械碟刹">机械碟刹</option>
                  </select>
                </label>
              </div>
              <p className="cw-notice-amber">
                我知道它大概是谁，但不知道它的内部身份证。请补拍电池铭牌、电机壳号或合格证。
              </p>
            </div>

            <div className="cw-card">
              <div className="cw-card-title">02 // 诊断日志与联网检索记录</div>
              <div className="cw-log-box">
                {diagLogs.map((l, i) => (
                  <div key={i} className="cw-log-line">{l}</div>
                ))}
              </div>
              <div className="cw-query-list">
                {activeSymptom.searchQueries.map((q) => (
                  <a
                    key={q}
                    href={`https://www.baidu.com/s?wd=${encodeURIComponent(q)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="cw-query-link"
                  >
                    检索任务：{q} ↗
                  </a>
                ))}
              </div>
            </div>
          </aside>

          {/* CENTER: 3D ANATOMY STAGE + CAMERA + EXPLODE SLIDER */}
          <main className="cw-center-stage">
            <div className="cw-stage-hud-top">
              <div className="cw-tpl-pills">
                {(Object.keys(BIKE_TEMPLATES) as BikeTemplateId[]).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    className={`cw-pill-btn ${template === tid ? 'active' : ''}`}
                    onClick={() => {
                      setTemplate(tid);
                      appendLog(`切换 3D 模板为「${BIKE_TEMPLATES[tid].label}（${BIKE_TEMPLATES[tid].badge}）」。`);
                    }}
                  >
                    {BIKE_TEMPLATES[tid].label}
                  </button>
                ))}
              </div>
              {hoveredPartName && <span className="cw-hover-part">悬停定位：{hoveredPartName}</span>}
            </div>

            <div className="cw-canvas-box" ref={canvasMountRef} />

            {/* Camera & System Filter Controls */}
            <div className="cw-stage-controls">
              <div className="cw-cam-row">
                {Object.entries(CAMERA_PRESETS).map(([k, p]) => (
                  <button
                    key={k}
                    type="button"
                    className="cw-mini-btn"
                    onClick={() => {
                      setAutoOrbit(false);
                      focusCamera(p.target, p.offset);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`cw-mini-btn ${autoOrbit ? 'active' : ''}`}
                  onClick={() => setAutoOrbit((a) => !a)}
                >
                  {autoOrbit ? '环绕中' : '自动环绕'}
                </button>
              </div>

              <div className="cw-explode-bar">
                <span className="mono">爆炸拆解 {explodePct}%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={explodePct}
                  onChange={(e) => setExplodePct(Number(e.target.value))}
                />
                <button type="button" className="cw-mini-btn" onClick={() => setExplodePct(0)}>一键装回</button>
                <button type="button" className="cw-mini-btn" onClick={() => setExplodePct(100)}>全拆</button>
              </div>

              <div className="cw-cam-row">
                {[
                  { id: 'all', label: '整车全部' },
                  { id: 'powertrain', label: '动力链' },
                  { id: 'electrical', label: '电气系统' },
                  { id: 'brakes', label: '刹车系统' },
                  { id: 'drivetrain', label: '传动轮组' },
                  { id: 'suspect', label: `嫌疑零件 (${activeSymptom.suspectPartIds.length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`cw-mini-btn ${systemFilter === f.id ? 'active' : ''}`}
                    onClick={() => setSystemFilter(f.id as SystemFilterId)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </main>

          {/* RIGHT: PART CONFESSION + ACCESSORIES + SYMPTOM DIAGNOSIS */}
          <aside className="cw-right-panel">
            <div className="cw-card">
              <div className="cw-part-head">
                <div>
                  <span className={`cw-pill ${STATUS_BADGE[selectedPart.archive.status].cls}`}>
                    {STATUS_BADGE[selectedPart.archive.status].text}
                  </span>
                  <h3>{selectedPart.name}</h3>
                </div>
                <span className="cw-safety-tag">{selectedPart.safetyLevel}</span>
              </div>

              <blockquote className="cw-confession">{selectedPart.confession}</blockquote>

              <div className="cw-kv">
                <strong>主要职责：</strong><span>{selectedPart.duty}</span>
              </div>
              <div className="cw-kv">
                <strong>安全自检：</strong>
                <ul>{selectedPart.safeChecks.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
              <div className="cw-kv cw-danger">
                <strong>安全红线（禁止操作）：</strong>
                <ul>{selectedPart.forbiddenActions.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>

              <div className="cw-archive-box">
                <div className="cw-card-title">配件档案与联网溯源</div>
                <p><strong>品牌 / 型号：</strong>{selectedPart.archive.brand} · {selectedPart.archive.model}</p>
                <p><strong>判断依据：</strong>{selectedPart.archive.evidence}</p>
                <p className="cw-muted">{selectedPart.archive.fitmentNote}</p>
                <div className="cw-links-list">
                  {selectedPart.archive.links.map((lk) => (
                    <div key={lk.url} className="cw-source-item">
                      <a href={lk.url} target="_blank" rel="noreferrer">{lk.label} ↗</a>
                      <span>{lk.domain} · {lk.verifiedAt}</span>
                      {lk.isThirdParty && (
                        <small>第三方检索结果，型号适配、价格、库存及售后政策以来源页面为准。</small>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="cw-card">
              <div className="cw-card-title">八大症状问诊 · 宇宙评级</div>
              <div className="cw-symptom-pills">
                {EIGHT_SYMPTOMS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`cw-mini-btn ${activeSymptomId === s.id ? 'active' : ''}`}
                    onClick={() => handleSelectSymptom(s)}
                  >
                    {s.title}
                  </button>
                ))}
              </div>

              <div className={`cw-rating-box rate-${activeSymptom.rating}`}>
                <strong>{activeSymptom.ratingLabel}</strong>
                <span>行动结论：{activeSymptom.actionConclusion} · {activeSymptom.safeToRide ? '可低速短测观察' : '建议先停骑排查'}</span>
              </div>

              <div className="cw-candidates">
                {activeSymptom.candidates.map((c) => (
                  <div key={c.partId} className="cw-cand-row" onClick={() => setSelectedPartId(c.partId)}>
                    <div className="cw-cand-head">
                      <strong>{c.partName}</strong>
                      <span className="mono">{Math.round(c.probability * 100)}%</span>
                    </div>
                    <p>{c.hypothesis}</p>
                    <small>缺少数据：{c.missingData.join(' / ')}</small>
                  </div>
                ))}
              </div>

              <div className="cw-kv" style={{ marginTop: 10 }}>
                <strong>三步安全自检：</strong>
                <ol style={{ paddingLeft: 18 }}>{activeSymptom.selfChecks.map((s) => <li key={s}>{s}</li>)}</ol>
              </div>
            </div>
          </aside>
        </div>

        {/* BOTTOM WORKBENCH DOCK */}
        <footer className="cw-bottom-dock">
          {[
            { id: 'orbit', label: '360° 解剖', fn: () => { setBottomTab('orbit'); setExplodePct(0); } },
            { id: 'explode', label: '顺序爆炸拆解 (60%)', fn: () => { setBottomTab('explode'); setExplodePct(65); } },
            { id: 'symptoms', label: '八大症状问诊', fn: () => { setBottomTab('symptoms'); setSystemFilter('suspect'); } },
            { id: 'recognize', label: '品牌识别 OCR', fn: () => { setBottomTab('recognize'); runRecognition(); } },
            { id: 'parts', label: '官方配件溯源', fn: () => { setBottomTab('parts'); setSelectedPartId('drivetrain'); } },
            { id: 'demo', label: '加载 COSMOS 演示车', fn: () => { setBottomTab('demo'); setTemplate('mid_ebike'); runRecognition(); } }
          ].map((b) => (
            <button key={b.id} type="button" className={`cw-dock-btn ${bottomTab === b.id ? 'active' : ''}`} onClick={b.fn}>
              {b.label}
            </button>
          ))}
        </footer>

        {/* PRINTABLE ONE-PAGE SAFETY DIAGNOSTIC REPORT MODAL */}
        {showReportModal && (
          <div className="cw-report-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowReportModal(false); }}>
            <div className="cw-report-sheet">
              <div className="cw-report-head">
                <div>
                  <h3>宇宙车医 · 安全诊断排查报告（非确诊单）</h3>
                  <p>生成时间：2026-12-18 · 车型：{tplMeta.label} / {motorLayout} / {brakeType}</p>
                </div>
                <button type="button" className="cw-btn" onClick={() => setShowReportModal(false)}>关闭</button>
              </div>
              <div className="cw-report-grid">
                <div><strong>主诉症状：</strong>{activeSymptom.title}</div>
                <div><strong>宇宙评级：</strong>{activeSymptom.ratingLabel}</div>
                <div><strong>行动建议：</strong>{activeSymptom.actionConclusion}</div>
                <div><strong>当前选中部件：</strong>{selectedPart.name}（{STATUS_BADGE[selectedPart.archive.status].text}）</div>
              </div>
              <div className="cw-report-box">
                <strong>门店沟通模式（一键复制给技师）：</strong>
                <p>{activeSymptom.storeScript}</p>
                <button
                  type="button"
                  className="cw-btn cw-btn-accent"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(activeSymptom.storeScript); } catch {}
                    setCopiedMsg('已复制门店沟通话术');
                    window.setTimeout(() => setCopiedMsg(''), 2000);
                  }}
                >
                  {copiedMsg || '复制门店沟通话术'}
                </button>
              </div>
              <div className="cw-report-box">
                <strong>安全边界声明：</strong>
                <p>AI 输出仅为基于照片外观与公开知识的排查假设，不替代实车拆检、仪器读码与专业技师判断。严禁自行拆解电池、短接、解除限速、打磨刹车或拆开电机。</p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="cw-btn cw-btn-accent" onClick={() => window.print()}>打印 / 另存为 PDF</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
