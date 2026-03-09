"use client";

import { useFunnelStore } from "@/lib/store";
import { generatePdfHtml, downloadPdf } from "@/lib/pdf/generator";
import { FUNNEL_PATTERNS } from "@/data/funnel-patterns";

export function ExportPage() {
  const conditions = useFunnelStore((s) => s.conditions);
  const selectedPatternId = useFunnelStore((s) => s.selectedPatternId);
  const nodes = useFunnelStore((s) => s.nodes);
  const advices = useFunnelStore((s) => s.advices);
  const recommendations = useFunnelStore((s) => s.recommendations);
  const setStep = useFunnelStore((s) => s.setStep);

  if (!conditions || !selectedPatternId) return null;

  const pattern = FUNNEL_PATTERNS.find((p) => p.id === selectedPatternId);
  if (!pattern) return null;

  const recommendation = recommendations.find(
    (r) => r.pattern.id === selectedPatternId
  ) || {
    pattern,
    matchScore: 0,
    reasons: [],
    warnings: [],
    examples: [],
  };

  const handleExport = () => {
    const html = generatePdfHtml({
      clientName: conditions.clientName || "クライアント",
      date: new Date().toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      conditions,
      recommendation,
      nodes,
      advices,
    });

    const filename = `funnel-report-${conditions.clientName || "client"}-${new Date().toISOString().split("T")[0]}.pdf`;
    downloadPdf(html, filename);
  };

  // チェックリスト完了率の計算
  const totalChecks = Object.values(advices).reduce(
    (sum, a) => sum + (a.checklist?.length || 0),
    0
  );
  const completedChecks = Object.values(advices).reduce(
    (sum, a) => sum + (a.checklist?.filter((c) => c.checked).length || 0),
    0
  );
  const checkRate = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

  // Madoka's Analysis入力率
  const totalNodes = nodes.length;
  const nodesWithAnalysis = Object.values(advices).filter(
    (a) => a.madokaAnalysis && a.madokaAnalysis.trim().length > 0
  ).length;

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-primary">
          PDF出力
        </h1>
        <p className="text-base text-slate">
          ファネル設計レポートをPDFとして出力します
        </p>
      </div>

      {/* レポート概要 */}
      <div className="mb-8 rounded-xl border border-subtle bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-primary">レポート概要</h2>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate">クライアント</span>
            <span className="font-medium text-primary">
              {conditions.clientName || "未設定"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate">ファネル型</span>
            <span className="font-medium text-accent">
              {pattern.name}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate">ステップ数</span>
            <span className="font-medium text-primary">
              {nodes.length} ステップ
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate">マッチ度</span>
            <span className="font-medium text-primary">
              {recommendation.matchScore}%
            </span>
          </div>
        </div>
      </div>

      {/* 品質チェック */}
      <div className="mb-8 rounded-xl border border-subtle bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-primary">品質チェック</h2>

        <div className="space-y-4">
          {/* チェックリスト完了率 */}
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-slate">チェックリスト完了率</span>
              <span className={`font-medium ${checkRate >= 80 ? "text-step-follow" : checkRate >= 50 ? "text-step-filter" : "text-step-sales"}`}>
                {checkRate}% ({completedChecks}/{totalChecks})
              </span>
            </div>
            <div className="h-2 rounded-full bg-subtle">
              <div
                className="h-2 rounded-full transition-all"
                style={{
                  width: `${checkRate}%`,
                  backgroundColor: checkRate >= 80 ? "#6b9b76" : checkRate >= 50 ? "#d4913a" : "#e8725c",
                }}
              />
            </div>
          </div>

          {/* Madoka's Analysis入力率 */}
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-slate">Madoka&apos;s Analysis入力</span>
              <span className="font-medium text-primary">
                {nodesWithAnalysis}/{totalNodes} ステップ
              </span>
            </div>
            <div className="h-2 rounded-full bg-subtle">
              <div
                className="h-2 rounded-full bg-accent transition-all"
                style={{
                  width: `${totalNodes > 0 ? (nodesWithAnalysis / totalNodes) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* アクション */}
      <div className="space-y-3">
        <button
          onClick={handleExport}
          className="w-full rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent/90"
        >
          PDFをダウンロード
        </button>

        <button
          onClick={() => setStep("builder")}
          className="w-full rounded-lg border border-subtle bg-white px-6 py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary"
        >
          ← ファネルビルダーに戻る
        </button>
      </div>
    </div>
  );
}
