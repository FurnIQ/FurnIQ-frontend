// types/design.ts
// One panel/part of the furniture — all dimensions/positions in cm, per Wale (backend's native unit, matches roomWidth/roomHeight/roomDepth)
export type Component = {
  id: string;
  name: string;
  width: number; // cm
  height: number; // cm
  depth: number; // cm — material thickness
  qty: number;
  material: string;
  positionX: number; // cm — position in the room
  positionY: number; // cm — height from floor
  positionZ: number; // cm — depth into room
  rotationY: 0 | 90 | -90 | 180; // degrees — only these 4 values allowed
  componentType:
    | "carcass"
    | "shelf"
    | "back_panel"
    | "door"
    | "drawer"
    | "top_panel"
    | "bottom_panel"
    | "divider";
};

// The full design — the "component JSON" the docs keep talking about
export type ComponentJson = {
  layoutName: string;
  totalWidth: number; // cm
  totalHeight: number; // cm
  totalDepth: number; // cm
  components: Component[];
};

// What a screen actually gets back for a single design (nested under Project.designs[])
export type Design = {
  id: string;
  projectId: string;
  imageUrl: string | null;
  isConfirmed: boolean;
  furnitureType: string;
  createdAt: string;
  componentJson?: ComponentJson; // real field key is lowercase "componentJson" — matches the wire shape exactly
  materialBreakdown: unknown[]; // shape unknown yet, empty in every real sample so far
};
