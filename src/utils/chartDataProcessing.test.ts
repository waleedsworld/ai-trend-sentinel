import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { processTradesData } from "./chartDataProcessing";
import { makeTrade } from "@/test/factories";

// The function is chatty with console.log; silence it so test output stays clean.
beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("processTradesData", () => {
  it("returns an empty array for no trades", () => {
    expect(processTradesData([])).toEqual([]);
    expect(processTradesData(null as unknown as never)).toEqual([]);
  });

  it("produces a cumulative running total per day", () => {
    const trades = [
      makeTrade({ created_at: "2025-01-01T10:00:00Z", profit_loss: 100 }),
      makeTrade({ created_at: "2025-01-02T10:00:00Z", profit_loss: 50 }),
      makeTrade({ created_at: "2025-01-03T10:00:00Z", profit_loss: -30 }),
    ];
    const result = processTradesData(trades);
    expect(result.map((r) => r.value)).toEqual([100, 150, 120]);
  });

  it("sorts unordered trades chronologically before accumulating", () => {
    const trades = [
      makeTrade({ created_at: "2025-01-03T10:00:00Z", profit_loss: -30 }),
      makeTrade({ created_at: "2025-01-01T10:00:00Z", profit_loss: 100 }),
      makeTrade({ created_at: "2025-01-02T10:00:00Z", profit_loss: 50 }),
    ];
    const result = processTradesData(trades);
    expect(result.map((r) => r.value)).toEqual([100, 150, 120]);
  });

  it("collapses same-day trades to the last cumulative value for that day", () => {
    const trades = [
      makeTrade({ created_at: "2025-01-01T08:00:00Z", profit_loss: 100 }),
      makeTrade({ created_at: "2025-01-01T18:00:00Z", profit_loss: 25 }),
    ];
    const result = processTradesData(trades);
    expect(result).toHaveLength(1);
    expect(result[0].value).toBe(125);
  });

  it("applies an optional filter predicate", () => {
    const trades = [
      makeTrade({ created_at: "2025-01-01T10:00:00Z", profit_loss: 100 }),
      makeTrade({ created_at: "2025-01-02T10:00:00Z", profit_loss: -50 }),
    ];
    const profitsOnly = processTradesData(trades, (t) => Number(t.profit_loss) > 0);
    expect(profitsOnly.map((r) => r.value)).toEqual([100]);
  });

  it("skips trades with null profit_loss or missing dates", () => {
    const trades = [
      makeTrade({ created_at: "2025-01-01T10:00:00Z", profit_loss: 100 }),
      makeTrade({ created_at: "2025-01-02T10:00:00Z", profit_loss: null }),
      makeTrade({ created_at: null, profit_loss: 40 }),
    ];
    const result = processTradesData(trades);
    expect(result).toHaveLength(1);
    expect(result[0].value).toBe(100);
  });

  it("rounds cumulative values to two decimals", () => {
    const trades = [
      makeTrade({ created_at: "2025-01-01T10:00:00Z", profit_loss: 0.1 }),
      makeTrade({ created_at: "2025-01-02T10:00:00Z", profit_loss: 0.2 }),
    ];
    const result = processTradesData(trades);
    expect(result[1].value).toBe(0.3);
  });
});
