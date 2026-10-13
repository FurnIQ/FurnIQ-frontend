// services/materialService.ts
import axios from "axios";
import { api } from "./api";

// One material's totals, as returned by POST /confirm. totalArea is in cm².
export type MaterialTotals = {
  boardsNeeded: number;
  totalArea: number;
};

// Keyed by material name, e.g. { Formica: { boardsNeeded: 5, totalArea: 65160 } }
export type MaterialBreakdown = Record<string, MaterialTotals>;

export type ConfirmDesignResponse = {
  message: string;
  breakdownId: string;
  breakdown: MaterialBreakdown;
};

// POST /projects/:id/confirm — runs the material calculator. 5 credits.
export async function confirmDesign(
  projectId: string,
): Promise<ConfirmDesignResponse> {
  const res = await api.post(`/projects/${projectId}/confirm`);
  return res.data;
}

// GET /projects/:id/materials — free. null = not confirmed yet (404).
export async function getMaterials(
  projectId: string,
): Promise<MaterialBreakdown | null> {
  try {
    const res = await api.get(`/projects/${projectId}/materials`);
    return res.data.breakdown ?? res.data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
    throw err;
  }
}
