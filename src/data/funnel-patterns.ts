import type { FunnelPattern } from "@/types/funnel";

export const FUNNEL_PATTERNS: FunnelPattern[] = [
  {
    id: "vsl",
    name: "VSLファネル",
    nameEn: "Video Sales Letter Funnel",
    description:
      "動画セールスレターで即決を促す短期決戦型。広告からの流入に最適で、中〜高額商品の自動販売に強い。",
    bestFor: {
      priceRange: ["mid", "high"],
      trafficSource: ["ads_meta", "ads_google"],
      genre: ["稼ぐ系", "非稼ぐ系"],
      trustLevel: ["mid", "high"],
    },
    steps: [
      { category: "集客", name: "広告", description: "Meta/Google広告で見込み客を集める" },
      { category: "教育", name: "オプトインページ", description: "メールorLINE登録を促す" },
      { category: "セールス", name: "VSL動画", description: "15〜45分の動画セールスレター" },
      { category: "成約", name: "決済ページ", description: "動画直後に決済へ誘導" },
      { category: "フォロー", name: "アップセル", description: "購入者にワンタイムオファー" },
    ],
    successRate: "成約率 2〜8%",
    avgConversion: "オプトイン率 20〜40%",
  },
  {
    id: "auto_webinar",
    name: "オートウェビナーファネル",
    nameEn: "Auto Webinar Funnel",
    description:
      "事前収録のウェビナーを自動配信し、個別相談に誘導するハイチケット向きの王道型。UTAGEとの相性抜群。",
    bestFor: {
      priceRange: ["high"],
      trafficSource: ["ads_meta", "ads_google", "x_twitter", "youtube"],
      genre: ["稼ぐ系", "非稼ぐ系", "UTAGE受講生"],
      trustLevel: ["mid", "high"],
    },
    steps: [
      { category: "集客", name: "広告/SNS", description: "ウェビナー登録を促す" },
      { category: "教育", name: "ウェビナー登録ページ", description: "日時選択式の登録" },
      { category: "教育", name: "オートウェビナー", description: "60〜90分の自動セミナー" },
      { category: "選別", name: "アンケート", description: "参加者の本気度を選別" },
      { category: "セールス", name: "個別相談", description: "1on1でクロージング" },
      { category: "成約", name: "契約", description: "申込・決済" },
      { category: "フォロー", name: "オンボーディング", description: "初期サポート開始" },
    ],
    successRate: "個別相談成約率 20〜50%",
    avgConversion: "ウェビナー参加率 30〜60%",
  },
  {
    id: "step_video",
    name: "ステップ動画ファネル（ローンチ型）",
    nameEn: "Step Video Launch Funnel",
    description:
      "4本のローンチ動画で教育→欲求喚起→セールスを行う。SNSからの信頼構築に最適。えるさんのローンチ4要素理論を活用。",
    bestFor: {
      priceRange: ["mid", "high"],
      trafficSource: ["x_twitter", "youtube", "instagram", "line"],
      genre: ["稼ぐ系", "非稼ぐ系", "UTAGE受講生"],
      trustLevel: ["low", "mid", "high"],
    },
    steps: [
      { category: "集客", name: "SNS/LINE登録", description: "LINE特典で登録を促す（1本動画に集約）" },
      {
        category: "教育",
        name: "特典動画",
        description: "30分1本のノウハウ動画（セールスしない）",
        recommendedDuration: "30分",
      },
      {
        category: "教育",
        name: "ローンチ動画1: 認知の上書き",
        description: "視聴者の思い込みを再定義する",
      },
      {
        category: "教育",
        name: "ローンチ動画2: MECE分解",
        description: "解決策を抜け漏れなく整理して納得感を生む",
      },
      {
        category: "セールス",
        name: "ローンチ動画3: 活望生成",
        description: "「必要」を「欲しい」に変える。受講生事例の深掘り",
      },
      {
        category: "セールス",
        name: "ローンチ動画4: 供給提示",
        description: "課題→手段→ベネフィットのセットで商品説明",
      },
      { category: "成約", name: "申込ページ", description: "期間限定の申込受付" },
      { category: "フォロー", name: "フォローアップ", description: "未購入者へのリマインド配信" },
    ],
    successRate: "リスト成約率 5〜15%",
    avgConversion: "LINE特典視聴率 60〜80%",
  },
  {
    id: "challenge",
    name: "チャレンジファネル",
    nameEn: "Challenge Funnel",
    description:
      "3〜7日間の参加型プログラムで体験→信頼構築→アップセル。低〜中額商品のエントリーに最適。",
    bestFor: {
      priceRange: ["low", "mid"],
      trafficSource: ["instagram", "x_twitter", "line"],
      genre: ["非稼ぐ系", "実店舗"],
      trustLevel: ["low", "mid"],
    },
    steps: [
      { category: "集客", name: "チャレンジ募集", description: "無料/低額のチャレンジ参加を募る" },
      { category: "教育", name: "Day1〜Day7", description: "毎日のタスク配信で小さな成功体験" },
      { category: "選別", name: "完走確認", description: "最後まで参加した人を選別" },
      { category: "セールス", name: "特別オファー", description: "チャレンジ完走者限定のオファー" },
      { category: "成約", name: "決済", description: "期間限定価格で成約" },
      { category: "フォロー", name: "コミュニティ", description: "購入者コミュニティへ招待" },
    ],
    successRate: "チャレンジ→成約 10〜25%",
    avgConversion: "チャレンジ完走率 30〜50%",
  },
  {
    id: "consultation",
    name: "個別相談ファネル",
    nameEn: "Consultation Funnel",
    description:
      "1on1の個別相談でクロージングするハイタッチ型。高額商品で信頼構築が必要な場合に最適。",
    bestFor: {
      priceRange: ["high"],
      trafficSource: ["x_twitter", "youtube", "instagram"],
      genre: ["稼ぐ系", "非稼ぐ系"],
      trustLevel: ["low", "mid"],
    },
    steps: [
      { category: "集客", name: "SNS発信", description: "専門性を示すコンテンツ発信" },
      { category: "教育", name: "LINE教育シーケンス", description: "5〜10通の価値提供配信" },
      { category: "選別", name: "申込フォーム", description: "本気度を測る事前アンケート" },
      { category: "セールス", name: "個別相談（60分）", description: "課題ヒアリング→提案→クロージング" },
      { category: "成約", name: "契約", description: "申込・決済" },
      { category: "フォロー", name: "キックオフ", description: "初回セッション実施" },
    ],
    successRate: "個別相談成約率 30〜60%",
    avgConversion: "LINE→相談申込 5〜15%",
  },
  {
    id: "seminar",
    name: "セミナーファネル",
    nameEn: "Seminar Funnel",
    description:
      "グループセミナーで一斉にセールスする効率型。中〜高額商品を複数人にまとめて提案。",
    bestFor: {
      priceRange: ["mid", "high"],
      trafficSource: ["ads_meta", "x_twitter", "youtube"],
      genre: ["稼ぐ系", "非稼ぐ系", "UTAGE受講生"],
      trustLevel: ["mid", "high"],
    },
    steps: [
      { category: "集客", name: "セミナー募集", description: "無料/低額セミナーの集客" },
      { category: "教育", name: "セミナー（120分）", description: "価値提供＋問題提起" },
      { category: "セールス", name: "セミナー内セールス", description: "セミナー後半でオファー" },
      { category: "選別", name: "個別相談誘導", description: "興味ある人を個別相談へ" },
      { category: "成約", name: "個別相談", description: "詳細説明＋クロージング" },
      { category: "フォロー", name: "アフターフォロー", description: "未成約者への追加配信" },
    ],
    successRate: "セミナー→成約 10〜30%",
    avgConversion: "セミナー参加率 40〜70%",
  },
  {
    id: "line_sequence",
    name: "LINE配信ファネル",
    nameEn: "LINE Sequence Funnel",
    description:
      "LINEのシナリオ配信のみで自動成約まで持っていく完全自動型。低〜中額商品に最適。",
    bestFor: {
      priceRange: ["low", "mid"],
      trafficSource: ["instagram", "x_twitter", "line"],
      genre: ["非稼ぐ系", "実店舗", "UTAGE受講生"],
      trustLevel: ["mid", "high"],
    },
    steps: [
      { category: "集客", name: "LINE登録", description: "特典で登録を促す" },
      { category: "教育", name: "配信Day1〜3", description: "価値提供＋ストーリー" },
      { category: "教育", name: "配信Day4〜7", description: "問題提起＋解決策提示" },
      { category: "セールス", name: "配信Day8〜10", description: "オファー＋限定特典" },
      { category: "成約", name: "決済リンク", description: "LINE内で決済完了" },
      { category: "フォロー", name: "購入者配信", description: "自動配信でアップセル" },
    ],
    successRate: "リスト成約率 3〜10%",
    avgConversion: "開封率 60〜80%",
  },
  {
    id: "hybrid",
    name: "ハイブリッドファネル",
    nameEn: "Hybrid Funnel",
    description:
      "広告＋SNSの複数チャネルを統合する最上位ファネル。大型ローンチや高額商品に。",
    bestFor: {
      priceRange: ["high"],
      trafficSource: ["multiple"],
      genre: ["稼ぐ系"],
      trustLevel: ["high"],
    },
    steps: [
      { category: "集客", name: "広告＋SNS同時展開", description: "複数チャネルで認知拡大" },
      { category: "教育", name: "LINE登録→特典動画", description: "30分1本の集約型特典" },
      { category: "教育", name: "ローンチ動画シリーズ", description: "4本の教育動画" },
      { category: "選別", name: "ウェビナー", description: "本気度の高い人を集約" },
      { category: "セールス", name: "個別相談", description: "ハイタッチでクロージング" },
      { category: "成約", name: "契約", description: "高額商品の成約" },
      { category: "フォロー", name: "VIPサポート", description: "手厚いオンボーディング" },
    ],
    successRate: "全体成約率 5〜15%",
    avgConversion: "LINE登録→ウェビナー参加 20〜40%",
  },
];

export const STEP_COLORS: Record<string, string> = {
  集客: "#4a9ba5",
  教育: "#5b6abf",
  選別: "#d4913a",
  セールス: "#e8725c",
  成約: "#c9a84c",
  フォロー: "#6b9b76",
};

export const PRICE_RANGE_LABELS: Record<string, string> = {
  low: "ローチケット（〜5万円）",
  mid: "ミドルチケット（5〜30万円）",
  high: "ハイチケット（30万円〜）",
};

export const TRAFFIC_SOURCE_LABELS: Record<string, string> = {
  x_twitter: "X (Twitter)",
  youtube: "YouTube",
  instagram: "Instagram",
  ads_meta: "広告 (Meta)",
  ads_google: "広告 (Google)",
  line: "LINE",
  multiple: "複合（複数チャネル）",
};

export const GENRE_LABELS: Record<string, string> = {
  稼ぐ系: "稼ぐ系（ビジネス・副業・投資）",
  非稼ぐ系: "非稼ぐ系（美容・健康・恋愛・スピリチュアル等）",
  実店舗: "実店舗系",
  UTAGE受講生: "UTAGE受講生",
};

export const TRUST_LEVEL_LABELS: Record<string, string> = {
  low: "低（無名・実績少ない）",
  mid: "中（一定の認知・実績あり）",
  high: "高（業界有名人・大量実績）",
};
