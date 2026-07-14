import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SentimentStats } from "./SentimentStats";

describe("SentimentStats", () => {
  it("shows a loading spinner while loading and no headings", () => {
    const { container } = render(
      <SentimentStats loading stats={{ buy: 0, sell: 0, others: 0, total: 0 }} />,
    );
    expect(screen.queryByText("Market Sentiment Analysis")).not.toBeInTheDocument();
    // Spinner is a lucide icon rendered as an svg with animate-spin.
    expect(container.querySelector(".animate-spin")).toBeInTheDocument();
  });

  it("renders sentiment percentages computed from the stats", () => {
    render(
      <SentimentStats
        loading={false}
        stats={{ buy: 60, sell: 30, others: 10, total: 100 }}
      />,
    );
    expect(screen.getByText("Market Sentiment Analysis")).toBeInTheDocument();
    expect(screen.getByText("60.0%")).toBeInTheDocument();
    expect(screen.getByText("30.0%")).toBeInTheDocument();
    expect(screen.getByText("10.0%")).toBeInTheDocument();
  });

  it("renders 0% for every category when total is 0 (no divide-by-zero)", () => {
    render(
      <SentimentStats
        loading={false}
        stats={{ buy: 0, sell: 0, others: 0, total: 0 }}
      />,
    );
    // Three categories all display 0.
    expect(screen.getAllByText("0%")).toHaveLength(3);
  });
});
