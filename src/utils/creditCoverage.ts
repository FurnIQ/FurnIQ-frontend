// utils/creditCoverage.ts
//
// "What your balance covers": how many of each action the current balance affords, derived from
// constants/credits.ts so a cost change there updates this automatically. Each line is counted
// on its own (the counts overlap, they are not a combined budget).
// Free actions (generate design JSON, undo, the PDFs) are not listed.
import { CREDIT_COSTS } from "../constants/credits";

export type CoverageLine = {
  key: "project" | "image" | "edit" | "materials" | "quote";
  label: string;
  detail: string; // e.g. "20 each"
  count: number;
};

export type Coverage = {
  // false when the balance is below the cheapest paid action
  canDoAnything: boolean;
  lines: CoverageLine[];
};

const times = (balance: number, cost: number) =>
  cost > 0 ? Math.floor(Math.max(balance, 0) / cost) : 0;

export function creditCoverage(balance: number): Coverage {
  // a full project: the first image, the material list, and the quote
  const projectCost =
    CREDIT_COSTS.generateImage + CREDIT_COSTS.confirm + CREDIT_COSTS.estimate;
  const cheapest = Math.min(
    CREDIT_COSTS.generateImage,
    CREDIT_COSTS.edit,
    CREDIT_COSTS.confirm,
    CREDIT_COSTS.estimate,
  );

  return {
    canDoAnything: balance >= cheapest,
    lines: [
      {
        key: "project",
        label: "Full projects",
        detail: `${projectCost} each: image, material list, quote`,
        count: times(balance, projectCost),
      },
      {
        key: "image",
        label: "Images",
        detail: `${CREDIT_COSTS.generateImage} each`,
        count: times(balance, CREDIT_COSTS.generateImage),
      },
      {
        key: "edit",
        label: "Edits",
        detail: `${CREDIT_COSTS.edit} each`,
        count: times(balance, CREDIT_COSTS.edit),
      },
      {
        key: "materials",
        label: "Material lists",
        detail: `${CREDIT_COSTS.confirm} each`,
        count: times(balance, CREDIT_COSTS.confirm),
      },
      {
        key: "quote",
        label: "Quotes",
        detail: `${CREDIT_COSTS.estimate} each`,
        count: times(balance, CREDIT_COSTS.estimate),
      },
    ],
  };
}
