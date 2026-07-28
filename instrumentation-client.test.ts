import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("posthog-js", () => ({
  default: {
    init: vi.fn(),
  },
}));

describe("instrumentation-client", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("calls posthog.init without throwing", async () => {
    const posthog = (await import("posthog-js")).default;
    await import("./instrumentation-client");
    expect(posthog.init).toHaveBeenCalled();
  });
});
