import type {
  ClientConditions,
  FunnelPattern,
  RecommendationResult,
} from "@/types/funnel";
import { FUNNEL_PATTERNS } from "@/data/funnel-patterns";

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
      examples: [], // 100社DBから後で紐付け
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
  if (pattern.bestFor.trafficSource.includes(conditions.trafficSource)) {
    score += 0.25;
  } else if (
    conditions.trafficSource === "multiple" ||
    pattern.bestFor.trafficSource.includes("multiple")
  ) {
    score += 0.15;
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

  return Math.min(score, 1.0);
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
    trafficSource === "ads_meta" ||
    trafficSource === "ads_google"
  ) {
    return 0.06;
  }

  return 0.01;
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

  if (pattern.bestFor.trafficSource.includes(conditions.trafficSource)) {
    reasons.push(`お客様の集客元と相性の良いファネル型`);
  }

  if (pattern.bestFor.genre.includes(conditions.genre)) {
    reasons.push(`${conditions.genre}ジャンルでの実績が豊富`);
  }

  if (pattern.bestFor.trustLevel.includes(conditions.trustLevel)) {
    reasons.push(`現在の認知度・信頼度で最大効果を発揮`);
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
    (conditions.trafficSource === "instagram" ||
      conditions.trafficSource === "x_twitter") &&
    conditions.followerCount < 5000
  ) {
    warnings.push(
      "⚠ VSLは広告流入向き。SNSオーガニック＋少フォロワーでは効果が限定的"
    );
  }

  // 4. 松尾さん理論: 高額を広告で売るリスク
  if (
    conditions.priceRange === "high" &&
    (conditions.trafficSource === "ads_meta" ||
      conditions.trafficSource === "ads_google") &&
    pattern.id === "vsl"
  ) {
    warnings.push(
      "⚠ ハイチケット×広告×VSLはチャージバックリスク高。個別相談を挟むことを推奨"
    );
  }

  return warnings;
}
