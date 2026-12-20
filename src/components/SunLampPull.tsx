import React, { useState } from 'react';
import { SiteModeId } from './Head3DCanvas';

interface SunLampPullProps {
  mode: SiteModeId;
  onCycleMode: () => void;
}

export const MODE_META: Record<SiteModeId, { code: string; label: string; glow: string; core: string }> = {
  ai: { code: '01', label: '技术宅 AI', glow: 'rgba(158, 206, 106, 0.55)', core: '#9ece6a' },
  ghibli: { code: '02', label: '田园吉普赛', glow: 'rgba(217, 119, 6, 0.52)', core: '#f59e0b' },
  sport: { code: '03', label: '公路车工坊', glow: 'rgba(249, 115, 22, 0.58)', core: '#fb923c' },
  ops: { code: '04', label: '社区生态', glow: 'rgba(232, 93, 117, 0.55)', core: '#fb7185' }
};

export const SunLampPull: React.FC<SunLampPullProps> = ({ mode, onCycleMode }) => {
  const [pulled, setPulled] = useState(false);
  const meta = MODE_META[mode];

  const handlePull = () => {
    setPulled(true);
    onCycleMode();
    window.setTimeout(() => setPulled(false), 380);
  };

  return (
    <div className="sun-lamp-dock" data-mode={mode}>
      {/* Subtle Top-Right Mode Readout */}
      <button
        type="button"
        className="lamp-mode-tag"
        onClick={handlePull}
        title="点击切换站点模式"
      >
        <span className="lamp-mode-dot" style={{ background: meta.core, boxShadow: `0 0 10px ${meta.glow}` }} />
        <span className="mono">{meta.code}</span>
        <span>{meta.label}</span>
      </button>

      {/* Hanging Sun Pendant + Swaying Classical Silk Cord + Road-Bike Charm */}
      <button
        type="button"
        className={`lamp-rig ${pulled ? 'pulled' : ''}`}
        onClick={handlePull}
        aria-label={`拉动丝绸拉绳切换模式（当前：${meta.label}）`}
      >
        {/* Top Mounting Wire & Sun Pendant Lamp */}
        <svg className="sun-lamp-svg" viewBox="0 0 96 102" width="76" height="82" aria-hidden="true">
          <defs>
            <radialGradient id="sunAura" cx="50%" cy="56%" r="50%">
              <stop offset="0%" stopColor={meta.core} stopOpacity="0.85" />
              <stop offset="55%" stopColor={meta.core} stopOpacity="0.22" />
              <stop offset="100%" stopColor={meta.core} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Ceiling wire */}
          <line x1="48" y1="0" x2="48" y2="28" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
          {/* Ambient 4-Mode Sun Glow */}
          <circle cx="48" cy="56" r="42" fill="url(#sunAura)" />
          {/* Sun Pendant Rays (12 sculptural rays) */}
          <g stroke={meta.core} strokeWidth="1.5" strokeLinecap="round" opacity="0.88">
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              const r1 = i % 2 === 0 ? 18 : 20;
              const r2 = i % 2 === 0 ? 29 : 25;
              return (
                <line
                  key={i}
                  x1={48 + Math.cos(a) * r1}
                  y1={56 + Math.sin(a) * r1}
                  x2={48 + Math.cos(a) * r2}
                  y2={56 + Math.sin(a) * r2}
                />
              );
            })}
          </g>
          {/* Brass & Glass Sun Core */}
          <circle cx="48" cy="56" r="14" fill="#181b1a" stroke={meta.core} strokeWidth="1.8" />
          <circle cx="48" cy="56" r="8.5" fill={meta.core} opacity="0.92" />
          <circle cx="45" cy="53" r="2.6" fill="#ffffff" opacity="0.65" />
        </svg>

        {/* Classical Swaying Silk Cord + Road-Bike Miniature Charm */}
        <div className="silk-pendulum">
          <svg viewBox="0 0 64 132" width="56" height="114" aria-hidden="true">
            {/* Braided classical silk cord */}
            <path
              d="M32 0 Q35 28 31 54 T32 82"
              fill="none"
              stroke={meta.core}
              strokeWidth="1.8"
              strokeDasharray="3 1.5"
              opacity="0.85"
            />
            {/* Classical silk knot bead */}
            <circle cx="32" cy="76" r="4" fill={meta.core} />
            <path d="M29 80 L27 89 M32 80 L32 91 M35 80 L37 89" stroke={meta.core} strokeWidth="1.1" opacity="0.7" />
            {/* Miniature Road-Bike Charm (drop-bar frame + spoked wheels) */}
            <g transform="translate(8, 88)" stroke="currentColor" strokeWidth="1.45" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* Rear & Front spoked wheels */}
              <circle cx="11" cy="24" r="8.5" stroke={meta.core} />
              <circle cx="37" cy="24" r="8.5" stroke={meta.core} />
              <circle cx="11" cy="24" r="1.4" fill={meta.core} />
              <circle cx="37" cy="24" r="1.4" fill={meta.core} />
              {/* Diamond road frame */}
              <path d="M11 24 L21 24 L31 12 L17 12 Z" />
              {/* Seat tube & Saddle */}
              <line x1="21" y1="24" x2="15" y2="8" />
              <line x1="12" y1="8" x2="19" y2="8" strokeWidth="2" />
              {/* Fork & Drop-bar handlebar */}
              <path d="M37 24 L30 9 L35 9 C38 9 38 14 34 15" />
            </g>
          </svg>
        </div>
      </button>
    </div>
  );
};
