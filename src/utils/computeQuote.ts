// utils/computeQuote.ts
//
// Mirrors the backend's POST /estimate maths (confirmed by Wale). Keep the order of
// operations identical to his, since the same doubles in the same order give the same result.
//
//   materialCost = Σ (boardsNeeded × pricePerBoard)   for every material in the breakdown
//   overhead     = materialCost × (overheadPercent / 100)      <- % of materials ONLY
//   subtotal     = materialCost + labourCost + deliveryCost + overhead
//   profitAmount = subtotal × (profitMarginPercent / 100)      <- applied AFTER overhead
//   grandTotal   = subtotal + profitAmount
//
// No rounding anywhere until grandTotal (each step feeds the next).
// This is a PREVIEW. After Generate quote, always show the server's grandTotal.

type BoardsBreakdown = Record<string, { boardsNeeded: number }>;
type Prices = Record<string, number | null>;

export type QuoteInput = {
  breakdown: BoardsBreakdown; // MaterialBreakdown fits this shape
  prices: Prices; // price per board, keyed by material name
  labour: number | null;
  delivery: number | null;
  overhead: number | null; // overheadPercent
  profitMargin: number | null; // profitMarginPercent
};

export type Quote = {
  materialCost: number;
  overhead: number;
  subtotal: number;
  profitAmount: number;
  grandTotal: number;
};

// Confirmed with Wale: grandTotal is rounded to a whole number (the only rounding in the chain).
export const roundGrandTotal = (n: number) => Math.round(n);

export function calcMaterialCost(breakdown: BoardsBreakdown, prices: Prices) {
  let materialCost = 0;
  for (const [material, totals] of Object.entries(breakdown)) {
    materialCost += totals.boardsNeeded * (prices[material] ?? 0);
  }
  return materialCost;
}

// Empty fields (null) count as 0 so the live total grows as the user fills things in.
// Generate quote stays disabled until all five required fields are actually filled.
export function computeQuote(input: QuoteInput): Quote {
  const labour = input.labour ?? 0;
  const delivery = input.delivery ?? 0;
  const overheadPercent = input.overhead ?? 0;
  const profitMarginPercent = input.profitMargin ?? 0;

  const materialCost = calcMaterialCost(input.breakdown, input.prices);
  const overhead = materialCost * (overheadPercent / 100);
  const subtotal = materialCost + labour + delivery + overhead;
  const profitAmount = subtotal * (profitMarginPercent / 100);
  const grandTotal = roundGrandTotal(subtotal + profitAmount);

  return { materialCost, overhead, subtotal, profitAmount, grandTotal };
}
