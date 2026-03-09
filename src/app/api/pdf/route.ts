import { NextRequest, NextResponse } from "next/server";

/**
 * PDF生成API
 * クライアントサイドからファネルデータを受け取り、PDFを生成して返す
 * MVP版: HTMLテンプレートベースのPDF生成
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // MVP: JSONデータをそのまま返す（PDF生成はクライアントサイドで実装）
    return NextResponse.json({
      success: true,
      message: "PDF generation endpoint ready",
      data,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "PDF generation failed" },
      { status: 500 }
    );
  }
}
