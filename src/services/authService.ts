import { AuthResponse } from "../types/user";
import axios from "axios";

const API_URL = "https://furniq-backend-clmr.onrender.com/api";
export async function register(
  email: string,
  password: string,
  fullName: string,
  businessName?: string,
): Promise<AuthResponse> {
  const res = await axios.post(`${API_URL}/auth/register`, {
    email,
    password,
    fullName,
    businessName,
  });
  return res.data;
}

export async function login(email: string, password: string) {
  const res = await axios.post(`${API_URL}/auth/login`, { email, password });
  return res.data;
}
