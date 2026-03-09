"use client";

import { useState, useRef, useEffect } from "react";
import { useFunnelStore } from "@/lib/store";
import { AdvicePanel } from "@/components/advice-panel/AdvicePanel";
import { STEP_COLORS } from "@/data/funnel-patterns";
import type { StepCategory } from "@/types/funnel";

const STEP_CATEGORIES: StepCategory[] = [
  "集客",
  "教育",
  "選別",
  "セールス",
  "成約",
  "フォロー",
];

export function BuilderPage() {
  const nodes = useFunnelStore((s) => s.nodes);
  const addNode = useFunnelStore((s) => s.addNode);
  const insertNodeAt = useFunnelStore((s) => s.insertNodeAt);
  const moveNode = useFunnelStore((s) => s.moveNode);
  const deleteNode = useFunnelStore((s) => s.deleteNode);
  const updateNodeComment = useFunnelStore((s) => s.updateNodeComment);
  const selectedNodeId = useFunnelStore((s) => s.selectedNodeId);
  const selectNode = useFunnelStore((s) => s.selectNode);
  const setStep = useFunnelStore((s) => s.setStep);
  const saveProject = useFunnelStore((s) => s.saveProject);

  const [showAddModal, setShowAddModal] = useState(false);
  const [insertAtIndex, setInsertAtIndex] = useState<number | null>(null);
  const [newNodeCategory, setNewNodeCategory] = useState<StepCategory>("集客");
  const [newNodeName, setNewNodeName] = useState("");
  const [newNodeDescription, setNewNodeDescription] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        modalRef.current &&
        !modalRef.current.contains(e.target as globalThis.Node)
      ) {
        setShowAddModal(false);
        setInsertAtIndex(null);
      }
    }
    if (showAddModal) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showAddModal]);

  const handleAddNode = () => {
    if (!newNodeName.trim()) return;
    const lastNode = nodes[nodes.length - 1];
    const newPosition = lastNode
      ? { x: lastNode.position.x, y: lastNode.position.y + 150 }
      : { x: 250, y: 100 };

    const newNode = {
      id: crypto.randomUUID(),
      type: newNodeCategory,
      label: newNodeName.trim(),
      description: newNodeDescription.trim() || `${newNodeCategory}ステップ`,
      position: newPosition,
    };

    if (insertAtIndex !== null) {
      insertNodeAt(insertAtIndex, newNode);
    } else {
      addNode(newNode);
    }

    setNewNodeName("");
    setNewNodeDescription("");
    setNewNodeCategory("集客");
    setInsertAtIndex(null);
    setShowAddModal(false);
  };

  const openInsertModal = (index: number) => {
    setInsertAtIndex(index);
    setShowAddModal(true);
  };

  const handleDeleteNode = (nodeId: string, label: string) => {
    if (confirm(`「${label}」ステップを削除しますか？`)) {
      deleteNode(nodeId);
    }
  };

  return (
    <div style={{ display: "flex", height: "calc(100dvh - 65px)" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {/* ツールバー */}
        <div className="flex items-center justify-between border-b border-subtle bg-white px-4 py-2">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setStep("result")}
              className="text-sm text-muted hover:text-primary"
            >
              ← 推薦結果に戻る
            </button>
            <span className="text-sm font-medium text-primary">
              ファネルビルダー
            </span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted">
              {nodes.length} ステップ
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowAddModal(true)}
                className="rounded-lg border border-subtle px-3 py-1.5 text-sm text-primary transition-colors hover:bg-secondary"
              >
                + ステップ追加
              </button>

              {showAddModal && (
                <div
                  ref={modalRef}
                  className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-subtle bg-white p-4 shadow-lg"
                >
                  <h4 className="mb-3 text-sm font-bold text-primary">
                    {insertAtIndex !== null
                      ? `ステップ${insertAtIndex}と${insertAtIndex + 1}の間に挿入`
                      : "新しいステップを追加"}
                  </h4>
                  <label className="mb-1 block text-xs text-muted">
                    カテゴリ
                  </label>
                  <div className="mb-3 grid grid-cols-3 gap-1.5">
                    {STEP_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setNewNodeCategory(cat)}
                        className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
                          newNodeCategory === cat
                            ? "text-white shadow-sm"
                            : "bg-secondary text-primary hover:bg-secondary/80"
                        }`}
                        style={
                          newNodeCategory === cat
                            ? { backgroundColor: STEP_COLORS[cat] }
                            : undefined
                        }
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <label className="mb-1 block text-xs text-muted">
                    ステップ名
                  </label>
                  <input
                    type="text"
                    value={newNodeName}
                    onChange={(e) => setNewNodeName(e.target.value)}
                    placeholder="例: Instagram広告"
                    className="mb-3 w-full rounded-lg border border-subtle px-3 py-2 text-sm text-primary placeholder:text-muted/50 focus:border-accent focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddNode();
                    }}
                    autoFocus
                  />
                  <label className="mb-1 block text-xs text-muted">
                    説明（任意）
                  </label>
                  <input
                    type="text"
                    value={newNodeDescription}
                    onChange={(e) => setNewNodeDescription(e.target.value)}
                    placeholder="例: ターゲット層への認知獲得"
                    className="mb-4 w-full rounded-lg border border-subtle px-3 py-2 text-sm text-primary placeholder:text-muted/50 focus:border-accent focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddNode();
                    }}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setShowAddModal(false);
                        setInsertAtIndex(null);
                      }}
                      className="rounded-lg px-3 py-1.5 text-sm text-muted hover:text-primary"
                    >
                      キャンセル
                    </button>
                    <button
                      onClick={handleAddNode}
                      disabled={!newNodeName.trim()}
                      className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      追加
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() => saveProject()}
              className="rounded-lg border border-subtle px-3 py-1.5 text-sm text-primary transition-colors hover:bg-secondary"
            >
              保存
            </button>
            <button
              onClick={() => setStep("export")}
              className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent/90"
            >
              PDF出力
            </button>
          </div>
        </div>

        {/* ファネルフロー図 */}
        <div
          className="flex-1 overflow-y-auto bg-secondary"
          style={{ minHeight: 0 }}
          onClick={() => selectNode(null)}
        >
          {nodes.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center">
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-subtle bg-white p-10 shadow-sm">
                <h3 className="text-lg font-bold text-primary">
                  ファネルが空です
                </h3>
                <p className="max-w-xs text-center text-sm leading-relaxed text-muted">
                  「+ ステップ追加」から最初のステップを追加してください。
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAddModal(true);
                  }}
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90"
                >
                  + 最初のステップを追加
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-center px-4 py-8">
              <div className="flex flex-col items-center">
                {nodes.map((node, index) => {
                  const color = STEP_COLORS[node.type] || "#999";
                  const isSelected = node.id === selectedNodeId;

                  return (
                    <div
                      key={node.id}
                      className="flex flex-col items-center"
                    >
                      {/* 接続線 + 間に挿入ボタン */}
                      {index > 0 && (
                        <div className="group/connector flex flex-col items-center">
                          <div
                            className="w-0.5 bg-muted/40"
                            style={{ height: "14px" }}
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openInsertModal(index);
                            }}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-muted/30 bg-white text-muted opacity-0 transition-all hover:border-accent hover:bg-accent hover:text-white group-hover/connector:opacity-100"
                            title="ここにステップを挿入"
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M6 2v8M2 6h8" />
                            </svg>
                          </button>
                          <div
                            className="w-0.5 bg-muted/40"
                            style={{ height: "6px" }}
                          />
                          <div
                            className="h-0 w-0"
                            style={{
                              borderLeft: "6px solid transparent",
                              borderRight: "6px solid transparent",
                              borderTop: "8px solid #b0aea5",
                            }}
                          />
                          <div style={{ height: "4px" }} />
                        </div>
                      )}

                      {/* ステップカード */}
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          selectNode(node.id);
                        }}
                        className={`group relative w-72 cursor-pointer rounded-xl border-2 bg-white p-4 transition-all ${
                          isSelected
                            ? "shadow-lg ring-1 ring-offset-1"
                            : "shadow-sm hover:shadow-md"
                        }`}
                        style={{
                          borderColor: isSelected ? color : "#ede9e1",
                          ...(isSelected
                            ? {
                                ringColor: color,
                                boxShadow: `0 0 0 1px ${color}20, 0 10px 15px -3px rgba(0, 0, 0, 0.1)`,
                              }
                            : {}),
                        }}
                      >
                        {/* 削除ボタン */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNode(node.id, node.label);
                          }}
                          className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white opacity-0 shadow-sm transition-opacity hover:bg-red-600 group-hover:opacity-100"
                          title="ステップを削除"
                        >
                          x
                        </button>

                        {/* 上下移動ボタン */}
                        <div className="absolute -right-10 top-1/2 flex -translate-y-1/2 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          {index > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveNode(index, index - 1);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-subtle bg-white text-muted shadow-sm transition-colors hover:border-accent hover:text-accent"
                              title="上に移動"
                            >
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M7 11V3M3 6l4-4 4 4" />
                              </svg>
                            </button>
                          )}
                          {index < nodes.length - 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveNode(index, index + 1);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-subtle bg-white text-muted shadow-sm transition-colors hover:border-accent hover:text-accent"
                              title="下に移動"
                            >
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M7 3v8M3 8l4 4 4-4" />
                              </svg>
                            </button>
                          )}
                        </div>

                        {/* ステップ番号バッジ */}
                        <div
                          className="absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
                          style={{ backgroundColor: color }}
                        >
                          {index + 1}
                        </div>

                        {/* カテゴリ */}
                        <div className="mb-2 flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span
                            className="text-xs font-semibold"
                            style={{ color }}
                          >
                            {node.type}
                          </span>
                        </div>

                        {/* ラベル */}
                        <h3 className="mb-1 text-sm font-bold text-primary">
                          {node.label}
                        </h3>

                        {/* 説明 */}
                        <p className="text-xs leading-relaxed text-muted">
                          {node.description}
                        </p>

                        {/* コメント */}
                        {isSelected ? (
                          <textarea
                            onClick={(e) => e.stopPropagation()}
                            value={node.comment || ""}
                            onChange={(e) =>
                              updateNodeComment(node.id, e.target.value)
                            }
                            placeholder="メモを追加..."
                            rows={2}
                            className="mt-2 w-full resize-none rounded-lg border border-subtle bg-secondary/50 px-2.5 py-1.5 text-xs leading-relaxed text-primary placeholder:text-muted/50 focus:border-accent focus:outline-none"
                          />
                        ) : node.comment ? (
                          <p className="mt-2 rounded-lg bg-secondary/50 px-2.5 py-1.5 text-xs leading-relaxed text-slate">
                            {node.comment}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}

                {/* 末尾の余白 */}
                <div style={{ height: "40px" }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* アドバイスパネル */}
      {selectedNodeId && (
        <div className="w-96 border-l border-subtle bg-white overflow-y-auto">
          <AdvicePanel nodeId={selectedNodeId} />
        </div>
      )}
    </div>
  );
}
