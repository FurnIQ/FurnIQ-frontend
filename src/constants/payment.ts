// constants/payment.ts
//
// Everything the manual top-up flow needs, in one place.
//
// The account below is hardcoded for now. Long term it belongs on the backend (a small config
// endpoint), so the account can change without shipping a new app version.
export const CREDIT_PRICE_NAIRA = 15; // 1 credit = ₦15

// suggestion pills in the top-up sheet
export const TOPUP_PACKS = [30, 50, 100, 200, 500] as const;

// TODO(confirm with Wale): real minimum and maximum per top-up (these two are guesses)
export const TOPUP_MIN_CREDITS = 10;
export const TOPUP_MAX_CREDITS = 10000;

// shown after a claim is submitted
export const TOPUP_WAIT = "5 to 10 hours";

export const PAYMENT_ACCOUNT = {
  bank: "Opay",
  number: "8148950671",
  name: "Qudrah Temitope Onabiyi",
} as const;
