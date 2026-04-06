// FunnelNode[] → UTAGE elements変換
// 各ファネルステップをUTAGEのページ要素構造に変換する

import type { FunnelNode, StepAdvice, ClientConditions } from "@/types/funnel";
import type { UtageElement } from "@/types/utage";
import { STEP_COLORS } from "@/data/funnel-patterns";

/**
 * ファネルノードからUTAGEページ用のelements配列を生成
 * 構造: section > row > col > コンテンツ要素
 */
export function convertNodeToUtageElements(
  node: FunnelNode,
  index: number,
  totalSteps: number,
  advice?: StepAdvice
): UtageElement[] {
  const color = STEP_COLORS[node.type] || "#666666";
  const elements: UtageElement[] = [];

  // === ヘッダーセクション（カテゴリバッジ + ステップ名） ===
  elements.push({
    type: "section",
    background_color: color,
    margin_top: 0,
    margin_bottom: 0,
    padding_side: 10,
    children: [
      {
        type: "row",
        width: 700,
        children: [
          {
            type: "col",
            children: [
              {
                type: "spacer",
                height: 30,
                height_mobile: 20,
              },
              {
                type: "text",
                content: `<p style="text-align:center;"><span style="color:#ffffff; font-size:13px;">STEP ${index + 1} / ${totalSteps}　｜　${node.type}</span></p>`,
                padding_bottom: 1,
              },
              {
                type: "head",
                content: `<p style="text-align:center;"><span style="color:#ffffff;">${escapeHtml(node.label)}</span></p>`,
                font_size: 28,
                font_size_mobile: 22,
              },
              {
                type: "text",
                content: `<p style="text-align:center;"><span style="color:#ffffffcc;">${escapeHtml(node.description)}</span></p>`,
                font_size: 15,
                font_size_mobile: 13,
                padding_bottom: 1,
              },
              {
                type: "spacer",
                height: 30,
                height_mobile: 20,
              },
            ],
          },
        ],
      },
    ],
  });

  // === メインコンテンツセクション ===
  const contentChildren: UtageElement[] = [
    {
      type: "spacer",
      height: 40,
      height_mobile: 25,
    },
  ];

  // ステップの説明
  contentChildren.push({
    type: "text",
    content: `<p><strong>${escapeHtml(node.label)}</strong>は、ファネルの「${node.type}」フェーズに位置するステップです。</p>`,
    font_size: 16,
    font_size_mobile: 14,
    padding_bottom: 4,
  });

  // コメントがあれば表示
  if (node.comment) {
    contentChildren.push({
      type: "divider",
      border_color: "#e2e8f0",
      border_width: 1,
      padding_top: 2,
      padding_bottom: 2,
    });
    contentChildren.push({
      type: "head",
      content: `<p><span style="color:${color};">📝 メモ</span></p>`,
      font_size: 18,
      font_size_mobile: 16,
    });
    contentChildren.push({
      type: "text",
      content: `<p>${escapeHtml(node.comment)}</p>`,
      font_size: 15,
      font_size_mobile: 13,
      padding_bottom: 4,
      background_color: "#f8fafc",
      border_radius: 8,
      padding_side: 15,
      padding_top: 15,
    });
  }

  // アドバイスがあれば表示
  if (advice?.ruleBasedAdvice) {
    contentChildren.push({
      type: "divider",
      border_color: "#e2e8f0",
      border_width: 1,
      padding_top: 2,
      padding_bottom: 2,
    });
    contentChildren.push({
      type: "head",
      content: `<p><span style="color:${color};">💡 アドバイス</span></p>`,
      font_size: 18,
      font_size_mobile: 16,
    });
    contentChildren.push({
      type: "text",
      content: `<p>${escapeHtml(advice.ruleBasedAdvice)}</p>`,
      font_size: 15,
      font_size_mobile: 13,
      padding_bottom: 4,
    });
  }

  // チェックリストがあれば表示
  if (advice?.checklist && advice.checklist.length > 0) {
    contentChildren.push({
      type: "divider",
      border_color: "#e2e8f0",
      border_width: 1,
      padding_top: 2,
      padding_bottom: 2,
    });
    contentChildren.push({
      type: "head",
      content: `<p><span style="color:${color};">✅ チェックリスト</span></p>`,
      font_size: 18,
      font_size_mobile: 16,
    });
    const checklistHtml = advice.checklist
      .map((item) => {
        const mark = item.checked ? "✅" : "⬜";
        return `<li>${mark} ${escapeHtml(item.label)}</li>`;
      })
      .join("");
    contentChildren.push({
      type: "bullet",
      content: `<ul>${checklistHtml}</ul>`,
      padding_bottom: 4,
    });
  }

  // 円香さんの分析があれば表示
  if (advice?.madokaAnalysis) {
    contentChildren.push({
      type: "divider",
      border_color: "#e2e8f0",
      border_width: 1,
      padding_top: 2,
      padding_bottom: 2,
    });
    contentChildren.push({
      type: "head",
      content: `<p><span style="color:${color};">🔍 分析</span></p>`,
      font_size: 18,
      font_size_mobile: 16,
    });
    contentChildren.push({
      type: "text",
      content: `<p>${escapeHtml(advice.madokaAnalysis)}</p>`,
      font_size: 15,
      font_size_mobile: 13,
      padding_bottom: 4,
    });
  }

  contentChildren.push({
    type: "spacer",
    height: 30,
    height_mobile: 20,
  });

  elements.push({
    type: "section",
    margin_top: 0,
    margin_bottom: 0,
    padding_side: 10,
    children: [
      {
        type: "row",
        width: 700,
        children: [
          {
            type: "col",
            children: contentChildren,
          },
        ],
      },
    ],
  });

  return elements;
}

/**
 * ファネル全体のサマリーページ用elements生成
 */
export function convertFunnelSummaryToUtageElements(
  conditions: ClientConditions,
  patternName: string,
  nodes: FunnelNode[],
  matchScore: number
): UtageElement[] {
  const elements: UtageElement[] = [];

  // === ヘッダーセクション ===
  elements.push({
    type: "section",
    background_color: "#1a1a2e",
    background_color_to: "#16213e",
    gradient_degree: "135",
    margin_top: 0,
    margin_bottom: 0,
    children: [
      {
        type: "row",
        width: 700,
        children: [
          {
            type: "col",
            children: [
              {
                type: "spacer",
                height: 50,
                height_mobile: 30,
              },
              {
                type: "head",
                content: `<p style="text-align:center;"><span style="color:#ffffff;">ファネル設計レポート</span></p>`,
                font_size: 32,
                font_size_mobile: 24,
              },
              {
                type: "text",
                content: `<p style="text-align:center;"><span style="color:#ffffffaa;">${escapeHtml(conditions.clientName || "クライアント")} 様　|　${new Date().toLocaleDateString("ja-JP")}</span></p>`,
                font_size: 14,
                padding_bottom: 2,
              },
              {
                type: "spacer",
                height: 50,
                height_mobile: 30,
              },
            ],
          },
        ],
      },
    ],
  });

  // === パターン情報セクション ===
  elements.push({
    type: "section",
    background_color: "#f8fafc",
    margin_top: 0,
    margin_bottom: 0,
    children: [
      {
        type: "row",
        width: 700,
        children: [
          {
            type: "col",
            children: [
              {
                type: "spacer",
                height: 40,
                height_mobile: 25,
              },
              {
                type: "head",
                content: `<p style="text-align:center;"><span style="color:#1a1a2e;">推奨パターン: ${escapeHtml(patternName)}</span></p>`,
                font_size: 24,
                font_size_mobile: 20,
              },
              {
                type: "text",
                content: `<p style="text-align:center;"><span style="color:#64748b;">マッチ度: <strong style="color:#4a9ba5; font-size:20px;">${matchScore}%</strong></span></p>`,
                font_size: 16,
                padding_bottom: 4,
              },
              {
                type: "divider",
                border_color: "#e2e8f0",
                border_width: 1,
                padding_top: 2,
                padding_bottom: 2,
              },
            ],
          },
        ],
      },
    ],
  });

  // === ファネルフロー表示 ===
  const flowItems = nodes
    .map((node, i) => {
      const color = STEP_COLORS[node.type] || "#666";
      const arrow = i < nodes.length - 1 ? " → " : "";
      return `<span style="color:${color};"><strong>${node.label}</strong></span>${arrow}`;
    })
    .join("");

  elements.push({
    type: "section",
    margin_top: 0,
    margin_bottom: 0,
    children: [
      {
        type: "row",
        width: 700,
        children: [
          {
            type: "col",
            children: [
              {
                type: "spacer",
                height: 30,
              },
              {
                type: "head",
                content: `<p><span style="color:#1a1a2e;">ファネルフロー（${nodes.length}ステップ）</span></p>`,
                font_size: 20,
                font_size_mobile: 17,
              },
              {
                type: "text",
                content: `<p style="text-align:center; line-height:2.2;">${flowItems}</p>`,
                font_size: 15,
                font_size_mobile: 13,
                padding_bottom: 6,
              },
              // 各ステップへのリンク的な一覧
              ...nodes.map((node, i) => {
                const color = STEP_COLORS[node.type] || "#666";
                return {
                  type: "text" as const,
                  content: `<p><span style="color:${color};"><strong>STEP ${i + 1}</strong></span>　${escapeHtml(node.label)} <span style="color:#94a3b8;">— ${escapeHtml(node.description)}</span></p>`,
                  font_size: 14,
                  font_size_mobile: 12,
                  padding_bottom: 1,
                } as UtageElement;
              }),
              {
                type: "spacer",
                height: 40,
                height_mobile: 25,
              },
            ],
          },
        ],
      },
    ],
  });

  // === フッター ===
  elements.push({
    type: "section",
    background_color: "#f1f5f9",
    margin_top: 0,
    margin_bottom: 0,
    children: [
      {
        type: "row",
        width: 700,
        children: [
          {
            type: "col",
            children: [
              {
                type: "spacer",
                height: 20,
              },
              {
                type: "text",
                content: `<p style="text-align:center;"><span style="color:#94a3b8; font-size:12px;">Powered by Funnel Designer by Madoka</span></p>`,
                padding_bottom: 2,
              },
              {
                type: "spacer",
                height: 20,
              },
            ],
          },
        ],
      },
    ],
  });

  return elements;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
