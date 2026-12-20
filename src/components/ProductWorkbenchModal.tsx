import React, { useEffect } from 'react';
import { AI_PRODUCTS_DIRECTORY, AiProductId } from '../data/aiProductsData';
import { InsightCsvTool } from './tools/InsightCsvTool';
import { PlayBalanceTool } from './tools/PlayBalanceTool';
import { ViralForgeTool } from './tools/ViralForgeTool';
import { GrowthCopilotTool } from './tools/GrowthCopilotTool';

interface ProductWorkbenchModalProps {
  activeTool: AiProductId | null;
  onSelectTool: (id: AiProductId) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const ProductWorkbenchModal: React.FC<ProductWorkbenchModalProps> = ({
  activeTool,
  onSelectTool,
  onClose,
  onToast
}) => {
  useEffect(() => {
    if (!activeTool) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTool, onClose]);

  if (!activeTool) return null;

  const currentMeta = AI_PRODUCTS_DIRECTORY.find((p) => p.id === activeTool) || AI_PRODUCTS_DIRECTORY[0];

  return (
    <div
      className="pw-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={currentMeta.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pw-modal-shell">
        <header className="pw-modal-head">
          <div>
            <div className="mono pw-head-code">{currentMeta.code} // {currentMeta.categoryLabel}</div>
            <h3>{currentMeta.name}</h3>
            <p>{currentMeta.tagline}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="关闭工作台">×</button>
        </header>

        <nav className="pw-tool-switcher" aria-label="切换四款求职实战 AI 工具">
          {AI_PRODUCTS_DIRECTORY.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pw-switch-btn ${p.id === activeTool ? 'active' : ''}`}
              onClick={() => onSelectTool(p.id)}
            >
              <span className="mono">{p.code}</span>
              <strong>{p.name.split(' · ')[0]}</strong>
            </button>
          ))}
        </nav>

        <div className="pw-modal-body">
          {activeTool === 'insight-csv' && <InsightCsvTool onToast={onToast} />}
          {activeTool === 'play-balance' && <PlayBalanceTool onToast={onToast} />}
          {activeTool === 'viral-forge' && <ViralForgeTool onToast={onToast} />}
          {activeTool === 'growth-copilot' && <GrowthCopilotTool onToast={onToast} />}
        </div>
      </div>
    </div>
  );
};
