import OpenAI from "openai";
import type { ChatMessage } from "./csvParse";

export type ActionItem = {
  who: string;
  what: string;
  why: string;
};

export type Topic = {
  title: string;
  detail: string;
};

export type AnalysisResult = {
  summary: string;
  actionItems: ActionItem[];
  topics: Topic[];
  vibe: {
    activeUsers: string[];
    mood: string;
  };
};

const SYSTEM_PROMPT = `너는 한국어 채팅방 방장을 돕는 분석가다.
입력은 시간순으로 정렬된 채팅 메시지 리스트다.
방장 입장에서 채팅방의 흐름을 빠르게 파악하고 대응할 수 있도록 분석한다.

다음 JSON 스키마로만 응답하라. 다른 텍스트는 포함하지 말 것.

{
  "summary": "전체 대화의 핵심을 3~5문장으로 요약 (한국어)",
  "actionItems": [
    {
      "who": "관련된 사용자 닉네임 또는 '전체'",
      "what": "방장이 직접 답변하거나 대응해야 할 구체적 사항",
      "why": "왜 방장이 대응이 필요한지 (질문 미답변, 갈등, 공지 필요 등)"
    }
  ],
  "topics": [
    {
      "title": "토픽명 (짧게)",
      "detail": "이 토픽에서 어떤 이야기가 오갔는지 1~2문장"
    }
  ],
  "vibe": {
    "activeUsers": ["가장 활발히 참여한 닉네임 상위 3~5명"],
    "mood": "전체 분위기를 한 줄로 (예: '활발한 정보 공유 중심', '질문 폭주', '잔잔한 잡담' 등)"
  }
}

actionItems가 없으면 빈 배열 []을 반환. 절대 누락하지 말 것.`;

export async function analyzeMessages(
  messages: ChatMessage[]
): Promise<AnalysisResult> {
  if (process.env.MOCK_OPENAI === "1") {
    return {
      summary: `[MOCK] ${messages.length}개 메시지를 받아 분석한 것으로 가정한 결과입니다.`,
      actionItems: [
        {
          who: "전체",
          what: "[MOCK] 실제 분석 결과 자리에 들어갈 액션 아이템",
          why: "[MOCK] OPENAI_API_KEY 없이 동작을 확인하기 위한 픽스처",
        },
      ],
      topics: [
        { title: "[MOCK] 토픽", detail: "[MOCK] 실제 토픽 요약이 여기 들어옵니다." },
      ],
      vibe: {
        activeUsers: messages.slice(0, 3).map((m) => m.user).filter(Boolean),
        mood: "[MOCK] 분위기 자리표시자",
      },
    };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY 환경변수가 설정되지 않았습니다.");
  }

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const client = new OpenAI({ apiKey });

  const serialized = messages
    .map((m) => `[${m.timestamp}] ${m.user}: ${m.message}`)
    .join("\n");

  const userPrompt = `다음은 채팅방 메시지 ${messages.length}개입니다. 시간순으로 정렬되어 있습니다.\n\n${serialized}`;

  const completion = await client.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI 응답이 비어있습니다.");
  }

  const parsed = JSON.parse(content) as AnalysisResult;
  return parsed;
}
