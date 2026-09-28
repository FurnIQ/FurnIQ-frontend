// services/mock/mockProjectService.ts
import { Project } from "../../types/project";
import { MOCK_DESIGN_ID } from "./designService";

const MOCK_COMPONENT_JSON = {
  layoutName: "Basic Kitchen Cabinet",
  totalWidth: 60,
  totalHeight: 79,
  totalDepth: 57.5,
  components: [
    {
      id: "carcass001",
      name: "Cabinet Carcass",
      width: 60,
      height: 79,
      depth: 57.5,
      qty: 1,
      material: "Melamine",
      positionX: 0,
      positionY: 0,
      positionZ: 0,
      rotationY: 0 as const,
      componentType: "carcass" as const,
    },
    {
      id: "door001",
      name: "Cabinet Door",
      width: 60,
      height: 70,
      depth: 2,
      qty: 1,
      material: "Melamine",
      positionX: 0,
      positionY: 9,
      positionZ: 0,
      rotationY: 0 as const,
      componentType: "door" as const,
    },
  ],
};

export async function getProject(projectId: string): Promise<Project> {
  return {
    id: projectId,
    ownerId: "mock-owner-id",
    clientName: "Testing",
    projectName: "Please work",
    projectNumber: "002",
    furnitureType: "Kitchen Cabinet",
    category: "Kitchen",
    material: "Melamine",
    status: "in_progress",
    roomWidth: 60.96,
    roomHeight: 79.248,
    roomDepth: 57.912,
    designs: [
      {
        id: MOCK_DESIGN_ID,
        projectId,
        componentJson: MOCK_COMPONENT_JSON,
        imageUrl: null,
        isConfirmed: false,
        furnitureType: "Kitchen Cabinet",
        createdAt: new Date().toISOString(),
        materialBreakdown: [],
      },
    ],
    costEstimates: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
