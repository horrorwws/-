export type AiProductId = 'insight-csv' | 'play-balance' | 'viral-forge' | 'growth-copilot';
export type AiProductCategory = 'all' | 'data-bi' | 'game-design' | 'creator-aigc' | 'product-ops';

export interface AiProductEntry {
  id: AiProductId;
  rank: number;
  code: string;
  name: string;
  tagline: string;
  category: Exclude<AiProductCategory, 'all'>;
  categoryLabel: string;
  roleFit: string[];
  solvedPain: string;
  resumeProof: string;
  initialVotes: number;
  badgeText: string;
  highlights: string[];
}

export const AI_PRODUCT_CATEGORIES: { id: AiProductCategory; label: string }[] = [
  { id: 'all', label: '全部实战工具 (04)' },
  { id: 'data-bi', label: '数据分析 & 文本洞察' },
  { id: 'game-design', label: '游戏策划 & 数值仿真' },
  { id: 'creator-aigc', label: '创作者 & AIGC 生产' },
  { id: 'product-ops', label: '产品 & 增长实验' }
];

export const AI_PRODUCTS_DIRECTORY: AiProductEntry[] = [
  {
    id: 'insight-csv',
    rank: 1,
    code: 'DATA-01',
    name: 'InsightCSV · 用户评论与数据报表 AI 洞察引擎',
    tagline: '直接上传真实 .csv / 粘贴用户评论，10ms 完成情感打标、痛点归因聚类、Pearson 相关系数矩阵与复盘简报导出。',
    category: 'data-bi',
    categoryLabel: '数据分析师 × 用户反馈洞察',
    roleFit: ['数据分析师', '用户运营', '用研洞察'],
    solvedPain: '日常问卷/评论导出一堆原始 CSV 却来不及写 Python 清洗、分词统计与找归因',
    resumeProof: 'Python(97) · 马拉松 3,559 样本 + 2.6 万条评论分析 · 国赛一等奖',
    initialVotes: 78,
    badgeText: 'CSV UPLOAD · LIVE ENGINE',
    highlights: ['支持拖入本地 .csv / 多行评论', '真实情感打标 & 点击热词反查原文', '导出 Markdown 简报与标定 CSV']
  },
  {
    id: 'play-balance',
    rank: 2,
    code: 'GAME-02',
    name: 'PlayBalance · 可试玩关卡与 5,000 人蒙特卡洛压测台',
    tagline: '既可亲手试玩验证关卡手感，又能 5,000 次蒙特卡洛模拟不同玩家层级留存，定位「卡关死区」并导出数值配置 JSON。',
    category: 'game-design',
    categoryLabel: '游戏策划 × 数值仿真',
    roleFit: ['游戏策划', '数值策划', '活动玩法'],
    solvedPain: '关卡曲线与活动容错全凭拍脑袋定，上线后才发现新人第 3 关断崖退坑',
    resumeProof: 'MCM/ICM F奖 Wordle 数值模型（0.9543）· 5W+ 游戏/二次元圈层理解',
    initialVotes: 71,
    badgeText: 'PLAYABLE + 5K SIMULATOR',
    highlights: ['内置真人可试玩的推理/解谜测试局', '5,000 名分层玩家真实蒙特卡洛仿真', '自动告警退坑死区并导出配置 JSON']
  },
  {
    id: 'viral-forge',
    rank: 3,
    code: 'CREATOR-03',
    name: 'ViralForge · 小红书 & B 站脚本改写与高清封面工坊',
    tagline: '粘贴任意原稿自动改写爆款钩子、查限流敏感词（可选直连大模型 API），并在前端合成下载 900×1200 高清 PNG 封面图。',
    category: 'creator-aigc',
    categoryLabel: '创作者运营 × AIGC 实战',
    roleFit: ['创作者运营', '内容运营', 'MCN 增长'],
    solvedPain: '创作者原稿缺网感标题与分镜钩子、敏感词限流隐患大、做封面耗时长',
    resumeProof: '小红书 2w+ / 全网 5W+ 粉 · MCN 14 条短视频 · B 站 30+ 创作者深访',
    initialVotes: 66,
    badgeText: 'PNG EXPORT + LLM OPTIONAL',
    highlights: ['小红书违禁/限流词实时扫描预警', '实时渲染导出 3:4 / 16:9 高清 PNG 封面', '支持填写自有 API Key 直连生成脚本']
  },
  {
    id: 'growth-copilot',
    rank: 4,
    code: 'GROWTH-04',
    name: 'GrowthCopilot · 活动漏斗归因、A/B 检验与 SQL 生成器',
    tagline: '用真实双样本 Z 检验算出实验 p-value 与 95% 置信区间，定位漏斗最大增效杠杆，并自动生成 Hive/MySQL CTE 取数 SQL。',
    category: 'product-ops',
    categoryLabel: '产品运营 × 社区增长实验',
    roleFit: ['产品运营', '社区运营', '商业化分析'],
    solvedPain: '活动复盘只会算简单均值，难判断 A/B 测试是否显著，写分层留存 SQL 耗时',
    resumeProof: '小米营收 +17% · 小红书共创 32%→51% · 迪卡侬 6 轮漏斗复盘',
    initialVotes: 63,
    badgeText: 'Z-TEST + SQL GENERATOR',
    highlights: ['精确双样本 Z 检验 (p-value / CI)', '活动漏斗逐层弹性与最优靶点归因', '动态生成可复制 CTE / Hive SQL']
  }
];

export const SAMPLE_CSV_DATASETS: Record<string, { label: string; csv: string }> = {
  marathon: {
    label: '《42.195公里》马拉松跑者反馈样本（含评分+评论）',
    csv: `用户群,完赛次数,装备花费,满意度,评论原文
资深全马跑者,8,3200,4.8,赛道补给点很清晰，医疗保障让人很放心，明年还会继续报名推荐朋友参加
新手半马跑者,1,890,2.4,前期报名抽签太难抢，中签门槛高加上起跑区拥堵体验很差，有点劝退
高校跑团成员,3,1500,4.5,高校跑团一起打卡氛围好，照片拍摄也很清晰实用，装备性价比不错
健身跨界用户,1,680,2.2,中途25公里膝盖酸痛没有及时引导补水，官方教程引导不够清晰太难坚持
中年慢跑爱好者,4,2100,4.1,城市景观路线好看，就是存包取包流程有点繁琐耗时慢，希望明年优化响应`
  },
  xiaomi: {
    label: '小米商业化表盘 & 游戏主题用户评论样本',
    csv: `分层,浏览时长秒,付费金额,次周留存,评论原文
核心付费用户,145,18,1,机甲动态表盘画风太帅了，动画流畅完全不卡顿，这价格非常值得回本
泛二次元新手,68,0,0,免费表盘款式太少而且部分收费太贵，预览和实际显示有点色差失望
主题重度用户,192,24,1,每周都有新联动选题更新很良心，互动活动送的徽章也很惊喜喜欢
轻度浏览器用户,41,0,0,下载安装步骤太复杂看不懂怎么设置默认，卡顿了一次直接放弃退坑了
创作者反馈,230,12,1,官方给的创作模板高效清晰，就是审核响应稍微慢了一点，期待继续提升`
  }
};
