// ファネルデザインアプリの型定義

// --- 入力条件 ---
export type Genre = "稼ぐ系" | "非稼ぐ系";

export type PriceRange = "low" | "mid" | "high";

export type TrafficSource =
  | "x_twitter"
  | "youtube"
  | "instagram"
  | "ads_meta"
  | "ads_google"
  | "line"
  | "email";

export type TrustLevel = "low" | "mid" | "high";

export interface ClientConditions {
  genre: Genre;
  subGenre: string;
  priceRange: PriceRange;
  trafficSource: TrafficSource[];
  followerCount: number;
  trustLevel: TrustLevel;
  clientName?: string;
  funnelRequest?: string; // 希望・課題メモ（自由記述）
}

// --- ファネルパターン ---
export type FunnelPatternId =
  | "vsl"
  | "auto_webinar"
  | "step_video"
  | "challenge"
  | "consultation"
  | "seminar"
  | "line_sequence"
  | "hybrid";

export interface FunnelPattern {
  id: FunnelPatternId;
  name: string;
  nameEn: string;
  description: string;
  bestFor: {
    priceRange: PriceRange[];
    trafficSource: TrafficSource[];
    genre: Genre[];
    trustLevel: TrustLevel[];
  };
  steps: FunnelStepTemplate[];
  successRate: string;
  avgConversion: string;
}

// --- ファネルステップ ---
export type StepCategory =
  | "集客"
  | "教育"
  | "選別"
  | "セールス"
  | "成約"
  | "フォロー";

export interface FunnelStepTemplate {
  category: StepCategory;
  name: string;
  description: string;
  recommendedDuration?: string;
  kpiTarget?: string;
}

// --- ビルダー用ノード ---
export interface FunnelNode {
  id: string;
  type: StepCategory;
  label: string;
  description: string;
  position: { x: number; y: number };
  comment?: string;
  advice?: StepAdvice;
  config?: Record<string, unknown>;
}

export interface FunnelEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  conversionRate?: number;
}

// --- アドバイス ---
export interface StepAdvice {
  ruleBasedAdvice: string;
  aiGeneratedAdvice?: string;
  madokaAnalysis?: string;
  checklist: ChecklistItem[];
  examples: CaseExample[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  category: "slippery_slide" | "launch_4elements" | "general";
}

export interface CaseExample {
  companyName: string;
  genre: string;
  summary: string;
  source: "funnel100" | "the_funnel_marketing";
}

// --- 推薦結果 ---
export interface RecommendationResult {
  pattern: FunnelPattern;
  matchScore: number;
  reasons: string[];
  warnings: string[];
  examples: CaseExample[];
}

// --- プロジェクト ---
export interface FunnelProject {
  id: string;
  name: string;
  clientName: string;
  conditions: ClientConditions;
  selectedPattern: FunnelPatternId | null;
  nodes: FunnelNode[];
  edges: FunnelEdge[];
  advices: Record<string, StepAdvice>;
  createdAt: string;
  updatedAt: string;
}

// --- 100社データ ---
export interface CompanyAnalysis {
  id: string;
  companyName: string;
  genre: Genre;
  subGenre: string;
  trafficSource: TrafficSource[];
  followerCount: number;
  priceRange: PriceRange;
  funnelType: FunnelPatternId;
  funnelSteps: {
    category: StepCategory;
    name: string;
    detail: string;
  }[];
  offers: {
    deliveryCount: number;
    deliveryContent: string;
    scenario: string;
  };
  madokaAnalysis: string;
  successPoints: string[];
  review: string;
  source: "funnel100" | "the_funnel_marketing";
}

// --- PDF ---
export interface PdfReportData {
  clientName: string;
  date: string;
  conditions: ClientConditions;
  recommendation: RecommendationResult;
  nodes: FunnelNode[];
  edges: FunnelEdge[];
  advices: Record<string, StepAdvice>;
  kpis: KpiSheet;
}

export interface KpiSheet {
  steps: {
    stepName: string;
    metric: string;
    target: string;
  }[];
}
