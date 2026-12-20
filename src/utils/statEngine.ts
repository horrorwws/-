// Real client-side statistical, NLP, A/B testing & Monte Carlo engines

export interface NumericSummary {
  col: string;
  count: number;
  missing: number;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
}

export interface ParsedTableResult {
  headers: string[];
  rows: string[][];
  numericCols: NumericSummary[];
  textColIndex: number;
  correlations: { a: string; b: string; r: number }[];
}

export function parseCsvLine(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delim && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseTabularText(raw: string): ParsedTableResult {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { headers: [], rows: [], numericCols: [], textColIndex: -1, correlations: [] };
  }

  // Detect CSV vs TSV vs single-column comment list
  const first = lines[0];
  const commaCount = (first.match(/,/g) || []).length;
  const tabCount = (first.match(/\t/g) || []).length;
  const delim = tabCount > commaCount ? '\t' : ',';

  let headers: string[];
  let dataLines: string[];

  if (commaCount === 0 && tabCount === 0) {
    headers = ['用户反馈原文'];
    dataLines = lines;
  } else {
    headers = parseCsvLine(first, delim);
    dataLines = lines.slice(1);
  }

  const rows = dataLines.map((l) => {
    if (delim === ',' && commaCount === 0 && tabCount === 0) return [l];
    const cells = parseCsvLine(l, delim);
    while (cells.length < headers.length) cells.push('');
    return cells.slice(0, headers.length);
  });

  const numericCols: NumericSummary[] = [];
  const colNums: Map<string, (number | null)[]> = new Map();
  let bestTextCol = 0;
  let maxAvgLen = -1;

  headers.forEach((h, cIdx) => {
    let validCount = 0;
    let totalLen = 0;
    const nums: (number | null)[] = rows.map((r) => {
      const val = (r[cIdx] ?? '').replace(/[,%]/g, '');
      totalLen += (r[cIdx] ?? '').length;
      if (val !== '' && !Number.isNaN(Number(val))) {
        validCount++;
        return Number(val);
      }
      return null;
    });

    const ratio = rows.length > 0 ? validCount / rows.length : 0;
    if (ratio >= 0.65 && validCount >= 2) {
      const clean = nums.filter((v): v is number => v !== null).sort((a, b) => a - b);
      const mean = clean.reduce((a, b) => a + b, 0) / clean.length;
      const mid = Math.floor(clean.length / 2);
      const median = clean.length % 2 === 0 ? (clean[mid - 1] + clean[mid]) / 2 : clean[mid];
      const variance = clean.reduce((s, v) => s + (v - mean) ** 2, 0) / clean.length;
      numericCols.push({
        col: h,
        count: clean.length,
        missing: rows.length - clean.length,
        mean: Number(mean.toFixed(2)),
        median: Number(median.toFixed(2)),
        std: Number(Math.sqrt(variance).toFixed(2)),
        min: clean[0],
        max: clean[clean.length - 1]
      });
      colNums.set(h, nums);
    } else {
      const avgLen = rows.length > 0 ? totalLen / rows.length : 0;
      if (avgLen > maxAvgLen) {
        maxAvgLen = avgLen;
        bestTextCol = cIdx;
      }
    }
  });

  // Compute Pearson correlations across numeric columns
  const correlations: { a: string; b: string; r: number }[] = [];
  for (let i = 0; i < numericCols.length; i++) {
    for (let j = i + 1; j < numericCols.length; j++) {
      const a = colNums.get(numericCols[i].col)!;
      const b = colNums.get(numericCols[j].col)!;
      const pairs: [number, number][] = [];
      for (let k = 0; k < a.length; k++) {
        if (a[k] !== null && b[k] !== null) pairs.push([a[k]!, b[k]!]);
      }
      if (pairs.length >= 3) {
        const ma = pairs.reduce((s, p) => s + p[0], 0) / pairs.length;
        const mb = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
        let num = 0, da = 0, db = 0;
        pairs.forEach(([x, y]) => {
          num += (x - ma) * (y - mb);
          da += (x - ma) ** 2;
          db += (y - mb) ** 2;
        });
        const denom = Math.sqrt(da * db);
        const r = denom > 0 ? Number((num / denom).toFixed(3)) : 0;
        correlations.push({ a: numericCols[i].col, b: numericCols[j].col, r });
      }
    }
  }
  correlations.sort((x, y) => Math.abs(y.r) - Math.abs(x.r));

  return { headers, rows, numericCols, textColIndex: bestTextCol, correlations };
}

// Chinese & domain NLP sentiment / topic analyzer
const POS_WORDS = ['喜欢', '不错', '推荐', '流畅', '好看', '值得', '实用', '清晰', '惊喜', '稳定', '高效', '提升', '体验好', '上头', '良心', '丝滑', '氛围好', '棒', '优秀', '专业', '回本', '期待', '赞'];
const NEG_WORDS = ['太贵', '贵', '难', '卡顿', '闪退', '劝退', '失望', '繁琐', '麻烦', '看不懂', '断更', '流失', '太重', '酸痛', '拖沓', '无聊', '割韭菜', '差评', '退坑', '门槛高', '慢', 'bug', '崩', '敷衍', '坑'];
const TOPIC_RULES: { topic: string; keywords: string[] }[] = [
  { topic: '定价与商业付费', keywords: ['贵', '价格', '预算', '值', '氪金', '收费', '表盘', '退款', '性价比', '免费'] },
  { topic: '上手门槛与新手体验', keywords: ['门槛', '新手', '难', '教程', '引导', '看不懂', '复杂', '腰疼', '膝盖', '挫败'] },
  { topic: '产品性能与功能稳定', keywords: ['卡顿', '闪退', 'bug', '崩', '慢', '流畅', '部署', '一致', '响应', '报错'] },
  { topic: '内容质量与社区氛围', keywords: ['画风', '剧情', '选题', '共创', '氛围', '互动', '干货', '好玩', '上头', '更新'] }
];
const STOP_ZH = new Set(['的', '了', '是', '我', '在', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那', '把', '还是', '可以', '但是', '因为', '所以', '觉得', '感觉', '时候', '什么', '比较', '非常']);

export interface CorpusAnalysis {
  total: number;
  positive: number;
  neutral: number;
  negative: number;
  topKeywords: { term: string; count: number }[];
  topicStats: { topic: string; count: number; negCount: number }[];
  annotated: { text: string; sentiment: 'pos' | 'neu' | 'neg'; score: number; matchedTopics: string[] }[];
}

export function analyzeCommentCorpus(texts: string[]): CorpusAnalysis {
  const clean = texts.map((t) => t.trim()).filter(Boolean);
  const termFreq = new Map<string, number>();
  const topicCounts = TOPIC_RULES.map((r) => ({ topic: r.topic, count: 0, negCount: 0 }));

  let positive = 0;
  let neutral = 0;
  let negative = 0;

  const annotated = clean.map((text) => {
    const low = text.toLowerCase();
    let score = 0;
    POS_WORDS.forEach((w) => {
      if (low.includes(w)) score += 1;
    });
    NEG_WORDS.forEach((w) => {
      if (low.includes(w)) score -= 1.2;
    });

    const sentiment: 'pos' | 'neu' | 'neg' = score >= 0.8 ? 'pos' : score <= -0.8 ? 'neg' : 'neu';
    if (sentiment === 'pos') positive++;
    else if (sentiment === 'neg') negative++;
    else neutral++;

    const matchedTopics: string[] = [];
    TOPIC_RULES.forEach((rule, idx) => {
      if (rule.keywords.some((kw) => low.includes(kw))) {
        matchedTopics.push(rule.topic);
        topicCounts[idx].count++;
        if (sentiment === 'neg') topicCounts[idx].negCount++;
      }
    });

    // Extract clean domain words + Chinese 2-3 char tokens
    const englishTerms = low.match(/[a-z][a-z0-9_-]{2,}/g) || [];
    englishTerms.forEach((t) => termFreq.set(t, (termFreq.get(t) || 0) + 1));

    const zhChunks = text.match(/[\u4e00-\u9fa5]{2,}/g) || [];
    const seenInDoc = new Set<string>();
    zhChunks.forEach((chunk) => {
      for (let i = 0; i <= chunk.length - 2; i++) {
        const bi = chunk.slice(i, i + 2);
        if (!STOP_ZH.has(bi) && !seenInDoc.has(bi)) {
          seenInDoc.add(bi);
          termFreq.set(bi, (termFreq.get(bi) || 0) + 1);
        }
      }
    });

    return { text, sentiment, score: Number(score.toFixed(1)), matchedTopics };
  });

  const topKeywords = [...termFreq.entries()]
    .filter(([, c]) => c >= (clean.length > 5 ? 2 : 1))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([term, count]) => ({ term, count }));

  return {
    total: clean.length,
    positive,
    neutral,
    negative,
    topKeywords,
    topicStats: topicCounts.sort((a, b) => b.count - a.count),
    annotated
  };
}

// Accurate Abramowitz-Stegun error function & normal CDF for A/B Z-test
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

export interface AbTestResult {
  rateA: number;
  rateB: number;
  absDiff: number;
  relLift: number;
  zScore: number;
  pValue: number;
  ciLow: number;
  ciHigh: number;
  significant95: boolean;
  significant99: boolean;
  recSamplePerGroup: number;
}

export function runTwoProportionZTest(nA: number, cA: number, nB: number, cB: number): AbTestResult {
  const safeNA = Math.max(1, nA);
  const safeNB = Math.max(1, nB);
  const safeCA = Math.max(0, Math.min(safeNA, cA));
  const safeCB = Math.max(0, Math.min(safeNB, cB));

  const pA = safeCA / safeNA;
  const pB = safeCB / safeNB;
  const pPool = (safeCA + safeCB) / (safeNA + safeNB);
  const sePool = Math.sqrt(Math.max(1e-9, pPool * (1 - pPool) * (1 / safeNA + 1 / safeNB)));
  const zScore = (pB - pA) / sePool;
  const pValue = Math.max(0.0001, 2 * (1 - 0.5 * (1 + erf(Math.abs(zScore) / Math.SQRT2))));

  const seUnpooled = Math.sqrt(Math.max(1e-9, (pA * (1 - pA)) / safeNA + (pB * (1 - pB)) / safeNB));
  const absDiff = pB - pA;
  const ciLow = absDiff - 1.96 * seUnpooled;
  const ciHigh = absDiff + 1.96 * seUnpooled;
  const relLift = pA > 0 ? ((pB - pA) / pA) * 100 : 0;

  // Approximate sample size per variant (alpha=0.05, power=0.8) for observed |diff| or min 2% MDE
  const mde = Math.max(0.02, Math.abs(absDiff));
  const pAvg = (pA + pB) / 2;
  const recSamplePerGroup = Math.ceil((2 * Math.pow(1.96 + 0.84, 2) * Math.max(0.01, pAvg * (1 - pAvg))) / (mde * mde));

  return {
    rateA: pA * 100,
    rateB: pB * 100,
    absDiff: absDiff * 100,
    relLift,
    zScore: Number(zScore.toFixed(3)),
    pValue: Number(pValue.toFixed(4)),
    ciLow: Number((ciLow * 100).toFixed(2)),
    ciHigh: Number((ciHigh * 100).toFixed(2)),
    significant95: pValue < 0.05,
    significant99: pValue < 0.01,
    recSamplePerGroup
  };
}

// 5,000-Player Monte Carlo Level Balance Simulator
export interface MonteCarloConfig {
  baseDifficulty: number; // 1..10
  scaleExponent: number; // 1.05..1.30 per stage
  playerPower: number; // 50..150
  pityRescue: number; // 0..100 (% failure protection / hint drop)
  casualRatio: number; // 0.1..0.8
}

export interface StageSimStat {
  stage: number;
  clearRate: number; // % of total starters reaching & clearing this stage
  stepDropRate: number; // % churn at this exact stage among enterers
  avgAttempts: number;
}

export function simulateMonteCarloStages(cfg: MonteCarloConfig, totalRuns = 5000): {
  stages: StageSimStat[];
  day1RetentionProxy: number;
  deadZoneStage: number | null;
  deadZoneDrop: number;
} {
  // Fast deterministic LCG PRNG so slider tweaks feel snappy & reproducible
  let seed = 133742195;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const enterCounts = new Array(10).fill(0);
  const clearCounts = new Array(10).fill(0);
  const attemptSum = new Array(10).fill(0);

  for (let p = 0; p < totalRuns; p++) {
    const r = rand();
    // Player archetypes: casual (skill 0.72), core (1.0), hardcore (1.32)
    const skillMul = r < cfg.casualRatio ? 0.72 : r < cfg.casualRatio + (1 - cfg.casualRatio) * 0.65 ? 1.0 : 1.32;
    let rage = 0; // accumulated frustration

    for (let s = 0; s < 10; s++) {
      enterCounts[s]++;
      const stageReq = (cfg.baseDifficulty * 12) * Math.pow(cfg.scaleExponent, s);
      const effectivePow = cfg.playerPower * (1 + s * 0.085) * skillMul;
      const ratio = effectivePow / Math.max(1, stageReq);
      // Win probability per try
      const baseWin = Math.max(0.06, Math.min(0.97, 1 / (1 + Math.exp(-(ratio - 0.92) * 5.2))));

      let cleared = false;
      let tries = 0;
      const maxTolerance = skillMul < 0.85 ? 2 : skillMul < 1.1 ? 3 : 5;

      while (tries < maxTolerance) {
        tries++;
        const pityBoost = (tries - 1) * (cfg.pityRescue / 100) * 0.28;
        if (rand() < Math.min(0.98, baseWin + pityBoost)) {
          cleared = true;
          break;
        }
      }
      attemptSum[s] += tries;
      if (cleared) {
        clearCounts[s]++;
        rage = Math.max(0, rage - 0.3);
      } else {
        rage += 1;
        // Churn decision after failing all tolerance tries on a single stage
        if (rage >= 1) break;
      }
    }
  }

  let deadZoneStage: number | null = null;
  let deadZoneDrop = 0;

  const stages: StageSimStat[] = enterCounts.map((ent, idx) => {
    const clr = clearCounts[idx];
    const stepDrop = ent > 0 ? ((ent - clr) / ent) * 100 : 0;
    if (stepDrop > deadZoneDrop) {
      deadZoneDrop = stepDrop;
      deadZoneStage = idx + 1;
    }
    return {
      stage: idx + 1,
      clearRate: Number(((clr / totalRuns) * 100).toFixed(1)),
      stepDropRate: Number(stepDrop.toFixed(1)),
      avgAttempts: ent > 0 ? Number((attemptSum[idx] / ent).toFixed(2)) : 0
    };
  });

  // Retention proxy: fraction surviving through stage 4
  const day1RetentionProxy = stages[3]?.clearRate ?? 0;

  return {
    stages,
    day1RetentionProxy,
    deadZoneStage: deadZoneDrop > 22 ? deadZoneStage : null,
    deadZoneDrop: Number(deadZoneDrop.toFixed(1))
  };
}
