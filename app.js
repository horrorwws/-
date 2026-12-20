/* ==========================================================================
   MAIN APPLICATION CONTROLLER — READS FROM PORTFOLIO_CONTENT & PORTRAIT_CONFIG
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const C = window.PORTFOLIO_CONTENT;
  if (!C) return;

  initTheme();
  initHeroContent(C.profile);
  initElasticPortrait();
  initMarqueeWall(C.marqueeRow1, C.marqueeRow2);
  initScrollStatement(C.scrollStatement);
  initServices(C.services);
  initStackedProjects(C.stackedProjects);
  initVideoTheater(C.videoReels);
  initAigcPipeline(C.aigcPipeline);
  initCharts();
  initContactDock(C.profile);
  initScrollReveal();
});

/* 1. Theme Switcher */
function initTheme() {
  const btn = document.getElementById('theme-toggle');
  const icon = document.getElementById('theme-icon');
  const saved = localStorage.getItem('wws_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  icon.textContent = saved === 'dark' ? '☀' : '☾';

  btn.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme');
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('wws_theme', next);
    icon.textContent = next === 'dark' ? '☀' : '☾';
    showToast(next === 'light' ? '已切换至「极简纸感」模式' : '已切换至「深空近黑」模式');
  });
}

/* 2. Hero Config Hydration */
function initHeroContent(profile) {
  document.getElementById('hero-giant-zh').textContent = profile.heroTitle;
  document.getElementById('hero-giant-en').textContent = profile.heroBgText;
  document.getElementById('hero-meta-tag').textContent = profile.badge;
  document.getElementById('hero-bottom-intro').textContent = profile.bottomLeftIntro;

  const printBtn = document.getElementById('btn-print-resume');
  if (printBtn) printBtn.addEventListener('click', () => window.print());
}

/* 3. WebGL Elastic Portrait Initialization */
function initElasticPortrait() {
  const stage = document.getElementById('portrait-stage');
  if (!stage || !window.ElasticPortraitEngine || !window.PORTRAIT_CONFIG) return;
  const engine = new window.ElasticPortraitEngine(stage, window.PORTRAIT_CONFIG);
  window.__portraitEngine = engine;

  const demoBtn = document.getElementById('btn-wobble-demo');
  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      engine.triggerDemoPull();
      showToast('已触发弹性拉扯 + 贴肤泛红回弹！');
    });
  }
}

/* 4. Dual-Row Counter-Scrolling Wall + IntersectionObserver Video Autoplay */
function initMarqueeWall(row1Data, row2Data) {
  const renderRow = (elId, items) => {
    const row = document.getElementById(elId);
    if (!row) return;
    // Duplicate items for seamless infinite marquee
    const doubled = [...items, ...items];
    row.innerHTML = doubled.map(item => `
      <div class="wall-card">
        ${item.type === 'video'
          ? `<video class="obs-video" muted loop playsinline preload="metadata"><source src="${item.src}" type="video/mp4" /></video>`
          : `<img src="${item.src}" alt="${item.title}" loading="lazy" />`}
        <div class="wall-card-overlay">
          <div>
            <strong>${item.title}</strong>
            <span>${item.tag}</span>
          </div>
        </div>
      </div>
    `).join('');
  };

  renderRow('marquee-row-1', row1Data);
  renderRow('marquee-row-2', row2Data);

  // Play inline videos only when near/inside viewport
  const vids = document.querySelectorAll('.obs-video');
  if ('IntersectionObserver' in window) {
    const vObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const v = entry.target;
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      });
    }, { rootMargin: '120px 0px' });
    vids.forEach(v => vObs.observe(v));
  }
}

/* 5. Scroll-Reveal Word-by-Word Intro */
function initScrollStatement(lines) {
  const el = document.getElementById('scroll-statement');
  if (!el) return;
  const fullText = lines.join('');
  el.innerHTML = Array.from(fullText).map(ch => `<span class="reveal-char">${ch}</span>`).join('');
  const chars = Array.from(el.querySelectorAll('.reveal-char'));

  const update = () => {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    // Map section vertical passage from 88% viewport down to 28% viewport
    const progress = Math.min(1, Math.max(0, (vh * 0.88 - rect.top) / (vh * 0.6 + rect.height * 0.45)));
    const litCount = Math.round(progress * chars.length);
    for (let i = 0; i < chars.length; i++) {
      chars[i].classList.toggle('lit', i < litCount);
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 6. Numbered Services */
function initServices(services) {
  const list = document.getElementById('services-list');
  if (!list) return;
  list.innerHTML = services.map(s => `
    <div class="service-row reveal">
      <div class="service-num">${s.num}</div>
      <div class="service-title">${s.title}</div>
      <div class="service-desc">${s.desc}</div>
      <div class="service-tags">${s.tags.map(t => `<span class="metric-pill">${t}</span>`).join('')}</div>
    </div>
  `).join('');
}

/* 7. Sticky Stacked Rounded Project Cards + Modal */
function initStackedProjects(projects) {
  const container = document.getElementById('stack-container');
  const modal = document.getElementById('case-modal');
  const modalClose = document.getElementById('modal-close');
  if (!container) return;

  container.innerHTML = projects.map((p, idx) => `
    <article class="stack-card" style="--stack-idx:${idx};" data-idx="${idx}">
      <div class="stack-media">
        ${p.coverType === 'video'
          ? `<video class="obs-video" muted loop playsinline preload="metadata"><source src="${p.cover}" type="video/mp4" /></video>`
          : `<img src="${p.cover}" alt="${p.org}" loading="lazy" />`}
        <span class="stack-index-badge">${p.index} · ${p.period}</span>
      </div>
      <div>
        <span class="card-badge ${p.badgeClass}">${p.badge}</span>
        <h3 class="stack-org">${p.org}</h3>
        <div class="stack-role">${p.role}</div>
        <p class="stack-summary">${p.summary}</p>
        <div class="stack-metrics">
          ${p.metrics.map(m => `<span class="metric-pill">${m}</span>`).join('')}
        </div>
        <button class="case-open-btn" data-id="${p.id}">
          <span>查看完整复盘报告</span>
          <span>→</span>
        </button>
      </div>
    </article>
  `).join('');

  // Observe any newly added videos in stacked cards
  const newVids = container.querySelectorAll('.obs-video');
  if ('IntersectionObserver' in window) {
    const vObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.play().catch(() => {});
        else e.target.pause();
      });
    }, { rootMargin: '120px 0px' });
    newVids.forEach(v => vObs.observe(v));
  }

  // Subtle scale-down effect for sticky cards underneath incoming ones (desktop only)
  const cards = Array.from(container.querySelectorAll('.stack-card'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    const updateStackScale = () => {
      if (window.innerWidth <= 900) return;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) {
          card.style.transform = 'scale(1)';
          return;
        }
        const currRect = card.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const overlap = Math.max(0, currRect.bottom - nextRect.top);
        const ratio = Math.min(1, overlap / Math.max(1, currRect.height));
        const scale = 1 - ratio * 0.045;
        card.style.transform = `scale(${scale.toFixed(4)})`;
      });
    };
    window.addEventListener('scroll', updateStackScale, { passive: true });
  }

  // Modal open/close
  function openModal(id) {
    const c = projects.find(x => x.id === id);
    if (!c) return;
    document.getElementById('modal-badge').textContent = `${c.badge} · ${c.period}`;
    document.getElementById('modal-title').textContent = c.org;
    document.getElementById('modal-role').textContent = c.role;
    document.getElementById('modal-scene').textContent = c.scene;
    document.getElementById('modal-tasks').innerHTML = c.tasks.map(t => `<li>${t}</li>`).join('');
    document.getElementById('modal-retro').textContent = c.retro;
    document.getElementById('modal-results').innerHTML = c.results.map(r => `<li>${r}</li>`).join('');
    modal.classList.add('open');
  }

  container.querySelectorAll('.case-open-btn').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
  modalClose.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.classList.remove('open'); });
}

/* 8. Video Showreel Theater + Interactive Danmaku */
function initVideoTheater(reels) {
  const video = document.getElementById('showcase-video');
  const playlistEl = document.getElementById('video-playlist');
  const titleEl = document.getElementById('reel-active-title');
  const subEl = document.getElementById('reel-active-sub');
  const tagEl = document.getElementById('reel-active-tag');
  const playBtn = document.getElementById('btn-play-pause');
  const muteBtn = document.getElementById('btn-mute');
  const speedBtn = document.getElementById('btn-speed');
  const ambientBtn = document.getElementById('btn-ambient');
  const fsBtn = document.getElementById('btn-fullscreen');
  const scrubber = document.getElementById('video-scrubber');
  const timeCode = document.getElementById('video-timecode');
  const theaterShell = document.getElementById('theater-shell');
  const danmakuLayer = document.getElementById('danmaku-layer');
  const danmakuToggle = document.getElementById('btn-danmaku-toggle');
  const danmakuInput = document.getElementById('danmaku-input');
  const danmakuSend = document.getElementById('danmaku-send');

  let currentIdx = 0;
  let danmakuEnabled = true;
  let danmakuTimer = null;
  let dmCursor = 0;
  const speeds = [1, 1.25, 1.5, 0.75];
  let speedIdx = 0;

  function renderPlaylist() {
    playlistEl.innerHTML = reels.map((r, i) => `
      <button class="reel-item ${i === currentIdx ? 'active' : ''}" data-idx="${i}">
        <div class="reel-index">${r.index}</div>
        <div class="reel-info">
          <h4>${r.title}</h4>
          <span>${r.tag}</span>
        </div>
      </button>
    `).join('');
    playlistEl.querySelectorAll('.reel-item').forEach(btn => {
      btn.addEventListener('click', () => loadReel(Number(btn.dataset.idx), true));
    });
  }

  function spawnDanmaku(text, isHighlight = false, isUser = false) {
    if (!danmakuEnabled || !danmakuLayer) return;
    const item = document.createElement('div');
    item.className = 'danmaku-item' + (isHighlight ? ' highlight' : '') + (isUser ? ' user-sent' : '');
    item.textContent = text;
    item.style.top = `${10 + Math.floor(Math.random() * 5) * 36}px`;
    const dur = 6.5 + Math.random() * 3.5;
    item.style.animationDuration = `${dur}s`;
    danmakuLayer.appendChild(item);
    setTimeout(() => item.remove(), dur * 1000 + 200);
  }

  function startDanmakuLoop() {
    clearInterval(danmakuTimer);
    danmakuLayer.innerHTML = '';
    const reel = reels[currentIdx];
    dmCursor = 0;
    setTimeout(() => {
      if (reel.danmaku[0]) spawnDanmaku(reel.danmaku[0].text, reel.danmaku[0].highlight);
    }, 350);
    danmakuTimer = setInterval(() => {
      if (!danmakuEnabled) return;
      dmCursor = (dmCursor + 1) % reel.danmaku.length;
      const d = reel.danmaku[dmCursor];
      spawnDanmaku(d.text, d.highlight);
    }, 2400);
  }

  function loadReel(idx, autoPlay = false) {
    currentIdx = idx;
    const reel = reels[idx];
    video.src = reel.src;
    video.poster = reel.poster;
    titleEl.textContent = reel.title;
    subEl.textContent = reel.subtitle;
    tagEl.textContent = reel.tag;
    renderPlaylist();
    startDanmakuLoop();
    if (autoPlay) {
      video.play().catch(() => {});
      playBtn.textContent = '❚❚';
    }
  }

  const fmt = (sec) => {
    if (!Number.isFinite(sec)) return '00:00';
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  };

  playBtn.addEventListener('click', () => {
    if (video.paused) { video.play().catch(() => {}); playBtn.textContent = '❚❚'; }
    else { video.pause(); playBtn.textContent = '▶'; }
  });
  video.addEventListener('click', () => playBtn.click());
  muteBtn.addEventListener('click', () => { video.muted = !video.muted; muteBtn.textContent = video.muted ? '🔇' : '🔊'; });
  speedBtn.addEventListener('click', () => { speedIdx = (speedIdx + 1) % speeds.length; video.playbackRate = speeds[speedIdx]; speedBtn.textContent = `${speeds[speedIdx]}x`; });
  ambientBtn.addEventListener('click', () => { theaterShell.classList.toggle('ambient-active'); ambientBtn.classList.toggle('active'); });
  fsBtn.addEventListener('click', () => {
    const stage = document.getElementById('video-stage');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen();
  });
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    scrubber.value = (video.currentTime / video.duration) * 100;
    timeCode.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`;
  });
  scrubber.addEventListener('input', () => {
    if (video.duration) video.currentTime = (scrubber.value / 100) * video.duration;
  });

  danmakuToggle.addEventListener('click', () => {
    danmakuEnabled = !danmakuEnabled;
    danmakuToggle.classList.toggle('on', danmakuEnabled);
    danmakuToggle.textContent = danmakuEnabled ? '弹幕 ON' : '弹幕 OFF';
    if (!danmakuEnabled) danmakuLayer.innerHTML = '';
  });

  const sendDanmaku = () => {
    const val = danmakuInput.value.trim();
    if (!val) return;
    if (!danmakuEnabled) { danmakuEnabled = true; danmakuToggle.classList.add('on'); danmakuToggle.textContent = '弹幕 ON'; }
    spawnDanmaku(val, false, true);
    danmakuInput.value = '';
    showToast('弹幕已发射！');
  };
  danmakuSend.addEventListener('click', sendDanmaku);
  danmakuInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendDanmaku(); });

  loadReel(0, false);
  // Autoplay theater video only near viewport
  if ('IntersectionObserver' in window) {
    const tObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { video.muted = true; video.play().then(() => { playBtn.textContent = '❚❚'; }).catch(() => {}); }
        else { video.pause(); playBtn.textContent = '▶'; }
      });
    }, { threshold: 0.2 });
    tObs.observe(theaterShell);
  }
}

/* 9. Interactive AIGC Pipeline */
function initAigcPipeline(pipeline) {
  const nodesWrap = document.getElementById('pipeline-nodes');
  const titleEl = document.getElementById('pipe-detail-title');
  const descEl = document.getElementById('pipe-detail-desc');
  const solEl = document.getElementById('pipe-detail-sol');
  let active = 2;

  function render() {
    nodesWrap.innerHTML = pipeline.map((item, idx) => `
      <button class="pipe-node ${idx === active ? 'active' : ''}" data-idx="${idx}">
        <span class="pipe-step">${item.step}</span>
        <span class="pipe-name">${item.name}</span>
      </button>
    `).join('');
    const current = pipeline[active];
    titleEl.textContent = current.title;
    descEl.textContent = current.desc;
    solEl.textContent = current.solution;
    nodesWrap.querySelectorAll('.pipe-node').forEach(btn => {
      btn.addEventListener('click', () => { active = Number(btn.dataset.idx); render(); });
    });
  }
  render();
}

/* 10. Quantitative SVG Charts */
function initCharts() {
  const wc = document.getElementById('wordle-chart');
  if (wc) {
    const tries = ['1试', '2试', '3试', '4试', '5试', '6试', '未过'];
    const actual = [1, 6, 24, 34, 22, 10, 3];
    const pred = [1.2, 6.4, 23.1, 33.4, 22.8, 9.9, 3.2];
    const w = 440, h = 195, padX = 34, padY = 24, maxVal = 38;
    const stepX = (w - padX * 2) / (tries.length - 1);
    const toPt = (arr) => arr.map((v, i) => `${(padX + i * stepX).toFixed(1)},${(h - padY - (v / maxVal) * (h - padY * 2)).toFixed(1)}`);
    const aPts = toPt(actual), pPts = toPt(pred);
    wc.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" aria-label="Wordle R-ELM 预测分布曲线">
        <defs><linearGradient id="cyanArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#00e5ff" stop-opacity="0.35"/><stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/></linearGradient></defs>
        ${[10, 20, 30].map(g => `<line x1="${padX}" y1="${h - padY - (g / maxVal) * (h - padY * 2)}" x2="${w - padX}" y2="${h - padY - (g / maxVal) * (h - padY * 2)}" stroke="rgba(148,163,184,0.16)" stroke-dasharray="4 4"/>`).join('')}
        <polygon points="${padX},${h - padY} ${aPts.join(' ')} ${w - padX},${h - padY}" fill="url(#cyanArea)"/>
        <polyline points="${aPts.join(' ')}" fill="none" stroke="#00e5ff" stroke-width="2.6" stroke-linecap="round"/>
        <polyline points="${pPts.join(' ')}" fill="none" stroke="#ff3366" stroke-width="2.2" stroke-dasharray="5 4"/>
        ${actual.map((_, i) => {
          const [cx, cy] = aPts[i].split(',');
          return `<circle cx="${cx}" cy="${cy}" r="3.6" fill="#00e5ff"/><text x="${cx}" y="${h - 6}" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, sans-serif">${tries[i]}</text>`;
        }).join('')}
        <g transform="translate(${w - 172}, 14)">
          <rect width="154" height="24" rx="8" fill="rgba(15,23,42,0.75)" stroke="rgba(255,255,255,0.12)"/>
          <circle cx="14" cy="12" r="3.5" fill="#00e5ff"/><text x="22" y="15.5" fill="#e2e8f0" font-size="9.5">真实分布</text>
          <line x1="74" y1="12" x2="88" y2="12" stroke="#ff3366" stroke-width="2" stroke-dasharray="3 2"/><text x="92" y="15.5" fill="#e2e8f0" font-size="9.5">R-ELM 拟合</text>
        </g>
      </svg>`;
  }

  const rc = document.getElementById('radar-chart');
  if (rc) {
    const dims = [
      { label: '统计建模', val: 0.96 }, { label: '圈层运营', val: 0.94 }, { label: 'AIGC工具链', val: 0.92 },
      { label: '用户洞察', val: 0.95 }, { label: 'SOP产品化', val: 0.90 }, { label: 'Python/工程', val: 0.91 }
    ];
    const cx = 160, cy = 108, R = 74, n = dims.length;
    const pt = (i, r) => [cx + r * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / n), cy + r * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / n)];
    const rings = [0.33, 0.66, 1].map(s => `<polygon points="${dims.map((_, i) => pt(i, R * s).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="rgba(148,163,184,0.22)"/>`).join('');
    const axes = dims.map((d, i) => {
      const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 20);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.2)"/><text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" fill="#9aa7bd" font-size="10.5" font-weight="600">${d.label}</text>`;
    }).join('');
    const poly = dims.map((d, i) => pt(i, R * d.val).map(v => v.toFixed(1)).join(',')).join(' ');
    rc.innerHTML = `<svg viewBox="0 0 320 216" width="100%" height="100%" aria-label="六维能力雷达图">${rings}${axes}<polygon points="${poly}" fill="rgba(0,229,255,0.22)" stroke="#00e5ff" stroke-width="2.2"/>${dims.map((d, i) => { const [x, y] = pt(i, R * d.val); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.8" fill="#ff3366" stroke="#fff" stroke-width="1.2"/>`; }).join('')}</svg>`;
  }
}

/* 11. Contact Dock & Copy */
function initContactDock(profile) {
  const grid = document.getElementById('contact-grid');
  if (!grid) return;
  const tiles = [
    { small: '📱 微信 & 电话（点击复制）', val: profile.phone, copy: profile.phone },
    { small: '✉️ 电子邮箱（点击复制）', val: profile.email, copy: profile.email },
    { small: `📕 ${profile.socials[0].label}`, val: profile.socials[0].value, copy: `${profile.socials[0].label} ${profile.socials[0].value}` },
    { small: `📺 ${profile.socials[1].label}`, val: profile.socials[1].value, copy: `${profile.socials[1].label} ${profile.socials[1].value}` }
  ];
  grid.innerHTML = tiles.map(t => `
    <button class="contact-tile" data-copy="${t.copy}">
      <small>${t.small}</small>
      <strong>${t.val}</strong>
    </button>
  `).join('');
  grid.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(el.dataset.copy); showToast(`已复制：${el.dataset.copy}`); }
      catch { showToast(el.dataset.copy); }
    });
  });
}

/* 12. Scroll Reveal & Metric Bars */
function initScrollReveal() {
  const revealEl = (el) => {
    el.classList.add('visible');
    el.querySelectorAll('.m-bar-fill[data-width]').forEach(b => { b.style.width = b.dataset.width; });
  };
  const els = Array.from(document.querySelectorAll('.reveal'));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) revealEl(entry.target);
    });
  }, { threshold: 0.02, rootMargin: '80px 0px' });
  els.forEach(el => obs.observe(el));

  // Ensure anchor jumps (#metrics, #aigc-lab) immediately reveal cards in/above viewport
  const checkInView = () => {
    const vh = window.innerHeight;
    els.forEach(el => {
      if (el.classList.contains('visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.98) revealEl(el);
    });
  };
  window.addEventListener('scroll', checkInView, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(checkInView, 80));
  checkInView();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
