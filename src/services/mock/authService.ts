import { AuthResponse } from "../../types/user";

export async function register(
  email: string,
  password: string,
  fullName: string,
  businessName?: string,
): Promise<AuthResponse> {
  return {
    token: "mock-jwt-token111",
    user: {
      id: "mock-user-1",
      email,
      fullName,
      businessName,
      hasSeenTour: false,
      creditBalance: 0,
      defaults: {},
    },
  };
}
export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return {
    token: "mock-jwt-111",
    user: {
      id: "mock-id",
      email,
      fullName: "fullName",
      hasSeenTour: true,
      creditBalance: 20,
      defaults: {},
    },
  };
}
