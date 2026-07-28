import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/openai", () => ({
  analyzeMessages: vi.fn().mockResolvedValue({
    summary: "test summary",
    actionItems: [],
    topics: [],
    vibe: { activeUsers: [], mood: "neutral" },
  }),
}));

vi.mock("@/lib/posthog-server", () => ({
  getPostHogClient: vi.fn().mockReturnValue({
    capture: vi.fn(),
  }),
}));

describe("POST /api/analyze", () => {
  it("returns 400 when messages is missing", async () => {
    const { POST } = await import("./route");
    const req = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 200 with result on valid input", async () => {
    const { POST } = await import("./route");
    const req = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ timestamp: "t", user: "u", message: "m" }],
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.result).toBeDefined();
  });
});
