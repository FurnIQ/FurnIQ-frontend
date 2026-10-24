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

export async function updateWorkshopHub(hub: string, city: string) {
  const res = await api.patch("/users/me/hub", {
    hub,
    city: city || undefined,
  });
  console.log(res.data);
  return res.data;
}
export async function getCreditBalance(): Promise<number> {
  const res = await api.get("/users/me/credits");
  return res.data.creditBalance;
}
export async function updateProfile(body: {
  fullName: string;
  businessName: string;
}) {
  const res = await api.patch("/users/me", body);
  return res.data;
}
export async function deleteAccount() {
  await api.delete("/users/me");
}
