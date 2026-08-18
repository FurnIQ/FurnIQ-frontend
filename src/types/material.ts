// One row in the panel list table
export type PanelListItem = {
  name: string;
  width: number;
  height: number;
  depth: number;
  qty: number;
  material: string;
};

// One row in the board count summary
export type MaterialSummary = {
  material: string;
  boardCount: number;
};

export type MaterialBreakdown = {
  designId: string;
  panelList: PanelListItem[];
  materialSummary: MaterialSummary[];
  isStale: boolean;
};
