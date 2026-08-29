// services/authService.ts
import { api } from "./api";
import { AuthResponse } from "../types/user";

export async function register(
  email: string,
  password: string,
  fullName: string,
  businessName?: string,
): Promise<AuthResponse> {
  const res = await api.post("/auth/register", {
    email,
    password,
    fullName,
    businessName,
  });
  return res.data;
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
}
