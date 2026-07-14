import type { Database } from "@/integrations/supabase/types";

type PredictionTrade = Database["public"]["Tables"]["prediction_trades"]["Row"];
type PredictionView = Database["public"]["Tables"]["prediction_views"]["Row"];

let seq = 0;

/** Build a prediction_trades row with sensible defaults, overridable per test. */
export function makeTrade(overrides: Partial<PredictionTrade> = {}): PredictionTrade {
  seq += 1;
  return {
    amount: 100,
    closed_at: null,
    created_at: "2025-01-01T00:00:00.000Z",
    entry_price: 100,
    exit_price: null,
    id: `trade-${seq}`,
    profit_loss: 0,
    status: "open" as PredictionTrade["status"],
    symbol: "BTC",
    type: "long",
    user_id: "user-1",
    view_id: "view-1",
    ...overrides,
  };
}

/** Build a prediction_views row with sensible defaults, overridable per test. */
export function makeView(overrides: Partial<PredictionView> = {}): PredictionView {
  seq += 1;
  return {
    created_at: "2025-01-01T00:00:00.000Z",
    current_amount: 100,
    id: `view-${seq}`,
    initial_amount: 100,
    name: "Test View",
    start_date: "2025-01-01",
    status: "active" as PredictionView["status"],
    updated_at: null,
    user_id: "user-1",
    ...overrides,
  };
}
