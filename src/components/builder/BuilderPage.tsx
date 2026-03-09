"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type NodeTypes,
  applyNodeChanges,
  applyEdgeChanges,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useFunnelStore } from "@/lib/store";
import { FunnelStepNode } from "./FunnelStepNode";
import { AdvicePanel } from "@/components/advice-panel/AdvicePanel";
import { STEP_COLORS } from "@/data/funnel-patterns";

export function BuilderPage() {
  const nodes = useFunnelStore((s) => s.nodes);
  const edges = useFunnelStore((s) => s.edges);
  const setNodes = useFunnelStore((s) => s.setNodes);
  const setEdges = useFunnelStore((s) => s.setEdges);
  const selectedNodeId = useFunnelStore((s) => s.selectedNodeId);
  const selectNode = useFunnelStore((s) => s.selectNode);
  const setStep = useFunnelStore((s) => s.setStep);
  const saveProject = useFunnelStore((s) => s.saveProject);

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      funnelStep: FunnelStepNode,
    }),
    []
  );

  // FunnelNode -> ReactFlow Node変換
  const rfNodes: Node[] = useMemo(
    () =>
      nodes.map((node) => ({
        id: node.id,
        type: "funnelStep",
        position: node.position,
        data: {
          label: node.label,
          category: node.type,
          description: node.description,
          color: STEP_COLORS[node.type] || "#999",
          selected: node.id === selectedNodeId,
        },
      })),
    [nodes, selectedNodeId]
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: true,
        style: { stroke: "#b8b0a3", strokeWidth: 2 },
      })),
    [edges]
  );

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      const updated = applyNodeChanges(changes, rfNodes);
      setNodes(
        nodes.map((node) => {
          const rfNode = updated.find((n) => n.id === node.id);
          if (rfNode) {
            return { ...node, position: rfNode.position };
          }
          return node;
        })
      );
    },
    [rfNodes, nodes, setNodes]
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      const updated = applyEdgeChanges(changes, rfEdges);
      setEdges(
        updated.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: typeof e.label === "string" ? e.label : undefined,
        }))
      );
    },
    [rfEdges, setEdges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleSave = () => {
    saveProject();
  };

  return (
    <div className="flex h-[calc(100dvh-65px)]">
      {/* ファネルビルダーキャンバス */}
      <div className="flex-1">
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
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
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

        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          className="bg-secondary"
        >
          <Background color="#e0ddd6" gap={20} />
          <Controls className="rounded-lg border border-subtle bg-white shadow-sm" />
          <MiniMap
            className="rounded-lg border border-subtle shadow-sm"
            maskColor="rgba(250, 248, 245, 0.7)"
          />
        </ReactFlow>
      </div>

      {/* アドバイスパネル */}
      {selectedNodeId && (
        <div className="w-96 border-l border-subtle bg-white">
          <AdvicePanel nodeId={selectedNodeId} />
        </div>
      )}
    </div>
  );
}
