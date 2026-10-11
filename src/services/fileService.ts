import axios from "axios";
import { api } from "./api";
import { MaterialBreakdown } from "./designService";

// null = not confirmed yet (404)
export async function getMaterials(
  projectId: string,
): Promise<MaterialBreakdown | null> {
  try {
    const res = await api.get(`/projects/${projectId}/materials`);
    console.log("raw getMaterials:", JSON.stringify(res.data, null, 2)); // temporary, capture once
    return res.data.breakdown ?? res.data; // GUESS, lock this once captured
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
    throw err;
  }
}
