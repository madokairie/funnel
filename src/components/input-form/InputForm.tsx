"use client";

import { useState } from "react";
import { useFunnelStore } from "@/lib/store";
import { recommendFunnels } from "@/lib/engine/recommender";
import type {
  Genre,
  PriceRange,
  TrafficSource,
  TrustLevel,
} from "@/types/funnel";
import {
  GENRE_LABELS,
  PRICE_RANGE_LABELS,
  TRAFFIC_SOURCE_LABELS,
  TRUST_LEVEL_LABELS,
} from "@/data/funnel-patterns";

export function InputForm() {
  const setConditions = useFunnelStore((s) => s.setConditions);
  const setRecommendations = useFunnelStore((s) => s.setRecommendations);

  const [clientName, setClientName] = useState("");
  const [genre, setGenre] = useState<Genre | "">("");
  const [subGenre, setSubGenre] = useState("");
  const [priceRange, setPriceRange] = useState<PriceRange | "">("");
  const [trafficSource, setTrafficSource] = useState<TrafficSource | "">("");
  const [followerCount, setFollowerCount] = useState("");
  const [trustLevel, setTrustLevel] = useState<TrustLevel | "">("");

  const isValid =
    genre && priceRange && trafficSource && trustLevel;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const conditions = {
      genre: genre as Genre,
      subGenre,
      priceRange: priceRange as PriceRange,
      trafficSource: trafficSource as TrafficSource,
      followerCount: parseInt(followerCount) || 0,
      trustLevel: trustLevel as TrustLevel,
      clientName,
    };

    setConditions(conditions);
    const results = recommendFunnels(conditions);
    setRecommendations(results);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-primary">
          ファネル設計を始める
        </h1>
        <p className="text-base text-slate">
          クライアントの状況を入力すると、100社分析データに基づいて
          <br />
          最適なセールスファネルを推薦します
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* クライアント名 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            クライアント名
            <span className="ml-1 text-xs text-muted">（任意）</span>
          </label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="例: 山田太郎 様"
            className="w-full rounded-lg border border-subtle bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/20"
          />
        </div>

        {/* ジャンル */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            ジャンル
            <span className="ml-1 text-xs text-accent">*</span>
          </label>
          <p className="mb-2 text-xs text-muted">
            商品・サービスのカテゴリを選択してください
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(GENRE_LABELS) as [Genre, string][]).map(
              ([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setGenre(value)}
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                    genre === value
                      ? "border-accent bg-accent/5 font-medium text-accent"
                      : "border-subtle bg-white text-primary hover:border-muted"
                  }`}
                >
                  {label}
                </button>
              )
            )}
          </div>
          {genre && (
            <input
              type="text"
              value={subGenre}
              onChange={(e) => setSubGenre(e.target.value)}
              placeholder="具体的なジャンル（例: コーチング、美容サロン）"
              className="mt-2 w-full rounded-lg border border-subtle bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-accent"
            />
          )}
        </div>

        {/* 価格帯 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            価格帯
            <span className="ml-1 text-xs text-accent">*</span>
          </label>
          <p className="mb-2 text-xs text-muted">
            メイン商品の価格帯を選択してください
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              Object.entries(PRICE_RANGE_LABELS) as [PriceRange, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setPriceRange(value)}
                className={`rounded-lg border px-4 py-3 text-center text-sm transition-all ${
                  priceRange === value
                    ? "border-accent bg-accent/5 font-medium text-accent"
                    : "border-subtle bg-white text-primary hover:border-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* 集客元 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            主な集客元
            <span className="ml-1 text-xs text-accent">*</span>
          </label>
          <p className="mb-2 text-xs text-muted">
            メインのトラフィックソースを選択してください
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              Object.entries(TRAFFIC_SOURCE_LABELS) as [
                TrafficSource,
                string,
              ][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTrafficSource(value)}
                className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                  trafficSource === value
                    ? "border-accent bg-accent/5 font-medium text-accent"
                    : "border-subtle bg-white text-primary hover:border-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* フォロワー数 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            フォロワー数 / リスト数
          </label>
          <p className="mb-2 text-xs text-muted">
            SNSフォロワー数またはLINE登録者数を入力してください
          </p>
          <input
            type="number"
            value={followerCount}
            onChange={(e) => setFollowerCount(e.target.value)}
            placeholder="例: 5000"
            min={0}
            className="w-full rounded-lg border border-subtle bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/20"
          />
        </div>

        {/* 信頼度 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            信頼度レベル
            <span className="ml-1 text-xs text-accent">*</span>
          </label>
          <p className="mb-2 text-xs text-muted">
            業界での認知度・実績のレベルを選択してください
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              Object.entries(TRUST_LEVEL_LABELS) as [TrustLevel, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTrustLevel(value)}
                className={`rounded-lg border px-4 py-3 text-center text-sm transition-all ${
                  trustLevel === value
                    ? "border-accent bg-accent/5 font-medium text-accent"
                    : "border-subtle bg-white text-primary hover:border-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* 送信ボタン */}
        <button
          type="submit"
          disabled={!isValid}
          className="w-full rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          最適なファネルを推薦する
        </button>
      </form>
    </div>
  );
}
