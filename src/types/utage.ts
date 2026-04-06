// UTAGE API連携の型定義

// --- UTAGE要素構造 ---
export interface UtageElement {
  type: string;
  content?: string;
  children?: UtageElement[];
  // レイアウトプロパティ
  background_color?: string;
  background_color_to?: string;
  gradient_degree?: string;
  content_width?: string;
  margin_top?: number;
  margin_bottom?: number;
  padding_top?: number;
  padding_bottom?: number;
  padding_side?: number;
  width?: number;
  col_width_1?: number;
  // テキストプロパティ
  font_size?: number;
  font_size_mobile?: number;
  line_height?: string;
  color?: string;
  font_weight?: string;
  // ボタンプロパティ
  button_color?: string;
  link_type?: string;
  link_url?: string;
  link_target?: string;
  sub_content?: string;
  animation?: string;
  icon_right?: string;
  align?: string;
  // 区切り線
  border_color?: string;
  border_width?: number;
  border_style?: string;
  border_radius?: number;
  // 余白
  height?: number;
  height_mobile?: number;
  // デバイス
  device?: string;
  element_name?: string;
  css_class?: string;
}

// --- UTAGE APIレスポンス ---
export interface UtageFunnel {
  funnel_id: string;
  name: string;
}

export interface UtageStep {
  step_id: string;
  name: string;
  step_url?: string;
}

export interface UtagePage {
  page_id: string;
  title: string;
  page_url?: string;
  step_url?: string;
}

// --- エクスポート結果 ---
export interface UtageExportResult {
  success: boolean;
  funnelId: string;
  funnelName: string;
  steps: {
    stepId: string;
    stepName: string;
    pageId: string;
    pageTitle: string;
    stepUrl?: string;
  }[];
  error?: string;
}
