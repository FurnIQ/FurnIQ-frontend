import { Project } from "../types/project";

let prefetched: Project[] | null = null;

export function setPrefetchedProjects(p: Project[] | null) {
  prefetched = p;
}

// returns the data once, then clears it so a later Home mount never reads stale projects
export function takePrefetchedProjects(): Project[] | null {
  const p = prefetched;
  prefetched = null;
  return p;
}
