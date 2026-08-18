export type CostEstimate = {
  projectId: string;
  materialCost: number;
  labourCost: number;
  deliveryCost: number;
  overheadCost: number;
  subtotal: number;
  profitMarginPercent: number;
  profitAmount: number;
  grandTotal: number;
  quotePdfUrl?: string;
};
