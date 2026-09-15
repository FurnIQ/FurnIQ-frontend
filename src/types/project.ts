export type Project = {
  id: string;
  name: string;
  category: string;
  clientName: string;
  status: "draft" | "in_progress" | "quoted" | "confirmed";
  furnitureType: string;
  material: string;
  roomDimensions?: {
    length: number;
    width: number;
    height: number;
    unit: "mm" | "feet";
  };
  roomPhotoUrl?: string;
  confirmedDesignId?: string;
  createdAt: string;
};
