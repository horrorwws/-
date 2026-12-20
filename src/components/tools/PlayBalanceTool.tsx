import React, { useMemo, useState } from 'react';
import { simulateMonteCarloStages } from '../../utils/statEngine';

interface Props {
  onToast: (msg: string) => void;
}

const WORD_TIERS = {
  easy: ['BOOST', 'QUEST', 'SCORE', 'PIXEL', 'STAGE'],
  mid: ['GUILD', 'CHARM', 'RIVAL', 'CRISP', 'BLAZE'],
  hard: ['GLYPH', 'KAYAK', 'NYMPH', 'VIXEN', 'JAZZY']
};

function evaluateGuess(guess: string, answer: string): ('hit' | 'near' | 'miss')[] {
  const res: ('hit' | 'near' | 'miss')[] = ['miss', 'miss', 'miss', 'miss', 'miss'];
  const used = new Array(5).fill(false);
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      res[i] = 'hit';
      used[i] = true;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'hit') continue;
    for (let j = 0; j < 5; j++) {
      if (!used[j] && guess[i] === answer[j]) {
        res[i] = 'near';
        used[j] = true;
        break;
      }
    }
  }
  return res;
}

export const PlayBalanceTool: React.FC<Props> = ({ onToast }) => {
  const [baseDifficulty, setBaseDifficulty] = useState(4.2);
  const [scaleExponent, setScaleExponent] = useState(1.13);
  const [playerPower, setPlayerPower] = useState(82);
  const [pityRescue, setPityRescue] = useState(40);
  const [casualRatio, setCasualRatio] = useState(0.5);

  // Live Playable 5-letter Puzzle Stage State
  const tier = baseDifficulty <= 3.8 ? 'easy' : baseDifficulty <= 6.8 ? 'mid' : 'hard';
  const [wordIdx, setWordIdx] = useState(0);
  const targetWord = WORD_TIERS[tier][wordIdx % WORD_TIERS[tier].length];
  const [guesses, setGuesses] = useState<string[]>([]);
  const [draftGuess, setDraftGuess] = useState('');
  const maxTries = pityRescue >= 60 ? 6 : pityRescue >= 25 ? 5 : 4;

  const won = guesses.includes(targetWord);
  const lost = !won && guesses.length >= maxTries;

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (won || lost) return;
    const g = draftGuess.trim().toUpperCase();
    if (!/^[A-Z]{5}$/.test(g)) {
      onToast('请输入 5 个英文字母进行试玩（例：QUEST / SCORE）');
      return;
    }
    setGuesses((prev) => [...prev, g]);
    setDraftGuess('');
  };

  const resetPlayable = (nextWord = false) => {
    setGuesses([]);
    setDraftGuess('');
    if (nextWord) setWordIdx((i) => i + 1);
  };

  // Real 5,000-Player Monte Carlo Simulation
  const sim = useMemo(
    () =>
      simulateMonteCarloStages(
        {
          baseDifficulty,
          scaleExponent,
          playerPower,
          pityRescue,
          casualRatio
        },
        5000
      ),
    [baseDifficulty, scaleExponent, playerPower, pityRescue, casualRatio]
  );

  const exportConfigJson = () => {
    const payload = JSON.stringify(
      {
        generator: 'PlayBalance MonteCarlo v1',
        runsPerSim: 5000,
        parameters: { baseDifficulty, scaleExponent, playerPower, pityRescue, casualRatio },
        summary: {
          day1RetentionStage4Pct: sim.day1RetentionProxy,
          deadZoneAlertStage: sim.deadZoneStage,
          deadZoneDropPct: sim.deadZoneDrop
        },
        stageTelemetry: sim.stages
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'level-balance-5k.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast('已导出 5,000 人压测关卡配置 JSON');
  };

  const w = 440, h = 178, padX = 30, padY = 22;
  const stepX = (w - padX * 2) / 9;
  const clearPts = sim.stages.map((s, i) => `${(padX + i * stepX).toFixed(1)},${(h - padY - (s.clearRate / 100) * (h - padY * 2)).toFixed(1)}`);
  const dropPts = sim.stages.map((s, i) => `${(padX + i * stepX).toFixed(1)},${(h - padY - (s.stepDropRate / 100) * (h - padY * 2)).toFixed(1)}`);

  return (
    <div className="pw-grid">
      <div className="pw-col">
        <div className="pw-block-title mono">01 // 策划可试玩验证局（难度随右侧参数实时切换词库与容错步数）</div>

        <div className="pw-detail-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="mono" style={{ fontSize: 11.5, color: 'var(--accent)' }}>
              当前词库等级：{tier.toUpperCase()} ｜ 容错上限：{maxTries} 步
            </span>
            <button type="button" className="pw-chip" onClick={() => resetPlayable(true)}>换一题 ↻</button>
          </div>

          <div className="pb-board">
            {Array.from({ length: maxTries }).map((_, rowIdx) => {
              const word = guesses[rowIdx] || '';
              const evals = word ? evaluateGuess(word, targetWord) : null;
              return (
                <div key={rowIdx} className="pb-row">
                  {Array.from({ length: 5 }).map((__, colIdx) => (
                    <div key={colIdx} className={`pb-cell ${evals ? evals[colIdx] : ''}`}>
                      {word[colIdx] || ''}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <form onSubmit={submitGuess} className="pb-guess-form">
            <input
              type="text"
              maxLength={5}
              value={draftGuess}
              onChange={(e) => setDraftGuess(e.target.value.toUpperCase())}
              placeholder={won ? '已通关！点换一题' : lost ? `答案: ${targetWord}` : '输入5字母试玩 (如 SCORE)'}
              disabled={won || lost}
            />
            <button type="submit" className="btn-editorial" disabled={won || lost}>提交验证</button>
          </form>

          {(won || lost) && (
            <div style={{ marginTop: 8, fontSize: 12, color: won ? '#34d399' : '#fca5a5' }}>
              {won ? `测试通过！在第 ${guesses.length} 步命中「${targetWord}」。` : `本局劝退！正确答案是「${targetWord}」，说明当前容错步数/词频门槛过严。`}
            </div>
          )}
        </div>

        <div className="pw-block-title mono">02 // 数值曲率与分层玩家比例</div>
        <div className="pw-slider-row">
          <label>基础关卡门槛 Base Difficulty <strong className="mono">{baseDifficulty.toFixed(1)}</strong></label>
          <input type="range" min={1.5} max={9.5} step={0.1} value={baseDifficulty} onChange={(e) => { setBaseDifficulty(Number(e.target.value)); resetPlayable(false); }} />
        </div>
        <div className="pw-slider-row">
          <label>关间难度膨胀指数 Scale / Stage <strong className="mono">×{scaleExponent.toFixed(2)}</strong></label>
          <input type="range" min={1.04} max={1.28} step={0.01} value={scaleExponent} onChange={(e) => setScaleExponent(Number(e.target.value))} />
        </div>
        <div className="pw-slider-row">
          <label>玩家养成数值 & 保底提示 <strong className="mono">战力 {playerPower} / 保底 {pityRescue}%</strong></label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input type="range" min={55} max={140} value={playerPower} onChange={(e) => setPlayerPower(Number(e.target.value))} aria-label="玩家战力" />
            <input type="range" min={0} max={90} value={pityRescue} onChange={(e) => setPityRescue(Number(e.target.value))} aria-label="保底强度" />
          </div>
        </div>
        <div className="pw-slider-row">
          <label>大盘休闲新手玩家占比 <strong className="mono">{Math.round(casualRatio * 100)}%</strong></label>
          <input type="range" min={0.15} max={0.8} step={0.05} value={casualRatio} onChange={(e) => setCasualRatio(Number(e.target.value))} />
        </div>
      </div>

      <div className="pw-col">
        <div className="pw-block-title mono">03 // 5,000 人真实蒙特卡洛通关与卡关死区探测</div>

        <div className="pw-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="pw-kpi-card">
            <span className="mono">第4关核心留存率</span>
            <strong>{sim.day1RetentionProxy}%</strong>
            <small>5,000 名分层玩家实测</small>
          </div>
          <div className="pw-kpi-card">
            <span className="mono">第10关最终通关率</span>
            <strong>{sim.stages[9]?.clearRate ?? 0}%</strong>
            <small>长线内容消耗比</small>
          </div>
          <div className="pw-kpi-card">
            <span className="mono">最大单关折损率</span>
            <strong style={{ color: sim.deadZoneStage ? '#f87171' : 'var(--accent)' }}>{sim.deadZoneDrop}%</strong>
            <small>{sim.deadZoneStage ? `死区定位：Stage ${sim.deadZoneStage}` : '无断崖卡关死区'}</small>
          </div>
        </div>

        <div className="pw-detail-box">
          <h5>1–10 关通关留存率（实线） vs 单关折损率（虚线）</h5>
          <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="178" aria-label="5000人蒙特卡洛关卡留存图">
            {[25, 50, 75].map((g) => (
              <line key={g} x1={padX} y1={h - padY - (g / 100) * (h - padY * 2)} x2={w - padX} y2={h - padY - (g / 100) * (h - padY * 2)} stroke="currentColor" strokeOpacity="0.14" strokeDasharray="4 4" />
            ))}
            <polyline points={dropPts.join(' ')} fill="none" stroke="#f87171" strokeWidth="1.6" strokeDasharray="4 3" />
            <polyline points={clearPts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.4" />
            {sim.stages.map((s, i) => {
              const [cx, cy] = clearPts[i].split(',');
              return (
                <g key={s.stage}>
                  <circle cx={cx} cy={cy} r="3" fill="var(--accent)" />
                  <text x={cx} y={h - 5} textAnchor="middle" fill="currentColor" opacity="0.72" fontSize="9.5" fontFamily="JetBrains Mono, monospace">G{s.stage}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className={`pw-alert-box ${sim.deadZoneStage ? 'warn' : 'ok'}`}>
          <strong>数值策划压测诊断：</strong>
          {sim.deadZoneStage
            ? `在 Stage ${sim.deadZoneStage} 出现「卡关死区」，单关劝退折损达 ${sim.deadZoneDrop}%。建议将增长指数下调 0.03 或在此关前增加保底提示投放。`
            : `全 10 关数值曲线平滑，第 4 关留存 ${sim.day1RetentionProxy}%，适合当前休闲占比（${Math.round(casualRatio * 100)}%）大盘上线。`}
        </div>

        <button type="button" className="btn-editorial" onClick={exportConfigJson}>
          导出 5,000 次蒙特卡洛关卡数值表 JSON ↓
        </button>
      </div>
    </div>
  );
};
