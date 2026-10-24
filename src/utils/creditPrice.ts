// utils/creditPrice.ts
//
// What a number of credits costs, from the single rate in constants/payment.ts.
// Works in integer kobo so there are never floating-point cents (₦15 × 30 = ₦450.00 exactly).
//
// `display` is for showing ("₦1,500.00"); `plain` is for the clipboard ("1500.00", no symbol or
// commas) so it pastes straight into a bank app's amount field.
import { CREDIT_PRICE_NAIRA } from "../constants/payment";

export type CreditPrice = {
  totalKobo: number;
  naira: number;
  kobo: number;
  display: string;
  plain: string;
};

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

function fromKobo(totalKobo: number): CreditPrice {
  const naira = Math.floor(totalKobo / 100);
  const kobo = totalKobo % 100;
  const koboText = String(kobo).padStart(2, "0");
  return {
    totalKobo,
    naira,
    kobo,
    display: `₦${group(naira)}.${koboText}`,
    plain: `${naira}.${koboText}`,
  };
}

export function priceFor(credits: number): CreditPrice {
  return fromKobo(Math.round(credits * CREDIT_PRICE_NAIRA * 100));
}
