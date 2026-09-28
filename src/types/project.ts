// types/project.ts — add designs to the existing Project type
import { Design } from "./design";

export type Project = {
  id: string;
  ownerId: string;
  clientName: string;
  projectName: string;
  projectNumber: string;
  furnitureType: string;
  category: string;
  material: string;
  status: "in_progress" | "quoted" | "confirmed";
  roomWidth: number;
  roomHeight: number;
  roomDepth: number;
  designs: Design[];
  costEstimates: unknown[]; // shape unknown yet — empty array in every capture so far
  roomPhotoUrl?: string;
  confirmedDesignId?: string;
  createdAt: string;
  updatedAt: string;
};
