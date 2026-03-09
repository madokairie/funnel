# Responsive Design Guidelines

> Funnel Design App - レスポンシブデザインガイドライン

---

## 1. 戦略: デスクトップファースト

ファネルビルダーはPC操作が主であるため、デスクトップファーストで設計する。
モバイル・タブレットでは閲覧・簡易操作に最適化する。

---

## 2. ブレークポイント

| トークン | サイズ | デバイス | Tailwind |
|---------|--------|---------|----------|
| sm | 640px | モバイル（縦） | `sm:` |
| md | 768px | タブレット（縦） | `md:` |
| lg | 1024px | タブレット（横）/ 小型PC | `lg:` |
| xl | 1280px | デスクトップ | `xl:` |
| 2xl | 1536px | 大画面デスクトップ | `2xl:` |

### デスクトップファーストの記述パターン

```css
/* デフォルト: デスクトップ */
.container { display: grid; grid-template-columns: 1fr 1fr 1fr; }

/* lg以下: タブレット */
@media (max-width: 1023px) { ... }

/* md以下: タブレット縦 */
@media (max-width: 767px) { ... }

/* sm以下: モバイル */
@media (max-width: 639px) { ... }
```

Tailwind v4 ではカスタムバリアントで `max-*:` を使用:

```html
<div class="grid grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1">
```

---

## 3. 画面別レスポンシブ対応

### 3.1 条件入力画面

| 要素 | デスクトップ (xl+) | タブレット (md-lg) | モバイル (sm以下) |
|------|-------------------|-------------------|------------------|
| レイアウト | 2カラム（入力 + プレビュー） | 1カラム（タブ切替） | 1カラム（タブ切替） |
| フォーム | フル表示 | フル表示 | フル表示 |
| プレビュー | 常時表示 | タブで切替 | タブで切替 |
| 送信ボタン | フォーム下部 | フォーム下部 | 画面下部固定 |

### 3.2 推薦結果画面

| 要素 | デスクトップ (xl+) | タブレット (md-lg) | モバイル (sm以下) |
|------|-------------------|-------------------|------------------|
| レイアウト | 3カラム比較 | 2カラム | 縦スクロール |
| カード | 横並び | 2列グリッド | 1列スタック |
| 詳細表示 | インライン展開 | モーダル | フルスクリーン |
| CTA | 各カード内 | 各カード内 | 画面下部固定 |

### 3.3 ファネルビルダー

| 要素 | デスクトップ (xl+) | タブレット (md-lg) | モバイル (sm以下) |
|------|-------------------|-------------------|------------------|
| キャンバス | フル機能 | 簡易表示（閲覧中心） | 閲覧のみ |
| ToolPalette | 左サイド固定 | 上部ツールバー | 非表示 |
| NodePanel | 右サイドSheet | BottomSheet | フルスクリーン |
| MiniMap | 右下固定 | 右下固定 | 非表示 |
| D&D操作 | 有効 | 無効（タップで追加） | 無効 |
| ズーム | マウスホイール + ピンチ | ピンチ | ピンチ |

### 3.4 アドバイスパネル

| 要素 | デスクトップ (xl+) | タブレット (md-lg) | モバイル (sm以下) |
|------|-------------------|-------------------|------------------|
| 表示形式 | サイドパネル (Sheet) | BottomSheet (50%) | フルスクリーン |
| 幅 | 400px | 100% | 100% |
| 閉じ方 | Xボタン / Escape | スワイプダウン | 戻るボタン |

### 3.5 PDF出力

| 要素 | デスクトップ (xl+) | タブレット (md-lg) | モバイル (sm以下) |
|------|-------------------|-------------------|------------------|
| プレビュー | インライン表示 | インライン表示 | なし（直接DL） |
| 操作 | プレビュー + ダウンロード | プレビュー + ダウンロード | ダウンロードのみ |

---

## 4. レイアウトパターン

### 4.1 コンテナ

```html
<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
  <!-- コンテンツ -->
</div>
```

| ブレークポイント | max-width | padding |
|----------------|-----------|---------|
| sm | 100% | 16px |
| md | 100% | 24px |
| lg | 1024px | 32px |
| xl | 1280px | 32px |
| 2xl | 1536px | 32px |

### 4.2 グリッドシステム

```html
<!-- 推薦結果 -->
<div class="grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-md:grid-cols-1">

<!-- ダッシュボード -->
<div class="grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-md:grid-cols-1">
```

### 4.3 サイドバーレイアウト

```html
<!-- ファネルビルダー -->
<div class="flex h-dvh">
  <!-- ToolPalette: タブレット以下では上部に移動 -->
  <aside class="w-60 shrink-0 border-r max-lg:hidden">
    <!-- サイドパレット -->
  </aside>

  <!-- キャンバス -->
  <main class="flex-1 relative">
    <!-- React Flow -->
  </main>

  <!-- NodePanel -->
  <!-- デスクトップ: Sheet / タブレット: BottomSheet / モバイル: フルスクリーン -->
</div>
```

---

## 5. タイポグラフィのレスポンシブ

| 要素 | デスクトップ | タブレット | モバイル |
|------|------------|-----------|---------|
| h1 | 2.5rem (40px) | 2rem (32px) | 1.75rem (28px) |
| h2 | 2rem (32px) | 1.75rem (28px) | 1.5rem (24px) |
| h3 | 1.5rem (24px) | 1.25rem (20px) | 1.125rem (18px) |
| body | 1rem (16px) | 1rem (16px) | 1rem (16px) |
| small | 0.875rem (14px) | 0.875rem (14px) | 0.875rem (14px) |

```html
<h1 class="text-[2.5rem] max-lg:text-[2rem] max-md:text-[1.75rem] font-bold">
```

---

## 6. タッチ対応

### 6.1 タッチターゲット

- 最小サイズ: 44px x 44px
- ボタン間の間隔: 8px以上

```html
<button class="min-h-[44px] min-w-[44px] p-3">
```

### 6.2 スワイプジェスチャー

| ジェスチャー | アクション | 画面 |
|------------|----------|------|
| 左スワイプ | 次のカード | 推薦結果 |
| 右スワイプ | 前のカード | 推薦結果 |
| 下スワイプ | パネルを閉じる | BottomSheet |
| ピンチ | ズーム | ファネルビルダー |

### 6.3 ホバー vs タップ

```css
/* ホバー効果はポインターデバイスのみ */
@media (hover: hover) and (pointer: fine) {
  .card:hover {
    transform: translateY(-2px);
  }
}
```

Tailwind:
```html
<div class="hover:[@media(hover:hover)]:translate-y-[-2px]">
```

---

## 7. 高さの扱い

### 7.1 dvh の使用

ファネルビルダーなど全画面表示には `h-dvh` を使用（モバイルブラウザのアドレスバー対応）。

```html
<div class="h-dvh">
  <!-- ファネルビルダー全画面 -->
</div>
```

### 7.2 Safe Area

ノッチ付きデバイス対応:

```html
<div class="pb-[env(safe-area-inset-bottom)]">
  <!-- 下部固定ボタン -->
</div>
```

---

## 8. 画像・メディア

### 8.1 レスポンシブ画像

```html
<img
  src="/image.webp"
  srcset="/image-640.webp 640w, /image-1024.webp 1024w, /image-1536.webp 1536w"
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
  alt="説明"
  loading="lazy"
  decoding="async"
/>
```

### 8.2 アイコンサイズ

| コンテキスト | デスクトップ | モバイル |
|------------|------------|---------|
| ナビゲーション | 20px | 24px |
| ボタン内 | 16px | 20px |
| ツールパレット | 24px | 28px |

---

## 9. パフォーマンス考慮

### 9.1 条件付きレンダリング

React Flow キャンバスはモバイルでは軽量版をレンダリング:

```typescript
const isMobile = useMediaQuery("(max-width: 767px)");

return isMobile ? <FunnelListView /> : <FunnelCanvasView />;
```

### 9.2 遅延読み込み

```typescript
const FunnelCanvas = lazy(() => import("./FunnelCanvas"));
const NodePanel = lazy(() => import("./NodePanel"));
```

### 9.3 フォント最適化

```html
<link rel="preload" href="/fonts/NotoSansJP-Regular.woff2" as="font" crossorigin />
```

重要なフォントのみプリロード。残りは `font-display: swap` で遅延読み込み。

---

## 10. テスト方針

### 10.1 ブレークポイント別テスト

| ブレークポイント | テスト対象ビューポート |
|----------------|---------------------|
| モバイル | 375 x 812 (iPhone) |
| タブレット縦 | 768 x 1024 (iPad) |
| タブレット横 | 1024 x 768 (iPad横) |
| デスクトップ | 1440 x 900 |
| 大画面 | 1920 x 1080 |

### 10.2 Playwright ビューポート設定

```typescript
const viewports = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];
```

---

*CCAGI SDK v7.2.0 - Phase 2: Responsive Guidelines*
