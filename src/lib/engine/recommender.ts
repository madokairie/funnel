import type {
  ClientConditions,
  FunnelPattern,
  RecommendationResult,
} from "@/types/funnel";
import { FUNNEL_PATTERNS } from "@/data/funnel-patterns";
import { getCaseExamplesByPattern } from "@/data/company-cases";

/**
 * ファネル推薦エンジン
 * 入力条件に基づきスコアリングしてTOP3のファネルパターンを推薦する
 *
 * スコアリング配分:
 * - 価格帯マッチ度: 30%
 * - 集客元マッチ度: 25%
 * - ジャンル適合度: 20%
 * - 信頼度適合度: 15%
 * - フォロワー数補正: 10%
 */
export function recommendFunnels(
  conditions: ClientConditions
): RecommendationResult[] {
  const scored = FUNNEL_PATTERNS.map((pattern) => {
    const score = calculateScore(pattern, conditions);
    const reasons = generateReasons(pattern, conditions, score);
    const warnings = generateWarnings(pattern, conditions);

    return {
      pattern,
      matchScore: Math.round(score * 100),
      reasons,
      warnings,
      examples: getCaseExamplesByPattern(pattern.id, conditions.genre),
    };
  });

  // スコア降順でソートしてTOP3を返す
  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, 3);
}

function calculateScore(
  pattern: FunnelPattern,
  conditions: ClientConditions
): number {
  let score = 0;

  // 価格帯マッチ度 (30%)
  if (pattern.bestFor.priceRange.includes(conditions.priceRange)) {
    score += 0.3;
  } else {
    // 隣接価格帯なら部分スコア
    const priceOrder = ["low", "mid", "high"];
    const patternIdx = pattern.bestFor.priceRange.map((p) =>
      priceOrder.indexOf(p)
    );
    const condIdx = priceOrder.indexOf(conditions.priceRange);
    const minDist = Math.min(...patternIdx.map((i) => Math.abs(i - condIdx)));
    if (minDist === 1) score += 0.1;
  }

  // 集客元マッチ度 (25%)
  const trafficMatchCount = conditions.trafficSource.filter((s) =>
    pattern.bestFor.trafficSource.includes(s)
  ).length;
  if (trafficMatchCount > 0) {
    // マッチするソースがあれば基本スコア + 複数マッチでボーナス
    score += Math.min(0.25, 0.15 + trafficMatchCount * 0.05);
  } else if (
    conditions.trafficSource.length > 1
  ) {
    // 複数チャネル選択しているが直接マッチなし → 部分スコア
    score += 0.15;
  } else if (
    conditions.trafficSource.includes("email") &&
    pattern.bestFor.trafficSource.some((s) => s === "line")
  ) {
    // メルマガはLINE配信系と相性が良い
    score += 0.18;
  }

  // ジャンル適合度 (20%)
  if (pattern.bestFor.genre.includes(conditions.genre)) {
    score += 0.2;
  }

  // 信頼度適合度 (15%)
  if (pattern.bestFor.trustLevel.includes(conditions.trustLevel)) {
    score += 0.15;
  } else {
    // 信頼度が低いのに高信頼度必要なパターンは大幅減点
    const trustOrder = ["low", "mid", "high"];
    const condTrust = trustOrder.indexOf(conditions.trustLevel);
    const reqTrust = Math.min(
      ...pattern.bestFor.trustLevel.map((t) => trustOrder.indexOf(t))
    );
    if (condTrust < reqTrust) {
      score += 0.05;
    } else {
      score += 0.1;
    }
  }

  // フォロワー数補正 (10%)
  score += calculateFollowerBonus(pattern, conditions);

  // 希望・課題テキストによるキーワードボーナス
  score += calculateRequestBonus(pattern, conditions);

  // 備考欄マッチ込みで最大1.30（130%表示）まで許容
  return Math.min(score, 1.30);
}

function calculateFollowerBonus(
  pattern: FunnelPattern,
  conditions: ClientConditions
): number {
  const { followerCount, trafficSource } = conditions;

  // 広告型は フォロワー数に依存しない
  if (
    pattern.bestFor.trafficSource.every(
      (s) => s === "ads_meta" || s === "ads_google"
    )
  ) {
    return 0.08;
  }

  // SNS型はフォロワー数が重要
  if (followerCount >= 10000) return 0.1;
  if (followerCount >= 5000) return 0.07;
  if (followerCount >= 1000) return 0.05;
  if (followerCount >= 500) return 0.03;

  // フォロワー少ない場合、広告型にボーナス
  if (
    trafficSource.includes("ads_meta") ||
    trafficSource.includes("ads_google")
  ) {
    return 0.06;
  }

  return 0.01;
}

/**
 * 希望・課題テキストからキーワードマッチでボーナススコアを付与
 * 備考欄は推薦結果を大きく左右する重要入力。
 * マッチ時は該当パターンを確実にTOP3に押し上げる。
 */
const REQUEST_KEYWORDS: Record<string, string[]> = {
  vsl: ["動画セールス", "VSL", "自動販売", "即決", "短期", "動画レター"],
  auto_webinar: ["ウェビナー", "セミナー自動", "オートウェビナー", "自動セミナー", "録画セミナー"],
  step_video: ["プロダクトローンチ", "ステップ動画", "動画教育", "事前教育", "動画で教育", "信頼構築", "ローンチ動画", "動画ローンチ"],
  challenge: ["チャレンジローンチ", "チャレンジ企画", "チャレンジ", "体験", "参加型", "無料企画", "5日間", "7日間", "期間限定体験", "行動力", "モチベーション"],
  consultation: ["個別相談", "1on1", "面談", "相談", "カウンセリング", "不安", "丁寧に", "ヒアリング"],
  seminar: ["セミナー", "グループ", "説明会", "勉強会", "グループセミナー", "ライブセミナー"],
  line_sequence: ["LINE", "自動化", "配信", "シナリオ", "自動成約", "手離れ", "ステップ配信", "メルマガ", "メール"],
  hybrid: ["複合", "ハイブリッド", "広告とSNS", "大型", "統合", "複数チャネル"],
};

function calculateRequestBonus(
  pattern: FunnelPattern,
  conditions: ClientConditions
): number {
  if (!conditions.funnelRequest) return 0;

  const text = conditions.funnelRequest.toLowerCase();
  const keywords = REQUEST_KEYWORDS[pattern.id] || [];

  let matchCount = 0;
  for (const kw of keywords) {
    if (text.includes(kw.toLowerCase())) {
      matchCount++;
    }
  }

  if (matchCount === 0) return 0;

  // キーワード指定があれば確実にTOP3入りする重み付け
  // 1キーワード=0.35、2つ以上で0.50
  if (matchCount >= 2) return 0.50;
  return 0.35;
}

function getMatchedKeywords(
  pattern: FunnelPattern,
  conditions: ClientConditions
): string[] {
  if (!conditions.funnelRequest) return [];
  const text = conditions.funnelRequest.toLowerCase();
  const keywords = REQUEST_KEYWORDS[pattern.id] || [];
  return keywords.filter((kw) => text.includes(kw.toLowerCase()));
}

function generateReasons(
  pattern: FunnelPattern,
  conditions: ClientConditions,
  score: number
): string[] {
  const reasons: string[] = [];

  if (pattern.bestFor.priceRange.includes(conditions.priceRange)) {
    const priceLabels = { low: "ローチケット", mid: "ミドルチケット", high: "ハイチケット" };
    reasons.push(
      `${priceLabels[conditions.priceRange]}に最適化されたファネル構造`
    );
  }

  if (conditions.trafficSource.some((s) => pattern.bestFor.trafficSource.includes(s))) {
    reasons.push(`お客様の集客元と相性の良いファネル型`);
  }

  if (pattern.bestFor.genre.includes(conditions.genre)) {
    reasons.push(`${conditions.genre}ジャンルでの実績が豊富`);
  }

  if (pattern.bestFor.trustLevel.includes(conditions.trustLevel)) {
    reasons.push(`現在の認知度・信頼度で最大効果を発揮`);
  }

  // 希望テキストマッチの理由追加
  if (conditions.funnelRequest) {
    const matchedKeywords = getMatchedKeywords(pattern, conditions);
    if (matchedKeywords.length > 0) {
      reasons.push(
        `ご希望キーワード「${matchedKeywords.join("」「")}」にマッチ`
      );
    }
  }

  if (reasons.length === 0) {
    reasons.push("条件に部分的にマッチするファネル構造");
  }

  return reasons;
}

function generateWarnings(
  pattern: FunnelPattern,
  conditions: ClientConditions
): string[] {
  const warnings: string[] = [];

  // Day2資料の失敗パターン4つをバリデーション
  // 1. フロントで教育しすぎ
  if (
    pattern.id === "step_video" &&
    conditions.priceRange === "low"
  ) {
    warnings.push(
      "⚠ ローチケットにローンチ動画4本は教育過多の可能性。LINE配信ファネルを検討"
    );
  }

  // 2. 価格帯とファネル長のミスマッチ
  if (
    pattern.steps.length >= 7 &&
    conditions.priceRange === "low"
  ) {
    warnings.push(
      "⚠ ファネルステップが多い。低価格帯は短いファネルの方が成約率が高い傾向"
    );
  }

  // 3. 集客元と相性の悪いファネル型
  if (
    pattern.id === "vsl" &&
    (conditions.trafficSource.includes("instagram") ||
      conditions.trafficSource.includes("x_twitter")) &&
    conditions.followerCount < 5000
  ) {
    warnings.push(
      "⚠ VSLは広告流入向き。SNSオーガニック＋少フォロワーでは効果が限定的"
    );
  }

  // 4. 松尾さん理論: 高額を広告で売るリスク
  if (
    conditions.priceRange === "high" &&
    (conditions.trafficSource.includes("ads_meta") ||
      conditions.trafficSource.includes("ads_google")) &&
    pattern.id === "vsl"
  ) {
    warnings.push(
      "⚠ ハイチケット×広告×VSLはチャージバックリスク高。個別相談を挟むことを推奨"
    );
  }

  return warnings;
}
