import { describe, it, expect, vi } from "vitest";

vi.mock("posthog-node", () => ({
  PostHog: vi.fn().mockImplementation(() => ({
    capture: vi.fn(),
    identify: vi.fn(),
    shutdown: vi.fn().mockResolvedValue(undefined),
    debug: vi.fn(),
  })),
}));

describe("posthog-server", () => {
  it("getPostHogClient returns a client instance", async () => {
    const { getPostHogClient } = await import("./posthog-server");
    const client = getPostHogClient();
    expect(client).toBeDefined();
    expect(typeof client.capture).toBe("function");
  });

  it("getPostHogClient returns the same instance on repeated calls", async () => {
    const { getPostHogClient } = await import("./posthog-server");
    const a = getPostHogClient();
    const b = getPostHogClient();
    expect(a).toBe(b);
  });

  it("shutdownPostHog resolves without error", async () => {
    const { shutdownPostHog } = await import("./posthog-server");
    await expect(shutdownPostHog()).resolves.toBeUndefined();
  });
});
