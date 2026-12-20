import React, { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
  onToast: (msg: string) => void;
}

const BANNED_WORD_MAP: { word: string; fix: string }[] = [
  { word: '第一', fix: '头部 / 前列' },
  { word: '最强', fix: '超高口碑 / 硬核' },
  { word: '绝对', fix: '大概率 / 实测' },
  { word: '百分百', fix: '高比例 / 实测' },
  { word: '稳赚', fix: '正向回报' },
  { word: '包过', fix: '大幅提升通过率' },
  { word: '微信', fix: '主页简介 / 置顶笔记' },
  { word: '加v', fix: '主页联系' },
  { word: '神级', fix: '高水准 / 宝藏' },
  { word: '彻底', fix: '显著' }
];

type CoverTheme = 'cyber' | 'zine' | 'coral' | 'sport';

const COVER_THEMES: Record<CoverTheme, { label: string; bg: string; fg: string; accent: string; sub: string }> = {
  cyber: { label: '编辑暗黑', bg: '#0c0e0d', fg: '#eef2ed', accent: '#9ece6a', sub: '#879285' },
  zine: { label: '奶油手账', bg: '#f5efe2', fg: '#232820', accent: '#b45309', sub: '#696e62' },
  coral: { label: '爆款珊瑚', bg: '#181116', fg: '#f8f2f5', accent: '#fb7185', sub: '#a4959f' },
  sport: { label: '赛事冲击', bg: '#101318', fg: '#f0f4f8', accent: '#f97316', sub: '#8a94a6' }
};

export const ViralForgeTool: React.FC<Props> = ({ onToast }) => {
  const [draft, setDraft] = useState(
    '我在用 AI 做视频分镜时总是画风漂移，返工了好几次。后来总结了 3 步固定参数和脚本钩子模板，实测出片效率提升了 40%，账号也稳定涨粉到 2w+，绝对是目前最强的一套工作流！'
  );
  const [badgePill, setBadgePill] = useState('实测提效 +40% · 避坑指南');
  const [coverTitle, setCoverTitle] = useState('AI 视频总是画风漂移？3步锁死参数模板');
  const [coverRatio, setCoverRatio] = useState<'3:4' | '16:9'>('3:4');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>('zine');
  const [bgPhotoUrl, setBgPhotoUrl] = useState<string | null>(null);

  // Optional Real LLM BYO-Key state (in-memory only)
  const [showApiBox, setShowApiBox] = useState(false);
  const [apiEndpoint, setApiEndpoint] = useState('https://api.deepseek.com/v1/chat/completions');
  const [apiModel, setApiModel] = useState('deepseek-chat');
  const [apiKey, setApiKey] = useState('');
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Real Sensitive / Flow-Limit Word Scanner
  const bannedHits = useMemo(() => {
    const low = draft.toLowerCase();
    return BANNED_WORD_MAP.filter((item) => low.includes(item.word.toLowerCase()));
  }, [draft]);

  // Extract clean structured rewrite directly from user's own draft text
  const structuredPack = useMemo(() => {
    let cleaned = draft.trim();
    BANNED_WORD_MAP.forEach(({ word, fix }) => {
      cleaned = cleaned.replace(new RegExp(word, 'gi'), fix.split(' / ')[0]);
    });
    const clauses = cleaned.split(/[。！？!\n]+/).map((s) => s.trim()).filter(Boolean);
    const coreHook = clauses[0] || coverTitle;
    const methodPart = clauses[1] || '拆解核心动作与可复制 SOP 模板';
    const proofPart = clauses[2] || '附真实复盘数据对比与避坑清单';

    const titles = [
      `❓ 别再瞎折腾了！${coreHook.slice(0, 18)}…（附实操模板）`,
      `📌 从返工到稳态：${methodPart.slice(0, 20)}`,
      `📊 实测对比｜为什么做好这 3 步能直接拉满完播与转化？`,
      `🔥 新手避坑指南：${coreHook.slice(0, 18)}全链路复盘`,
      `💡 建议收藏：打通内容到增长的一站式 Checklist`
    ];

    const xhsPost = `${titles[0]}\n\n👀 痛点拆解：\n${coreHook}。\n\n🛠️ 落地做法：\n1️⃣ ${methodPart}\n2️⃣ ${proofPart}\n3️⃣ 合规自检：已自动替换风险词，避免限流\n\n💬 评论区互动：\n你在实际操作中卡在哪一步？打在评论区一起交流 👇\n\n#运营干货 #创作者成长 #效率工具 #实战复盘`;

    return { titles, xhsPost };
  }, [draft, coverTitle]);

  // Draw High-Res Canvas Cover Live (900x1200 or 1280x720)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = coverRatio === '3:4' ? 900 : 1280;
    const H = coverRatio === '3:4' ? 1200 : 720;
    canvas.width = W;
    canvas.height = H;

    const theme = COVER_THEMES[coverTheme];

    const paintCover = (bgImg?: HTMLImageElement) => {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, W, H);

      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Subtle architectural grid lines
      ctx.strokeStyle = theme.sub;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 2;
      const step = 90;
      for (let x = step; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = step; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Outer editorial frame
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      // Top badge pill
      ctx.font = 'bold 34px "JetBrains Mono", "PingFang SC", sans-serif';
      const pillW = Math.min(W - 140, ctx.measureText(badgePill).width + 64);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(82, 92, pillW, 64);
      ctx.fillStyle = theme.bg;
      ctx.textBaseline = 'middle';
      ctx.fillText(badgePill, 114, 124, pillW - 60);

      // Wrapped Main Cover Headline
      ctx.fillStyle = theme.fg;
      const fontSize = coverRatio === '3:4' ? 84 : 74;
      ctx.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      const maxTextW = W - 168;
      const chars = Array.from(coverTitle || '输入你的爆款封面主标题');
      const lines: string[] = [];
      let curLine = '';
      for (const ch of chars) {
        if (ctx.measureText(curLine + ch).width > maxTextW) {
          lines.push(curLine);
          curLine = ch;
        } else {
          curLine += ch;
        }
      }
      if (curLine) lines.push(curLine);

      let yStart = coverRatio === '3:4' ? 320 : 250;
      const lineH = fontSize * 1.32;
      lines.slice(0, 5).forEach((ln) => {
        ctx.fillText(ln, 84, yStart);
        yStart += lineH;
      });

      // Bottom decorative accent bar & callout
      ctx.fillStyle = theme.accent;
      ctx.fillRect(84, H - 150, 140, 10);
      ctx.fillStyle = theme.sub;
      ctx.font = '600 30px "JetBrains Mono", "PingFang SC", sans-serif';
      ctx.fillText('VIRALFORGE STUDIO // 吴文帅内容工作台输出', 84, H - 96);
    };

    if (bgPhotoUrl) {
      const im = new Image();
      im.onload = () => paintCover(im);
      im.src = bgPhotoUrl;
    } else {
      paintCover();
    }
  }, [coverTitle, badgePill, coverRatio, coverTheme, bgPhotoUrl]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `cover-${coverRatio.replace(':', 'x')}.png`;
    a.click();
    onToast(`已导出高清 ${coverRatio} PNG 封面图！`);
  };

  const runLiveLlm = async () => {
    if (!apiKey.trim()) {
      onToast('请先填写 DeepSeek / OpenAI 兼容 API Key，或直接点击一键合规改写');
      return;
    }
    setLoadingAi(true);
    try {
      const resp = await fetch(apiEndpoint.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model: apiModel.trim() || 'deepseek-chat',
          messages: [
            { role: 'system', content: '你是一名千万曝光级小红书与B站爆款运营总监。把用户的草稿改写为：3个高点击标题（规避极限词）+ 小红书干货正文 + B站前3秒分镜钩子。' },
            { role: 'user', content: draft }
          ],
          temperature: 0.7
        })
      });
      const json = await resp.json();
      const txt = json?.choices?.[0]?.message?.content;
      if (txt) {
        setAiResult(txt);
        onToast('大模型实时生成完成！');
      } else {
        onToast(`调用失败：${json?.error?.message || '请检查 Endpoint 与 Key'}`);
      }
    } catch {
      onToast('网络或跨域拦截（请确认服务支持浏览器 CORS 调用）');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="pw-grid">
      <div className="pw-col">
        <div className="pw-block-title mono">01 // 原稿输入、小红书敏感词雷达 & 爆款改写</div>

        <textarea
          className="pw-textarea"
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="粘贴你的口播稿、产品卖点或笔记草稿..."
        />

        <div className={`pw-alert-box ${bannedHits.length ? 'warn' : 'ok'}`}>
          {bannedHits.length > 0 ? (
            <>
              <strong>违禁/限流词红灯预警（{bannedHits.length}处）：</strong>
              {bannedHits.map((b) => `「${b.word}」→建议改「${b.fix}」`).join(' ｜ ')}
            </>
          ) : (
            <><strong>合规通过：</strong>未检测到常见极限词/站外引流敏感词，可安全分发。</>
          )}
        </div>

        <div className="pw-detail-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h5 style={{ margin: 0 }}>结构化合规改写包（点击标题可设为封面大字）</h5>
            <button type="button" className="pw-chip" onClick={() => setShowApiBox((s) => !s)}>
              {showApiBox ? '收起大模型配置' : '可选：接真实大模型 API'}
            </button>
          </div>

          {showApiBox && (
            <div className="vf-api-box">
              <input type="text" value={apiEndpoint} onChange={(e) => setApiEndpoint(e.target.value)} placeholder="OpenAI 兼容 API URL" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <input type="text" value={apiModel} onChange={(e) => setApiModel(e.target.value)} placeholder="模型名 (如 deepseek-chat)" />
                <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-... (仅内存临时使用)" />
              </div>
              <button type="button" className="btn-editorial" onClick={runLiveLlm} disabled={loadingAi}>
                {loadingAi ? '正在请求大模型...' : '调用真实 LLM 深度改写 ↗'}
              </button>
            </div>
          )}

          <div className="vf-title-list">
            {structuredPack.titles.map((t) => (
              <button key={t} type="button" className="vf-title-item" onClick={() => { setCoverTitle(t.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '')); onToast('已同步到右侧高清封面'); }}>
                {t}
              </button>
            ))}
          </div>

          <textarea className="pw-textarea" rows={6} readOnly value={aiResult || structuredPack.xhsPost} style={{ marginTop: 8 }} />
          <button
            type="button"
            className="btn-editorial-ghost"
            style={{ marginTop: 6 }}
            onClick={async () => {
              try { await navigator.clipboard.writeText(aiResult || structuredPack.xhsPost); } catch {}
              onToast('已复制合规正文到剪贴板');
            }}
          >
            一键复制正文 ↗
          </button>
        </div>
      </div>

      <div className="pw-col">
        <div className="pw-block-title mono">02 // 在线封面工作室（实时 Canvas 渲染 · 导出高清 PNG）</div>

        <div className="pw-select-grid">
          <div className="pw-slider-row">
            <label>顶部数字勋章</label>
            <input type="text" className="pw-text-input" value={badgePill} onChange={(e) => setBadgePill(e.target.value)} />
          </div>
          <div className="pw-slider-row">
            <label>封面主标题</label>
            <input type="text" className="pw-text-input" value={coverTitle} onChange={(e) => setCoverTitle(e.target.value)} />
          </div>
        </div>

        <div className="pw-pill-row">
          <button type="button" className={`pw-chip ${coverRatio === '3:4' ? 'active' : ''}`} onClick={() => setCoverRatio('3:4')}>小红书 3:4 (900×1200)</button>
          <button type="button" className={`pw-chip ${coverRatio === '16:9' ? 'active' : ''}`} onClick={() => setCoverRatio('16:9')}>B站 16:9 (1280×720)</button>
          {(Object.entries(COVER_THEMES) as [CoverTheme, typeof COVER_THEMES.cyber][]).map(([k, v]) => (
            <button key={k} type="button" className={`pw-chip ${coverTheme === k ? 'active' : ''}`} onClick={() => setCoverTheme(k)}>{v.label}</button>
          ))}
          <label className="pw-chip" style={{ cursor: 'pointer' }}>
            上传底图
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setBgPhotoUrl(URL.createObjectURL(f));
                onToast('已叠加本地底图');
              }}
            />
          </label>
        </div>

        <div className="vf-canvas-stage">
          <canvas ref={canvasRef} className={`vf-canvas-preview ${coverRatio === '3:4' ? 'r34' : 'r169'}`} />
        </div>

        <button type="button" className="btn-editorial" onClick={downloadPng}>
          下载高清 {coverRatio === '3:4' ? '900×1200' : '1280×720'} 封面 PNG ↓
        </button>
      </div>
    </div>
  );
};
