"use client";

import type { CaseExample } from "@/types/funnel";

interface CaseExamplesProps {
  examples: CaseExample[];
}

export function CaseExamples({ examples }: CaseExamplesProps) {
  if (!examples || examples.length === 0) return null;

  return (
    <div className="mb-4">
      <p className="mb-2 text-xs font-semibold text-primary">
        導入事例
      </p>
      <div className="space-y-2">
        {examples.map((ex, i) => (
          <div
            key={i}
            className="rounded-lg border border-subtle bg-secondary/50 px-3 py-2"
          >
            <div className="mb-1 flex items-center gap-2">
              <span className="text-xs font-bold text-primary">
                {ex.companyName}
              </span>
              <span className="rounded-full bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                {ex.genre}
              </span>
              {ex.source === "the_funnel_marketing" && (
                <span className="rounded-full bg-step-follow/10 px-1.5 py-0.5 text-[10px] font-medium text-step-follow">
                  書籍
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-slate">
              {ex.summary}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
