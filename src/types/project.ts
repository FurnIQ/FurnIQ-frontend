export type Project = {
  id: string;
  name: string;
  clientName: string;
  status: "in_progress" | "quoted" | "confirmed";
  furnitureTypes: string[]; // max 2, per the docs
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
