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
  updateAdvice: (nodeId: string, advice: Partial<StepAdvice>) => void;
  selectNode: (nodeId: string | null) => void;
  saveProject: () => void;
  loadProject: (projectId: string) => void;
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
