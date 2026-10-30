// services/designService.ts
import { api } from "./api";

const AI_TIMEOUT = 90000;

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

export async function generateDesign(
  projectId: string,
): Promise<GenerateDesignResponse> {
  const res = await api.post(`/projects/${projectId}/generate`, undefined, {
    timeout: AI_TIMEOUT,
  });
  return res.data;
}

export async function generateImage(
  projectId: string,
): Promise<GenerateImageResponse> {
  const res = await api.post(
    `/projects/${projectId}/generate-image`,
    undefined,
    { timeout: AI_TIMEOUT },
  );
  return res.data;
}

export async function applyEdit(
  projectId: string,
  instruction: string,
): Promise<EditDesignResponse> {
  const res = await api.post(
    `/projects/${projectId}/edit`,
    { instruction },
    { timeout: AI_TIMEOUT },
  );
  return res.data;
}

export async function undoEdit(projectId: string): Promise<UndoEditResponse> {
  const res = await api.post(`/projects/${projectId}/undo`, undefined, {
    timeout: AI_TIMEOUT,
  });
  return res.data;
}
