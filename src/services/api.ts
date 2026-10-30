// services/api.ts
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_URL = "https://furniq-backend-clmr.onrender.com/api";

export const api = axios.create({ baseURL: API_URL, timeout: 45000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorType(err: any): "network" | "server" {
  if (!err.response) return "network";
  return "server";
}

import { forceLogout } from "../store/authStore";

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      forceLogout();
    }
    return Promise.reject(error);
  },
);

export function getInsufficientCreditsMessage(err: any): string | null {
  if (err?.response?.status === 402) {
    return err.response.data?.message ?? "Insufficient credits.";
  }
  return null;
}
