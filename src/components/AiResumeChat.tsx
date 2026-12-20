import React, { useState, useRef, useEffect } from 'react';
import { PORTFOLIO_CONTENT } from '../content';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  links?: { label: string; url: string }[];
  jumpTo?: { label: string; selector: string };
}

function answerResumeQuery(query: string): Omit<ChatMessage, 'id' | 'role'> {
  const q = query.toLowerCase();
  const blocks: string[] = [];
  const links: { label: string; url: string }[] = [];
  let jumpTo: { label: string; selector: string } | undefined;

  const pushLink = (label: string, url: string) => {
    if (!links.some((l) => l.url === url)) links.push({ label, url });
  };

  if (q.includes('适合') || q.includes('岗位') || q.includes('游戏') || q.includes('策划') || q.includes('用户运营') || q.includes('社区运营') || q.includes('产品运营') || q.includes('数据分析')) {
    blocks.push(
      '• 【目标岗位匹配度】：\n  1) 用户/社区/创作者运营：小红书二次元运营月曝光 +45%、共创转化 32%→51%、新增创作者 120+；合肥鹿角互娱独立产出 14 条短视频，单号粉丝 2w+（全网 5W+）。\n  2) 产品运营：小米软件生态部 280+ 表盘上架、营收 +17%、3 份 SOP 与 2 项流程产品化落地。\n  3) 数据分析师 & 游戏策划：应用统计均分 92.97（2/87），Wordle 游戏数值难度分级与 R-ELM 分布预测余弦达 0.9543（MCM F 奖），掌握 Python/R/SQL/PyTorch 与玩家动机洞察。'
    );
    jumpTo = { label: '查看履历与岗位匹配 ↓', selector: '#works' };
  }

  if (q.includes('鹿角') || q.includes('mcn') || q.includes('2w') || q.includes('短视频')) {
    blocks.push(
      '• 【合肥鹿角互娱 MCN（2026.03–至今）】：MCN 签约小红书创作者，独立完成选题/脚本/剪辑/发布累计产出短视频 14 条，落地 AIGC 工具提效，账号粉丝突破 2w+（全网矩阵 5W+），跑通“内容生产—数据复盘—机构协作”闭环。'
    );
    pushLink('小红书动漫杂谈主号 ↗', 'https://xhslink.com/o/8vX7CynJ7Vs');
    pushLink('小红书足球垂类号 ↗', 'https://xhslink.com/o/AkBS3VxDMOZ');
    jumpTo = jumpTo || { label: '查看履历明细 ↓', selector: '#works' };
  }

  if (q.includes('小米') || q.includes('表盘') || q.includes('商业化') || q.includes('sop')) {
    blocks.push(
      '• 【小米科技 · 软件生态部（2025.02–2025.06）】：服务小米浏览器商业化生态，完成 280+ 款表盘审核上架，5 轮复盘定位供给不足与响应慢卡点，协助板块营收提升 17%；沉淀 3 份运营 SOP、推动 2 项流程产品化，落地 3 场 App 内活动使转化率提升 12%。'
    );
    jumpTo = jumpTo || { label: '查看量化面板 ↓', selector: '#metrics' };
  }

  if (q.includes('小红书') && (q.includes('二次元') || q.includes('行吟') || q.includes('实习') || q.includes('共创') || q.includes('运营'))) {
    blocks.push(
      '• 【行吟信息科技 · 小红书二次元运营（2024.07–2024.12）】：建立「头部共建、腰部陪跑、新人孵化」分层体系与共创模板，8 轮周复盘定位流失 40% 与断更卡点，实现月曝光 +45%、新增创作者 120+、孵化标杆 8 位、月均更新 1.8→3.2 条、共创转化率 32%→51%。'
    );
    pushLink('查看小红书账号主页 ↗', 'https://xhslink.com/o/8vX7CynJ7Vs');
    jumpTo = jumpTo || { label: '查看履历明细 ↓', selector: '#works' };
  }

  if (q.includes('aigc') || q.includes('b站') || q.includes('工具链') || q.includes('沙龙') || q.includes('comfyui')) {
    blocks.push(
      '• 【Bilibili AIGC 工具链调研（2025.12–至今）】：参与两期 B 站官方 AI 创作者闭门沙龙，深访 30+ 硬核创作者并与老蒋巨靠谱、剧体的骚客（31.6w 粉）、图灵的猫等交流，拆解“脚本→分镜→转绘→音频”痛点并构思「AIGC 工作流提效插件（模块化 Prompt 库）」。'
    );
    pushLink('B站个人主页 ↗', 'https://bili2233.cn/73tdttI');
    pushLink('剧体的骚客 B站 ↗', 'https://space.bilibili.com/33913124');
    pushLink('图灵的猫 B站 ↗', 'https://space.bilibili.com/371846699');
    jumpTo = jumpTo || { label: '查看 AIGC 链路 ↓', selector: '#metrics' };
  }

  if (q.includes('马拉松') || q.includes('42.195') || q.includes('调研') || q.includes('wordle') || q.includes('mcm') || q.includes('建模') || q.includes('f奖')) {
    blocks.push(
      '• 【《踏上 42.195 公里》马拉松调研 & MCM F奖】：均分 92.97/100（专业排名 2/87 Top 1%）。国赛一等奖调研采用聚类-PPS 抽样完成 6 省 12 城 3559 份有效问卷（88.98%）与 2.6 万评论结构方程分析；MCM/ICM 国际 F 奖用 R-ELM 预测 Wordle 通关分布，余弦相似度达 0.9543。'
    );
    pushLink('在线阅读马拉松调研报告全文 ↗', 'https://365.kdocs.cn/l/ciNWfJjO3XMV');
    jumpTo = jumpTo || { label: '查看 R-ELM 拟合曲线 ↓', selector: '#metrics' };
  }

  if (q.includes('迪卡侬') || q.includes('骑行') || q.includes('主编') || q.includes('尔雅')) {
    blocks.push(
      '• 【迪卡侬 & 《尔雅》执行主编】：迪卡侬自行车部门按三大场景构建骑行社群并定位新手决策流失 35% 卡点；共青团公众号单篇破万阅读，《尔雅》期刊累计组稿审稿百余篇。'
    );
  }

  if (q.includes('ai产品') || q.includes('ai项目') || q.includes('工具') || q.includes('csv') || q.includes('sql') || q.includes('蒙特卡洛') || q.includes('封面')) {
    blocks.push(
      '• 【AI 实战产品矩阵（Launchboard 4 款真功能工具）】：\n  1) InsightCSV：上传真实 .csv / 用户评论，实时完成中文情感打标、痛点归因、Pearson 相关性计算与报告/CSV导出。\n  2) PlayBalance：内嵌可试玩推理关卡 + 5,000 人蒙特卡洛关卡压测仿真，自动定位卡关死区。\n  3) ViralForge：敏感词限流红灯检测 + 可选接大模型改写 + Canvas 一键导出 900×1200 高清 PNG 封面图。\n  4) GrowthCopilot：活动漏斗灵敏度弹性归因 + 精确双样本 A/B Z 检验（p-value / CI）+ 自动生成 CTE 取数 SQL。'
    );
    jumpTo = jumpTo || { label: '试用 4 款 AI 实战工具 ↓', selector: '#ai-products' };
  }

  if (q.includes('链接') || q.includes('账号') || q.includes('联系') || q.includes('电话') || q.includes('微信') || q.includes('邮箱') || q.includes('到岗')) {
    blocks.push(
      `• 【联系与自媒体矩阵】：2025 届可随时到岗 · 微信&电话 ${PORTFOLIO_CONTENT.profile.phone} ｜ 邮箱 ${PORTFOLIO_CONTENT.profile.email}`
    );
    PORTFOLIO_CONTENT.profile.socialLinks.forEach((s) => pushLink(`${s.label} (${s.metric}) ↗`, s.url));
    jumpTo = jumpTo || { label: '跳转底部联系栏 ↓', selector: '#contact' };
  }

  if (blocks.length > 0) {
    return {
      text: blocks.join('\n\n'),
      links: links.length > 0 ? links : undefined,
      jumpTo
    };
  }

  return {
    text: '你好，我是吴文帅的简历问答助手。你可以直接提问关于他的：\n• 用户/社区/产品/创作者运营实习战绩（小米 +17% 营收 / 小红书 +45% 曝光 / 鹿角互娱 2w+ 粉）\n• 数据分析与游戏数值建模项目（92.97 均分 2/87 / Wordle R-ELM 0.9543 / 马拉松 3559 份问卷）\n• 自媒体主页链接、B 站 AIGC 调研或随时到岗联系方式。',
    links: PORTFOLIO_CONTENT.profile.socialLinks.slice(0, 3).map((s) => ({ label: `${s.label} ↗`, url: s.url }))
  };
}

export const AiResumeChat: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: '你好，HR / 面试官。可在此快速检索吴文帅的实习数据、项目复盘、岗位匹配度与自媒体主页链接。',
      links: [
        { label: '小红书动漫杂谈 ↗', url: 'https://xhslink.com/o/8vX7CynJ7Vs' },
        { label: 'B 站空间 ↗', url: 'https://bili2233.cn/73tdttI' }
      ]
    }
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
    setInput('');
    setTyping(true);

    window.setTimeout(() => {
      const reply = answerResumeQuery(text);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', ...reply }]);
      setTyping(false);
    }, 260);
  };

  const jumpSection = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="ai-chat-root">
      {open && (
        <div className="ai-chat-window" role="dialog" aria-label="简历问答助手">
          <div className="ai-chat-head">
            <div className="ai-chat-title">
              <span className="ai-dot" />
              <div>
                <strong>简历问答助手</strong>
                <span>随时检索履历、数据与外链</span>
              </div>
            </div>
            <button type="button" className="ai-close-btn" onClick={() => setOpen(false)} aria-label="关闭对话">×</button>
          </div>

          <div className="ai-chat-messages" ref={listRef}>
            {messages.map((m) => (
              <div key={m.id} className={`ai-msg ${m.role}`}>
                <div className="ai-bubble">
                  <p style={{ whiteSpace: 'pre-line' }}>{m.text}</p>
                  {m.links && m.links.length > 0 && (
                    <div className="ai-msg-links">
                      {m.links.map((lk) => (
                        <a key={lk.url + lk.label} href={lk.url} target="_blank" rel="noreferrer" className="ai-link-chip">
                          {lk.label}
                        </a>
                      ))}
                    </div>
                  )}
                  {m.jumpTo && (
                    <button type="button" className="ai-jump-btn" onClick={() => jumpSection(m.jumpTo!.selector)}>
                      {m.jumpTo.label}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {typing && <div className="ai-msg assistant"><div className="ai-bubble">正在检索简历要点…</div></div>}
          </div>

          <div className="ai-quick-chips">
            {PORTFOLIO_CONTENT.aiQuickQuestions.map((qq) => (
              <button type="button" key={qq} onClick={() => ask(qq)} className="ai-chip-btn">
                {qq}
              </button>
            ))}
          </div>

          <form
            className="ai-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入岗位、公司或指标关键词…"
              aria-label="向简历助手提问"
            />
            <button type="submit">询问</button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={`ai-chat-launcher ${open ? 'active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-label="打开简历问答"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span>{open ? '收起问答' : '简历问答'}</span>
      </button>
    </div>
  );
};
