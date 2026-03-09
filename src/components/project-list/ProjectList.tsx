"use client";

import { useFunnelStore } from "@/lib/store";
import { FUNNEL_PATTERNS } from "@/data/funnel-patterns";
import {
  PRICE_RANGE_LABELS,
  TRAFFIC_SOURCE_LABELS,
  GENRE_LABELS,
} from "@/data/funnel-patterns";

export function ProjectList({ onClose }: { onClose: () => void }) {
  const projects = useFunnelStore((s) => s.projects);
  const loadProject = useFunnelStore((s) => s.loadProject);
  const deleteProject = useFunnelStore((s) => s.deleteProject);

  const sortedProjects = [...projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const getPatternName = (id: string | null) =>
    FUNNEL_PATTERNS.find((p) => p.id === id)?.name || "未選択";

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const handleLoad = (projectId: string) => {
    loadProject(projectId);
    onClose();
  };

  const handleDelete = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    if (window.confirm("このプロジェクトを削除しますか？")) {
      deleteProject(projectId);
    }
  };

  if (sortedProjects.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12 text-center">
        <p className="mb-2 text-lg font-medium text-primary">
          保存済みデータがありません
        </p>
        <p className="mb-6 text-sm text-muted">
          ファネル設計を保存すると、ここから参照・再利用できます
        </p>
        <button
          onClick={onClose}
          className="rounded-lg border border-accent bg-white px-6 py-2.5 text-sm font-semibold text-accent hover:bg-accent/5"
        >
          新規作成に戻る
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-primary">
            過去のデータ
          </h2>
          <p className="mt-1 text-sm text-muted">
            {sortedProjects.length}件のプロジェクト
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg border border-subtle px-4 py-2 text-sm font-medium text-primary hover:bg-secondary"
        >
          戻る
        </button>
      </div>

      <div className="space-y-3">
        {sortedProjects.map((project) => (
          <div
            key={project.id}
            onClick={() => handleLoad(project.id)}
            className="group cursor-pointer rounded-xl border border-subtle bg-white p-5 transition-all hover:border-accent hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <h3 className="truncate text-base font-bold text-primary">
                    {project.clientName || "無題のプロジェクト"}
                  </h3>
                  {project.selectedPattern && (
                    <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                      {getPatternName(project.selectedPattern)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  <span>
                    {GENRE_LABELS[project.conditions.genre]?.split("（")[0] ||
                      project.conditions.genre}
                  </span>
                  <span>
                    {PRICE_RANGE_LABELS[project.conditions.priceRange]?.split(
                      "（"
                    )[0] || project.conditions.priceRange}
                  </span>
                  <span>
                    {project.conditions.trafficSource.map((s) => TRAFFIC_SOURCE_LABELS[s] || s).join("、")}
                  </span>
                  {project.conditions.followerCount > 0 && (
                    <span>
                      {project.conditions.followerCount.toLocaleString()}
                      フォロワー
                    </span>
                  )}
                </div>

                {project.conditions.funnelRequest && (
                  <p className="mt-2 line-clamp-1 text-xs text-slate">
                    {project.conditions.funnelRequest}
                  </p>
                )}

                <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                  <span>{formatDate(project.updatedAt)}</span>
                  <span>{project.nodes.length}ステップ</span>
                </div>
              </div>

              <button
                onClick={(e) => handleDelete(e, project.id)}
                className="shrink-0 rounded-lg p-2 text-muted opacity-0 transition-all hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                title="削除"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
