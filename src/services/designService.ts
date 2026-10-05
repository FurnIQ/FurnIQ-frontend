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

export type EditDesignResponse = {
  message: string;
  designId: string;
  imageUrl: string;
  status: string;
};

export type UndoEditResponse = {
  message: string;
  designId: string;
  imageUrl: string;
  status: string;
};
export type MaterialBreakdown = Record<
  string,
  { boardsNeeded: number; totalArea: number }
>;

export type ConfirmDesignResponse = {
  message: string;
  breakdownId: string;
  breakdown: MaterialBreakdown;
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

export async function applyEdit(
  projectId: string,
  instruction: string,
): Promise<EditDesignResponse> {
  const res = await api.post(`/projects/${projectId}/edit`, { instruction });
  return res.data;
}

export async function undoEdit(projectId: string): Promise<UndoEditResponse> {
  const res = await api.post(`/projects/${projectId}/undo`);
  return res.data;
}

export async function confirmDesign(
  projectId: string,
): Promise<ConfirmDesignResponse> {
  const res = await api.post(`/projects/${projectId}/confirm`);
  return res.data;
}
