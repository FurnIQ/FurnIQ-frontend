export type User = {
  id: string;
  email: string;
  fullName: string;
  businessName?: string;
  hasSeenTour: boolean;
  creditBalance: number;
  defaults: {
    labourRate?: number;
    profitMargin?: number;
    overheadPercent?: number;
    deliveryZone?: string;
  };
};

export type AuthResponse = {
  token: string;
  user: User;
};
