"use client";

import { useState } from "react";
import { useFunnelStore } from "@/lib/store";
import { STEP_COLORS } from "@/data/funnel-patterns";

interface AdvicePanelProps {
  nodeId: string;
}

export function AdvicePanel({ nodeId }: AdvicePanelProps) {
  const node = useFunnelStore((s) => s.nodes.find((n) => n.id === nodeId));
  const advice = useFunnelStore((s) => s.advices[nodeId]);
  const updateAdvice = useFunnelStore((s) => s.updateAdvice);
  const selectNode = useFunnelStore((s) => s.selectNode);

  const [activeTab, setActiveTab] = useState<
    "advice" | "checklist" | "edit"
  >("advice");
  const [editText, setEditText] = useState(advice?.madokaAnalysis || "");

  if (!node || !advice) return null;

  const color = STEP_COLORS[node.type] || "#999";

  const handleChecklistToggle = (checkId: string) => {
    const updated = advice.checklist.map((item) =>
      item.id === checkId ? { ...item, checked: !item.checked } : item
    );
    updateAdvice(nodeId, { checklist: updated });
  };

  const handleSaveMadokaAnalysis = () => {
    updateAdvice(nodeId, { madokaAnalysis: editText });
  };

  return (
    <div className="flex h-full flex-col">
      {/* ヘッダー */}
      <div className="border-b border-subtle p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs font-semibold" style={{ color }}>
              {node.type}
            </span>
          </div>
          <button
            onClick={() => selectNode(null)}
            className="text-muted hover:text-primary"
            aria-label="パネルを閉じる"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M12 4L4 12M4 4l8 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <h3 className="text-base font-bold text-primary">{node.label}</h3>
        <p className="mt-1 text-xs text-slate">{node.description}</p>
      </div>

      {/* タブ */}
      <div className="flex border-b border-subtle">
        {[
          { id: "advice" as const, label: "アドバイス" },
          { id: "checklist" as const, label: "チェックリスト" },
          { id: "edit" as const, label: "Madoka's Edit" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-3 py-2.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "border-b-2 border-accent text-accent"
                : "text-muted hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* コンテンツ */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "advice" && (
          <div className="space-y-4">
            {/* ルールベースアドバイス */}
            <div>
              <h4 className="mb-2 text-xs font-semibold text-accent-secondary">
                定石アドバイス（100社分析 + 理論ベース）
              </h4>
              <div className="rounded-lg bg-secondary p-3 text-sm leading-relaxed text-primary">
                {advice.ruleBasedAdvice}
              </div>
            </div>

            {/* AI生成アドバイス */}
            {advice.aiGeneratedAdvice && (
              <div>
                <h4 className="mb-2 text-xs font-semibold text-step-educate">
                  AI生成アドバイス
                </h4>
                <div className="rounded-lg bg-step-educate/5 p-3 text-sm leading-relaxed text-primary">
                  {advice.aiGeneratedAdvice}
                </div>
              </div>
            )}

            {/* Madoka's Analysis */}
            {advice.madokaAnalysis && (
              <div>
                <h4 className="mb-2 text-xs font-semibold text-accent">
                  Madoka&apos;s Analysis
                </h4>
                <div className="rounded-lg bg-accent/5 p-3 text-sm leading-relaxed text-primary">
                  {advice.madokaAnalysis}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "checklist" && (
          <div className="space-y-4">
            {/* スリッパリースライドチェック */}
            {advice.checklist.filter((c) => c.category === "slippery_slide")
              .length > 0 && (
              <div>
                <h4 className="mb-2 text-xs font-semibold text-accent-secondary">
                  スリッパリースライド検証
                </h4>
                <div className="space-y-2">
                  {advice.checklist
                    .filter((c) => c.category === "slippery_slide")
                    .map((item) => (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-secondary"
                      >
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => handleChecklistToggle(item.id)}
                          className="mt-0.5 h-4 w-4 rounded border-subtle accent-accent"
                        />
                        <span
                          className={`text-xs leading-relaxed ${
                            item.checked ? "text-muted line-through" : "text-primary"
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            )}

            {/* ローンチ4要素チェック */}
            {advice.checklist.filter(
              (c) => c.category === "launch_4elements"
            ).length > 0 && (
              <div>
                <h4 className="mb-2 text-xs font-semibold text-step-sales">
                  ローンチ動画4要素検証
                </h4>
                <div className="space-y-2">
                  {advice.checklist
                    .filter((c) => c.category === "launch_4elements")
                    .map((item) => (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-secondary"
                      >
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => handleChecklistToggle(item.id)}
                          className="mt-0.5 h-4 w-4 rounded border-subtle accent-accent"
                        />
                        <span
                          className={`text-xs leading-relaxed ${
                            item.checked ? "text-muted line-through" : "text-primary"
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            )}

            {/* 汎用チェックリスト */}
            <div>
              <h4 className="mb-2 text-xs font-semibold text-step-follow">
                {node.type}ステップ チェック
              </h4>
              <div className="space-y-2">
                {advice.checklist
                  .filter((c) => c.category === "general")
                  .map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-secondary"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleChecklistToggle(item.id)}
                        className="mt-0.5 h-4 w-4 rounded border-subtle accent-accent"
                      />
                      <span
                        className={`text-xs leading-relaxed ${
                          item.checked ? "text-muted line-through" : "text-primary"
                        }`}
                      >
                        {item.label}
                      </span>
                    </label>
                  ))}
              </div>
            </div>

            {/* 進捗 */}
            <div className="rounded-lg bg-secondary p-3">
              <div className="mb-1 flex justify-between text-xs text-muted">
                <span>チェック完了率</span>
                <span>
                  {advice.checklist.filter((c) => c.checked).length} /{" "}
                  {advice.checklist.length}
                </span>
              </div>
              <div className="h-2 rounded-full bg-subtle">
                <div
                  className="h-2 rounded-full bg-accent transition-all"
                  style={{
                    width: `${
                      (advice.checklist.filter((c) => c.checked).length /
                        advice.checklist.length) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "edit" && (
          <div className="space-y-4">
            <div>
              <h4 className="mb-2 text-xs font-semibold text-accent">
                Madoka&apos;s Analysis を編集
              </h4>
              <p className="mb-3 text-xs text-muted">
                プロとしての視点を追記してください。PDFレポートに反映されます。
              </p>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="このステップに対する円香の分析・アドバイスを記入..."
                className="h-48 w-full resize-none rounded-lg border border-subtle bg-white p-3 text-sm leading-relaxed outline-none transition-colors focus:border-accent"
              />
              <button
                onClick={handleSaveMadokaAnalysis}
                className="mt-2 w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90"
              >
                保存
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
