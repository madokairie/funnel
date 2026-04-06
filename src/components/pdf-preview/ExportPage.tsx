"use client";

import { useState } from "react";
import { useFunnelStore } from "@/lib/store";
import { generatePdfHtml, downloadPdf } from "@/lib/pdf/generator";
import { FUNNEL_PATTERNS, STEP_COLORS, GENRE_LABELS, PRICE_RANGE_LABELS, TRAFFIC_SOURCE_LABELS, TRUST_LEVEL_LABELS } from "@/data/funnel-patterns";
import type { UtageExportResult } from "@/types/utage";

export function ExportPage() {
  const conditions = useFunnelStore((s) => s.conditions);
  const selectedPatternId = useFunnelStore((s) => s.selectedPatternId);
  const nodes = useFunnelStore((s) => s.nodes);
  const advices = useFunnelStore((s) => s.advices);
  const recommendations = useFunnelStore((s) => s.recommendations);
  const setStep = useFunnelStore((s) => s.setStep);
  const selectNode = useFunnelStore((s) => s.selectNode);
  const saveProject = useFunnelStore((s) => s.saveProject);
  const reset = useFunnelStore((s) => s.reset);

  const [utageExporting, setUtageExporting] = useState(false);
  const [utageResult, setUtageResult] = useState<UtageExportResult | null>(null);
  const [utageError, setUtageError] = useState<string | null>(null);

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

  const handleSaveAndExport = () => {
    saveProject();
    handleExport();
  };

  const handleSave = () => {
    saveProject();
  };

  const handleReset = () => {
    if (window.confirm("現在のプロジェクトをリセットして新規作成しますか？\n保存済みのプロジェクトは残ります。")) {
      reset();
    }
  };

  const handleUtageExport = async () => {
    if (!conditions || !pattern) return;
    setUtageExporting(true);
    setUtageError(null);
    setUtageResult(null);

    try {
      const res = await fetch("/api/utage/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName: conditions.clientName || "ファネル",
          conditions,
          patternName: pattern.name,
          matchScore: recommendation.matchScore,
          nodes,
          advices,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setUtageError(data.error || "UTAGEへのエクスポートに失敗しました");
        return;
      }

      setUtageResult(data);
      saveProject();
    } catch {
      setUtageError("ネットワークエラーが発生しました。接続を確認してください。");
    } finally {
      setUtageExporting(false);
    }
  };

  const handleStepClick = (nodeId: string) => {
    selectNode(nodeId);
    setStep("builder");
  };

  // ステップ別チェックリスト完了率
  const getStepCheckRate = (nodeId: string) => {
    const advice = advices[nodeId];
    if (!advice?.checklist?.length) return null;
    const total = advice.checklist.length;
    const checked = advice.checklist.filter((c) => c.checked).length;
    return { total, checked, rate: Math.round((checked / total) * 100) };
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "#6b9b76";
    if (score >= 50) return "#d4913a";
    return "#e8725c";
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      {/* ヘッダー */}
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-primary">
          ファネル設計レポート
        </h1>
        <p className="text-base text-slate">
          設計内容を確認し、PDFとして出力できます
        </p>
      </div>

      {/* クライアント情報サマリー */}
      <div className="mb-8 rounded-xl border border-subtle bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-primary">クライアント情報</h2>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate">クライアント名</span>
            <span className="font-medium text-primary">
              {conditions.clientName || "未設定"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate">ジャンル</span>
            <span className="font-medium text-primary">
              {GENRE_LABELS[conditions.genre] || conditions.genre}
            </span>
          </div>
          {conditions.subGenre && (
            <div className="flex justify-between text-sm">
              <span className="text-slate">サブジャンル</span>
              <span className="font-medium text-primary">{conditions.subGenre}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-slate">価格帯</span>
            <span className="font-medium text-primary">
              {PRICE_RANGE_LABELS[conditions.priceRange] || conditions.priceRange}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate">主な集客元</span>
            <span className="font-medium text-primary">
              {conditions.trafficSource.map((s) => TRAFFIC_SOURCE_LABELS[s] || s).join("、")}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate">信頼度レベル</span>
            <span className="font-medium text-primary">
              {TRUST_LEVEL_LABELS[conditions.trustLevel] || conditions.trustLevel}
            </span>
          </div>
          {conditions.funnelRequest && (
            <div className="border-t border-subtle pt-3">
              <span className="text-xs font-medium text-slate">希望・課題メモ</span>
              <p className="mt-1 text-sm text-primary">{conditions.funnelRequest}</p>
            </div>
          )}
        </div>
      </div>

      {/* 選択パターン情報 */}
      <div className="mb-8 rounded-xl border border-subtle bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-primary">選択ファネルパターン</h2>
        <div className="rounded-lg border border-accent/20 bg-accent/5 p-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
              {recommendation.matchScore}% MATCH
            </span>
            <h3 className="text-base font-bold text-primary">{pattern.name}</h3>
          </div>
          <p className="mt-2 text-sm text-slate">{pattern.description}</p>
          <div className="mt-3 flex gap-4 text-xs text-muted">
            <span>{pattern.successRate}</span>
            <span>{pattern.avgConversion}</span>
          </div>
          {recommendation.reasons.length > 0 && (
            <div className="mt-3 border-t border-accent/10 pt-3">
              <span className="text-xs font-medium text-slate">推薦理由</span>
              <ul className="mt-1 space-y-1">
                {recommendation.reasons.map((reason, i) => (
                  <li key={i} className="text-xs text-primary">
                    <span className="mr-1 text-accent">+</span>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {recommendation.warnings.length > 0 && (
            <div className="mt-2">
              <ul className="space-y-1">
                {recommendation.warnings.map((warning, i) => (
                  <li key={i} className="text-xs text-muted">
                    <span className="mr-1 text-yellow-500">!</span>
                    {warning}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ステップ一覧（クリックでビルダーへ） */}
      <div className="mb-8 rounded-xl border border-subtle bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-primary">
          ファネルステップ
          <span className="ml-2 text-sm font-normal text-muted">{nodes.length}ステップ</span>
        </h2>

        <div className="space-y-3">
          {nodes.map((node, index) => {
            const color = STEP_COLORS[node.type] || "#999";
            const advice = advices[node.id];
            const stepCheck = getStepCheckRate(node.id);
            const hasAnalysis = advice?.madokaAnalysis && advice.madokaAnalysis.trim().length > 0;

            return (
              <button
                key={node.id}
                onClick={() => handleStepClick(node.id)}
                className="group w-full rounded-lg border border-subtle p-4 text-left transition-all hover:border-accent/30 hover:bg-secondary/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {/* ステップ番号 */}
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: color }}
                    >
                      {index + 1}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10px] font-semibold uppercase"
                          style={{ color }}
                        >
                          {node.type}
                        </span>
                        <h3 className="text-sm font-bold text-primary">
                          {node.label}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-slate line-clamp-1">
                        {node.description}
                      </p>

                      {/* アドバイスサマリー */}
                      {advice?.ruleBasedAdvice && (
                        <p className="mt-1.5 text-xs text-muted line-clamp-2">
                          {advice.ruleBasedAdvice}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 右側：完了率とステータス */}
                  <div className="flex shrink-0 flex-col items-end gap-1 ml-3">
                    {stepCheck && (
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-12 rounded-full bg-subtle">
                          <div
                            className="h-1.5 rounded-full transition-all"
                            style={{
                              width: `${stepCheck.rate}%`,
                              backgroundColor: getScoreColor(stepCheck.rate),
                            }}
                          />
                        </div>
                        <span
                          className="text-[10px] font-semibold tabular-nums"
                          style={{ color: getScoreColor(stepCheck.rate) }}
                        >
                          {stepCheck.rate}%
                        </span>
                      </div>
                    )}
                    {hasAnalysis && (
                      <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[9px] font-medium text-accent">
                        分析済
                      </span>
                    )}
                    <span className="text-[10px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
                      クリックで編集 →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* UTAGE連携セクション */}
      <div className="mb-8 rounded-xl border border-subtle bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
            U
          </div>
          <h2 className="text-lg font-bold text-primary">UTAGE連携</h2>
        </div>

        <p className="mb-4 text-sm text-slate">
          設計したファネルをUTAGEに自動作成します。各ステップがUTAGEのファネルページとして生成されます。
        </p>

        {utageResult ? (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="mb-2 text-sm font-semibold text-green-800">
              UTAGEにエクスポートしました
            </p>
            <p className="mb-3 text-xs text-green-700">
              ファネル名: {utageResult.funnelName}（{utageResult.steps.length}ステップ）
            </p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {utageResult.steps.map((step, i) => (
                <div
                  key={step.stepId}
                  className="flex items-center justify-between rounded bg-white/70 px-3 py-1.5 text-xs"
                >
                  <span className="text-green-800">{step.stepName}</span>
                  {step.stepUrl && (
                    <a
                      href={step.stepUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      開く →
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <button
            onClick={handleUtageExport}
            disabled={utageExporting}
            className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:from-blue-600 hover:to-indigo-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {utageExporting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                UTAGEにエクスポート中...
              </span>
            ) : (
              "UTAGEにファネルを作成"
            )}
          </button>
        )}

        {utageError && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-xs text-red-700">{utageError}</p>
          </div>
        )}
      </div>

      {/* アクションボタン */}
      <div className="space-y-3">
        <button
          onClick={handleSaveAndExport}
          className="w-full rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent/90 active:scale-[0.98]"
        >
          保存してPDFをダウンロード
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleSave}
            className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
          >
            保存
          </button>
          <button
            onClick={handleExport}
            className="rounded-lg border border-subtle bg-white px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary"
          >
            PDFのみダウンロード
          </button>
        </div>

        <button
          onClick={() => setStep("builder")}
          className="w-full rounded-lg border border-subtle bg-white px-6 py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary"
        >
          ← ファネルビルダーに戻る
        </button>

        <button
          onClick={handleReset}
          className="w-full rounded-lg border border-subtle bg-white px-6 py-3 text-sm font-medium text-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-500"
        >
          新規作成（リセット）
        </button>
      </div>
    </div>
  );
}
