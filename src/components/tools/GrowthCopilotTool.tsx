import React, { useMemo, useState } from 'react';
import { runTwoProportionZTest } from '../../utils/statEngine';

interface Props {
  onToast: (msg: string) => void;
}

const FUNNEL_PRESETS = {
  xhs: {
    label: '小红书圈层共创招募（8轮复盘案例）',
    steps: [
      { name: '话题页曝光 UV', uv: 100000 },
      { name: '点击活动卡片 UV', uv: 18500 },
      { name: '浏览报名规则 UV', uv: 7400 },
      { name: '成功成团/发布 UV', uv: 2368 }, // ~32% baseline
      { name: '次周二次复发 UV', uv: 1120 }
    ]
  },
  xiaomi: {
    label: '小米浏览器表盘商业化承接（+17%营收案例）',
    steps: [
      { name: '资源位曝光 UV', uv: 240000 },
      { name: '点击进入表盘馆', uv: 31200 },
      { name: '预览安装尝试 UV', uv: 14600 },
      { name: '付费/解锁转化 UV', uv: 2920 },
      { name: '7日继续使用 UV', uv: 2150 }
    ]
  }
} as const;

export const GrowthCopilotTool: React.FC<Props> = ({ onToast }) => {
  const [steps, setSteps] = useState<{ name: string; uv: number }[]>(
    FUNNEL_PRESETS.xhs.steps.map((s) => ({ ...s }))
  );

  // Real Two-Proportion A/B Z-Test Inputs
  const [nA, setNA] = useState(5000);
  const [cA, setCA] = useState(1600); // 32.0%
  const [nB, setNB] = useState(5000);
  const [cB, setCB] = useState(1825); // 36.5%

  // Dynamic SQL Generator Inputs
  const [tableName, setTableName] = useState('dwd_community_event_di');
  const [expKey, setExpKey] = useState('ab_cocreate_tpl_v2');
  const [convEvent, setConvEvent] = useState('submit_work');

  const funnelStats = useMemo(() => {
    const computed = steps.map((s, idx) => {
      const prevUv = idx === 0 ? s.uv : Math.max(1, steps[idx - 1].uv);
      const stepRate = idx === 0 ? 100 : Math.min(100, (s.uv / prevUv) * 100);
      const overallRate = steps[0].uv > 0 ? (s.uv / steps[0].uv) * 100 : 0;
      return {
        ...s,
        stepRate: Number(stepRate.toFixed(1)),
        overallRate: Number(overallRate.toFixed(2))
      };
    });

    // Sensitivity analysis: adding +5 percentage points to step `i` -> how many extra end-users?
    const endUv = steps[steps.length - 1].uv;
    let bestTarget = { stepName: '', deltaEndUv: 0, baseRate: 0 };
    for (let i = 1; i < steps.length; i++) {
      const curRate = steps[i].uv / Math.max(1, steps[i - 1].uv);
      const liftedRate = Math.min(1, curRate + 0.05);
      const mul = curRate > 0 ? liftedRate / curRate : 1;
      const gain = Math.round(endUv * (mul - 1));
      if (gain > bestTarget.deltaEndUv) {
        bestTarget = { stepName: steps[i].name, deltaEndUv: gain, baseRate: Number((curRate * 100).toFixed(1)) };
      }
    }

    return { computed, bestTarget };
  }, [steps]);

  const ab = useMemo(() => runTwoProportionZTest(nA, cA, nB, cB), [nA, cA, nB, cB]);

  const sqlCode = useMemo(() => {
    return `-- 自动生成：A/B 实验漏斗转化与 7 日留存校验 SQL (Hive / SparkSQL / ClickHouse 通用)
WITH exp_exposure AS (
  SELECT
    user_id,
    ab_group AS variant,
    MIN(event_date) AS first_exp_date
  FROM ${tableName || 'dwd_event_di'}
  WHERE exp_key = '${expKey || 'exp_v1'}'
    AND event_name = 'exposure'
  GROUP BY user_id, ab_group
),
conv_metrics AS (
  SELECT
    e.variant,
    COUNT(DISTINCT e.user_id) AS exposed_uv,
    COUNT(DISTINCT CASE WHEN a.event_name = '${convEvent || 'convert'}' THEN a.user_id END) AS converted_uv,
    COUNT(DISTINCT CASE WHEN DATEDIFF(a.event_date, e.first_exp_date) = 7 THEN a.user_id END) AS d7_retained_uv
  FROM exp_exposure e
  LEFT JOIN ${tableName || 'dwd_event_di'} a
    ON e.user_id = a.user_id
   AND a.event_date BETWEEN e.first_exp_date AND DATE_ADD(e.first_exp_date, 7)
  GROUP BY e.variant
)
SELECT
  variant,
  exposed_uv,
  converted_uv,
  ROUND(converted_uv * 100.0 / NULLIF(exposed_uv, 0), 2) AS conv_rate_pct,
  ROUND(d7_retained_uv * 100.0 / NULLIF(exposed_uv, 0), 2) AS d7_ret_pct
FROM conv_metrics
ORDER BY variant;`;
  }, [tableName, expKey, convEvent]);

  const updateStepUv = (idx: number, val: number) => {
    setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, uv: Math.max(0, val) } : s)));
  };

  return (
    <div className="pw-grid">
      <div className="pw-col">
        <div className="pw-block-title mono">01 // 活动漏斗灵敏度归因（自动定位 ROI 最高优化环节）</div>

        <div className="pw-pill-row">
          <button type="button" className="pw-chip" onClick={() => { setSteps(FUNNEL_PRESETS.xhs.steps.map((s) => ({ ...s }))); onToast('已载入小红书成团招募漏斗'); }}>
            预设：小红书共创漏斗
          </button>
          <button type="button" className="pw-chip" onClick={() => { setSteps(FUNNEL_PRESETS.xiaomi.steps.map((s) => ({ ...s }))); onToast('已载入小米表盘商业化漏斗'); }}>
            预设：小米表盘转化漏斗
          </button>
        </div>

        <div className="gc-funnel-list">
          {funnelStats.computed.map((st, idx) => (
            <div key={st.name} className="gc-funnel-row">
              <div className="gc-funnel-top">
                <span>{st.name}</span>
                <div className="gc-funnel-nums">
                  <input
                    type="number"
                    className="gc-num-input mono"
                    value={st.uv}
                    onChange={(e) => updateStepUv(idx, Number(e.target.value))}
                    aria-label={st.name}
                  />
                  <span className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
                    {idx === 0 ? '100%' : `步转化 ${st.stepRate}%`}
                  </span>
                </div>
              </div>
              <div className="pw-bar-track">
                <div className="pw-bar-fill" style={{ width: `${Math.min(100, Math.max(3, st.overallRate))}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="pw-alert-box ok">
          <strong>敏感度弹性最高靶点：</strong>「{funnelStats.bestTarget.stepName}」（当前转化 {funnelStats.bestTarget.baseRate}%）。
          若仅将该环节转化拉高 <strong>+5 个百分点</strong>，最终环节预计净增 <strong>+{funnelStats.bestTarget.deltaEndUv}</strong> 名有效留存用户！
        </div>

        <div className="pw-block-title mono" style={{ marginTop: 6 }}>02 // 自动生成取数 SQL（直接拷贝运行）</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          <input type="text" className="pw-text-input mono" value={tableName} onChange={(e) => setTableName(e.target.value)} placeholder="表名" aria-label="SQL 表名" />
          <input type="text" className="pw-text-input mono" value={expKey} onChange={(e) => setExpKey(e.target.value)} placeholder="实验 Key" aria-label="实验 Key" />
          <input type="text" className="pw-text-input mono" value={convEvent} onChange={(e) => setConvEvent(e.target.value)} placeholder="转化事件名" aria-label="转化事件名" />
        </div>
        <pre className="gc-sql-pre mono">{sqlCode}</pre>
        <button
          type="button"
          className="btn-editorial-ghost"
          onClick={async () => {
            try { await navigator.clipboard.writeText(sqlCode); } catch {}
            onToast('已复制生产级 A/B 检验 SQL');
          }}
        >
          复制 SQL 语句 ↗
        </button>
      </div>

      <div className="pw-col">
        <div className="pw-block-title mono">03 // 双样本比例 Z 检验（A/B Test 显著性决策器）</div>

        <div className="pw-select-grid">
          <div className="pw-detail-box">
            <h5>对照组 Control (A)</h5>
            <label className="pw-label">实验样本 UV</label>
            <input type="number" className="pw-text-input mono" value={nA} onChange={(e) => setNA(Number(e.target.value))} />
            <label className="pw-label" style={{ marginTop: 6 }}>转化人数</label>
            <input type="number" className="pw-text-input mono" value={cA} onChange={(e) => setCA(Number(e.target.value))} />
          </div>

          <div className="pw-detail-box">
            <h5>实验组 Treatment (B)</h5>
            <label className="pw-label">实验样本 UV</label>
            <input type="number" className="pw-text-input mono" value={nB} onChange={(e) => setNB(Number(e.target.value))} />
            <label className="pw-label" style={{ marginTop: 6 }}>转化人数</label>
            <input type="number" className="pw-text-input mono" value={cB} onChange={(e) => setCB(Number(e.target.value))} />
          </div>
        </div>

        <div className="pw-kpi-grid">
          <div className="pw-kpi-card">
            <span className="mono">A 组 vs B 组转化率</span>
            <strong>{ab.rateA.toFixed(2)}% → {ab.rateB.toFixed(2)}%</strong>
            <small>绝对差值 {ab.absDiff >= 0 ? '+' : ''}{ab.absDiff.toFixed(2)}pp ｜ 相对 Lift {ab.relLift >= 0 ? '+' : ''}{ab.relLift.toFixed(1)}%</small>
          </div>
          <div className="pw-kpi-card">
            <span className="mono">Z 统计量 &amp; 双尾 p-value</span>
            <strong style={{ color: ab.significant95 ? '#34d399' : '#fbbf24' }}>p = {ab.pValue}</strong>
            <small>Z = {ab.zScore} · {ab.significant99 ? '99% 极显著' : ab.significant95 ? '95% 显著' : '未达显著阈值 (<0.05)'}</small>
          </div>
          <div className="pw-kpi-card">
            <span className="mono">95% 差异置信区间 (CI)</span>
            <strong>[{ab.ciLow}%, {ab.ciHigh}%]</strong>
            <small>{ab.ciLow > 0 || ab.ciHigh < 0 ? '区间不含 0，正向差稳定' : '区间跨过 0，存在波动风险'}</small>
          </div>
          <div className="pw-kpi-card">
            <span className="mono">建议单组最小样本 (80%功效)</span>
            <strong>{ab.recSamplePerGroup.toLocaleString()}</strong>
            <small>{Math.min(nA, nB) >= ab.recSamplePerGroup ? '当前样本量充足 ✓' : `尚缺 ${ab.recSamplePerGroup - Math.min(nA, nB)} UV`}</small>
          </div>
        </div>

        <div className={`pw-alert-box ${ab.significant95 ? 'ok' : 'warn'}`}>
          <strong>上线决策结论：</strong>
          {ab.significant95
            ? ab.absDiff > 0
              ? `实验组 B 相比 A 提升 ${ab.relLift.toFixed(1)}%（p = ${ab.pValue} < 0.05），统计检验显著通过，建议按灰度放量至全量发布！`
              : `实验组 B 转化显著低于对照组（p = ${ab.pValue} < 0.05），存在负向体验损伤，建议立即下线实验回滚。`
            : `当前 p = ${ab.pValue} ≥ 0.05，差异可能源于随机抽样波动，暂不建议直接全量推全；建议继续积累样本至每组 ${ab.recSamplePerGroup.toLocaleString()} UV。`}
        </div>
      </div>
    </div>
  );
};
