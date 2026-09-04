import { api } from "./api";

export type FurnitureType = {
  id: string;
  name: string;
  category: string;
  validMaterials: string[];
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  minDepth: number;
  maxDepth: number;
};

export async function getFurnitureTypes(): Promise<FurnitureType[]> {
  const res = await api.get("/furniture-types");
  return res.data;
}
