// services/userService.ts
import { api } from "./api";
import { User } from "../types/user";

export async function getMe(): Promise<User> {
  const res = await api.get("/users/me");
  return res.data;
}

export async function updateMe(payload: {
  fullName?: string;
  businessName?: string;
}): Promise<User> {
  const res = await api.patch("/users/me", payload);
  return res.data;
}
// state is used by both sides, city is informational for the backend
export async function updateWorkshopHub(state: string, city: string) {
  const res = await api.patch("/users/me", { state, city: city || undefined });
  return res.data;
}
