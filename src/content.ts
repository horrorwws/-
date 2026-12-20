export type RoleLensId = 'all' | 'community' | 'product' | 'data' | 'game';

export interface RoleLens {
  id: RoleLensId;
  label: string;
  pitch: string;
  highlights: string[];
  matchProjectIds: string[];
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  metric: string;
  url: string;
  platform: 'xiaohongshu' | 'bilibili' | 'kdocs';
}

export interface MarqueeItem {
  type: 'video' | 'image';
  src: string;
  title: string;
  tag: string;
}

export interface ProjectCase {
  id: string;
  index: string;
  category: 'internship' | 'creator' | 'research';
  roleTags: RoleLensId[];
  badge: string;
  org: string;
  role: string;
  period: string;
  cover: string;
  coverType: 'video' | 'image';
  gallery?: { src: string; caption: string }[];
  externalLinks?: { label: string; url: string }[];
  summary: string;
  metrics: string[];
  scene: string;
  tasks: string[];
  retro: string;
  results: string[];
}

export interface VideoReel {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tag: string;
  src: string;
  poster: string;
  danmaku: { text: string; highlight?: boolean }[];
}

export interface AigcStage {
  step: string;
  name: string;
  title: string;
  desc: string;
  solution: string;
}

export const PORTFOLIO_CONTENT = {
  profile: {
    nameZh: '吴文帅',
    nameEn: 'WU WENSHUAI',
    tagline: '03年 / 应用统计 2/87 (92.97) / 用户·社区·产品·创作者运营 / 数据分析 / 游戏策划',
    badge: '2003.07 · 江苏南通 · 中共党员 · 随时到岗',
    bioLines: [
      '安徽财经大学应用统计本科（均分 92.97 / 专业前 1%），在数字建模与内容一线之间做连接。',
      '站在自媒体创作者（全网 5W+ 粉）、圈层玩家与平台运营三重视角，做能落地的数据与玩法设计。',
      '擅长将复杂用户反馈拆解为可量化指标、SOP 流程或原型工具，推动内容从围观走向持续共创。'
    ],
    recentBullets: [
      '主理账号：小红书动漫杂谈 UP（1.9w+~2w+ 粉）& 足球垂类矩阵（全网 5W+）',
      '最新实战：合肥鹿角互娱 MCN 签约创作者，独立产出 14 条短视频',
      '大厂经历：小米软件生态部（营收 +17%）· 小红书二次元品类（曝光 +45%）',
      '硬核科研：MCM/ICM 国际 F 奖（0.9543）· 市场调查国赛一等奖（3559 样本）'
    ],
    phone: '18856216046',
    email: '2779420547@qq.com',
    education: {
      school: '安徽财经大学',
      major: '应用统计 · 本科',
      period: '2021.09 — 2025.06',
      gpa: '92.97 / 100',
      rank: '2 / 87（1%）',
      honor: '安徽省优秀毕业生',
      courses: [
        { name: 'Python', score: '97' },
        { name: '市场调查与分析', score: '95' },
        { name: '统计学', score: '93' },
        { name: '管理学', score: '91' }
      ],
      awards: [
        { tier: '国际 F 奖 · 队长', name: '美国大学生数学建模竞赛（MCM/ICM）国际特等奖提名' },
        { tier: '国赛一等奖 · 队长', name: '第十四届全国大学生市场调查与分析大赛' },
        { tier: '国赛二等奖 · 队长', name: '全国大学生统计建模竞赛' },
        { tier: '省赛一等奖 · 队长', name: '高教社杯全国大学生数学建模竞赛（安徽省）' }
      ]
    },
    socialLinks: [
      {
        id: 'xhs-anime',
        label: '小红书动漫杂谈 UP',
        handle: '二次元垂类主号',
        metric: '1.9w+ ~ 2w+ 粉',
        url: 'https://xhslink.com/o/8vX7CynJ7Vs',
        platform: 'xiaohongshu'
      },
      {
        id: 'bili-up',
        label: 'B 站 UP 主主页',
        handle: 'Bilibili 个人空间',
        metric: 'AI 闭门沙龙参与者',
        url: 'https://bili2233.cn/73tdttI',
        platform: 'bilibili'
      },
      {
        id: 'xhs-football',
        label: '小红书足球垂类号',
        handle: '体育垂类矩阵',
        metric: '全网矩阵 5W+ 粉',
        url: 'https://xhslink.com/o/AkBS3VxDMOZ',
        platform: 'xiaohongshu'
      },
      {
        id: 'marathon-doc',
        label: '《踏上 42.195 公里》调研报告',
        handle: '国赛一等奖原文',
        metric: '6省12城 3559 样本',
        url: 'https://365.kdocs.cn/l/ciNWfJjO3XMV',
        platform: 'kdocs'
      }
    ] as SocialLink[]
  },

  roleLenses: [
    {
      id: 'all',
      label: '综合概览',
      pitch: '兼具应用统计（2/87）量化功底、小米/小红书大厂运营复盘能力与全网 5W+ 垂类账号体感，随时到岗。',
      highlights: ['均分 92.97 · 2/87', '小米营收 +17%', '小红书曝光 +45%', '全网 5W+ 粉丝'],
      matchProjectIds: ['lujiao-mcn', 'xiaohongshu', 'xiaomi', 'aigc-research', 'marathon', 'decathlon-mcm']
    },
    {
      id: 'community',
      label: '用户 / 社区运营',
      pitch: '擅长分层孵化、同好组团共创机制与高门槛用户生命周期转化：小红书二次元共创报名 32%→51%，迪卡侬 6 轮复盘定位新手流失 35%。',
      highlights: ['共创转化 32%→51%', '新增创作者 120+', '月更 1.8→3.2 条', '骑行社群转化闭环'],
      matchProjectIds: ['xiaohongshu', 'lujiao-mcn', 'decathlon-mcm']
    },
    {
      id: 'product',
      label: '产品 / 创作者运营',
      pitch: '小米浏览器商业化表盘生态 280+ 上架与 2 项流程产品化落地；深度调研 B 站 30+ 硬核创作者，输出 AIGC 模块化 Prompt 提效插件构想。',
      highlights: ['板块营收 +17%', '3 份 SOP · 2 项产品化', '30+ 创作者深访', 'MCN 14 条短视频闭环'],
      matchProjectIds: ['xiaomi', 'aigc-research', 'lujiao-mcn', 'xiaohongshu']
    },
    {
      id: 'data',
      label: '数据分析师',
      pitch: 'Python(97) / 市场调查(95) / 统计学(93) / R / SQL / PyTorch；主导 6 省 12 城 PPS 抽样 3559 份问卷、2.6 万条评论情感分析与 R-ELM 高精度预测。',
      highlights: ['R-ELM 余弦 0.9543', '3559 问卷 · 2.6万评论', '结构方程 & 决策树', '多轮指标卡点归因'],
      matchProjectIds: ['marathon', 'decathlon-mcm', 'xiaomi', 'xiaohongshu']
    },
    {
      id: 'game',
      label: '游戏策划 / 数值与生态',
      pitch: 'MCM/ICM F 奖核心针对全球现象级游戏 Wordle 建立层次聚类难度分级与玩家通关次数分布模型（0.9543）；同时深耕游戏/二次元垂类生态（5W+粉），懂玩家动机与活动玩法拆解。',
      highlights: ['Wordle 难度数值分级', '游戏/ACG 垂类 5W+', 'App 活动转化 +12%', '共创玩法机制设计'],
      matchProjectIds: ['decathlon-mcm', 'xiaohongshu', 'xiaomi', 'lujiao-mcn']
    }
  ] as RoleLens[],

  marqueeRow1: [
    { type: 'video', src: './assets/videos/aigc-tech.mp4', title: 'Bilibili AIGC 工具链调研', tag: '30+ 硬核创作者访谈' },
    { type: 'image', src: './assets/photos/marathon.jpg', title: '踏上 42.195 公里实地调研', tag: '国赛一等奖 · 3559样本' },
    { type: 'video', src: './assets/videos/neon-acg.mp4', title: '小红书二次元 & MCN 2w+', tag: '月曝光 +45% · 转化 51%' },
    { type: 'image', src: './assets/marathon/citespace-network.png', title: 'CiteSpace 马拉松知识图谱', tag: '定量文献可视化' }
  ] as MarqueeItem[],

  marqueeRow2: [
    { type: 'image', src: './assets/photos/cycling.jpg', title: '迪卡侬骑行社群运营', tag: '三大骑行场景全链路' },
    { type: 'video', src: './assets/videos/hero-cyber.mp4', title: '小米浏览器商业化生态', tag: '280+ 表盘 · 营收 +17%' },
    { type: 'image', src: './assets/photos/snow.jpg', title: '全网 5W+ 垂类创作者', tag: '二次元 · 游戏 · 足球' },
    { type: 'image', src: './assets/marathon/team-aufe.png', title: '安财跑团实地调研团队', tag: '龙湖觅跑者调研实拍' }
  ] as MarqueeItem[],

  projects: [
    {
      id: 'lujiao-mcn',
      index: '01',
      category: 'creator',
      roleTags: ['all', 'community', 'product', 'game'],
      badge: 'MCN 签约创作者',
      org: '合肥鹿角互娱传媒有限公司',
      role: 'MCN 签约小红书创作者',
      period: '2026.03 — 至今',
      cover: './assets/photos/snow.jpg',
      coverType: 'image',
      externalLinks: [
        { label: '小红书动漫杂谈主号 ↗', url: 'https://xhslink.com/o/8vX7CynJ7Vs' },
        { label: '小红书足球垂类号 ↗', url: 'https://xhslink.com/o/AkBS3VxDMOZ' }
      ],
      summary: '独立完成小红书垂类选题、脚本、剪辑与 AIGC 工具提效，产出 14 条短视频，单号粉丝破 2w+。',
      metrics: ['账号粉丝 2w+', '14条短视频', 'AIGC 提效落地', 'MCN 商业闭环'],
      scene: '小红书垂类账号全链路运营，依托内容迭代、平台资源与 AIGC 工具，实现账号流量增长与商业协作落地。',
      tasks: [
        '独立完成选题、脚本、剪辑、发布全流程，累计产出短视频 14 条，打造多条高播放代表作；基于播放、完播、互动数据迭代选题叙事策略。',
        '对接 MCN 运营完成活动申报、流量争取与商单对接；测试落地 AIGC 创作工具，沉淀复用经验缩短内容生产周期。'
      ],
      retro: '对比不同内容版本完播与互动数据，精准定位账号增长瓶颈，持续调整叙事钩子与 AIGC 辅助节奏。',
      results: [
        '账号粉丝突破 2w+（全网垂类矩阵 5W+），完播、互动指标持续正向提升。',
        '跑通“内容生产 — 数据复盘 — 机构商业协作”完整业务闭环。'
      ]
    },
    {
      id: 'xiaomi',
      index: '02',
      category: 'internship',
      roleTags: ['all', 'product', 'data', 'game'],
      badge: '大厂产品运营实习',
      org: '小米科技有限责任公司',
      role: '产品运营实习生（软件生态部）',
      period: '2025.02 — 2025.06',
      cover: './assets/videos/hero-cyber.mp4',
      coverType: 'video',
      summary: '服务小米浏览器商业化表盘生态：上架 280+ 款内容，协助板块营收 +17%，沉淀 3 份 SOP 并推动 2 项产品化落地。',
      metrics: ['280+ 表盘上架', '营收 +17%', '活动转化 +12%', '2项流程产品化'],
      scene: '服务小米浏览器商业化生态，面向平台内容创作者开展运营，通过内容管理、创作者维护与 App 内活动运营提升内容质量与商业化营收。',
      tasks: [
        '协助商业化完成浏览器表盘内容审核与上架管理，分析上线内容数据并输出运营策略。',
        '策划浏览器 App 内线上运营活动，完成活动落地、数据回收与玩法迭代。',
        '维护创作者并协同产研解决流程卡点，沉淀标准化运营 SOP。'
      ],
      retro: '持续跟踪内容营收、创作者问题闭环率与活动转化三类核心指标；5 轮复盘定位「内容供给不足」与「创作者响应慢」两处卡点，优化筛选与对接机制。',
      results: [
        '完成 280+ 表盘内容审核上架，协助板块营收提升 17%。',
        '沉淀 3 份运营 SOP，推动 2 项流程产品化落地；落地 3 场 App 内活动，参与转化率提升 12%。'
      ]
    },
    {
      id: 'xiaohongshu',
      index: '03',
      category: 'internship',
      roleTags: ['all', 'community', 'product', 'data', 'game'],
      badge: '大厂社区运营实习',
      org: '行吟信息科技（上海）有限公司',
      role: '小红书二次元品类运营（实习）',
      period: '2024.07 — 2024.12',
      cover: './assets/videos/neon-acg.mp4',
      coverType: 'video',
      externalLinks: [
        { label: '查看小红书二次元账号 ↗', url: 'https://xhslink.com/o/8vX7CynJ7Vs' }
      ],
      summary: '建立头部/腰部/新面孔创作者分层体系与共创模板，推动月曝光 +45%，共创报名转化率 32% → 51%。',
      metrics: ['月曝光 +45%', '新增创作者 120+', '转化 32%→51%', '月更 1.8→3.2'],
      scene: '面向小红书二次元、COS 圈层内容与社区运营；圈层用户黏性高但多数只看不发，需推动其从围观走向持续发布。',
      tasks: [
        '跟踪站内外二次元与 COS 趋势及用户诉求，输出洞察结论与阶段性内容策略。',
        '与创作者共创内容形式，拆解爆款要素并沉淀普通用户可参与的创作模板与话题玩法。',
        '建立创作者分层机制（头部共建选题、腰部陪跑、新面孔成长孵化），提升创作意愿与更新频次。'
      ],
      retro: '按周追踪曝光、新增创作者、更新频次、报名转化、二次发布率五项指标；8 轮复盘定位出「招募成团流失 40%」与「新人断更偏高」两处卡点并调优策略。',
      results: [
        '圈层内容月曝光提升 45%，新增创作者 120+，孵化标杆创作者 8 位。',
        '创作者月均更新从 1.8 条升至 3.2 条，共创报名转化率 32% → 51%。'
      ]
    },
    {
      id: 'aigc-research',
      index: '04',
      category: 'research',
      roleTags: ['all', 'product', 'community'],
      badge: '独立用研 · AI 工作流',
      org: 'Bilibili AIGC 创作者工具链调研',
      role: '独立研究员',
      period: '2025.12 — 至今',
      cover: './assets/images/aigc-lab-cover.jpg',
      coverType: 'image',
      externalLinks: [
        { label: 'B站个人主页 ↗', url: 'https://bili2233.cn/73tdttI' },
        { label: '剧体的骚客(31.6w) ↗', url: 'https://space.bilibili.com/33913124?spm_id_from=333.337.0.0' },
        { label: '图灵的猫 ↗', url: 'https://space.bilibili.com/371846699?spm_id_from=333.337.0.0' },
        { label: '老蒋巨靠谱 ↗', url: 'https://search.bilibili.com/all?keyword=%E8%80%81%E8%92%8B%E5%B7%A8%E9%9D%A0%E8%B0%B1' }
      ],
      summary: '参与两期 B 站官方 AI 创作者闭门沙龙，深访 30+ 硬核创作者，提出「AIGC 工作流提效插件」构想。',
      metrics: ['30+ 创作者深访', '2期官方闭门沙龙', '模块化 Prompt 插件'],
      scene: '基于两期 B 站官方 AI 创作者闭门沙龙，深度调研 30+ 名硬核视频创作者，并与老蒋巨靠谱、剧体的骚客、图灵的猫等知名 UP 主交流。',
      tasks: [
        '系统梳理“脚本 → 分镜 → 转绘 → 音频”视频生产链路。',
        '定位创作者在 Stable Diffusion / ComfyUI 接入过程中的核心阻力。'
      ],
      retro: '精准识别出本地环境部署难度高与多镜头参数一致性差两大瓶颈。',
      results: [
        '形成面向 B 站生态的「AIGC 工作流提效插件」产品构想，通过模块化 Prompt 库显著降低 AI 视频生产门槛。'
      ]
    },
    {
      id: 'marathon',
      index: '05',
      category: 'research',
      roleTags: ['all', 'data', 'community'],
      badge: '国赛一等奖 · 队长',
      org: '《踏上 42.195 公里》马拉松参与及推广调研',
      role: '队长 · 协作蚌埠市统计局调查队 & 马拉松协会',
      period: '2023.06 — 2023.09',
      cover: './assets/photos/marathon.jpg',
      coverType: 'image',
      gallery: [
        { src: './assets/marathon/team-aufe.png', caption: '安徽财经大学「龙湖觅跑者」实地调研团队' },
        { src: './assets/marathon/runner-group.png', caption: '跑团深访与线下问卷实景' },
        { src: './assets/marathon/citespace-network.png', caption: 'CiteSpace 马拉松产业研究共现知识图谱' },
        { src: './assets/marathon/citespace-timeline.png', caption: 'CiteSpace 热点演进时间线图谱' }
      ],
      externalLinks: [
        { label: '阅读调研报告原文 ↗', url: 'https://365.kdocs.cn/l/ciNWfJjO3XMV' }
      ],
      summary: '聚类-PPS 复合抽样覆盖 6 省 12 城 3559 份有效问卷，爬虫分析 2.6 万条评论并报送地方体育与统计部门。',
      metrics: ['3559 有效问卷', '有效率 88.98%', '2.6万评论分析'],
      scene: '面向国内马拉松行业调研大众参赛认知、参与意愿与推广痛点，为赛事主办方与地方体育主管部门提供量化依据。',
      tasks: [
        '采用聚类-PPS 复合抽样完成 6 省 12 城调研，回收有效问卷 3559 份（有效率 88.98%）。',
        '爬虫获取 2.6 万条社交评论，运用结构方程模型、文本情感分析与 CCP-剪枝决策树输出跑者分层画像。'
      ],
      retro: '交叉验证问卷与社交非结构化文本，识别参赛核心阻碍与分层转化路径。',
      results: [
        '形成专项调研报告正式报送地方体育与统计部门，带队获第十四届全国大学生市场调查与分析大赛国家级一等奖。'
      ]
    },
    {
      id: 'decathlon-mcm',
      index: '06',
      category: 'research',
      roleTags: ['all', 'data', 'game', 'community'],
      badge: '国际 F 奖 · 迪卡侬 · 主编',
      org: 'MCM/ICM F奖 · 迪卡侬骑行社群 · 《尔雅》主编',
      role: '数模队长 / 技术销售实习 / 执行主编',
      period: '2022.12 — 2025.06',
      cover: './assets/photos/cycling.jpg',
      coverType: 'image',
      summary: 'Wordle 游戏数值难度分级与 R-ELM 预测余弦相似度 0.9543（国际 F 奖）；迪卡侬骑行社群定位 35% 流失；《尔雅》审稿百余篇。',
      metrics: ['R-ELM 0.9543', '骑行流失定位 35%', '公众号破万阅读'],
      scene: '横跨游戏通关比例数值建模、高门槛线下骑行社群转化及政务新媒体与校园文学期刊主编。',
      tasks: [
        'MCM/ICM（2023.01–03）：对全球游戏 Wordle 答案词做层次聚类难度分级，有序 Logistic 回归分析词频/词性/元音结构，构建 R-ELM 预测通关分布。',
        '迪卡侬（2023.07–2023.1）：按通勤/山地/公路三大骑行场景梳理整车适配与改装痛点，搭建本地骑行社群与线下试骑/维修课堂。',
        '《尔雅》& 共青团公众号（2022.12–2025.06）：统筹选题策划、征稿初审改稿与排版出刊。'
      ],
      retro: 'R-ELM 正则化有效抑制过拟合；迪卡侬 6 轮复盘定位新手决策期流失 35% 与售后复购触达不足；刊物逐期复盘录用率与返稿率。',
      results: [
        'R-ELM 预测分布与真实游戏分布余弦相似度达 0.9543，斩获 MCM/ICM 国际特等奖提名（F 奖）。',
        '共青团公众号单篇破万，《尔雅》累计组稿审稿百余篇。'
      ]
    }
  ] as ProjectCase[],

  videoReels: [
    {
      id: 'aigc',
      index: '01',
      title: 'AIGC 视频工作流与节点实验',
      subtitle: 'B站 AI 创作者闭门沙龙洞察 · 脚本 / 分镜 / SD / ComfyUI 链路拆解',
      tag: 'AIGC · Bilibili',
      src: './assets/videos/aigc-tech.mp4',
      poster: './assets/images/aigc-lab-cover.jpg',
      danmaku: [
        { text: '两期 B 站官方 AI 创作者闭门沙龙深度参与者', highlight: true },
        { text: '与剧体的骚客(31.6w)、图灵的猫、老蒋巨靠谱交流工作流' },
        { text: '脚本 → 分镜 → 转绘 → 音频 全链路痛点拆解', highlight: true },
        { text: '模块化 Prompt 库构想直击参数一致性痛点' }
      ]
    },
    {
      id: 'acg',
      index: '02',
      title: '二次元圈层生态与 MCN 爆款实战',
      subtitle: '合肥鹿角互娱 2w+ 粉 · 小红书二次元运营 · 全网 5W+ 矩阵',
      tag: 'ACG · 社区增长',
      src: './assets/videos/neon-acg.mp4',
      poster: './assets/photos/snow.jpg',
      danmaku: [
        { text: '共创报名转化率 32% → 51%', highlight: true },
        { text: '月曝光 +45%，新增创作者 120+，孵化 8 位标杆' },
        { text: '鹿角互娱独立产出 14 条短视频，粉丝破 2w+', highlight: true },
        { text: '创作者 / 圈层玩家 / 平台三重视角复盘' }
      ]
    },
    {
      id: 'quant',
      index: '03',
      title: '应用统计与量化模型可视化',
      subtitle: 'MCM/ICM F奖 R-ELM 0.9543 · 《踏上42.195公里》3559 份问卷',
      tag: 'Quant · 建模',
      src: './assets/videos/data-motion.mp4',
      poster: './assets/photos/marathon.jpg',
      danmaku: [
        { text: '均分 92.97/100 · 专业排名 2/87 (TOP 1%)', highlight: true },
        { text: 'R-ELM 预测 Wordle 通关分布余弦相似度 0.9543', highlight: true },
        { text: '6省12城聚类-PPS抽样，2.6万条评论情感分析' },
        { text: 'Python(97) / 市场调查(95) / 统计学(93)' }
      ]
    },
    {
      id: 'cyber',
      index: '04',
      title: '小米浏览器商业化生态运营',
      subtitle: '280+ 表盘上架 · 板块营收 +17% · SOP 产品化落地',
      tag: '商业化 · 产品运营',
      src: './assets/videos/hero-cyber.mp4',
      poster: './assets/images/hero-avatar.jpg',
      danmaku: [
        { text: '280+ 表盘上架，协助板块营收 +17%', highlight: true },
        { text: '沉淀 3 份运营 SOP，推动 2 项流程产品化落地' },
        { text: '3 场 App 内活动，参与转化率 +12%', highlight: true }
      ]
    },
    {
      id: 'cycling',
      index: '05',
      title: '线下骑行社群与机械公路车文化',
      subtitle: '迪卡侬自行车部门 · 通勤 / 山地 / 公路全链路体验',
      tag: '线下社群 · 场景',
      src: './assets/videos/cycling-community.mp4',
      poster: './assets/photos/cycling.jpg',
      danmaku: [
        { text: '按通勤/山地/公路三大场景梳理用户痛点', highlight: true },
        { text: '6轮复盘定位新手决策期流失 35% 卡点' },
        { text: '线下试骑体验 + 新手维修课堂降低入坑门槛' }
      ]
    }
  ] as VideoReel[],

  aigcPipeline: [
    {
      step: '01',
      name: '脚本 Script',
      title: '01 / 选题策划与结构化脚本生成',
      desc: '基于对 30+ 硬核视频创作者的深度访谈，创作者在冷启动阶段常因大模型输出空洞、缺乏节奏锚点与情绪钩子而反复重写。',
      solution: '结合 B 站爆款节奏模板与受众画像权重，构建可插拔的「分镜脚本结构化生成器」，直接输出含时间轴与视听提示的结构化脚本。'
    },
    {
      step: '02',
      name: '分镜 Storyboard',
      title: '02 / 镜头语言与跨镜头一致性控场',
      desc: '访谈显示创作者在“文生图分镜”阶段最大的痛点是角色三视图、画风与景别在多镜头切换时严重漂移，返工率极高。',
      solution: '在插件中固化角色 LoRA 锚点与 ControlNet 姿态参考槽位，实现一键批量生成统一画风的连贯分镜草图。'
    },
    {
      step: '03',
      name: '转绘 SD/ComfyUI',
      title: '03 / ComfyUI 节点编排与参数一致性',
      desc: '通过两期 B 站官方 AI 创作者闭门沙龙定位出两大核心门槛：本地 Stable Diffusion / ComfyUI 环境部署极难，且重绘参数一致性差。',
      solution: '提出「B 站生态 AIGC 工作流提效插件」构想——封装高频工作流为模块化 Prompt & Workflow 卡片，支持参数预设复用。'
    },
    {
      step: '04',
      name: '音频 Audio',
      title: '04 / 声画节奏对齐与数据复盘闭环',
      desc: '配音情感平淡、BGM 卡点繁琐，且成片发布后缺乏“分镜级留存归因”，创作者难以判断究竟是哪一段画面导致完播率下滑。',
      solution: '打通音色克隆/节奏卡点对齐与 B 站后台留存曲线回流，反哺下一期 Prompt 参数与选题优化。'
    }
  ] as AigcStage[],

  aiQuickQuestions: [
    '小米和小红书实习有哪些核心量化成果？',
    '合肥鹿角互娱 MCN 创作者经历了什么？',
    '为什么他适合产品运营 / 游戏策划 / 数据分析？',
    'B站 AIGC 工具链调研发现了哪些痛点？',
    '《踏上42.195公里》调研和账号链接？'
  ]
};
