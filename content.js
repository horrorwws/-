/* ==========================================================================
   CONTENT CONFIGURATION — SINGLE SOURCE OF TRUTH
   All copy, marquee wall items, numbered services, stacked cards & video reels
   ========================================================================== */

window.PORTFOLIO_CONTENT = {
  profile: {
    nameZh: '吴文帅',
    nameEn: 'WU WENSHUAI',
    heroTitle: '吴文帅',
    heroBgText: 'WU WENSHUAI',
    badge: '2003-07 · 江苏南通 · 中共党员 · 随时到岗',
    bottomLeftIntro:
      '安徽财经大学应用统计（92.97 · 排名 2/87 Top 1%）。兼具全网 5W+ 粉丝内容主理人体感，小米软件生态 & 小红书二次元运营实战，与 B 站 AIGC 工具链研究视野。',
    phone: '18856216046',
    email: '2779420547@qq.com',
    socials: [
      { label: '小红书动漫杂谈 UP', value: '1.9w+ 粉' },
      { label: '全网多垂类账号矩阵', value: '5W+ 粉 · B站 UP主' }
    ]
  },

  // Dual-row counter-scrolling showcase wall (videos + real photos + AI visuals)
  marqueeRow1: [
    { type: 'video', src: 'assets/videos/aigc-tech.mp4', title: 'Bilibili AIGC 工具链', tag: '30+ 创作者调研' },
    { type: 'image', src: 'assets/photos/marathon.jpg', title: '马拉松 6省12城调研', tag: '国赛一等奖 · 3559样本' },
    { type: 'video', src: 'assets/videos/neon-acg.mp4', title: '小红书二次元运营', tag: '月曝光 +45% · 转化 51%' },
    { type: 'image', src: 'assets/images/aigc-lab-cover.jpg', title: 'SD / ComfyUI 插件构想', tag: '脚本→分镜→转绘→音频' }
  ],

  marqueeRow2: [
    { type: 'image', src: 'assets/photos/cycling.jpg', title: '迪卡侬骑行社群运营', tag: '三大骑行场景全链路' },
    { type: 'video', src: 'assets/videos/hero-cyber.mp4', title: '小米浏览器商业化生态', tag: '280+ 表盘 · 营收 +17%' },
    { type: 'image', src: 'assets/photos/snow.jpg', title: '全网 5W+ 垂类创作者', tag: '二次元 · 游戏 · 足球' },
    { type: 'video', src: 'assets/videos/cycling-community.mp4', title: 'MCM/ICM F奖建模', tag: 'R-ELM 余弦相似度 0.9543' }
  ],

  // Scroll-reveal word-by-word statement
  scrollStatement: [
    '把复杂用户反馈翻译为产品方案，',
    '用统计模型拆解热爱，',
    '从 3559 份六省调研问卷到 R-ELM 0.9543 拟合，',
    '再到小红书 32%→51% 共创跃升与小米商业化 +17% 增长，',
    '站在创作者、圈层玩家与平台的三重视角，持续构建下一代内容与 AI 工具体验。'
  ],

  // Numbered Services / Core Capabilities (01 - 04)
  services: [
    {
      num: '01',
      title: '商业化与产品运营',
      desc: '小米浏览器商业化生态实战：主导 280+ 表盘上架与 3 场 App 内活动，5 轮复盘定位供给与响应卡点，协助营收 +17%、沉淀 3 份 SOP 并推动 2 项流程产品化。',
      tags: ['商业化营收', 'SOP 产品化', 'App 活动转化']
    },
    {
      num: '02',
      title: '二次元圈层与创作者增长',
      desc: '小红书二次元品类运营 + 全网 5W+ 粉丝主理人：建立头部共建、腰部陪跑、新人孵化分层机制，月曝光 +45%，新增创作者 120+，共创转化率 32% → 51%。',
      tags: ['圈层共创', '创作者分层', '爆款拆解']
    },
    {
      num: '03',
      title: '统计建模与量化用研',
      desc: '应用统计均分 92.97（2/87）：MCM/ICM 国际 F 奖队长（Wordle R-ELM 余弦相似度 0.9543）；国赛市场调查一等奖队长（聚类-PPS 3559 份问卷 + 2.6 万评论情感分析）。',
      tags: ['Python / R / SQL', '结构方程 / 决策树', 'PPS 抽样']
    },
    {
      num: '04',
      title: 'AIGC 工具链与 Vibecoding',
      desc: '两期 B 站官方 AI 创作者闭门沙龙深度调研 30+ 硬核创作者，梳理 SD / ComfyUI 落地痛点并构思模块化 Prompt 插件；掌握 PyTorch、Linux 与 Git/PR 开源协作。',
      tags: ['ComfyUI / SD', 'PyTorch', 'GitHub PR']
    }
  ],

  // Sticky Stacked Rounded Project Cards
  stackedProjects: [
    {
      id: 'xiaohongshu',
      index: 'PROJECT 01',
      category: 'internship',
      badge: '社区增长 · 品类运营实习',
      badgeClass: 'badge-coral',
      org: '行吟信息科技（上海）有限公司',
      role: '小红书二次元品类运营（实习）',
      period: '2024.07 — 2024.12',
      cover: 'assets/videos/neon-acg.mp4',
      coverType: 'video',
      summary: '面向小红书二次元、COS 圈层内容生态，拆解爆款共创模板与三层创作者孵化体系，推动用户从"只看不发"走向持续发布。',
      metrics: ['月曝光 +45%', '新增创作者 120+', '转化 32%→51%', '月更 1.8→3.2'],
      scene: '面向小红书二次元、COS 圈层内容与社区运营；圈层用户黏性高但普遍存在"只看不发"现象，亟需激活潜在创作供给。',
      tasks: [
        '内容策划生产：跟踪站内外二次元与 COS 趋势，输出洞察结论并制定阶段性内容策略。',
        '共创形式拆解：与创作者共创爆款模板与低门槛话题玩法，放大普通用户参与感。',
        '创作者分层提效：建立「头部共建选题、腰部陪跑、新面孔成长孵化」三层运营机制。'
      ],
      retro: '按周追踪曝光、新增创作者、更新频次、报名转化与二次发布率五项核心指标；通过 8 轮复盘定位出「招募成团流失 40%」与「新人断更率偏高」两大卡点并针对性调优激励与陪跑节奏。',
      results: [
        '圈层内容月曝光提升 45%，累计新增创作者 120+，成功孵化标杆创作者 8 位。',
        '创作者月均更新频次从 1.8 条提升至 3.2 条。',
        '共创活动报名转化率从 32% 跃升至 51%。'
      ]
    },
    {
      id: 'xiaomi',
      index: 'PROJECT 02',
      category: 'internship',
      badge: '商业化 · 产品运营实习',
      badgeClass: 'badge-cyan',
      org: '小米科技有限责任公司',
      role: '产品运营实习生（软件生态部）',
      period: '2025.02 — 2025.06',
      cover: 'assets/videos/hero-cyber.mp4',
      coverType: 'video',
      summary: '服务小米浏览器商业化生态，统筹表盘内容上架、创作者维护与 App 内线上活动，推动运营流程产品化落地。',
      metrics: ['280+ 表盘上架', '营收 +17%', '转化率 +12%', '2项产品化落地'],
      scene: '服务小米浏览器商业化生态，面向平台内容创作者开展运营，通过内容管理、创作者维护与 App 内活动运营提升内容质量与商业化营收。',
      tasks: [
        '协助商业化完成浏览器表盘内容审核与上架管理，分析上线内容数据并输出运营策略。',
        '策划浏览器 App 内线上运营活动，完成活动落地、数据回收与玩法迭代。',
        '维护创作者并协同产研解决流程卡点，沉淀标准化运营 SOP。'
      ],
      retro: '持续跟踪内容营收、创作者问题闭环率与活动转化三类核心指标；通过 5 轮系统复盘，精准定位出「内容供给不足」与「创作者响应慢」两处核心卡点，随即重构筛选与对接流转机制。',
      results: [
        '完成 280+ 表盘内容审核上架，协助板块商业化营收提升 17%。',
        '沉淀 3 份可复用运营 SOP，推动 2 项运营流程实现产品化落地。',
        '成功落地 3 场 App 内线上运营活动，活动参与转化率提升 12%。'
      ]
    },
    {
      id: 'aigc-research',
      index: 'PROJECT 03',
      category: 'research',
      badge: '独立研究 · B站 AIGC 工具链',
      badgeClass: 'badge-cyan',
      org: 'Bilibili AIGC 创作者工具链调研',
      role: '独立研究员',
      period: '2025.12 — 至今',
      cover: 'assets/images/aigc-lab-cover.jpg',
      coverType: 'image',
      summary: '基于两期 B 站官方 AI 创作者闭门沙龙，深度访谈 30+ 硬核视频创作者与知名 UP 主（老蒋巨靠谱、图灵的猫等），提出提效插件构想。',
      metrics: ['30+ 硬核创作者', '2期闭门沙龙', '模块化 Prompt 插件'],
      scene: '深入观察 B 站 AI 视频内容生态爆发期，一线创作者在工业化稳定产出过程中面临显著的工具链断层。',
      tasks: [
        '深度调研 30+ 名硬核视频创作者，并与老蒋巨靠谱、图灵的猫等多位知名 UP 主展开一线工作流交流。',
        '系统拆解「脚本 → 分镜 → 转绘 → 音频」四大生产环节的真实耗时与故障分布。'
      ],
      retro: '定位出创作者接入 Stable Diffusion / ComfyUI 过程中「环境部署难」与「参数一致性差」两大高频痛点。',
      results: [
        '输出面向 B 站创作者生态的「AIGC 工作流提效插件」产品构想。',
        '设计模块化 Prompt 库与一键工作流预设架构，旨在显著降低 AI 视频创作门槛。'
      ]
    },
    {
      id: 'marathon',
      index: 'PROJECT 04',
      category: 'research',
      badge: '国赛一等奖 · 市场调研队长',
      badgeClass: 'badge-amber',
      org: '第十四届全国大学生市场调查与分析大赛',
      role: '队长 · 协作蚌埠市统计局调查队 & 马拉松协会',
      period: '2023.06 — 2023.09',
      cover: 'assets/photos/marathon.jpg',
      coverType: 'image',
      summary: '亲身奔跑在赛道上的量化研究者：聚类-PPS 复合抽样覆盖 6 省 12 城 3559 份有效问卷，结合 2.6 万条爬虫评论形成专项报送报告。',
      metrics: ['3559 有效问卷', '有效率 88.98%', '2.6万评论情感分析'],
      scene: '面向国内马拉松产业热潮，量化调研大众参赛认知、参与意愿与市场推广核心痛点，为赛事方与地方体育部门提供决策支撑。',
      tasks: [
        '采用聚类-PPS 复合抽样覆盖全国 6 省 12 城，回收有效问卷 3559 份（有效回收率 88.98%）。',
        'Python 爬虫采集 2.6 万条社交平台跑者评论，结合结构方程模型、文本情感分析与 CCP-剪枝决策树进行深度量化。'
      ],
      retro: '交叉验证问卷量化结果与社媒非结构化评论情感倾向，识别出不同跑者分层在参赛决策与消费上的核心阻碍。',
      results: [
        '输出高维度跑者分层画像与专项调研报告，正式报送地方体育与统计部门支撑方案迭代。',
        '带队荣获第十四届全国大学生市场调查与分析大赛国家级一等奖。'
      ]
    },
    {
      id: 'decathlon',
      index: 'PROJECT 05',
      category: 'internship',
      badge: '线下社群 · 骑行全链路',
      badgeClass: 'badge-amber',
      org: '迪卡侬（合肥包河店）',
      role: '自行车部门技术销售实习生',
      period: '2023.07 — 2023.1',
      cover: 'assets/photos/cycling.jpg',
      coverType: 'image',
      summary: '用技术服务 + 骑行社群打通通勤、山地、公路三大高门槛场景转化链路，6 轮复盘定位新手决策期流失 35% 卡点。',
      metrics: ['3大骑行场景', '6轮指标复盘', '定位流失 35%'],
      scene: '入门骑行用户决策周期长、专业门槛高，资深用户复购与口碑裂变潜力尚未充分激活，需要通过技术服务与用户运营反哺门店选品与转化。',
      tasks: [
        '用户洞察与产品支持：按通勤、山地、公路三大场景梳理整车适配、配件收纳及改装反馈，输出区域选品与体验优化建议。',
        '用户运营与活动策划：搭建合肥本地骑行社群，定期输出保养与路线干货，策划线下试骑与新手维修课堂，降低新手参与门槛。'
      ],
      retro: '按月追踪到店转化率、社群活跃率、用户复购率、活动参与人数与产品建议采纳率五项指标；6 轮复盘定位「入门用户决策期流失 35%」与「售后复购触达不足」两大卡点，优化了社群跟进与新手服务包。',
      results: [
        '打通线下体验与社群留存闭环，为区域门店货品结构调整提供一线定量/定性依据。',
        '建立起面向高门槛耐用品的分层社群运维与老带新口碑机制。'
      ]
    },
    {
      id: 'mcm',
      index: 'PROJECT 06',
      category: 'research',
      badge: '国际 F 奖 · 数学建模队长',
      badgeClass: 'badge-violet',
      org: '美国大学生数学建模竞赛（MCM/ICM）& 文学期刊《尔雅》',
      role: 'MCM/ICM F奖队长 · 《尔雅》/共青团执行主编',
      period: '2022.12 — 2025.06',
      cover: 'assets/photos/snow.jpg',
      coverType: 'image',
      summary: '左脑数理建模（Wordle R-ELM 余弦相似度 0.9543 斩获国际 F 奖），右脑内容主编（共青团公众号单篇破万、《尔雅》组稿审稿百余篇）。',
      metrics: ['R-ELM 0.9543', '国际 Finalist', '公众号破万阅读'],
      scene: '在国际数模赛场解决 Wordle 玩家通关次数比例预测问题，并在校园统筹政务新媒体与文学期刊出版运营。',
      tasks: [
        'MCM/ICM：基于层次聚类对 Wordle 答案词难度分级，有序 Logistic 回归分析特征关联，构建 R-ELM 模型预测通关次数分布。',
        '内容主编：跟进共青团公众号选题撰稿，并统筹高校文学期刊《尔雅》征稿、初审、改稿、排版与多期出刊。'
      ],
      retro: '数理模型通过正则化抑制过拟合提升分布拟合精度；内容运营通过月度阅读转发与返稿率复盘搭建稳定作者资源池。',
      results: [
        'R-ELM 模型与真实分布余弦相似度高达 0.9543，斩获 MCM/ICM 国际特等奖提名（F 奖）。',
        '共青团公众号单篇阅读破万，《尔雅》累计组稿审稿百余篇。'
      ]
    }
  ],

  videoReels: [
    {
      id: 'aigc',
      index: '01',
      title: 'AIGC 视频工作流 & 赛博视觉实验',
      subtitle: 'B站 AI 创作者闭门沙龙洞察 · 脚本/分镜/SD/ComfyUI 链路拆解',
      tag: 'AIGC × Bilibili',
      src: 'assets/videos/aigc-tech.mp4',
      poster: 'assets/images/aigc-lab-cover.jpg',
      danmaku: [
        { text: '两期B站官方AI创作者闭门沙龙深度参与者！', highlight: true },
        { text: '深度调研 30+ 名硬核视频创作者太扎实了' },
        { text: '脚本 → 分镜 → 转绘 → 音频 全链路痛点拆解', highlight: true },
        { text: '模块化 Prompt 库构想直击 SD/ComfyUI 参数一致性痛点' },
        { text: 'Vibecoding + PyTorch + AIGC 生态双修！' }
      ]
    },
    {
      id: 'acg',
      index: '02',
      title: '二次元圈层生态与内容共创增长',
      subtitle: '小红书二次元/COS运营 · 某书动漫杂谈 UP (1.9w+) · 全网 5W+ 粉丝',
      tag: 'ACG × 社区增长',
      src: 'assets/videos/neon-acg.mp4',
      poster: 'assets/photos/snow.jpg',
      danmaku: [
        { text: '共创报名转化率 32% → 51% ！！', highlight: true },
        { text: '月曝光 +45%，新增创作者 120+，孵化 8 位标杆' },
        { text: '创作者月均更新从 1.8 条升至 3.2 条！', highlight: true },
        { text: '创作者 / 圈层爱好者 / 平台重度用户三重视角' },
        { text: '某书动漫杂谈 1.9w+ 粉 UP 主实操认证' }
      ]
    },
    {
      id: 'quant',
      index: '03',
      title: '应用统计 × 量化模型可视化推演',
      subtitle: 'MCM/ICM F奖 R-ELM 余弦相似度 0.9543 · 6省12城 3559 份问卷',
      tag: 'Quant × 建模',
      src: 'assets/videos/data-motion.mp4',
      poster: 'assets/photos/marathon.jpg',
      danmaku: [
        { text: '均分 92.97/100 · 专业排名 2/87 (TOP 1%)！', highlight: true },
        { text: 'R-ELM 预测 Wordle 通关分布余弦相似度 0.9543', highlight: true },
        { text: '6省12城聚类-PPS抽样，2.6万条评论情感分析' },
        { text: 'Python(97) / 市场调查(95) / 统计学(93)' },
        { text: '把业务痛点翻译成数学模型的产品运营！' }
      ]
    },
    {
      id: 'cyber',
      index: '04',
      title: '数字商业生态与都市影像叙事',
      subtitle: '小米浏览器商业化生态 · 280+ 表盘上架 · 板块营收 +17%',
      tag: '商业化 × 产品运营',
      src: 'assets/videos/hero-cyber.mp4',
      poster: 'assets/images/hero-avatar.jpg',
      danmaku: [
        { text: '完成 280+ 表盘内容上架，协助营收 +17%！', highlight: true },
        { text: '沉淀 3 份运营 SOP，推动 2 项流程产品化落地' },
        { text: '3 场 App 内线上活动，参与转化率 +12%', highlight: true },
        { text: '5 轮复盘精准定位供给不足与响应慢卡点' }
      ]
    },
    {
      id: 'cycling',
      index: '05',
      title: '线下骑行社群共创与场景体验',
      subtitle: '迪卡侬自行车部门 · 通勤/山地/公路全链路转化与试骑社群',
      tag: '线下社群 × 场景',
      src: 'assets/videos/cycling-community.mp4',
      poster: 'assets/photos/cycling.jpg',
      danmaku: [
        { text: '按通勤/山地/公路三大场景梳理用户痛点！', highlight: true },
        { text: '6轮复盘定位新手决策期流失 35% 卡点' },
        { text: '线下试骑体验 + 新手维修课堂降低入坑门槛' },
        { text: '从线下门店到线上社区的统一用户洞察方法论' }
      ]
    }
  ],

  aigcPipeline: [
    {
      step: 'STAGE 01',
      name: '脚本 Script',
      title: '01 / 选题策划与结构化脚本生成',
      desc: '基于对 30+ 硬核视频创作者的深度访谈，创作者在冷启动阶段常因大模型输出空洞、缺乏节奏锚点与情绪钩子而反复重写。',
      solution: '工具链构想：结合 B 站爆款节奏模板与受众画像权重，构建可插拔的「分镜脚本结构化生成器」，直接输出含时间轴与视听提示的 JSON/Markdown 脚本。'
    },
    {
      step: 'STAGE 02',
      name: '分镜 Storyboard',
      title: '02 / 镜头语言与跨镜头一致性控场',
      desc: '访谈显示创作者在"文生图分镜"阶段最大的痛点是角色三视图、画风与景别在多镜头切换时严重漂移，返工率极高。',
      solution: '工具链构想：在插件中固化角色 LoRA 锚点与 ControlNet 姿态参考槽位，实现一键批量生成统一画风的九宫格/连贯分镜草图。'
    },
    {
      step: 'STAGE 03',
      name: '转绘 SD/ComfyUI',
      title: '03 / ComfyUI 节点编排与参数一致性',
      desc: '通过两期 B 站官方 AI 创作者闭门沙龙定位出两大核心门槛：本地 Stable Diffusion / ComfyUI 环境部署极难，且重绘参数一致性差。',
      solution: '产品构思：「B 站生态 AIGC 工作流提效插件」—— 封装高频工作流为模块化 Prompt & Workflow 卡片，支持云端/一键参数预设复用，大幅降低 AI 视频生产门槛。'
    },
    {
      step: 'STAGE 04',
      name: '音频 Audio',
      title: '04 / 声画节奏对齐与数据复盘闭环',
      desc: '配音情感平淡、BGM 卡点繁琐，且成片发布后缺乏"分镜级留存归因"，创作者难以判断究竟是哪一段画面导致完播率下滑。',
      solution: '工具链构想：打通音色克隆/节奏卡点对齐与 B 站后台留存曲线回流，反哺下一期 Prompt 参数与选题优化，形成内容创作数据闭环。'
    }
  ]
};
