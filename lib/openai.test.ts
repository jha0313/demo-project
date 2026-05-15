import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { analyzeMessages } from "./openai";
import type { ChatMessage } from "./csvParse";

const sampleMessages: ChatMessage[] = [
  { timestamp: "2025-05-10 09:12", user: "minji", message: "회의 5시 맞죠?" },
  { timestamp: "2025-05-10 09:13", user: "jaeha", message: "네 맞아요" },
  { timestamp: "2025-05-10 09:14", user: "seho", message: "저는 늦을게요" },
  { timestamp: "2025-05-10 09:20", user: "minji", message: "자료 공유 부탁" },
];

describe("analyzeMessages — MOCK_OPENAI 모드", () => {
  const originalMock = process.env.MOCK_OPENAI;
  const originalKey = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    process.env.MOCK_OPENAI = "1";
    delete process.env.OPENAI_API_KEY;
  });

  afterEach(() => {
    if (originalMock === undefined) delete process.env.MOCK_OPENAI;
    else process.env.MOCK_OPENAI = originalMock;
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
  });

  it("OPENAI_API_KEY 없이도 결과를 반환한다", async () => {
    const result = await analyzeMessages(sampleMessages);
    expect(result).toBeDefined();
  });

  it("summary 에 [MOCK] 표식과 메시지 개수가 포함된다", async () => {
    const result = await analyzeMessages(sampleMessages);
    expect(result.summary).toContain("[MOCK]");
    expect(result.summary).toContain(String(sampleMessages.length));
  });

  it("AnalysisResult 스키마의 모든 최상위 키를 갖는다", async () => {
    const result = await analyzeMessages(sampleMessages);
    expect(result).toMatchObject({
      summary: expect.any(String),
      actionItems: expect.any(Array),
      topics: expect.any(Array),
      vibe: {
        activeUsers: expect.any(Array),
        mood: expect.any(String),
      },
    });
  });

  it("vibe.activeUsers 의 각 항목은 입력 메시지의 user 중 하나다", async () => {
    const result = await analyzeMessages(sampleMessages);
    expect(result.vibe.activeUsers.length).toBeGreaterThan(0);
    const inputUsers = sampleMessages.map((m) => m.user);
    for (const u of result.vibe.activeUsers) {
      expect(inputUsers).toContain(u);
    }
  });

  it("결정적이다 — 같은 입력에 항상 같은 결과", async () => {
    const r1 = await analyzeMessages(sampleMessages);
    const r2 = await analyzeMessages(sampleMessages);
    expect(r1).toEqual(r2);
  });
});

describe("analyzeMessages — MOCK 모드가 아닐 때", () => {
  const originalMock = process.env.MOCK_OPENAI;
  const originalKey = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    delete process.env.MOCK_OPENAI;
    delete process.env.OPENAI_API_KEY;
  });

  afterEach(() => {
    if (originalMock === undefined) delete process.env.MOCK_OPENAI;
    else process.env.MOCK_OPENAI = originalMock;
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
  });

  it("OPENAI_API_KEY 가 없으면 throw 한다", async () => {
    await expect(analyzeMessages(sampleMessages)).rejects.toThrow(/OPENAI_API_KEY/);
  });
});
