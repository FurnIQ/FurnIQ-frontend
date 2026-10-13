import axios from "axios";
import { api } from "./api";
import { MaterialBreakdown } from "./designService";

// null = not confirmed yet (404)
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
