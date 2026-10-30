// services/projectService.ts
import { api } from "./api";
import { Project } from "../types/project";

export async function getProjects(): Promise<Project[]> {
  const res = await api.get("/projects");
  return res.data.projects;
}

export async function getProject(id: string): Promise<Project> {
  const res = await api.get(`/projects/${id}`);
  return res.data.project;
}

export type CreateProjectPayload = {
  clientName: string | null;
  projectName: string | null;
  furnitureType: string | null;
  material: string | null;
  roomWidth: number;
  roomHeight: number;
  roomDepth: number;
};

export async function createProject(
  payload: CreateProjectPayload,
): Promise<Project> {
  const res = await api.post("/projects", payload);
  return res.data.project;
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/projects/${id}`);
}
