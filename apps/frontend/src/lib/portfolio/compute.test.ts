import { describe, expect, it } from "vitest";
import {
  applyBuy,
  applySell,
  buyCost,
  computeSnapshot,
  createEmptyPortfolio,
  maxBuyQuantity,
} from "./compute";

describe("portfolio compute", () => {
  it("computes buy cost with 1% fees", () => {
    expect(buyCost(10, 1000, 0.01)).toEqual({
      gross: 10_000,
      fees: 100,
      net: 10_100,
    });
  });

  it("rejects buys that exceed cash", () => {
    const state = createEmptyPortfolio(10_000);
    const result = applyBuy(state, {
      ticker: "SNTS",
      name: "Sonatel",
      quantity: 1,
      price: 25_400,
      feeRate: 0.01,
      lastPrice: 25_400,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Liquidités insuffisantes");
      expect(maxBuyQuantity(10_000, 25_400, 0.01)).toBe(0);
    }
  });

  it("updates PMP after a second buy and rejects short sells", () => {
    let state = createEmptyPortfolio(1_000_000);
    const first = applyBuy(state, {
      ticker: "SIBC",
      name: "BHCI",
      quantity: 10,
      price: 5_000,
      feeRate: 0.01,
      lastPrice: 5_000,
    });
    expect(first.ok).toBe(true);
    if (!first.ok) {
      return;
    }
    state = first.state;

    const second = applyBuy(state, {
      ticker: "SIBC",
      name: "BHCI",
      quantity: 10,
      price: 6_000,
      feeRate: 0.01,
      lastPrice: 6_000,
    });
    expect(second.ok).toBe(true);
    if (!second.ok) {
      return;
    }
    state = second.state;
    expect(state.positions[0]?.avgCost).toBe(5_500);

    const short = applySell(state, {
      ticker: "SIBC",
      quantity: 50,
      price: 6_000,
      feeRate: 0.01,
    });
    expect(short.ok).toBe(false);
    if (!short.ok) {
      expect(short.error).toContain("vente à découvert");
    }

    const snapshot = computeSnapshot(state);
    expect(snapshot.positions).toHaveLength(1);
    expect(snapshot.cash).toBeLessThan(1_000_000);
  });
});
