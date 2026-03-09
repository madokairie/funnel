import type { FunnelNode, StepAdvice, ClientConditions, RecommendationResult } from "@/types/funnel";
import { STEP_COLORS, GENRE_LABELS, PRICE_RANGE_LABELS, TRAFFIC_SOURCE_LABELS, TRUST_LEVEL_LABELS } from "@/data/funnel-patterns";

/**
 * PDF HTMLテンプレート生成
 * @react-pdf/rendererの代わりにHTML→印刷PDFアプローチ（MVP）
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

  const stepsHtml = nodes
    .map((node) => {
      const advice = advices[node.id];
      const color = STEP_COLORS[node.type] || "#999";
      return `
        <div class="step-section">
          <div class="step-header" style="border-left: 4px solid ${color}">
            <span class="step-category" style="color: ${color}">${node.type}</span>
            <h3>${node.label}</h3>
            <p class="step-desc">${node.description}</p>
          </div>
          ${advice ? `
            <div class="advice-block">
              <h4>推奨施策</h4>
              <p>${advice.ruleBasedAdvice}</p>
            </div>
            ${advice.madokaAnalysis ? `
              <div class="madoka-block">
                <h4>Madoka's Analysis</h4>
                <p>${advice.madokaAnalysis}</p>
              </div>
            ` : ""}
            <div class="checklist-block">
              <h4>チェックリスト</h4>
              <ul>
                ${advice.checklist.map((item) => `
                  <li class="${item.checked ? "checked" : ""}">${item.label}</li>
                `).join("")}
              </ul>
            </div>
          ` : ""}
        </div>
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <title>ファネル設計レポート - ${clientName || "クライアント"}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Noto Sans JP', sans-serif;
      color: #1a1f36;
      background: #fff;
      line-height: 1.7;
    }

    .cover {
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 60px;
      text-align: center;
    }
    .cover h1 {
      font-family: 'Poppins', sans-serif;
      font-size: 36px;
      font-weight: 700;
      margin-bottom: 16px;
      color: #1a1f36;
    }
    .cover .subtitle {
      font-size: 18px;
      color: #6b7280;
      margin-bottom: 40px;
    }
    .cover .client-name {
      font-size: 24px;
      font-weight: 600;
      color: #e8725c;
      margin-bottom: 8px;
    }
    .cover .date {
      font-size: 14px;
      color: #b8b0a3;
    }
    .cover .logo {
      margin-top: 60px;
      font-size: 14px;
      color: #b8b0a3;
    }

    .page {
      page-break-before: always;
      padding: 40px 60px;
      max-width: 800px;
      margin: 0 auto;
    }

    h2 {
      font-family: 'Poppins', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #1a1f36;
      border-bottom: 2px solid #ede9e1;
      padding-bottom: 8px;
      margin-bottom: 24px;
    }

    .summary-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
    }
    .summary-table th {
      text-align: left;
      padding: 10px 16px;
      background: #f7f5f2;
      font-size: 13px;
      font-weight: 600;
      color: #6b7280;
      border-bottom: 1px solid #ede9e1;
      width: 160px;
    }
    .summary-table td {
      padding: 10px 16px;
      font-size: 14px;
      border-bottom: 1px solid #ede9e1;
    }

    .recommendation-box {
      background: #faf8f5;
      border: 1px solid #ede9e1;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
    }
    .recommendation-box h3 {
      font-size: 18px;
      font-weight: 700;
      color: #e8725c;
      margin-bottom: 8px;
    }
    .match-score {
      display: inline-block;
      background: #e8725c;
      color: #fff;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
      margin-left: 8px;
    }

    .step-section {
      margin-bottom: 32px;
      page-break-inside: avoid;
    }
    .step-header {
      padding: 12px 16px;
      background: #faf8f5;
      border-radius: 8px;
      margin-bottom: 12px;
    }
    .step-category {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .step-header h3 {
      font-size: 16px;
      font-weight: 700;
      margin: 4px 0;
    }
    .step-desc {
      font-size: 13px;
      color: #6b7280;
    }

    .advice-block, .madoka-block, .checklist-block {
      padding: 0 16px;
      margin-bottom: 16px;
    }
    .advice-block h4, .madoka-block h4, .checklist-block h4 {
      font-size: 13px;
      font-weight: 600;
      color: #4a9ba5;
      margin-bottom: 6px;
    }
    .madoka-block h4 { color: #e8725c; }
    .checklist-block h4 { color: #6b9b76; }

    .advice-block p, .madoka-block p {
      font-size: 13px;
      line-height: 1.8;
    }

    .checklist-block ul {
      list-style: none;
      padding: 0;
    }
    .checklist-block li {
      font-size: 12px;
      padding: 4px 0;
      padding-left: 20px;
      position: relative;
    }
    .checklist-block li::before {
      content: '☐';
      position: absolute;
      left: 0;
    }
    .checklist-block li.checked::before {
      content: '☑';
      color: #6b9b76;
    }

    .footer {
      text-align: center;
      padding: 40px;
      font-size: 12px;
      color: #b8b0a3;
      border-top: 1px solid #ede9e1;
      margin-top: 40px;
    }

    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <!-- 表紙 -->
  <div class="cover">
    <h1>Sales Funnel Design Report</h1>
    <div class="subtitle">セールスファネル設計レポート</div>
    <div class="client-name">${clientName || "クライアント"} 様</div>
    <div class="date">${date}</div>
    <div class="logo">Designed by Madoka | Funnel Designer</div>
  </div>

  <!-- クライアント状況分析 -->
  <div class="page">
    <h2>クライアント状況分析</h2>
    <table class="summary-table">
      <tr><th>ジャンル</th><td>${GENRE_LABELS[conditions.genre] || conditions.genre}</td></tr>
      ${conditions.subGenre ? `<tr><th>サブジャンル</th><td>${conditions.subGenre}</td></tr>` : ""}
      <tr><th>価格帯</th><td>${PRICE_RANGE_LABELS[conditions.priceRange] || conditions.priceRange}</td></tr>
      <tr><th>主な集客元</th><td>${TRAFFIC_SOURCE_LABELS[conditions.trafficSource] || conditions.trafficSource}</td></tr>
      <tr><th>フォロワー数</th><td>${conditions.followerCount.toLocaleString()} 人</td></tr>
      <tr><th>信頼度レベル</th><td>${TRUST_LEVEL_LABELS[conditions.trustLevel] || conditions.trustLevel}</td></tr>
    </table>

    <h2>推薦ファネル</h2>
    <div class="recommendation-box">
      <h3>
        ${recommendation.pattern.name}
        <span class="match-score">${recommendation.matchScore}% MATCH</span>
      </h3>
      <p style="font-size: 14px; color: #6b7280; margin-bottom: 12px">
        ${recommendation.pattern.description}
      </p>
      <div style="font-size: 13px; color: #4a9ba5; margin-bottom: 4px">
        ${recommendation.pattern.successRate}
      </div>
      <div style="font-size: 13px; color: #4a9ba5">
        ${recommendation.pattern.avgConversion}
      </div>
    </div>
  </div>

  <!-- 各ステップ詳細 -->
  <div class="page">
    <h2>ファネルステップ詳細</h2>
    ${stepsHtml}
  </div>

  <div class="footer">
    Designed by Madoka | Funnel Designer<br>
    100社分析データに基づくセールスファネル設計
  </div>
</body>
</html>`;
}

/**
 * PDFダウンロード（ブラウザの印刷機能を利用）
 */
export function downloadPdf(html: string, filename: string) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  printWindow.document.write(html);
  printWindow.document.close();

  // フォントの読み込みを待ってから印刷
  setTimeout(() => {
    printWindow.print();
  }, 1500);
}
