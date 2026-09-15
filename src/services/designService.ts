// services/designService.ts
import { api } from "./api";

export type GenerateDesignResponse = {
  message: string;
  designId: string;
  status: string;
};

export async function generateDesign(
  projectId: string,
): Promise<GenerateDesignResponse> {
  const res = await api.post(`/projects/${projectId}/generate`);
  return res.data;
}
