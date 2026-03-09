import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ClientConditions,
  RecommendationResult,
  FunnelNode,
  FunnelEdge,
  FunnelPatternId,
  StepAdvice,
  FunnelProject,
} from "@/types/funnel";

interface FunnelStore {
  // 現在の状態
  step: "input" | "result" | "builder" | "export";
  conditions: ClientConditions | null;
  recommendations: RecommendationResult[];
  selectedPatternId: FunnelPatternId | null;
  nodes: FunnelNode[];
  edges: FunnelEdge[];
  advices: Record<string, StepAdvice>;
  selectedNodeId: string | null;

  // プロジェクト管理
  projects: FunnelProject[];
  currentProjectId: string | null;

  // アクション
  setStep: (step: FunnelStore["step"]) => void;
  setConditions: (conditions: ClientConditions) => void;
  setRecommendations: (results: RecommendationResult[]) => void;
  selectPattern: (patternId: FunnelPatternId) => void;
  setNodes: (nodes: FunnelNode[]) => void;
  setEdges: (edges: FunnelEdge[]) => void;
  addNode: (node: FunnelNode) => void;
  insertNodeAt: (index: number, node: FunnelNode) => void;
  moveNode: (fromIndex: number, toIndex: number) => void;
  deleteNode: (nodeId: string) => void;
  updateNodeComment: (nodeId: string, comment: string) => void;
  updateAdvice: (nodeId: string, advice: Partial<StepAdvice>) => void;
  selectNode: (nodeId: string | null) => void;
  saveProject: () => void;
  loadProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  reset: () => void;
}

export const useFunnelStore = create<FunnelStore>()(
  persist(
    (set, get) => ({
      step: "input",
      conditions: null,
      recommendations: [],
      selectedPatternId: null,
      nodes: [],
      edges: [],
      advices: {},
      selectedNodeId: null,
      projects: [],
      currentProjectId: null,

      setStep: (step) => set({ step }),

      setConditions: (conditions) => set({ conditions }),

      setRecommendations: (recommendations) =>
        set({ recommendations, step: "result" }),

      selectPattern: (patternId) => set({ selectedPatternId: patternId }),

      setNodes: (nodes) => set({ nodes }),

      setEdges: (edges) => set({ edges }),

      addNode: (node) =>
        set((state) => ({
          nodes: [...state.nodes, node],
          edges:
            state.nodes.length > 0
              ? [
                  ...state.edges,
                  {
                    id: `e-${state.nodes[state.nodes.length - 1].id}-${node.id}`,
                    source: state.nodes[state.nodes.length - 1].id,
                    target: node.id,
                  },
                ]
              : state.edges,
        })),

      insertNodeAt: (index, node) =>
        set((state) => {
          const newNodes = [...state.nodes];
          newNodes.splice(index, 0, node);
          // エッジを順序から再生成
          const newEdges = newNodes.slice(0, -1).map((n, i) => ({
            id: `e-${n.id}-${newNodes[i + 1].id}`,
            source: n.id,
            target: newNodes[i + 1].id,
          }));
          return { nodes: newNodes, edges: newEdges };
        }),

      moveNode: (fromIndex, toIndex) =>
        set((state) => {
          const newNodes = [...state.nodes];
          const [moved] = newNodes.splice(fromIndex, 1);
          newNodes.splice(toIndex, 0, moved);
          // エッジを順序から再生成
          const newEdges = newNodes.slice(0, -1).map((n, i) => ({
            id: `e-${n.id}-${newNodes[i + 1].id}`,
            source: n.id,
            target: newNodes[i + 1].id,
          }));
          return { nodes: newNodes, edges: newEdges };
        }),

      deleteNode: (nodeId) =>
        set((state) => {
          // このノードに接続しているエッジを見つける
          const incomingEdges = state.edges.filter((e) => e.target === nodeId);
          const outgoingEdges = state.edges.filter((e) => e.source === nodeId);

          // 削除したノードの前後を繋ぎ直す
          const reconnectedEdges: FunnelEdge[] = [];
          for (const incoming of incomingEdges) {
            for (const outgoing of outgoingEdges) {
              reconnectedEdges.push({
                id: `e-${incoming.source}-${outgoing.target}`,
                source: incoming.source,
                target: outgoing.target,
              });
            }
          }

          // 関連エッジを削除し、再接続エッジを追加
          const remainingEdges = state.edges.filter(
            (e) => e.source !== nodeId && e.target !== nodeId
          );

          return {
            nodes: state.nodes.filter((n) => n.id !== nodeId),
            edges: [...remainingEdges, ...reconnectedEdges],
            selectedNodeId:
              state.selectedNodeId === nodeId ? null : state.selectedNodeId,
          };
        }),

      updateNodeComment: (nodeId, comment) =>
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === nodeId ? { ...n, comment } : n
          ),
        })),

      updateAdvice: (nodeId, adviceUpdate) =>
        set((state) => ({
          advices: {
            ...state.advices,
            [nodeId]: {
              ...state.advices[nodeId],
              ...adviceUpdate,
            },
          },
        })),

      selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

      saveProject: () => {
        const state = get();
        if (!state.conditions) return;

        const projectId =
          state.currentProjectId || crypto.randomUUID();
        const project: FunnelProject = {
          id: projectId,
          name: state.conditions.clientName || "無題のプロジェクト",
          clientName: state.conditions.clientName || "",
          conditions: state.conditions,
          selectedPattern: state.selectedPatternId,
          nodes: state.nodes,
          edges: state.edges,
          advices: state.advices,
          createdAt:
            state.projects.find((p) => p.id === projectId)?.createdAt ||
            new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((s) => ({
          currentProjectId: projectId,
          projects: [
            ...s.projects.filter((p) => p.id !== projectId),
            project,
          ],
        }));
      },

      deleteProject: (projectId) => {
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== projectId),
          currentProjectId:
            s.currentProjectId === projectId ? null : s.currentProjectId,
        }));
      },

      loadProject: (projectId) => {
        const state = get();
        const project = state.projects.find((p) => p.id === projectId);
        if (!project) return;

        set({
          currentProjectId: projectId,
          conditions: project.conditions,
          selectedPatternId: project.selectedPattern,
          nodes: project.nodes,
          edges: project.edges,
          advices: project.advices,
          step: project.nodes.length > 0 ? "builder" : "input",
        });
      },

      reset: () =>
        set({
          step: "input",
          conditions: null,
          recommendations: [],
          selectedPatternId: null,
          nodes: [],
          edges: [],
          advices: {},
          selectedNodeId: null,
          currentProjectId: null,
        }),
    }),
    {
      name: "funnel-designer-storage",
      partialize: (state) => ({
        projects: state.projects,
      }),
    }
  )
);
