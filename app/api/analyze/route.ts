import { NextResponse } from "next/server";
import { analyzeMessages } from "@/lib/openai";
import { getPostHogClient } from "@/lib/posthog-server";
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

  const posthog = getPostHogClient();
  const distinctId = req.headers.get("x-posthog-distinct-id") ?? "anonymous";

  posthog.capture({
    distinctId,
    event: "server_analysis_requested",
    properties: { message_count: messages.length },
  });

  try {
    const result = await analyzeMessages(messages);
    posthog.capture({
      distinctId,
      event: "server_analysis_succeeded",
      properties: {
        message_count: messages.length,
        action_items_count: result.actionItems?.length ?? 0,
        topics_count: result.topics?.length ?? 0,
      },
    });
    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    posthog.capture({
      distinctId,
      event: "server_analysis_failed",
      properties: { error_message: message, message_count: messages.length },
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
