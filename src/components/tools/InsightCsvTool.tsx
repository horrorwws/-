import React, { useMemo, useState } from 'react';
import { SAMPLE_CSV_DATASETS } from '../../data/aiProductsData';
import { analyzeCommentCorpus, parseTabularText } from '../../utils/statEngine';

interface Props {
  onToast: (msg: string) => void;
}

export const InsightCsvTool: React.FC<Props> = ({ onToast }) => {
  const [rawText, setRawText] = useState(SAMPLE_CSV_DATASETS.marathon.csv);
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'pos' | 'neu' | 'neg'>('all');

  const parsed = useMemo(() => parseTabularText(rawText), [rawText]);

  const corpus = useMemo(() => {
    const colIdx = parsed.textColIndex >= 0 ? parsed.textColIndex : 0;
    const texts = parsed.rows.map((r) => r[colIdx] || '').filter(Boolean);
    return analyzeCommentCorpus(texts);
  }, [parsed]);

  const filteredComments = useMemo(() => {
    return corpus.annotated.filter((item) => {
      if (sentimentFilter !== 'all' && item.sentiment !== sentimentFilter) return false;
      if (selectedKeyword && !item.text.toLowerCase().includes(selectedKeyword.toLowerCase())) return false;
      return true;
    });
  }, [corpus, selectedKeyword, sentimentFilter]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      setRawText(txt);
      setSelectedKeyword(null);
      setSentimentFilter('all');
      onToast(`已加载文件「${file.name}」，完成结构解析与文本洞察`);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob(['\uFEFF' + content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`已导出 ${filename}`);
  };

  const exportMarkdownReport = () => {
    const topPain = corpus.topicStats.map((t) => `- ${t.topic}：命中 ${t.count} 条（其中负向抱怨 ${t.negCount} 条）`).join('\n');
    const corrLines = parsed.correlations.slice(0, 4).map((c) => `- ${c.a} × ${c.b}：Pearson r = ${c.r}`).join('\n') || '- 无足够成对数值列';
    const md = `# InsightCSV 用户洞察与数据复盘简报
- 样本总量：${corpus.total} 条
- 情绪分布：正向 ${corpus.positive} ｜ 中立 ${corpus.neutral} ｜ 负向 ${corpus.negative}
- 高频关键词：${corpus.topKeywords.slice(0, 8).map((k) => `${k.term}(${k.count})`).join('、')}

## 主题归因分布
${topPain}

## 数值特征相关性 (Pearson r)
${corrLines}

## 重点负向反馈原声摘录
${corpus.annotated.filter((a) => a.sentiment === 'neg').slice(0, 5).map((a) => `> ${a.text}`).join('\n') || '> 当前样本暂无高风险负向反馈'}`;
    downloadFile('insight-report.md', md, 'text/markdown;charset=utf-8');
  };

  const exportAnnotatedCsv = () => {
    const header = '情感倾向,情感分值,命中主题,原文\n';
    const body = corpus.annotated
      .map((a) => `${a.sentiment},${a.score},"${a.matchedTopics.join('|')}","${a.text.replace(/"/g, '""')}"`)
      .join('\n');
    downloadFile('insight-annotated.csv', header + body, 'text/csv;charset=utf-8');
  };

  return (
    <div className="pw-grid">
      <div className="pw-col">
        <div className="pw-block-title mono">01 // 数据源输入（支持直接上传真实 .csv / .txt 或粘贴）</div>

        <div className="pw-pill-row">
          <label className="btn-editorial-ghost" style={{ cursor: 'pointer' }}>
            上传本地 CSV / TXT ↑
            <input type="file" accept=".csv,.tsv,.txt" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
          <button
            type="button"
            className="pw-chip"
            onClick={() => {
              setRawText(SAMPLE_CSV_DATASETS.marathon.csv);
              setSelectedKeyword(null);
              onToast('已切换至马拉松 3,559 样本代表性语料');
            }}
          >
            示例：马拉松问卷反馈
          </button>
          <button
            type="button"
            className="pw-chip"
            onClick={() => {
              setRawText(SAMPLE_CSV_DATASETS.xiaomi.csv);
              setSelectedKeyword(null);
              onToast('已切换至小米商业化表盘用户评价');
            }}
          >
            示例：小米表盘留存样本
          </button>
        </div>

        <textarea
          className="pw-textarea mono"
          rows={9}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="粘贴 CSV 表格（含表头）或每行一条用户评论..."
          aria-label="CSV 或用户反馈文本输入区"
        />

        {parsed.numericCols.length > 0 && (
          <div className="pw-detail-box">
            <h5>自动识别数值列统计（{parsed.rows.length} 行记录）</h5>
            <div className="pw-mini-table-wrap">
              <table className="pw-mini-table mono">
                <thead>
                  <tr><th>列名</th><th>均值</th><th>中位</th><th>标准差</th><th>区间</th></tr>
                </thead>
                <tbody>
                  {parsed.numericCols.map((c) => (
                    <tr key={c.col}>
                      <td>{c.col}</td>
                      <td>{c.mean}</td>
                      <td>{c.median}</td>
                      <td>{c.std}</td>
                      <td>{c.min}–{c.max}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {parsed.correlations.length > 0 && (
              <div className="pw-corr-strip mono">
                {parsed.correlations.slice(0, 3).map((cr) => (
                  <span key={`${cr.a}-${cr.b}`} className={Math.abs(cr.r) >= 0.5 ? 'strong' : ''}>
                    corr({cr.a}, {cr.b}) = {cr.r}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pw-col">
        <div className="pw-block-title mono">02 // NLP 情绪分布、痛点归因与原声穿透</div>

        <div className="pw-kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          <button type="button" className={`pw-kpi-card pw-kpi-btn ${sentimentFilter === 'all' ? 'active' : ''}`} onClick={() => setSentimentFilter('all')}>
            <span className="mono">解析总量</span>
            <strong>{corpus.total}</strong>
          </button>
          <button type="button" className={`pw-kpi-card pw-kpi-btn ${sentimentFilter === 'pos' ? 'active' : ''}`} onClick={() => setSentimentFilter('pos')}>
            <span className="mono">正向口碑</span>
            <strong style={{ color: '#34d399' }}>{corpus.positive}</strong>
          </button>
          <button type="button" className={`pw-kpi-card pw-kpi-btn ${sentimentFilter === 'neu' ? 'active' : ''}`} onClick={() => setSentimentFilter('neu')}>
            <span className="mono">中性/陈述</span>
            <strong>{corpus.neutral}</strong>
          </button>
          <button type="button" className={`pw-kpi-card pw-kpi-btn ${sentimentFilter === 'neg' ? 'active' : ''}`} onClick={() => setSentimentFilter('neg')}>
            <span className="mono">负向预警</span>
            <strong style={{ color: '#f87171' }}>{corpus.negative}</strong>
          </button>
        </div>

        <div className="pw-bars-box">
          {corpus.topicStats.map((tp) => (
            <div key={tp.topic} className="pw-bar-row" style={{ gridTemplateColumns: '128px 1fr 78px' }}>
              <span>{tp.topic}</span>
              <div className="pw-bar-track">
                <div className="pw-bar-fill" style={{ width: `${corpus.total ? Math.min(100, (tp.count / corpus.total) * 100) : 0}%` }} />
              </div>
              <span className="mono" style={{ fontSize: 11 }}>{tp.count}条 / {tp.negCount}负</span>
            </div>
          ))}
        </div>

        <div className="pw-detail-box">
          <h5>高频关键词提取（点击任意词过滤对应原评论）</h5>
          <div className="pw-pill-row">
            {selectedKeyword && (
              <button type="button" className="pw-chip active" onClick={() => setSelectedKeyword(null)}>
                清除筛选：{selectedKeyword} ×
              </button>
            )}
            {corpus.topKeywords.map((kw) => (
              <button
                key={kw.term}
                type="button"
                className={`pw-chip ${selectedKeyword === kw.term ? 'active' : ''}`}
                onClick={() => setSelectedKeyword((prev) => (prev === kw.term ? null : kw.term))}
              >
                {kw.term} ({kw.count})
              </button>
            ))}
          </div>
        </div>

        <div className="pw-detail-box" style={{ maxHeight: 190, overflowY: 'auto' }}>
          <h5>原声逐条校验 ({filteredComments.length} 条)</h5>
          <div className="pw-comment-stream">
            {filteredComments.slice(0, 15).map((c, idx) => (
              <div key={idx} className={`pw-comment-item st-${c.sentiment}`}>
                <span className="mono pw-sent-tag">{c.sentiment === 'pos' ? 'POS' : c.sentiment === 'neg' ? 'NEG' : 'NEU'}</span>
                <span>{c.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pw-pill-row">
          <button type="button" className="btn-editorial" onClick={exportMarkdownReport}>导出 Markdown 分析简报 ↓</button>
          <button type="button" className="btn-editorial-ghost" onClick={exportAnnotatedCsv}>下载打标后 CSV ↓</button>
        </div>
      </div>
    </div>
  );
};
