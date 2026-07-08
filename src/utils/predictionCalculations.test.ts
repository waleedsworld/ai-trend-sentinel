import { describe, it, expect } from "vitest";
import {
  calculateTotalInitialAmount,
  calculateTotalCurrentAmount,
  calculateProfitLossPercentage,
  calculateTotalProfits,
  calculateTotalLosses,
  calculateProfitPercentage,
  calculateLossPercentage,
} from "./predictionCalculations";
import { makeTrade, makeView } from "@/test/factories";

describe("calculateTotalInitialAmount", () => {
  it("sums the initial_amount across views", () => {
    const views = [
      makeView({ initial_amount: 100 }),
      makeView({ initial_amount: 250 }),
      makeView({ initial_amount: 50 }),
    ];
    expect(calculateTotalInitialAmount(views)).toBe(400);
  });

  it("returns 0 for an empty list", () => {
    expect(calculateTotalInitialAmount([])).toBe(0);
  });

  it("coerces string amounts (as they arrive from the DB) to numbers", () => {
    const views = [
      makeView({ initial_amount: "100" as unknown as number }),
      makeView({ initial_amount: "200" as unknown as number }),
    ];
    expect(calculateTotalInitialAmount(views)).toBe(300);
  });
});

describe("calculateTotalCurrentAmount", () => {
  it("sums the current_amount across views", () => {
    const views = [
      makeView({ current_amount: 120 }),
      makeView({ current_amount: 80 }),
    ];
    expect(calculateTotalCurrentAmount(views)).toBe(200);
  });
});

describe("calculateProfitLossPercentage", () => {
  it("computes a positive percentage when current exceeds initial", () => {
    expect(calculateProfitLossPercentage(100, 150)).toBe(50);
  });

  it("computes a negative percentage on a loss", () => {
    expect(calculateProfitLossPercentage(200, 150)).toBe(-25);
  });

  it("guards against divide-by-zero and returns 0 when initial is 0", () => {
    expect(calculateProfitLossPercentage(0, 150)).toBe(0);
  });

  it("guards against a negative initial and returns 0", () => {
    expect(calculateProfitLossPercentage(-100, 150)).toBe(0);
  });
});

describe("calculateTotalProfits / calculateTotalLosses", () => {
  const trades = [
    makeTrade({ profit_loss: 50 }),
    makeTrade({ profit_loss: -30 }),
    makeTrade({ profit_loss: 20 }),
    makeTrade({ profit_loss: 0 }),
    makeTrade({ profit_loss: -10 }),
  ];

  it("adds up only the winning trades", () => {
    expect(calculateTotalProfits(trades)).toBe(70);
  });

  it("adds up only the losing trades (keeping the sign)", () => {
    expect(calculateTotalLosses(trades)).toBe(-40);
  });

  it("treats a break-even trade (0) as neither profit nor loss", () => {
    expect(calculateTotalProfits([makeTrade({ profit_loss: 0 })])).toBe(0);
    expect(calculateTotalLosses([makeTrade({ profit_loss: 0 })])).toBe(0);
  });
});

describe("calculateProfitPercentage / calculateLossPercentage", () => {
  const trades = [
    makeTrade({ profit_loss: 50 }),
    makeTrade({ profit_loss: -25 }),
  ];

  it("expresses total profit as a percentage of initial capital", () => {
    expect(calculateProfitPercentage(trades, 500)).toBe(10);
  });

  it("expresses total loss as a percentage of initial capital", () => {
    expect(calculateLossPercentage(trades, 500)).toBe(-5);
  });

  it("returns 0 when initial amount is 0", () => {
    expect(calculateProfitPercentage(trades, 0)).toBe(0);
    expect(calculateLossPercentage(trades, 0)).toBe(0);
  });
});
