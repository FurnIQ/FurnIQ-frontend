// services/costService.ts
import { api } from "./api";

// Body of POST /projects/:id/estimate. All five fields are required:
// a missing field, or a material in the breakdown with no matching price
// ("No price provided for material: X"), returns 400. deliveryCost may be 0
// (on-site jobs). Decimals are allowed. Costs 5 credits on EVERY call, with no
// "already estimated" exception (Wale may revise this).
export type EstimatePayload = {
  materialPrices: Record<string, number>; // price per board, keyed by material name
  labourCost: number;
  deliveryCost: number;
  overheadPercent: number;
  profitMarginPercent: number;
};

export type CostEstimate = {
  id: string;
  projectId: string;
  materialCost: number;
  labourCost: number;
  deliveryCost: number;
  overhead: number; // amount, not percent
  subtotal: number;
  profitMarginPercent: number;
  profitAmount: number;
  grandTotal: number;
  createdAt: string;
};

export type EstimateResponse = {
  message: string;
  estimateId: string;
  estimate: CostEstimate;
};

export async function estimateProject(
  projectId: string,
  payload: EstimatePayload,
): Promise<EstimateResponse> {
  const res = await api.post(`/projects/${projectId}/estimate`, payload);
  console.log(res.data);
  return res.data;
}
