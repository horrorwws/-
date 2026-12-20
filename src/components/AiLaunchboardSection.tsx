import React, { useMemo, useState } from 'react';
import {
  AI_PRODUCTS_DIRECTORY,
  AI_PRODUCT_CATEGORIES,
  AiProductCategory,
  AiProductId
} from '../data/aiProductsData';

interface AiLaunchboardSectionProps {
  sectionNum?: string;
  onOpenTool: (id: AiProductId) => void;
  onToast?: (msg: string) => void;
}

const ProductBadgeIcon: React.FC<{ id: AiProductId }> = ({ id }) => {
  if (id === 'insight-csv') {
    return (
      <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="4" width="22" height="24" rx="2" />
        <path d="M9 12h14M9 18h8M9 23h5M21 17v7" />
      </svg>
    );
  }
  if (id === 'play-balance') {
    return (
      <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="6" width="24" height="20" rx="4" />
        <path d="M10 13v6M7 16h6M21 14h.01M24 17h.01" />
      </svg>
    );
  }
  if (id === 'viral-forge') {
    return (
      <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="5" width="22" height="22" rx="2" />
        <path d="M10 12h12M10 17h8M10 22h5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 24h22M7 20l6-6 5 4 7-9" />
      <circle cx="25" cy="9" r="2" />
    </svg>
  );
};

export const AiLaunchboardSection: React.FC<AiLaunchboardSectionProps> = ({
  sectionNum = '03',
  onOpenTool,
  onToast
}) => {
  const [category, setCategory] = useState<AiProductCategory>('all');
  const [sortBy, setSortBy] = useState<'votes' | 'order'>('votes');
  const [votesMap, setVotesMap] = useState<Record<AiProductId, number>>(() => {
    const map = {} as Record<AiProductId, number>;
    AI_PRODUCTS_DIRECTORY.forEach((p) => {
      map[p.id] = p.initialVotes;
    });
    return map;
  });
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    const list = AI_PRODUCTS_DIRECTORY.filter((p) => category === 'all' || p.category === category);
    if (sortBy === 'votes') {
      return [...list].sort((a, b) => (votesMap[b.id] || 0) - (votesMap[a.id] || 0));
    }
    return list;
  }, [category, sortBy, votesMap]);

  const toggleVote = (id: AiProductId, name: string) => {
    const already = !!votedIds[id];
    setVotedIds((prev) => ({ ...prev, [id]: !already }));
    setVotesMap((prev) => ({ ...prev, [id]: prev[id] + (already ? -1 : 1) }));
    onToast?.(already ? `已取消支持「${name.split(' · ')[0]}」` : `已投票支持「${name.split(' · ')[0]}」 ▲`);
  };

  return (
    <section id="ai-products" className="section-block">
      <div className="wrap">
        <h2 className="rule-heading">
          <span className="rule-num">{sectionNum}</span>
          <span>AI 实战产品矩阵 · LAUNCHBOARD</span>
          <span className="rule-line" />
        </h2>

        <div className="lf-board-header">
          <div className="lf-board-meta">
            <span className="mono lf-batch-pill">WEEKLY LAUNCHES // 4 款真输入、可导出、面向求职实战的 AI &amp; 数据工具</span>
            <p className="lf-board-sub">
              参照 LaunchFill 产品榜单形态打造：拒绝空洞概念展示，全部支持真实 CSV/文本输入、5,000 次蒙特卡洛试玩仿真、PNG 封面导出或精准 A/B Z 检验与取数 SQL 生成。
            </p>
          </div>

          <div className="lf-controls-bar">
            <div className="lf-cat-pills" role="tablist" aria-label="AI 产品分类筛选">
              {AI_PRODUCT_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={category === c.id}
                  className={`lf-cat-btn ${category === c.id ? 'active' : ''}`}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="lf-sort-group">
              <button
                type="button"
                className={`lf-sort-btn mono ${sortBy === 'votes' ? 'active' : ''}`}
                onClick={() => setSortBy('votes')}
              >
                按票数排序 ▲
              </button>
              <button
                type="button"
                className={`lf-sort-btn mono ${sortBy === 'order' ? 'active' : ''}`}
                onClick={() => setSortBy('order')}
              >
                按编号序
              </button>
            </div>
          </div>
        </div>

        <div className="lf-directory-list">
          {filteredProducts.map((item, idx) => {
            const voted = !!votedIds[item.id];
            const voteCount = votesMap[item.id];
            return (
              <article key={item.id} className="lf-launch-card">
                <div className="lf-card-left">
                  <div className="lf-rank-col mono">
                    <span className="lf-rank-num">#{String(idx + 1).padStart(2, '0')}</span>
                  </div>

                  <button
                    type="button"
                    className="lf-icon-badge"
                    onClick={() => onOpenTool(item.id)}
                    aria-label={`打开 ${item.name}`}
                  >
                    <ProductBadgeIcon id={item.id} />
                    <span className="mono">{item.code}</span>
                  </button>

                  <div className="lf-card-body">
                    <div className="lf-title-row">
                      <button type="button" className="lf-title-link" onClick={() => onOpenTool(item.id)}>
                        {item.name}
                      </button>
                      <span className="lf-live-tag mono">{item.badgeText}</span>
                    </div>

                    <p className="lf-tagline">{item.tagline}</p>

                    <div className="lf-proof-strip">
                      <span><strong>解决痛点：</strong>{item.solvedPain}</span>
                      <span className="lf-proof-sep">｜</span>
                      <span className="mono lf-proof-cite">履历实证：{item.resumeProof}</span>
                    </div>

                    <div className="lf-tags-row">
                      <span className="lf-cat-chip">{item.categoryLabel}</span>
                      {item.roleFit.map((rf) => (
                        <span key={rf} className="lf-role-chip mono">{rf}</span>
                      ))}
                      {item.highlights.map((hl) => (
                        <span key={hl} className="lf-feat-note">✓ {hl}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lf-card-actions">
                  <button
                    type="button"
                    className={`lf-upvote-btn ${voted ? 'voted' : ''}`}
                    onClick={() => toggleVote(item.id, item.name)}
                    aria-pressed={voted}
                    title="为该产品投票点赞"
                  >
                    <span className="lf-up-arrow">▲</span>
                    <strong className="mono">{voteCount}</strong>
                    <small>{voted ? '已支持' : 'UPVOTE'}</small>
                  </button>

                  <button
                    type="button"
                    className="btn-editorial lf-launch-btn"
                    onClick={() => onOpenTool(item.id)}
                  >
                    运行工作台 ↗
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
