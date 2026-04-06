import { NextRequest, NextResponse } from "next/server";
import type { FunnelNode, StepAdvice, ClientConditions } from "@/types/funnel";
import type { UtageExportResult } from "@/types/utage";
import {
  convertNodeToUtageElements,
  convertFunnelSummaryToUtageElements,
} from "@/lib/utage/converter";

const UTAGE_API_URL = process.env.UTAGE_API_URL || "https://utage-system.com/api/v1";
const UTAGE_API_KEY = process.env.UTAGE_API_KEY || "";

interface ExportRequest {
  projectName: string;
  conditions: ClientConditions;
  patternName: string;
  matchScore: number;
  nodes: FunnelNode[];
  advices: Record<string, StepAdvice>;
}

async function utageApi(endpoint: string, method: string, body?: unknown) {
  const res = await fetch(`${UTAGE_API_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${UTAGE_API_KEY}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`UTAGE API error (${res.status}): ${text}`);
  }

  return res.json();
}

export async function POST(request: NextRequest) {
  try {
    if (!UTAGE_API_KEY) {
      return NextResponse.json(
        { error: "UTAGE_API_KEY が設定されていません。環境変数を確認してください。" },
        { status: 500 }
      );
    }

    const body: ExportRequest = await request.json();
    const { projectName, conditions, patternName, matchScore, nodes, advices } = body;

    // 1. ファネル作成
    const funnelName = `${projectName || conditions.clientName || "ファネル"}_${new Date().toLocaleDateString("ja-JP")}`;
    const funnelRes = await utageApi("/funnels", "POST", { name: funnelName });
    const funnelId = funnelRes.data?.funnel_id || funnelRes.funnel_id;

    if (!funnelId) {
      throw new Error("ファネルの作成に失敗しました");
    }

    const result: UtageExportResult = {
      success: true,
      funnelId,
      funnelName,
      steps: [],
    };

    // 2. サマリーステップ + ページ作成
    const summaryStepRes = await utageApi(`/funnels/${funnelId}/steps`, "POST", {
      name: "サマリー",
    });
    const summaryStepId = summaryStepRes.data?.step_id || summaryStepRes.step_id;

    const summaryElements = convertFunnelSummaryToUtageElements(
      conditions,
      patternName,
      nodes,
      matchScore
    );

    const summaryPageRes = await utageApi(
      `/funnels/${funnelId}/steps/${summaryStepId}/pages`,
      "POST",
      {
        title: "ファネル設計サマリー",
        page_title: `${funnelName} - サマリー`,
        pc_width: 800,
        border_type: "none",
        elements: summaryElements,
        is_no_index: 1,
      }
    );

    result.steps.push({
      stepId: summaryStepId,
      stepName: "サマリー",
      pageId: summaryPageRes.data?.page_id || summaryPageRes.page_id,
      pageTitle: "ファネル設計サマリー",
      stepUrl: summaryStepRes.data?.step_url || summaryPageRes.data?.step_url,
    });

    // 3. 各ステップのページ作成
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const advice = advices[node.id];

      const stepRes = await utageApi(`/funnels/${funnelId}/steps`, "POST", {
        name: `STEP${i + 1}: ${node.label}`,
      });
      const stepId = stepRes.data?.step_id || stepRes.step_id;

      const pageElements = convertNodeToUtageElements(
        node,
        i,
        nodes.length,
        advice
      );

      const pageRes = await utageApi(
        `/funnels/${funnelId}/steps/${stepId}/pages`,
        "POST",
        {
          title: `STEP${i + 1}: ${node.label}`,
          page_title: `${node.label} - ${node.type}`,
          pc_width: 800,
          border_type: "none",
          elements: pageElements,
          is_no_index: 1,
        }
      );

      result.steps.push({
        stepId,
        stepName: `STEP${i + 1}: ${node.label}`,
        pageId: pageRes.data?.page_id || pageRes.page_id,
        pageTitle: `STEP${i + 1}: ${node.label}`,
        stepUrl: stepRes.data?.step_url || pageRes.data?.step_url,
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "不明なエラーが発生しました";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
