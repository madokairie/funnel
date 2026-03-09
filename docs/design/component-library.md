# Component Library Setup Guide

> Funnel Design App - shadcn/ui + React Flow Custom Components

---

## 1. Base Setup

### 1.1 shadcn/ui

```bash
npx shadcn@latest init
```

設定:
- Style: New York
- Base Color: Neutral
- CSS Variables: Yes
- Tailwind CSS: v4
- React Server Components: Yes

### 1.2 必須パッケージ

```bash
# UI基盤
npm install @radix-ui/react-slot class-variance-authority clsx tailwind-merge

# アニメーション
npm install motion

# アイコン
npm install lucide-react

# ファネルビルダー
npm install @xyflow/react

# フォント
npm install @fontsource/noto-sans-jp @fontsource/poppins @fontsource/lora @fontsource/jetbrains-mono
```

### 1.3 cn() ユーティリティ

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## 2. shadcn/ui コンポーネント

### 2.1 必須コンポーネント

```bash
npx shadcn@latest add button card dialog dropdown-menu input label select separator sheet tabs toast tooltip
```

| コンポーネント | 用途 |
|--------------|------|
| Button | CTA、アクション |
| Card | コンテンツカード、ファネルノード情報 |
| Dialog | モーダル、確認ダイアログ |
| DropdownMenu | コンテキストメニュー |
| Input | テキスト入力 |
| Label | フォームラベル |
| Select | セレクトボックス |
| Separator | セクション区切り |
| Sheet | サイドパネル（アドバイスパネル） |
| Tabs | タブ切り替え |
| Toast | 通知 |
| Tooltip | ツールチップ |

### 2.2 追加コンポーネント（必要に応じて）

```bash
npx shadcn@latest add accordion badge breadcrumb collapsible popover progress scroll-area slider switch textarea toggle
```

---

## 3. CVA バリアント設計

### 3.1 Button バリアント

```typescript
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#1a1f36] text-white hover:bg-[#2a2f46]",
        accent: "bg-[#e8725c] text-white hover:bg-[#d4624c]",
        outline: "border border-[#ede9e1] bg-transparent hover:bg-[#f7f5f2]",
        ghost: "hover:bg-[#f7f5f2]",
        link: "text-[#4a9ba5] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

---

## 4. React Flow カスタムコンポーネント

### 4.1 FunnelNode

ファネルステップを表現するカスタムノード。

```
src/components/funnel/
├── FunnelNode.tsx         # カスタムノード本体
├── FunnelEdge.tsx         # カスタムエッジ（コンバージョン率付き）
├── NodePanel.tsx          # ノード詳細・アドバイスパネル
├── ToolPalette.tsx        # ドラッグ&ドロップパレット
├── FunnelMiniMap.tsx      # ミニマップ
├── FunnelCanvas.tsx       # React Flow キャンバスラッパー
└── node-types/
    ├── ShukyakuNode.tsx   # 集客ノード
    ├── KyouikuNode.tsx    # 教育ノード
    ├── SenbetsuNode.tsx   # 選別ノード
    ├── SalesNode.tsx      # セールスノード
    ├── SeiyakuNode.tsx    # 成約ノード
    └── FollowNode.tsx     # フォローノード
```

### 4.2 ノードカラーマッピング

| ステップ | ボーダー色 | 背景色（Light） | 背景色（Dark） |
|---------|-----------|----------------|----------------|
| 集客 | #4a9ba5 | #edf7f8 | #1a2e30 |
| 教育 | #5b6abf | #eef0f9 | #1e2235 |
| 選別 | #d4913a | #faf3e8 | #2e2518 |
| セールス | #e8725c | #fdf0ed | #2e1e1a |
| 成約 | #c9a84c | #f9f5e8 | #2a2618 |
| フォロー | #6b9b76 | #eff6f1 | #1a2e20 |

### 4.3 FunnelEdge 仕様

- SVGパスで接続
- コンバージョン率をラベル表示
- フロー方向を示すアニメーション（矢印/ドット移動）
- ダークモードでも視認性を確保

### 4.4 NodePanel 仕様

- Sheet コンポーネント（右サイド）をベースに構築
- タブ構成: 設定 / アドバイス / データ
- レスポンシブ: タブレットではBottomSheet、モバイルではフルスクリーン

### 4.5 ToolPalette 仕様

- 左サイドにフローティング配置
- 6ステップタイプをアイコン + ラベルで表示
- ドラッグでキャンバスにノード追加
- Collapsible で折りたたみ可能

---

## 5. アクセシビリティ要件

### 5.1 全コンポーネント共通

- `aria-label` 必須
- キーボード操作対応
- フォーカスリング表示
- コントラスト比 4.5:1 以上

### 5.2 React Flow 固有

- ノードに `role="button"` と `aria-label`
- Tab キーでノード間移動
- Enter/Space でノード選択
- Escape でパネル閉じ

### 5.3 prefers-reduced-motion

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 6. フォント読み込み

```typescript
// src/app/layout.tsx
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-jp/500.css";
import "@fontsource/noto-sans-jp/600.css";
import "@fontsource/noto-sans-jp/700.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/lora/400.css";
import "@fontsource/lora/500.css";
import "@fontsource/jetbrains-mono/400.css";
```

### Tailwind 設定

```css
/* src/app/globals.css (Tailwind v4) */
@theme {
  --font-sans: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif;
  --font-heading: "Poppins", "Noto Sans JP", sans-serif;
  --font-serif: "Lora", Georgia, serif;
  --font-mono: "JetBrains Mono", "Fira Code", monospace;
}
```

---

*CCAGI SDK v7.2.0 - Phase 2: Component Library*
