// services/projectService.ts
import { api } from "./api";
import { Project } from "../types/project";

export async function getProjects(): Promise<Project[]> {
  const res = await api.get("/projects");
  return res.data.projects;
}

export async function getProject(id: string): Promise<Project> {
  const res = await api.get(`/projects/${id}`);
  return res.data;
}

export type CreateProjectPayload = {
  clientName: string;
  projectName: string;
  furnitureType: string;
  material: string;
  roomWidth: number;
  roomHeight: number;
  roomDepth: number;
};

export async function createProject(
  payload: CreateProjectPayload,
): Promise<Project> {
  const res = await api.post("/projects", payload);
  // console.log("raw createProject response:", res.data); // temporary
  return res.data.project;
}
export async function deleteProject(id: string) {
  const res = await api.post(`/project/${id}/delete`);
  return res.data;
}
