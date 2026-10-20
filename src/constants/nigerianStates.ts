// constants/nigerianStates.ts
//
// The 36 states plus the FCT. The hub's State value drives "Within {state}" / "Outside {state}"
// delivery pricing and is used by the backend too, so it has to be ONE consistent spelling:
// free text would give "lagos", "Lagos State", "LAGOS" and break the comparison.
// Users type whatever they like, matchState() snaps it to the canonical name.

export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "Abuja (FCT)",
] as const;

export type NigerianState = (typeof NIGERIAN_STATES)[number];

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\bstate\b/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const CANONICAL = new Map<string, NigerianState>(
  NIGERIAN_STATES.map((s) => [normalize(s), s]),
);

const ALIASES: Record<string, NigerianState> = {
  abuja: "Abuja (FCT)",
  fct: "Abuja (FCT)",
  "federal capital territory": "Abuja (FCT)",
};

// Exact match (case, spacing and a trailing "State" are forgiven). null = not a state.
export function matchState(input: string): NigerianState | null {
  const n = normalize(input);
  if (!n) return null;
  return CANONICAL.get(n) ?? ALIASES[n] ?? null;
}

// Suggestions while typing: names that start with the input first, then names containing it.
export function suggestStates(input: string, limit = 5): NigerianState[] {
  const n = normalize(input);
  if (!n) return [];
  const starts: NigerianState[] = [];
  const contains: NigerianState[] = [];
  for (const s of NIGERIAN_STATES) {
    const ns = normalize(s);
    if (ns.startsWith(n)) starts.push(s);
    else if (ns.includes(n)) contains.push(s);
  }
  const aliasHit = Object.entries(ALIASES).find(([a]) => a.startsWith(n));
  const out = [...starts, ...contains];
  if (aliasHit && !out.includes(aliasHit[1])) out.push(aliasHit[1]);
  return out.slice(0, limit);
}
