import type { FunnelNode, StepAdvice, ClientConditions, RecommendationResult } from "@/types/funnel";
import { STEP_COLORS, GENRE_LABELS, PRICE_RANGE_LABELS, TRAFFIC_SOURCE_LABELS, TRUST_LEVEL_LABELS } from "@/data/funnel-patterns";

/**
 * PDF HTMLテンプレート生成
 * プロフェッショナルなセールスファネル設計レポート
 */
export function generatePdfHtml(params: {
  clientName: string;
  date: string;
  conditions: ClientConditions;
  recommendation: RecommendationResult;
  nodes: FunnelNode[];
  advices: Record<string, StepAdvice>;
}): string {
  const { clientName, date, conditions, recommendation, nodes, advices } = params;

  // ステップHTML生成
  const stepsHtml = nodes
    .map((node, index) => {
      const advice = advices[node.id];
      const color = STEP_COLORS[node.type] || "#999";
      const stepChecks = advice?.checklist || [];
      const stepCompleted = stepChecks.filter((c) => c.checked).length;
      const stepRate = stepChecks.length > 0 ? Math.round((stepCompleted / stepChecks.length) * 100) : 0;

      // KPIターゲット（パターンのステップテンプレートから）
      const templateStep = recommendation.pattern.steps.find(
        (s) => s.category === node.type && s.name === node.label
      ) || recommendation.pattern.steps.find(
        (s) => s.category === node.type
      );

      return `
        <div class="step-card">
          <div class="step-header" style="border-left: 4px solid ${color}">
            <div class="step-header-top">
              <div class="step-number" style="background: ${color}">
                ${index + 1}
              </div>
              <div class="step-meta">
                <span class="step-category" style="color: ${color}">${node.type}</span>
                <h3 class="step-title">${node.label}</h3>
              </div>
              ${stepChecks.length > 0 ? `
                <div class="step-badge" style="background: ${stepRate >= 80 ? '#e8f5e9' : stepRate >= 50 ? '#fff8e1' : '#fbe9e7'}; color: ${stepRate >= 80 ? '#2e7d32' : stepRate >= 50 ? '#f57f17' : '#c62828'}">
                  ${stepRate}%
                </div>
              ` : ''}
            </div>
            <p class="step-description">${node.description}</p>
            ${node.comment ? `
              <div class="step-comment">
                <span class="step-comment-icon">&#128221;</span>
                ${escapeHtml(node.comment)}
              </div>
            ` : ''}
          </div>

          <div class="step-body">
            ${templateStep?.kpiTarget ? `
              <div class="kpi-box">
                <span class="kpi-label">KPIターゲット</span>
                <span class="kpi-value">${templateStep.kpiTarget}</span>
              </div>
            ` : ''}

            ${templateStep?.recommendedDuration ? `
              <div class="kpi-box">
                <span class="kpi-label">推奨期間</span>
                <span class="kpi-value">${templateStep.recommendedDuration}</span>
              </div>
            ` : ''}

            ${advice ? `
              <div class="advice-section">
                <div class="section-label advice-label">推奨施策</div>
                <p class="advice-text">${advice.ruleBasedAdvice}</p>
              </div>

              ${advice.aiGeneratedAdvice ? `
                <div class="advice-section">
                  <div class="section-label ai-label">AI分析</div>
                  <p class="advice-text">${advice.aiGeneratedAdvice}</p>
                </div>
              ` : ''}

              ${advice.madokaAnalysis ? `
                <div class="madoka-section">
                  <div class="section-label madoka-label">Madoka&rsquo;s Analysis</div>
                  <p class="madoka-text">${advice.madokaAnalysis}</p>
                </div>
              ` : ''}

              ${stepChecks.length > 0 ? `
                <div class="checklist-section">
                  <div class="section-label checklist-label">
                    チェックリスト
                    <span class="checklist-count">${stepCompleted}/${stepChecks.length}</span>
                  </div>
                  <div class="checklist-grid">
                    ${stepChecks.map((item) => `
                      <div class="checklist-item ${item.checked ? 'checked' : ''}">
                        <span class="check-icon">${item.checked ? '&#10003;' : '&#9744;'}</span>
                        <span class="check-label">${item.label}</span>
                        <span class="check-category">${getCategoryLabel(item.category)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              ${advice.examples && advice.examples.length > 0 ? `
                <div class="examples-section">
                  <div class="section-label examples-label">参考事例</div>
                  ${advice.examples.slice(0, 2).map((ex) => `
                    <div class="example-item">
                      <span class="example-company">${ex.companyName}</span>
                      <span class="example-genre">${ex.genre}</span>
                      <p class="example-summary">${ex.summary}</p>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            ` : ''}
          </div>
        </div>
      `;
    })
    .join("");

  // ファネルフロー図（漏斗型）
  const totalSteps = nodes.length;
  const flowHtml = nodes.map((node, i) => {
    const color = STEP_COLORS[node.type] || "#999";
    // 上が広く、下が狭い漏斗型の幅計算（100%→40%）
    const widthPercent = Math.round(100 - (i / Math.max(totalSteps - 1, 1)) * 60);
    return `
      <div class="funnel-step" style="width: ${widthPercent}%">
        <div class="funnel-bar" style="background: ${color}">
          <span class="funnel-num">${i + 1}</span>
          <span class="funnel-cat">${node.type}</span>
          <span class="funnel-name">${node.label}</span>
        </div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <title>ファネル設計レポート - ${clientName || "クライアント"}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;600;700;800&family=Poppins:wght@400;600;700;800&display=swap');

    :root {
      --accent: #d97757;
      --accent-light: #e8956f;
      --primary: #141413;
      --secondary: #faf8f5;
      --muted: #8a8578;
      --subtle: #ede9e1;
      --border: #ddd8ce;
      --white: #ffffff;
      --green: #6b9b76;
      --blue: #4a90d9;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Noto Sans JP', -apple-system, sans-serif;
      color: var(--primary);
      background: var(--white);
      line-height: 1.8;
      font-size: 13px;
      -webkit-font-smoothing: antialiased;
    }

    /* ========== 表紙 ========== */
    .cover {
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 80px 60px;
      text-align: center;
      background: linear-gradient(180deg, var(--white) 0%, var(--secondary) 100%);
      position: relative;
    }

    .cover::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: linear-gradient(90deg, var(--accent), var(--accent-light));
    }

    .cover-logo {
      font-family: 'Poppins', sans-serif;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 48px;
    }

    .cover h1 {
      font-family: 'Poppins', sans-serif;
      font-size: 42px;
      font-weight: 800;
      line-height: 1.2;
      color: var(--primary);
      margin-bottom: 8px;
      letter-spacing: -0.5px;
    }

    .cover .subtitle {
      font-size: 16px;
      font-weight: 400;
      color: var(--muted);
      margin-bottom: 56px;
      letter-spacing: 1px;
    }

    .cover-client {
      background: var(--white);
      border: 1px solid var(--subtle);
      border-radius: 16px;
      padding: 32px 48px;
      display: inline-block;
    }

    .cover-client .client-label {
      font-size: 11px;
      font-weight: 500;
      color: var(--muted);
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }

    .cover-client .client-name {
      font-size: 28px;
      font-weight: 700;
      color: var(--accent);
    }

    .cover-client .client-suffix {
      font-size: 16px;
      font-weight: 400;
      color: var(--muted);
      margin-left: 4px;
    }

    .cover-date {
      margin-top: 24px;
      font-size: 13px;
      color: var(--muted);
    }

    .cover-footer {
      position: absolute;
      bottom: 40px;
      font-size: 11px;
      color: var(--muted);
      letter-spacing: 1px;
    }

    /* ========== 共通ページ ========== */
    .page {
      page-break-before: always;
      padding: 80px 56px 60px;
      max-width: 800px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 28px;
      padding-bottom: 12px;
      border-bottom: 2px solid var(--primary);
    }

    .page-header-icon {
      font-size: 20px;
    }

    .page-header h2 {
      font-family: 'Poppins', sans-serif;
      font-size: 20px;
      font-weight: 700;
      color: var(--primary);
      letter-spacing: -0.3px;
    }

    .page-header .page-header-sub {
      font-size: 11px;
      color: var(--muted);
      margin-left: auto;
    }

    /* ========== サマリーテーブル ========== */
    .summary-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 28px;
    }

    .summary-table th {
      text-align: left;
      padding: 10px 16px;
      background: var(--secondary);
      font-size: 11px;
      font-weight: 600;
      color: var(--muted);
      border-bottom: 1px solid var(--subtle);
      width: 140px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    .summary-table td {
      padding: 10px 16px;
      font-size: 13px;
      font-weight: 500;
      border-bottom: 1px solid var(--subtle);
      color: var(--primary);
    }

    /* ========== 推薦ボックス ========== */
    .recommendation-box {
      background: var(--secondary);
      border: 1px solid var(--subtle);
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
      position: relative;
      overflow: hidden;
    }

    .recommendation-box::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: var(--accent);
    }

    .rec-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .rec-name {
      font-size: 18px;
      font-weight: 700;
      color: var(--primary);
    }

    .match-badge {
      display: inline-block;
      background: var(--accent);
      color: var(--white);
      padding: 3px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .rec-desc {
      font-size: 13px;
      color: var(--muted);
      margin-bottom: 12px;
      line-height: 1.8;
    }

    .rec-stats {
      display: flex;
      gap: 24px;
    }

    .rec-stat {
      font-size: 12px;
      font-weight: 600;
      color: var(--green);
    }

    .reasons-list {
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1px solid var(--subtle);
    }

    .reasons-list .reason-item {
      font-size: 12px;
      color: var(--primary);
      padding: 3px 0;
    }

    .reasons-list .reason-item::before {
      content: '+ ';
      color: var(--accent);
      font-weight: 700;
    }

    .warnings-list .warning-item {
      font-size: 12px;
      color: var(--muted);
      padding: 2px 0;
    }

    .warnings-list .warning-item::before {
      content: '! ';
      color: #e6a817;
      font-weight: 700;
    }

    /* ========== ファネルフロー（漏斗型） ========== */
    .flow-container {
      page-break-inside: avoid;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 0;
      gap: 6px;
    }

    .funnel-step {
      transition: width 0.3s;
    }

    .funnel-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 20px;
      border-radius: 8px;
      color: var(--white);
    }

    .funnel-num {
      font-family: 'Poppins', sans-serif;
      font-size: 16px;
      font-weight: 800;
      opacity: 0.7;
      flex-shrink: 0;
      width: 24px;
      text-align: center;
    }

    .funnel-cat {
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
      width: 64px;
    }

    .funnel-name {
      font-size: 15px;
      font-weight: 600;
    }

    /* ========== ステップカード ========== */
    .step-card {
      margin-bottom: 28px;
      page-break-inside: avoid;
      border: 1px solid var(--subtle);
      border-radius: 10px;
      overflow: hidden;
    }

    .step-header {
      padding: 14px 18px;
      background: var(--secondary);
    }

    .step-header-top {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
    }

    .step-number {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--white);
      font-family: 'Poppins', sans-serif;
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .step-meta {
      flex: 1;
    }

    .step-category {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .step-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--primary);
      margin: 2px 0 0;
    }

    .step-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 20px;
      flex-shrink: 0;
    }

    .step-description {
      font-size: 12px;
      color: var(--muted);
      margin-top: 4px;
      padding-left: 40px;
    }

    .step-comment {
      margin-top: 8px;
      margin-left: 40px;
      padding: 8px 12px;
      background: #fffbf0;
      border-left: 3px solid #e6c76a;
      border-radius: 0 6px 6px 0;
      font-size: 12px;
      line-height: 1.7;
      color: var(--primary);
    }

    .step-comment-icon {
      margin-right: 4px;
    }

    .step-body {
      padding: 16px 18px;
    }

    /* KPIボックス */
    .kpi-box {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #eef2ff;
      border-radius: 6px;
      padding: 4px 12px;
      margin-bottom: 8px;
      margin-right: 8px;
    }

    .kpi-label {
      font-size: 10px;
      font-weight: 600;
      color: var(--blue);
    }

    .kpi-value {
      font-size: 12px;
      font-weight: 700;
      color: var(--primary);
    }

    /* セクションラベル */
    .section-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .advice-label { color: #3b82f6; }
    .ai-label { color: #8b5cf6; }
    .madoka-label { color: var(--accent); }
    .checklist-label { color: var(--green); }
    .examples-label { color: var(--muted); }

    .advice-text {
      font-size: 12px;
      line-height: 1.9;
      color: var(--primary);
      margin-bottom: 14px;
      padding-left: 2px;
    }

    /* Madokaセクション */
    .madoka-section {
      background: linear-gradient(135deg, #fef3ee 0%, #fdf1ec 100%);
      border-left: 3px solid var(--accent);
      border-radius: 0 8px 8px 0;
      padding: 12px 16px;
      margin-bottom: 14px;
    }

    .madoka-text {
      font-size: 12px;
      line-height: 1.9;
      color: var(--primary);
    }

    /* チェックリスト */
    .checklist-section {
      margin-bottom: 14px;
    }

    .checklist-count {
      font-size: 10px;
      font-weight: 500;
      color: var(--muted);
      margin-left: 4px;
    }

    .checklist-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3px;
    }

    .checklist-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 0;
      font-size: 11px;
      color: var(--muted);
    }

    .checklist-item.checked {
      color: var(--primary);
    }

    .check-icon {
      font-size: 14px;
      flex-shrink: 0;
      width: 18px;
      text-align: center;
    }

    .checklist-item.checked .check-icon {
      color: var(--green);
    }

    .check-label {
      flex: 1;
    }

    .check-category {
      font-size: 9px;
      font-weight: 500;
      color: var(--muted);
      background: var(--secondary);
      padding: 1px 6px;
      border-radius: 4px;
      flex-shrink: 0;
    }

    /* 事例 */
    .examples-section {
      margin-bottom: 14px;
    }

    .example-item {
      background: var(--secondary);
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 6px;
    }

    .example-company {
      font-size: 11px;
      font-weight: 700;
      color: var(--primary);
    }

    .example-genre {
      font-size: 10px;
      color: var(--muted);
      margin-left: 8px;
    }

    .example-summary {
      font-size: 11px;
      color: var(--muted);
      margin-top: 2px;
      line-height: 1.6;
    }

    /* ========== まとめセクション ========== */
    .conclusion-box {
      background: var(--secondary);
      border: 2px solid var(--accent);
      border-radius: 12px;
      padding: 28px;
      margin-top: 24px;
    }

    .conclusion-box h3 {
      font-family: 'Poppins', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 12px;
    }

    .conclusion-box p {
      font-size: 13px;
      line-height: 2;
      color: var(--primary);
    }

    .conclusion-items {
      margin-top: 16px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .conclusion-item {
      font-size: 12px;
      padding: 8px 12px;
      background: var(--white);
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .conclusion-item .ci-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    /* ========== フッター ========== */
    .page-footer {
      text-align: center;
      padding: 32px 0 16px;
      font-size: 10px;
      color: var(--muted);
      border-top: 1px solid var(--subtle);
      margin-top: 32px;
    }

    .page-footer .footer-brand {
      font-weight: 600;
      color: var(--accent);
    }

    /* ========== 印刷最適化 ========== */
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .page {
        padding: 72px 48px 56px;
      }

      .step-card {
        break-inside: avoid;
      }

      .cover {
        min-height: 100vh;
      }
    }

    @page {
      margin: 16mm 12mm;
      size: A4;
    }
  </style>
</head>
<body>

  <!-- ========== 表紙 ========== -->
  <div class="cover">
    <div class="cover-logo">Funnel Designer by Madoka</div>
    <h1>Sales Funnel<br>Design Report</h1>
    <div class="subtitle">セールスファネル設計レポート</div>
    <div class="cover-client">
      <div class="client-label">Prepared for</div>
      <span class="client-name">${escapeHtml(clientName || "クライアント")}</span>
      <span class="client-suffix">様</span>
    </div>
    <div class="cover-date">${date}</div>
    <div class="cover-footer">
      Designed by Madoka
    </div>
  </div>

  <!-- ========== クライアント状況 & 推薦 ========== -->
  <div class="page">
    <div class="page-header">
      <h2>Client Analysis</h2>
      <span class="page-header-sub">クライアント状況分析</span>
    </div>

    <table class="summary-table">
      <tr><th>クライアント名</th><td>${escapeHtml(clientName || "未設定")}</td></tr>
      <tr><th>ジャンル</th><td>${GENRE_LABELS[conditions.genre] || conditions.genre}</td></tr>
      ${conditions.subGenre ? `<tr><th>サブジャンル</th><td>${escapeHtml(conditions.subGenre)}</td></tr>` : ""}
      <tr><th>価格帯</th><td>${PRICE_RANGE_LABELS[conditions.priceRange] || conditions.priceRange}</td></tr>
      <tr><th>主な集客元</th><td>${conditions.trafficSource.map((s) => TRAFFIC_SOURCE_LABELS[s] || s).join("、")}</td></tr>
      <tr><th>フォロワー数</th><td>${conditions.followerCount.toLocaleString()} 人</td></tr>
      <tr><th>信頼度レベル</th><td>${TRUST_LEVEL_LABELS[conditions.trustLevel] || conditions.trustLevel}</td></tr>
    </table>

    ${conditions.funnelRequest ? `
      <div style="background: var(--secondary); border-radius: 8px; padding: 14px 18px; margin-bottom: 24px;">
        <div style="font-size: 10px; font-weight: 600; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px;">希望・課題メモ</div>
        <p style="font-size: 13px; line-height: 1.8; color: var(--primary);">${escapeHtml(conditions.funnelRequest)}</p>
      </div>
    ` : ''}

    <div class="page-header" style="margin-top: 32px;">
      <h2>Recommended Funnel</h2>
      <span class="page-header-sub">推薦ファネルパターン</span>
    </div>

    <div class="recommendation-box">
      <div class="rec-header">
        <span class="rec-name">${recommendation.pattern.name}</span>
        <span class="match-badge">${recommendation.matchScore}% MATCH</span>
      </div>
      <p class="rec-desc">${recommendation.pattern.description}</p>
      <div class="rec-stats">
        <span class="rec-stat">${recommendation.pattern.successRate}</span>
        <span class="rec-stat">${recommendation.pattern.avgConversion}</span>
      </div>

      ${recommendation.reasons.length > 0 ? `
        <div class="reasons-list">
          ${recommendation.reasons.map((r) => `<div class="reason-item">${escapeHtml(r)}</div>`).join('')}
        </div>
      ` : ''}

      ${recommendation.warnings.length > 0 ? `
        <div class="warnings-list" style="margin-top: 8px;">
          ${recommendation.warnings.map((w) => `<div class="warning-item">${escapeHtml(w)}</div>`).join('')}
        </div>
      ` : ''}
    </div>

  </div>

  <!-- ========== ファネルフロー（独立ページ） ========== -->
  <div class="page">
    <div class="page-header">
      <h2>Funnel Flow</h2>
      <span class="page-header-sub">ファネル全体像 (${nodes.length}ステップ)</span>
    </div>

    <div class="flow-container">
      ${flowHtml}
    </div>
  </div>

  <!-- ========== ステップ詳細 ========== -->
  <div class="page">
    <div class="page-header">
      <h2>Funnel Steps</h2>
      <span class="page-header-sub">ファネルステップ詳細 (${nodes.length}ステップ)</span>
    </div>

    ${stepsHtml}
  </div>

  <!-- ========== まとめ ========== -->
  <div class="page">
    <div class="page-header">
      <h2>Summary</h2>
      <span class="page-header-sub">総括・次のアクション</span>
    </div>

    <div class="conclusion-box">
      <h3>ファネル設計サマリー</h3>
      <p>
        ${escapeHtml(clientName || "クライアント")}様向けに
        <strong>${recommendation.pattern.name}</strong>（マッチ度 ${recommendation.matchScore}%）
        をベースとした${nodes.length}ステップのファネルを設計しました。
        各ステップの推奨施策・チェックリストを参考に、ローンチ準備を進めてください。
      </p>

      <div class="conclusion-items">
        ${nodes.map((node) => {
          const color = STEP_COLORS[node.type] || "#999";
          return `
            <div class="conclusion-item">
              <span class="ci-dot" style="background: ${color}"></span>
              <span><strong>${node.type}:</strong> ${node.label}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    ${recommendation.warnings.length > 0 ? `
      <div style="margin-top: 24px; padding: 16px 20px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px;">
        <div style="font-size: 12px; font-weight: 700; color: #92400e; margin-bottom: 8px;">注意事項</div>
        ${recommendation.warnings.map((w) => `<p style="font-size: 12px; color: #78350f; margin-bottom: 4px;">&#8226; ${escapeHtml(w)}</p>`).join('')}
      </div>
    ` : ''}

    <div class="page-footer">
      <span class="footer-brand">Funnel Designer by Madoka</span><br>
      Generated: ${date}
    </div>
  </div>

</body>
</html>`;
}

// ========== ヘルパー関数 ==========

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getCategoryLabel(category: string): string {
  switch (category) {
    case "slippery_slide": return "滑り台";
    case "launch_4elements": return "4要素";
    case "general": return "一般";
    default: return category;
  }
}

function getScoreColor(score: number): string {
  if (score >= 80) return "#6b9b76";
  if (score >= 50) return "#d4913a";
  return "#e8725c";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Great";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Needs Work";
}

/**
 * PDFダウンロード（ブラウザの印刷機能を利用）
 */
export function downloadPdf(html: string, filename: string) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  printWindow.document.write(html);
  printWindow.document.close();

  // タイトルをファイル名に設定（PDF保存時のデフォルトファイル名）
  printWindow.document.title = filename.replace(".pdf", "");

  // フォントの読み込みを待ってから印刷
  setTimeout(() => {
    printWindow.print();
  }, 1500);
}
