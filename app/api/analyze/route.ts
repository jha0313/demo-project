import { NextResponse } from "next/server";
import { analyzeMessages } from "@/lib/openai";
import type { ChatMessage } from "@/lib/csvParse";

export const runtime = "nodejs";
export const maxDuration = 60;

type RequestBody = {
  messages: ChatMessage[];
};

export async function POST(req: Request) {
  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return NextResponse.json(
      { error: "요청 본문이 유효한 JSON이 아닙니다." },
      { status: 400 }
    );
  }

  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "messages 배열이 비어있거나 누락되었습니다." },
      { status: 400 }
    );
  }

  try {
    const result = await analyzeMessages(messages);
    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
