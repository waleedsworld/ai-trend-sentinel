import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useTheme } from "@/hooks/use-theme";
import "./App.css";

// Route-level code splitting: each page ships in its own chunk and is only
// fetched when its route is visited, keeping the initial bundle small.
const Index = lazy(() => import("@/pages/Index"));
const AllCoins = lazy(() => import("@/pages/AllCoins"));
const SingleCoin = lazy(() => import("@/pages/SingleCoin"));
const PredictionsOverview = lazy(() => import("@/pages/PredictionsOverview"));
const ProfitPredictions = lazy(() => import("@/pages/ProfitPredictions"));
const LossPredictions = lazy(() => import("@/pages/LossPredictions"));
const PredictionSettings = lazy(() => import("@/pages/PredictionSettings"));
const TradingBought = lazy(() => import("@/pages/TradingBought"));
const TradingSold = lazy(() => import("@/pages/TradingSold"));
const TradingVolatile = lazy(() => import("@/pages/TradingVolatile"));
const AllTrades = lazy(() => import("@/pages/AllTrades"));
const Assets = lazy(() => import("@/pages/Assets"));
const SpentProfits = lazy(() => import("@/pages/SpentProfits"));
const Leverage = lazy(() => import("@/pages/Leverage"));
const CoinSentiment = lazy(() => import("@/pages/CoinSentiment"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function RouteFallback() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}

function App() {
  const { theme } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <div className={theme}>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/coins" element={<AllCoins />} />
              <Route path="/coins/:symbol" element={<SingleCoin />} />
              <Route path="/coins/sentiment" element={<CoinSentiment />} />
              <Route path="/predictions" element={<PredictionsOverview />} />
              <Route path="/predictions/profits" element={<ProfitPredictions />} />
              <Route path="/predictions/losses" element={<LossPredictions />} />
              <Route path="/predictions/settings" element={<PredictionSettings />} />
              <Route path="/trading" element={<AllTrades />} />
              <Route path="/trading/bought" element={<TradingBought />} />
              <Route path="/trading/sold" element={<TradingSold />} />
              <Route path="/trading/volatile" element={<TradingVolatile />} />
              <Route path="/assets" element={<Assets />} />
              <Route path="/spent-profits" element={<SpentProfits />} />
              <Route path="/leverage" element={<Leverage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Toaster />
        </BrowserRouter>
      </div>
    </QueryClientProvider>
  );
}

export default App;
