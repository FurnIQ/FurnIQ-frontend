// One panel/part of the furniture
export type Component = {
  name: string;
  width: number; // mm
  height: number; // mm
  depth: number; // mm — material thickness
  qty: number;
  material: string;
  positionX: number; // mm — position in the room
  positionY: number; // mm — height from floor
  positionZ: number; // mm — depth into room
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

// The full design — the "component JSON" the docs keep talkin bout
export type ComponentJSON = {
  layoutName: string;
  totalWidth: number; // mm
  totalHeight: number; // mm
  totalDepth: number; // mm
  components: Component[];
};

// What a screen actually gets back when it asks for a design
export type Design = {
  designId: string;
  imageUrl: string;
  status: "pending" | "complete" | "failed";
  componentJSON?: ComponentJSON; // only sent when 3D view is requested — see note below
};
