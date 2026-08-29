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

export async function createProject(payload: {
  clientName: string;
  name: string;
  furnitureType: string;
  material: string;
  roomWidth: number;
  roomHeight: number;
  roomDepth: number;
}): Promise<Project> {
  const res = await api.post("/projects", payload);
  return res.data;
}
