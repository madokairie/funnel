"use client";

import { useFunnelStore } from "@/lib/store";

export function Header() {
  const step = useFunnelStore((s) => s.step);
  const reset = useFunnelStore((s) => s.reset);

  const steps = [
    { id: "input", label: "条件入力", num: 1 },
    { id: "result", label: "推薦結果", num: 2 },
    { id: "builder", label: "ファネル設計", num: 3 },
    { id: "export", label: "PDF出力", num: 4 },
  ] as const;

  const currentIdx = steps.findIndex((s) => s.id === step);

  return (
    <header className="border-b border-subtle bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <button
          onClick={reset}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-primary"
        >
          <span className="text-accent">&#9670;</span>
          Funnel Designer
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  i <= currentIdx
                    ? "bg-accent/10 text-accent"
                    : "text-muted"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                    i <= currentIdx
                      ? "bg-accent text-white"
                      : "bg-subtle text-muted"
                  }`}
                >
                  {s.num}
                </span>
                {s.label}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`mx-1 h-px w-6 ${
                    i < currentIdx ? "bg-accent" : "bg-subtle"
                  }`}
                />
              )}
            </div>
          ))}
        </nav>

        <div className="text-sm text-muted">by Madoka</div>
      </div>
    </header>
  );
}
