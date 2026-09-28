// services/designService.ts
import { api } from "./api";

export type GenerateDesignResponse = {
  message: string;
  designId: string;
  status: string;
};

export type GenerateImageResponse = {
  message: string;
  designId: string;
  imageUrl: string;
};

export async function generateDesign(
  projectId: string,
): Promise<GenerateDesignResponse> {
  const res = await api.post(`/projects/${projectId}/generate`);
  return res.data;
}

export async function generateImage(
  projectId: string,
): Promise<GenerateImageResponse> {
  const res = await api.post(`/projects/${projectId}/generate-image`);
  return res.data;
}
