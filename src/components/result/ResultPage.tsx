"use client";

import { useFunnelStore } from "@/lib/store";
import { STEP_COLORS } from "@/data/funnel-patterns";
import type { FunnelNode, FunnelEdge, RecommendationResult } from "@/types/funnel";
import { generateStepAdvice } from "@/lib/engine/advice";
import { CaseExamples } from "./CaseExamples";

export function ResultPage() {
  const recommendations = useFunnelStore((s) => s.recommendations);
  const conditions = useFunnelStore((s) => s.conditions);
  const selectPattern = useFunnelStore((s) => s.selectPattern);
  const setNodes = useFunnelStore((s) => s.setNodes);
  const setEdges = useFunnelStore((s) => s.setEdges);
  const setStep = useFunnelStore((s) => s.setStep);
  const updateAdvice = useFunnelStore((s) => s.updateAdvice);

  const handleSelect = (result: RecommendationResult) => {
    if (!conditions) return;

    selectPattern(result.pattern.id);

    // テンプレートからノードとエッジを自動生成
    const nodes: FunnelNode[] = result.pattern.steps.map((step, i) => ({
      id: `node-${i}`,
      type: step.category,
      label: step.name,
      description: step.description,
      position: { x: 300, y: i * 150 + 50 },
    }));

    const edges: FunnelEdge[] = nodes.slice(0, -1).map((node, i) => ({
      id: `edge-${i}`,
      source: node.id,
      target: nodes[i + 1].id,
    }));

    setNodes(nodes);
    setEdges(edges);

    // 各ノードにアドバイスを生成
    nodes.forEach((node) => {
      const advice = generateStepAdvice(
        result.pattern.id,
        node.type,
        conditions
      );
      updateAdvice(node.id, advice);
    });

    setStep("builder");
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-primary">
          推薦ファネルパターン
        </h1>
        <p className="text-base text-slate">
          {conditions?.clientName
            ? `${conditions.clientName} 様に最適な`
            : "入力条件に最適な"}
          ファネル構造 TOP3
        </p>
        {conditions?.funnelRequest && (
          <div className="mx-auto mt-4 max-w-xl rounded-lg bg-accent/5 px-4 py-3 text-left text-sm text-primary">
            <span className="font-medium text-accent">希望・課題: </span>
            {conditions.funnelRequest}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {recommendations.map((result, index) => (
          <div
            key={result.pattern.id}
            className={`relative rounded-xl border bg-white p-6 transition-all hover:shadow-md ${
              index === 0
                ? "border-accent shadow-sm"
                : "border-subtle"
            }`}
          >
            {index === 0 && (
              <div className="absolute -top-3 left-4 rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-white">
                BEST MATCH
              </div>
            )}

            <div className="mb-4">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-lg font-bold text-primary">
                  {result.pattern.name}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    result.matchScore >= 80
                      ? "bg-step-close/10 text-step-close"
                      : result.matchScore >= 60
                        ? "bg-accent-secondary/10 text-accent-secondary"
                        : "bg-muted/10 text-muted"
                  }`}
                >
                  {result.matchScore}%
                </span>
              </div>
              <p className="text-sm text-slate">
                {result.pattern.description}
              </p>
            </div>

            {/* ファネルステップ */}
            <div className="mb-4 space-y-1.5">
              {result.pattern.steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        STEP_COLORS[step.category] || "#999",
                    }}
                  />
                  <span className="text-xs font-medium text-slate">
                    {step.category}
                  </span>
                  <span className="text-xs text-muted">{step.name}</span>
                </div>
              ))}
            </div>

            {/* 推薦理由 */}
            <div className="mb-4 space-y-1">
              {result.reasons.map((reason, i) => (
                <p key={i} className="text-xs text-step-follow">
                  + {reason}
                </p>
              ))}
            </div>

            {/* 警告 */}
            {result.warnings.length > 0 && (
              <div className="mb-4 space-y-1">
                {result.warnings.map((warning, i) => (
                  <p key={i} className="text-xs text-step-sales">
                    {warning}
                  </p>
                ))}
              </div>
            )}

            {/* 導入事例 */}
            <CaseExamples examples={result.examples} />

            {/* 実績 */}
            <div className="mb-4 rounded-lg bg-secondary p-3">
              <p className="text-xs text-muted">
                {result.pattern.successRate}
              </p>
              <p className="text-xs text-muted">
                {result.pattern.avgConversion}
              </p>
            </div>

            <button
              onClick={() => handleSelect(result)}
              className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-all ${
                index === 0
                  ? "bg-accent text-white hover:bg-accent/90"
                  : "border border-accent bg-white text-accent hover:bg-accent/5"
              }`}
            >
              このファネルで設計する
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={() => setStep("input")}
          className="text-sm text-muted underline hover:text-primary"
        >
          条件を変更する
        </button>
      </div>
    </div>
  );
}
