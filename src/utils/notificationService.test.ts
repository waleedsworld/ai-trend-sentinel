import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock the Supabase client so no real network/auth happens. storeNotification
// and updateNotificationStatus only fire when a session exists; we return none.
const insertMock = vi.fn().mockResolvedValue({ error: null });
const getSessionMock = vi.fn().mockResolvedValue({ data: { session: null } });

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: getSessionMock },
    from: () => ({
      insert: insertMock,
      update: () => ({ eq: () => ({ eq: () => ({ eq: () => ({ error: null }) }) }) }),
    }),
  },
}));

// The module keeps rate-limit / cooldown state at module scope, so each test
// re-imports it fresh to stay isolated.
async function loadService() {
  vi.resetModules();
  return import("./notificationService");
}

function fetchCalls() {
  return (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls;
}

describe("sendTradeNotification", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => "" }),
    );
    // Re-establish implementations each test; afterEach's restoreAllMocks
    // would otherwise strip these module-scope mocks back to no-ops.
    getSessionMock.mockResolvedValue({ data: { session: null } });
    insertMock.mockResolvedValue({ error: null });
    insertMock.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("ignores changes below the 5% minimum threshold", async () => {
    const { sendTradeNotification } = await loadService();
    await sendTradeNotification("BTC", "UP", 4.9, "My View", 100);
    expect(fetch).not.toHaveBeenCalled();
    expect(insertMock).not.toHaveBeenCalled();
  });

  it("queues and dispatches a notification for a significant change", async () => {
    const { sendTradeNotification } = await loadService();
    await sendTradeNotification("ETH", "UP", 12, "My View", 250);
    await vi.runOnlyPendingTimersAsync();
    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = fetchCalls()[0];
    expect(url).toBe("https://ntfy.sh/Trading");
    expect(init.method).toBe("POST");
    expect(init.body).toContain("ETH");
    expect(init.body).toContain("UP");
  });

  it("suppresses a repeat notification for the same coin within the cooldown", async () => {
    const { sendTradeNotification } = await loadService();
    await sendTradeNotification("SOL", "UP", 20, "My View", 100);
    await vi.runOnlyPendingTimersAsync();
    const after = fetchCalls().length;

    await sendTradeNotification("SOL", "UP", 25, "My View", 100);
    await vi.runOnlyPendingTimersAsync();
    expect(fetchCalls().length).toBe(after);
  });

  it("formats a DOWN alert message with the lost amount", async () => {
    const { sendTradeNotification } = await loadService();
    await sendTradeNotification("ADA", "DOWN", 15, "Swing View", -75.5);
    await vi.runOnlyPendingTimersAsync();
    const init = fetchCalls()[0][1];
    expect(init.body).toContain("DOWN");
    expect(init.body).toContain("LOST");
    expect(init.body).toContain("75.50");
  });
});
