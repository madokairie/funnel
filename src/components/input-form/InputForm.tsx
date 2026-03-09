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

export function InputForm({ onShowHistory }: { onShowHistory: () => void }) {
  const projects = useFunnelStore((s) => s.projects);
  const setConditions = useFunnelStore((s) => s.setConditions);
  const setRecommendations = useFunnelStore((s) => s.setRecommendations);

  const [clientName, setClientName] = useState("");
  const [genre, setGenre] = useState<Genre | "">("");
  const [subGenre, setSubGenre] = useState("");
  const [priceRange, setPriceRange] = useState<PriceRange | "">("");
  const [trafficSources, setTrafficSources] = useState<TrafficSource[]>([]);
  const [followerCount, setFollowerCount] = useState("");
  const [trustLevel, setTrustLevel] = useState<TrustLevel | "">("");
  const [funnelRequest, setFunnelRequest] = useState("");

  const isValid =
    genre && priceRange && trafficSources.length > 0 && trustLevel;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const conditions = {
      genre: genre as Genre,
      subGenre,
      priceRange: priceRange as PriceRange,
      trafficSource: trafficSources,
      followerCount: parseInt(followerCount) || 0,
      trustLevel: trustLevel as TrustLevel,
      clientName,
      funnelRequest: funnelRequest || undefined,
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
          クライアントの状況を入力すると、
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

        {/* 集客元（複数選択） */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            主な集客元
            <span className="ml-1 text-xs text-accent">*</span>
          </label>
          <p className="mb-2 text-xs text-muted">
            トラフィックソースを選択してください（複数選択可）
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
                onClick={() =>
                  setTrafficSources((prev) =>
                    prev.includes(value)
                      ? prev.filter((s) => s !== value)
                      : [...prev, value]
                  )
                }
                className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                  trafficSources.includes(value)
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
            フォロワー数 / リスト数（合計）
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

        {/* ファネル設計の希望・課題 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-primary">
            ファネル設計の希望・課題
            <span className="ml-1 text-xs text-muted">（任意）</span>
          </label>
          <p className="mb-2 text-xs text-muted">
            ファネルに求めること、クライアントの課題、気になっている点などを自由に記入してください。推薦精度が上がります。
          </p>
          <textarea
            value={funnelRequest}
            onChange={(e) => setFunnelRequest(e.target.value)}
            placeholder="例: 不安に思っているユーザーが多いので、動画で事前教育してから個別相談に繋げたい / 自動化を重視したい / LINEの開封率が低いので改善したい"
            rows={4}
            className="w-full resize-none rounded-lg border border-subtle bg-white px-4 py-3 text-sm leading-relaxed outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/20"
          />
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

      {projects.length > 0 && (
        <div className="mt-6 text-center">
          <button
            onClick={onShowHistory}
            className="text-sm text-muted underline hover:text-primary"
          >
            過去のデータを見る（{projects.length}件）
          </button>
        </div>
      )}
    </div>
  );
}
