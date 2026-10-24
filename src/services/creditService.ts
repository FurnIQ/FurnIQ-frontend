// services/creditService.ts
//
// Manual top-up. The backend takes ONE call (confirmed by trying it): the amount and the
// transfer details travel together. The "two steps" the user sees (pick credits, then pay and
// confirm) are purely on our side; nothing is sent until they tap "I have transferred".
// Wale approves the credits by hand afterwards.
//
// The route also returns a request id, but it can't be used for a follow-up call, so it is
// ignored here.
import { api } from "./api";

export type TopupClaim = {
  amountPaid: number; // naira, e.g. 450 (kobo as decimals if ever needed)
  senderName: string; // the NAME ON THE TRANSFER, so Wale can match the payment
  note?: string;
};

// TODO(confirm with Wale): that senderName is accepted in THIS call's body under that exact
// key (it is the key his /paid route used). A 400 on first use would mean the key differs.
export async function requestTopup(claim: TopupClaim) {
  const res = await api.post("/credits/request-topup", claim);
  return res.data;
}
