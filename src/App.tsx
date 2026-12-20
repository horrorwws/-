import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO_CONTENT, ProjectCase, RoleLensId } from './content';
import { Head3DCanvas, SiteModeId } from './components/Head3DCanvas';
import { SunLampPull, MODE_META } from './components/SunLampPull';
import { ModeAtmosphere } from './components/ModeAtmosphere';
import { AiResumeChat } from './components/AiResumeChat';
import { AiLaunchboardSection } from './components/AiLaunchboardSection';
import { ProductWorkbenchModal } from './components/ProductWorkbenchModal';
import { AI_PRODUCTS_DIRECTORY, AiProductId } from './data/aiProductsData';

const MODE_ORDER: SiteModeId[] = ['ai', 'ghibli', 'sport', 'ops'];

type SectionKey = 'about' | 'works' | 'ai-products' | 'marquee' | 'showreel' | 'metrics' | 'contact';

interface ModePageBlueprint {
  heroKicker: string;
  heroSubFocus: string;
  spotlightTitle: string;
  pillars: { code: string; metric: string; title: string; desc: string; target: string }[];
  sectionOrder: SectionKey[];
}

const MODE_BLUEPRINT: Record<SiteModeId, ModePageBlueprint> = {
  ai: {
    heroKicker: 'SYS // REAL-WORK AI & DATA TOOLS · 技术宅 AI 模式',
    heroSubFocus: '前沿重点：4 款真干活 AI 产品工具（CSV 洞察 / 5000人关卡压测 / PNG封面+LLM改写 / A/B Z检验+SQL）',
    spotlightTitle: '求职实战 AI 产品工具矩阵（支持真实上传/试玩/导出）',
    pillars: [
      { code: 'DATA-01', metric: 'CSV + NLP', title: 'InsightCSV · 评论数据洞察', desc: '上传真实 CSV/评论，跑情绪打标、热词透视、Pearson 相关性与简报导出', target: '#ai-products' },
      { code: 'GAME-02', metric: '试玩 + 5K模拟', title: 'PlayBalance · 关卡压测台', desc: '真人试玩推理关卡 + 5,000 人蒙特卡洛留存仿真与卡关死区定位', target: '#ai-products' },
      { code: 'CREATOR-03', metric: 'PNG + LLM', title: 'ViralForge · 改写与封面室', desc: '违禁词红灯预警 + 可接自有 API 改写 + 一键导出 900×1200 高清封面', target: '#ai-products' },
      { code: 'GROWTH-04', metric: 'Z-Test + SQL', title: 'GrowthCopilot · 实验助手', desc: '双样本 A/B Z 检验算 p-value & 95% CI + 自动生成 CTE 取数 SQL', target: '#ai-products' }
    ],
    sectionOrder: ['ai-products', 'metrics', 'works', 'about', 'showreel', 'marquee', 'contact']
  },
  ghibli: {
    heroKicker: 'ZINE // STORYTELLING & VISUAL CRAFT · 田园吉普赛手绘模式',
    heroSubFocus: '前沿重点：全网 5W+ 泛二次元叙事、校刊《尔雅》990+ 稿件主编、B 站视频映像与 ViralForge 视觉封面室',
    spotlightTitle: '内容审美、视觉映像与人文调研手记',
    pillars: [
      { code: 'REEL-01', metric: '5 部精选映像', title: '分镜节奏与弹幕互动墙', desc: '高燃动漫杂谈、足球热点混剪与赛事影像合集即时展映', target: '#showreel' },
      { code: 'ZINE-02', metric: '1.9w+ 粉丝', title: '小红书高互动垂类叙事', desc: '自然互动率 25%+，构建高共鸣泛二次元与校园生活方式表达', target: '#works' },
      { code: 'TOOL-03', metric: 'PNG 封面工坊', title: 'ViralForge · 封面与敏感词', desc: '在线渲染 3:4 奶油手账封面导出 PNG，自动扫描限流敏感词', target: '#ai-products' },
      { code: 'FIELD-04', metric: '3,559 样本', title: '奔跑田野调研长卷', desc: '实地走访马拉松跑者与高校人群，用 CiteSpace 描绘城市运动文化图谱', target: '#works' }
    ],
    sectionOrder: ['showreel', 'marquee', 'works', 'about', 'ai-products', 'metrics', 'contact']
  },
  sport: {
    heroKicker: 'PIT // FIELD DATA & ENDURANCE LAB · 公路车工坊与马拉松模式',
    heroSubFocus: '前沿重点：InsightCSV 3,559 样本评论洞察 · 全国统计建模一等奖 · 迪卡侬骑行社群转化复盘',
    spotlightTitle: '运动实证调研分析与线下社群实战档案',
    pillars: [
      { code: 'DATA-01', metric: '实证 CSV 解析', title: 'InsightCSV · 跑者原声分析', desc: '内置马拉松跑者真实评论样本，一键计算相关性并定位新手劝退痛点', target: '#ai-products' },
      { code: 'NAT-02', metric: '国赛一等奖', title: '42.195km 马拉松意愿研究', desc: '3,559 份跑者实证样本，CiteSpace 共现图谱精准定位中龄流失节点', target: '#works' },
      { code: 'CLUB-03', metric: '6 轮复盘闭环', title: '迪卡侬骑行与运动社群', desc: '按通勤/山地/公路场景梳理改装痛点，线上线下试骑课堂留存破局', target: '#works' },
      { code: 'PB-04', metric: "4'18\" /km", title: '真跑者视角体验洞察', desc: 'A1305 赛道实测者，从用户真痛点反向推导装备与产品改进机会', target: '#marquee' }
    ],
    sectionOrder: ['works', 'marquee', 'ai-products', 'showreel', 'metrics', 'about', 'contact']
  },
  ops: {
    heroKicker: 'GROWTH // COMMUNITY & DATA EXPERIMENT · 社区运营生态模式',
    heroSubFocus: '前沿重点：小米营收 +17%｜小红书共创 32%→51%｜GrowthCopilot 双样本 A/B 检验 & SQL 取数神器',
    spotlightTitle: '全链路增长、实验归因与商业化战绩看板',
    pillars: [
      { code: 'KPI-01', metric: '营收 +17%', title: '小米互娱商业化闭环', desc: '操盘 280+ 精品表盘与游戏联运主题上线，实现下载转化双提升', target: '#works' },
      { code: 'KPI-02', metric: '曝光 +45%', title: '小红书共创生态增长', desc: '重构 KOL 激励与共创标签体系，推动用户共创占比由 32% 跃升至 51%', target: '#works' },
      { code: 'KPI-03', metric: '2W+ 冷启动', title: '鹿角互娱多端内容孵化', desc: '搭建「选题预测—爆款复盘—粉丝分层」标准化 MCN 运营 SOP', target: '#works' },
      { code: 'AB-04', metric: 'p-value + SQL', title: 'GrowthCopilot · 实验助手', desc: '精确计算活动 A/B 测试显著性与漏斗敏感度靶点，一键输出 CTE SQL', target: '#ai-products' }
    ],
    sectionOrder: ['about', 'works', 'ai-products', 'showreel', 'metrics', 'marquee', 'contact']
  }
};

// CJK-aware text scramble on hover (inspired by arloooo.com)
function runScramble(el: HTMLElement) {
  const orig = el.dataset.orig || el.textContent || '';
  el.dataset.orig = orig;
  const latinSyms = '/\\|_-=+<>[]{}!?*#01';
  const cjkSyms = '！＜＞－＿＝＋！？＊＃＠';
  let frame = 0;
  const total = 12;
  const timer = window.setInterval(() => {
    frame++;
    const prog = frame / total;
    el.textContent = Array.from(orig)
      .map((ch, idx) => {
        if (ch === ' ' || idx / orig.length < prog) return ch;
        const isCjk = /[\u4e00-\u9fa5]/.test(ch);
        const pool = isCjk ? cjkSyms : latinSyms;
        return pool[Math.floor(Math.random() * pool.length)];
      })
      .join('');
    if (frame >= total) {
      el.textContent = orig;
      window.clearInterval(timer);
    }
  }, 26);
}

export const App: React.FC = () => {
  const [mode, setMode] = useState<SiteModeId>('ai');
  const [roleLens, setRoleLens] = useState<RoleLensId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('about');
  const [activeCase, setActiveCase] = useState<ProjectCase | null>(null);
  const [activeTool, setActiveTool] = useState<AiProductId | null>(null);
  const [aigcIdx, setAigcIdx] = useState(2);
  const [toastMsg, setToastMsg] = useState('');
  const [toastShow, setToastShow] = useState(false);
  const [liveTime, setLiveTime] = useState('');

  // Floating Hover Live Preview Window state
  const [hoveredProject, setHoveredProject] = useState<ProjectCase | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewPos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // Video Showreel state
  const [reelIdx, setReelIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [danmakuOn, setDanmakuOn] = useState(true);
  const [danmakuText, setDanmakuText] = useState('');
  const [timeText, setTimeText] = useState('00:00 / 00:00');
  const [scrubVal, setScrubVal] = useState(0);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const danmakuLayerRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastShow(true);
    window.clearTimeout((window as unknown as { __tt?: number }).__tt);
    (window as unknown as { __tt?: number }).__tt = window.setTimeout(() => setToastShow(false), 2000);
  };

  // Sync mode attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-mode', mode);
  }, [mode]);

  const cycleMode = () => {
    setMode((prev) => {
      const next = MODE_ORDER[(MODE_ORDER.indexOf(prev) + 1) % MODE_ORDER.length];
      showToast(`已切换至 ${MODE_META[next].code} · ${MODE_META[next].label}`);
      return next;
    });
  };

  // Live Beijing/Shanghai time telemetry
  useEffect(() => {
    const updateClock = () => {
      const str = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      setLiveTime(str);
    };
    updateClock();
    const iv = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(iv);
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K or '/' for centered search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setActiveCase(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Scroll-Spy for active bracketed nav links
  useEffect(() => {
    const sections = ['about', 'works', 'ai-products', 'showreel', 'metrics', 'contact'];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveNav(e.target.id);
        });
      },
      { rootMargin: '-42% 0px -52% 0px' }
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  // Floating Live Preview Window smooth lerp tracking
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const p = previewPos.current;
      p.x += (p.tx - p.x) * 0.22;
      p.y += (p.ty - p.y) * 0.22;
      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Search index across projects, roles, skills, education
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const items: { title: string; meta: string; action: () => void }[] = [];

    PORTFOLIO_CONTENT.projects.forEach((p) => {
      const hay = `${p.org} ${p.role} ${p.summary} ${p.metrics.join(' ')} ${p.tasks.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({
          title: `${p.index} ${p.org}`,
          meta: `${p.role} · ${p.metrics[0]}`,
          action: () => {
            setSearchOpen(false);
            setActiveCase(p);
          }
        });
      }
    });

    PORTFOLIO_CONTENT.roleLenses.slice(1).forEach((r) => {
      const hay = `${r.label} ${r.pitch} ${r.highlights.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({
          title: `岗位匹配 · ${r.label}`,
          meta: r.highlights.slice(0, 2).join(' / '),
          action: () => {
            setRoleLens(r.id);
            setSearchOpen(false);
            document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
    });

    AI_PRODUCTS_DIRECTORY.forEach((prod) => {
      const hay = `${prod.name} ${prod.tagline} ${prod.solvedPain} ${prod.resumeProof} ${prod.roleFit.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({
          title: `AI 产品 · ${prod.name}`,
          meta: `${prod.categoryLabel} · ${prod.highlights[0]}`,
          action: () => {
            setSearchOpen(false);
            setActiveTool(prod.id);
          }
        });
      }
    });

    if (!q || 'python pytorch sql r 统计学 均分 92.97 2/87 建模 f奖'.includes(q)) {
      items.push({
        title: '教育与量化数据 · 安徽财经大学 应用统计 (92.97 · 2/87)',
        meta: 'Python(97) · 市场调查(95) · R-ELM 0.9543',
        action: () => {
          setSearchOpen(false);
          document.getElementById('metrics')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    return items.slice(0, 7);
  }, [searchQuery]);

  // Inline video observer
  useEffect(() => {
    const vids = document.querySelectorAll<HTMLVideoElement>('.obs-video');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        });
      },
      { rootMargin: '120px 0px' }
    );
    vids.forEach((v) => obs.observe(v));
    return () => obs.disconnect();
  }, []);

  // Danmaku spawner
  const spawnDanmaku = (text: string, highlight = false, isUser = false) => {
    if (!danmakuOn || !danmakuLayerRef.current) return;
    const item = document.createElement('div');
    item.className = 'danmaku-item' + (highlight ? ' highlight' : '') + (isUser ? ' user-sent' : '');
    item.textContent = text;
    item.style.top = `${10 + Math.floor(Math.random() * 5) * 32}px`;
    const dur = 6.5 + Math.random() * 3.5;
    item.style.animationDuration = `${dur}s`;
    danmakuLayerRef.current.appendChild(item);
    window.setTimeout(() => item.remove(), dur * 1000 + 200);
  };

  useEffect(() => {
    if (!danmakuLayerRef.current) return;
    danmakuLayerRef.current.innerHTML = '';
    const reel = PORTFOLIO_CONTENT.videoReels[reelIdx];
    let cursor = 0;
    const t0 = window.setTimeout(() => {
      if (reel.danmaku[0]) spawnDanmaku(reel.danmaku[0].text, reel.danmaku[0].highlight);
    }, 350);
    const iv = window.setInterval(() => {
      cursor = (cursor + 1) % reel.danmaku.length;
      const d = reel.danmaku[cursor];
      spawnDanmaku(d.text, d.highlight);
    }, 2400);
    return () => { window.clearTimeout(t0); window.clearInterval(iv); };
  }, [reelIdx, danmakuOn]);

  const activeLens = PORTFOLIO_CONTENT.roleLenses.find((r) => r.id === roleLens) || PORTFOLIO_CONTENT.roleLenses[0];
  const activeReel = PORTFOLIO_CONTENT.videoReels[reelIdx];
  const edu = PORTFOLIO_CONTENT.profile.education;
  const blueprint = MODE_BLUEPRINT[mode];

  const sectionNum = useMemo(() => {
    const map: Partial<Record<SectionKey, string>> = {};
    let idx = 1;
    blueprint.sectionOrder.forEach((k) => {
      if (k !== 'marquee') {
        map[k] = String(idx++).padStart(2, '0');
      }
    });
    return map;
  }, [blueprint]);

  const sectionsMap: Record<SectionKey, React.ReactNode> = {
    about: (
      <section key="about" id="about" className="section-block">
        <div className="wrap">
          <h2 className="rule-heading">
            <span className="rule-num">{sectionNum.about}</span>
            <span>概览与求职方向</span>
            <span className="rule-line" />
          </h2>

          <div className="role-lens-bar" role="tablist" aria-label="目标岗位视角切换">
            {PORTFOLIO_CONTENT.roleLenses.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`role-tab ${roleLens === r.id ? 'active' : ''}`}
                onClick={() => setRoleLens(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="about-grid">
            <div className="about-prose">
              {PORTFOLIO_CONTENT.profile.bioLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <div className="role-pitch-box">
                <div>{activeLens.pitch}</div>
                <div className="role-highlights-inline">
                  {activeLens.highlights.map((h) => (
                    <span key={h}>[{h}]</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="recent-panel">
              <h3>// 核心履历摘要 · 随时到岗</h3>
              <ul className="recent-list">
                {PORTFOLIO_CONTENT.profile.recentBullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <dl className="telemetry-dl">
                <dt>教育背景</dt>
                <dd>安徽财经大学 · 应用统计（均分 92.97 · 2/87）</dd>
                <dt>全网矩阵</dt>
                <dd>5W+ 粉丝（小红书动漫杂谈 1.9w+~2w+ / 足球 / B站）</dd>
                <dt>求职状态</dt>
                <dd><span className="live-dot" /> 随时到岗 · {liveTime || '在线'}</dd>
              </dl>
            </div>
          </div>
        </div>
      </section>
    ),
    works: (
      <section key="works" id="works" className="section-block">
        <div className="wrap">
          <h2 className="rule-heading">
            <span className="rule-num">{sectionNum.works}</span>
            <span>核心经历与项目复盘</span>
            <span className="rule-line" />
          </h2>

          <div className={`tabular-list ${mode === 'ops' ? 'ops-scorecard-grid' : mode === 'ghibli' ? 'ghibli-story-grid' : ''}`}>
            {PORTFOLIO_CONTENT.projects.map((p) => {
              const matched = roleLens === 'all' || activeLens.matchProjectIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`tabular-row ${matched ? '' : 'dimmed'}`}
                  onClick={() => setActiveCase(p)}
                  onMouseEnter={(e) => {
                    setHoveredProject(p);
                    previewPos.current.tx = Math.min(window.innerWidth - 360, e.clientX + 24);
                    previewPos.current.ty = Math.max(82, Math.min(window.innerHeight - 260, e.clientY - 110));
                  }}
                  onMouseMove={(e) => {
                    previewPos.current.tx = Math.min(window.innerWidth - 360, e.clientX + 24);
                    previewPos.current.ty = Math.max(82, Math.min(window.innerHeight - 260, e.clientY - 110));
                  }}
                  onMouseLeave={() => setHoveredProject(null)}
                >
                  <span className="row-idx">{p.index}</span>
                  <span className="row-org">{p.org}</span>
                  <span className="row-summary">{p.summary}</span>
                  <span className="row-dim">{p.metrics[0]}</span>
                  <span className="row-dim">{p.period.split(' ')[0]} ↗</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    ),
    marquee: (
      <section key="marquee" className="marquee-band" aria-label="作品与调研实景墙">
        <div className="marquee-stack">
          <div className="marquee-row left">
            {[...PORTFOLIO_CONTENT.marqueeRow1, ...PORTFOLIO_CONTENT.marqueeRow1].map((item, i) => (
              <div key={`m1-${i}`} className="wall-tile">
                {item.type === 'video' ? (
                  <video className="obs-video" muted loop playsInline preload="metadata"><source src={item.src} type="video/mp4" /></video>
                ) : (
                  <img src={item.src} alt={item.title} loading="lazy" />
                )}
                <div className="wall-tile-cap">{item.title} · {item.tag}</div>
              </div>
            ))}
          </div>
          <div className="marquee-row right">
            {[...PORTFOLIO_CONTENT.marqueeRow2, ...PORTFOLIO_CONTENT.marqueeRow2].map((item, i) => (
              <div key={`m2-${i}`} className="wall-tile">
                {item.type === 'video' ? (
                  <video className="obs-video" muted loop playsInline preload="metadata"><source src={item.src} type="video/mp4" /></video>
                ) : (
                  <img src={item.src} alt={item.title} loading="lazy" />
                )}
                <div className="wall-tile-cap">{item.title} · {item.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),
    'ai-products': (
      <AiLaunchboardSection
        key="ai-products"
        sectionNum={sectionNum['ai-products']}
        onOpenTool={(id) => setActiveTool(id)}
        onToast={showToast}
      />
    ),
    showreel: (
      <section key="showreel" id="showreel" className="section-block">
        <div className="wrap">
          <h2 className="rule-heading">
            <span className="rule-num">{sectionNum.showreel}</span>
            <span>视频作品展演与互动弹幕</span>
            <span className="rule-line" />
          </h2>

          <div className="theater-grid">
            <div>
              <div className="video-frame" id="video-stage">
                <video
                  ref={videoRef}
                  src={activeReel.src}
                  poster={activeReel.poster}
                  muted={isMuted}
                  loop
                  autoPlay
                  playsInline
                  onTimeUpdate={() => {
                    const v = videoRef.current;
                    if (!v || !v.duration) return;
                    setScrubVal((v.currentTime / v.duration) * 100);
                    const fmt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
                    setTimeText(`${fmt(v.currentTime)} / ${fmt(v.duration)}`);
                  }}
                />
                <div className="danmaku-layer" ref={danmakuLayerRef} aria-hidden="true" />
                <div className="video-controls">
                  <button
                    type="button"
                    className="v-btn"
                    onClick={() => {
                      const v = videoRef.current;
                      if (!v) return;
                      if (v.paused) { v.play().catch(() => {}); setIsPlaying(true); }
                      else { v.pause(); setIsPlaying(false); }
                    }}
                  >
                    {isPlaying ? '暂停' : '播放'}
                  </button>
                  <button type="button" className="v-btn" onClick={() => setIsMuted((m) => !m)}>
                    {isMuted ? '静音' : '有声'}
                  </button>
                  <input
                    type="range"
                    className="v-scrubber"
                    min={0}
                    max={100}
                    value={scrubVal}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setScrubVal(val);
                      if (videoRef.current && videoRef.current.duration) {
                        videoRef.current.currentTime = (val / 100) * videoRef.current.duration;
                      }
                    }}
                  />
                  <span>{timeText}</span>
                  <button type="button" className="v-btn" onClick={() => document.getElementById('video-stage')?.requestFullscreen?.()}>
                    全屏
                  </button>
                </div>
              </div>

              <form
                className="danmaku-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  const txt = danmakuText.trim();
                  if (!txt) return;
                  if (!danmakuOn) setDanmakuOn(true);
                  spawnDanmaku(txt, false, true);
                  setDanmakuText('');
                  showToast('弹幕已发送');
                }}
              >
                <button type="button" className="btn-editorial-ghost" onClick={() => setDanmakuOn((v) => !v)}>
                  {danmakuOn ? '弹幕：开' : '弹幕：关'}
                </button>
                <input
                  type="text"
                  maxLength={40}
                  value={danmakuText}
                  onChange={(e) => setDanmakuText(e.target.value)}
                  placeholder="发送弹幕互动…"
                />
                <button type="submit" className="btn-editorial">发送</button>
              </form>
            </div>

            <div className="playlist-col">
              {PORTFOLIO_CONTENT.videoReels.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  className={`playlist-btn ${i === reelIdx ? 'active' : ''}`}
                  onClick={() => { setReelIdx(i); setIsPlaying(true); }}
                >
                  <span className="mono">{r.index}</span>
                  <div>
                    <strong>{r.title}</strong>
                    <small>{r.tag}</small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    ),
    metrics: (
      <section key="metrics" id="metrics" className="section-block">
        <div className="wrap">
          <h2 className="rule-heading">
            <span className="rule-num">{sectionNum.metrics}</span>
            <span>量化建模与 AIGC 工具链沉淀</span>
            <span className="rule-line" />
          </h2>

          <div className="data-two-col">
            <div className="editorial-panel">
              <h3>MCM/ICM 国际 F 奖 · Wordle R-ELM 通关分布预测 (0.9543)</h3>
              <p>基于层次聚类难度分级与有序 Logistic 回归，构建 R-ELM 模型预测玩家通关分布（示意拟合对比）。</p>
              <WordleSvgChart />
            </div>

            <div className="editorial-panel">
              <h3>Bilibili AIGC 视频生产链路拆解（30+ 创作者访谈）</h3>
              <p>两期 B 站官方 AI 创作者闭门沙龙调研，提出模块化 Prompt 提效插件构想。</p>
              <div className="aigc-steps-row">
                {PORTFOLIO_CONTENT.aigcPipeline.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    className={`aigc-step-btn ${aigcIdx === idx ? 'active' : ''}`}
                    onClick={() => setAigcIdx(idx)}
                  >
                    {s.step} {s.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: '13.5px', marginBottom: 8, fontWeight: 700 }}>{PORTFOLIO_CONTENT.aigcPipeline[aigcIdx].title}</div>
              <div style={{ fontSize: '13px', color: 'var(--dim)', marginBottom: 10 }}>{PORTFOLIO_CONTENT.aigcPipeline[aigcIdx].desc}</div>
              <div style={{ fontSize: '13px', borderLeft: '2px solid var(--accent)', paddingLeft: 10 }}>
                {PORTFOLIO_CONTENT.aigcPipeline[aigcIdx].solution}
              </div>
            </div>
          </div>
        </div>
      </section>
    ),
    contact: (
      <section key="contact" id="contact" className="section-block">
        <div className="wrap">
          <h2 className="rule-heading">
            <span className="rule-num">{sectionNum.contact}</span>
            <span>教育背景、荣誉与联系</span>
            <span className="rule-line" />
          </h2>

          <div className="edu-grid">
            <div>
              <p style={{ fontWeight: 700, marginBottom: 8 }}>
                {edu.school} · {edu.major}（{edu.period}）
              </p>
              <p style={{ color: 'var(--dim)', marginBottom: 12 }}>
                均分 {edu.gpa} ｜ 专业排名 {edu.rank} ｜ {edu.honor} ｜ 核心课程：
                {edu.courses.map((c) => `${c.name}(${c.score})`).join('、')}
              </p>
              <ul className="recent-list">
                {edu.awards.map((a) => (
                  <li key={a.name}><strong>[{a.tier}]</strong> {a.name}</li>
                ))}
              </ul>
            </div>

            <dl className="contact-dl">
              <dt>微信 &amp; 电话</dt>
              <dd>
                <button
                  type="button"
                  className="copy-inline-btn"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(PORTFOLIO_CONTENT.profile.phone); } catch {}
                    showToast(`已复制：${PORTFOLIO_CONTENT.profile.phone}`);
                  }}
                >
                  {PORTFOLIO_CONTENT.profile.phone} [点击复制]
                </button>
              </dd>
              <dt>电子邮箱</dt>
              <dd>
                <button
                  type="button"
                  className="copy-inline-btn"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(PORTFOLIO_CONTENT.profile.email); } catch {}
                    showToast(`已复制：${PORTFOLIO_CONTENT.profile.email}`);
                  }}
                >
                  {PORTFOLIO_CONTENT.profile.email} [点击复制]
                </button>
              </dd>
              <dt>自媒体主页</dt>
              <dd>
                {PORTFOLIO_CONTENT.profile.socialLinks.map((s) => (
                  <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="editorial-link">
                    {s.label} ↗
                  </a>
                ))}
              </dd>
              <dt>技术工程栈</dt>
              <dd>Python / PyTorch / R / SQL / Linux / Git &amp; GitHub PR</dd>
            </dl>
          </div>

          <footer className="site-footer">
            <span>© 2026 吴文帅 · {PORTFOLIO_CONTENT.profile.badge}</span>
            <a
              href="#top"
              className="editorial-link"
              onMouseEnter={(e) => runScramble(e.currentTarget)}
            >
              回到顶部 ↑
            </a>
          </footer>
        </div>
      </section>
    )
  };

  return (
    <>
      <ModeAtmosphere mode={mode} />

      {/* TOP-RIGHT HANGING SUN PENDANT LAMP + SILK PULL-CORD + ROAD-BIKE CHARM */}
      <SunLampPull mode={mode} onCycleMode={cycleMode} />

      {/* STICKY HEADER WITH PERSONAL AVATAR + CENTERED SEARCH + BRACKET NAV */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <a
            href="#top"
            className="brand-link"
            onMouseEnter={(e) => {
              const s = e.currentTarget.querySelector('.scramble-txt') as HTMLElement | null;
              if (s) runScramble(s);
            }}
          >
            <img src="./portrait/nav-avatar.webp" alt="吴文帅" className="brand-avatar" />
            <span>
              <span className="brand-caret">&gt;</span>
              <span className="scramble-txt">吴文帅</span>
            </span>
          </a>

          {/* TOP-CENTERED HR SEARCH BOX */}
          <div className="nav-search-wrap">
            <div className="nav-search-box">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="搜索经历 / 岗位 / 技能 / 数据…"
                aria-label="搜索简历内容"
              />
              <span className="search-kbd">⌘K</span>
            </div>

            {searchOpen && (
              <div className="search-dropdown" role="listbox">
                {searchResults.length > 0 ? (
                  searchResults.map((res) => (
                    <button key={res.title} type="button" className="search-result-item" onMouseDown={res.action}>
                      <strong>{res.title}</strong>
                      <small>{res.meta}</small>
                    </button>
                  ))
                ) : (
                  <div className="search-result-item">
                    <small>未找到匹配项，试试“小米”“小红书”“游戏策划”“Python”</small>
                  </div>
                )}
              </div>
            )}
          </div>

          <ul className="top-nav-links">
            {[
              { id: 'about', label: '概览' },
              { id: 'works', label: '履历' },
              { id: 'ai-products', label: 'AI产品' },
              { id: 'showreel', label: '映像' },
              { id: 'contact', label: '联系' }
            ].map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={activeNav === item.id ? 'active' : ''}
                  onMouseEnter={(e) => runScramble(e.currentTarget)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* HERO — ADAPTS SPATIAL LAYOUT & FOCUS HIGHLIGHTS ACROSS ALL 4 MODES */}
      <section id="top" className={`hero-section mode-hero-${mode}`}>
        <div className="wrap hero-layout">
          <div className="hero-visual-stage">
            <Head3DCanvas mode={mode} />
          </div>

          <div className="hero-copy-col">
            <div className="mono hero-mode-kicker">{blueprint.heroKicker}</div>
            <h1 className="hero-name-heading">{PORTFOLIO_CONTENT.profile.nameZh}</h1>
            <p className="hero-tagline">
              {PORTFOLIO_CONTENT.profile.tagline}
              <span className="typing-caret" aria-hidden="true" />
            </p>
            <div className="hero-mode-focus-note">{blueprint.heroSubFocus}</div>

            <div className="hero-hr-links">
              {PORTFOLIO_CONTENT.profile.socialLinks.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="editorial-link">
                  {s.label} ({s.metric}) ↗
                </a>
              ))}
            </div>

            <div className="hero-primary-actions">
              <a href={mode === 'ai' ? '#ai-products' : mode === 'ghibli' ? '#showreel' : '#works'} className="btn-editorial">
                {mode === 'ai' ? '立即试用 4 款 AI 实战工具 ↓' : mode === 'ghibli' ? '先看视频作品映像 ↓' : '查看实习与项目履历 ↓'}
              </a>
              <a href="#contact" className="btn-editorial-ghost">预约面试 / 联系</a>
              <button type="button" className="btn-editorial-ghost" onClick={() => window.print()}>导出打印版</button>
            </div>
          </div>
        </div>

        {/* MODE-SPECIFIC KEY PILLARS STRIP */}
        <div className="wrap mode-spotlight-wrap">
          <div className="mode-spotlight-head">
            <span className="mono">// {blueprint.spotlightTitle}</span>
            <button type="button" className="spotlight-cycle-btn mono" onClick={cycleMode}>
              切换主题模式 ({MODE_META[mode].label}) ↻
            </button>
          </div>
          <div className="mode-spotlight-grid">
            {blueprint.pillars.map((pil) => (
              <a key={pil.code} href={pil.target} className="spotlight-pillar-card">
                <div className="spotlight-pillar-top mono">
                  <span>{pil.code}</span>
                  <span className="spotlight-pillar-metric">{pil.metric}</span>
                </div>
                <strong>{pil.title}</strong>
                <p>{pil.desc}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* DYNAMICALLY ORDERED SECTIONS REDESIGNED PER MODE */}
      {blueprint.sectionOrder.map((secKey) => sectionsMap[secKey])}

      {/* FLOATING LIVE CANVAS/MEDIA PREVIEW ON HOVER */}
      {hoveredProject && (
        <div className="floating-preview" ref={previewRef} aria-hidden="true">
          <div className="floating-preview-head">
            <span>{hoveredProject.index} / {hoveredProject.badge}</span>
            <span>{hoveredProject.period}</span>
          </div>
          <div className="floating-preview-media">
            {hoveredProject.coverType === 'video' ? (
              <video src={hoveredProject.cover} autoPlay muted loop playsInline />
            ) : (
              <img src={hoveredProject.cover} alt="" />
            )}
          </div>
        </div>
      )}

      {/* CASE STUDY MODAL */}
      {activeCase && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setActiveCase(null); }}>
          <div className="modal-panel">
            <div className="modal-head">
              <div>
                <div className="mono" style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 4 }}>
                  {activeCase.badge} · {activeCase.period}
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 700 }}>{activeCase.org}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--dim)' }}>{activeCase.role}</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setActiveCase(null)} aria-label="关闭">×</button>
            </div>
            <div className="modal-section"><h5>01 // 应用场景</h5><p>{activeCase.scene}</p></div>
            <div className="modal-section"><h5>02 // 推进动作</h5><ul>{activeCase.tasks.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div className="modal-section"><h5>03 // 复盘卡点</h5><p>{activeCase.retro}</p></div>
            <div className="modal-section"><h5>04 // 验收成果</h5><ul>{activeCase.results.map((r) => <li key={r}>{r}</li>)}</ul></div>
            {activeCase.gallery && (
              <div className="modal-section">
                <h5>05 // 调研实拍与 CiteSpace 图谱</h5>
                <div className="modal-gallery">
                  {activeCase.gallery.map((g) => (
                    <div key={g.src} className="modal-gallery-item">
                      <img src={g.src} alt={g.caption} />
                      <span>{g.caption}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeCase.externalLinks && (
              <div className="modal-section" style={{ marginBottom: 0 }}>
                <h5>相关原链</h5>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {activeCase.externalLinks.map((lk) => (
                    <a key={lk.url} href={lk.url} target="_blank" rel="noreferrer" className="editorial-link">
                      {lk.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ProductWorkbenchModal
        activeTool={activeTool}
        onSelectTool={(id) => setActiveTool(id)}
        onClose={() => setActiveTool(null)}
        onToast={showToast}
      />
      <AiResumeChat />
      <div className={`toast ${toastShow ? 'show' : ''}`}>{toastMsg}</div>
    </>
  );
};

const WordleSvgChart: React.FC = () => {
  const tries = ['1试', '2试', '3试', '4试', '5试', '6试', '未过'];
  const actual = [1, 6, 24, 34, 22, 10, 3];
  const pred = [1.2, 6.4, 23.1, 33.4, 22.8, 9.9, 3.2];
  const w = 440, h = 185, padX = 32, padY = 22, maxVal = 38;
  const stepX = (w - padX * 2) / (tries.length - 1);
  const toPt = (arr: number[]) => arr.map((v, i) => `${(padX + i * stepX).toFixed(1)},${(h - padY - (v / maxVal) * (h - padY * 2)).toFixed(1)}`);
  const aPts = toPt(actual), pPts = toPt(pred);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="185" aria-label="Wordle R-ELM 预测分布曲线">
      {[10, 20, 30].map((g) => (
        <line key={g} x1={padX} y1={h - padY - (g / maxVal) * (h - padY * 2)} x2={w - padX} y2={h - padY - (g / maxVal) * (h - padY * 2)} stroke="currentColor" strokeOpacity="0.14" strokeDasharray="4 4" />
      ))}
      <polyline points={aPts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.2" />
      <polyline points={pPts.join(' ')} fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.8" strokeDasharray="5 4" />
      {actual.map((_, i) => {
        const [cx, cy] = aPts[i].split(',');
        return (
          <g key={tries[i]}>
            <circle cx={cx} cy={cy} r="3.2" fill="var(--accent)" />
            <text x={cx} y={h - 5} textAnchor="middle" fill="currentColor" opacity="0.65" fontSize="10" fontFamily="JetBrains Mono, monospace">{tries[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};
