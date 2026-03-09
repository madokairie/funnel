"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";

interface FunnelStepData {
  label: string;
  category: string;
  description: string;
  color: string;
  selected: boolean;
}

export function FunnelStepNode({ data }: NodeProps) {
  const { label, category, description, color, selected } =
    data as unknown as FunnelStepData;

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-muted" />
      <div
        className={`w-56 rounded-xl border-2 bg-white p-4 transition-all ${
          selected ? "shadow-lg" : "shadow-sm hover:shadow-md"
        }`}
        style={{
          borderColor: selected ? color : "#ede9e1",
        }}
      >
        <div className="mb-2 flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span
            className="text-xs font-semibold"
            style={{ color }}
          >
            {category}
          </span>
        </div>
        <h3 className="mb-1 text-sm font-bold text-primary">{label}</h3>
        <p className="text-xs leading-relaxed text-slate">{description}</p>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-muted" />
    </>
  );
}
