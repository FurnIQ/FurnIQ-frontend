// services/creditService.ts
//
// Manual top-up is a two-step flow on Wale's side:
//   1. POST /credits/request-topup             -> creates a pending request, returns its id
//   2. POST /credits/request-topup/:id/paid    -> the user says they've transferred and gives
//                                                 the NAME ON THE TRANSFER so Wale can match it
// Wale approves the credits by hand after step 2.
import { api } from "./api";

export type TopupRequest = {
  id: string;
  // the exact amount to transfer, in naira, if the server sends one (it then wins over our own
  // 1 credit = ₦15 calculation)
  amount: number | null;
};

// TODO(confirm with Wale): the body of step 1 and the shape of its response. ASSUMED here:
// body { credits }, response containing the new request's id (as requestId, or request.id, or id)
// and optionally the exact `amount` to pay. Log res.data once and adjust.
export async function createTopupRequest(
  credits: number,
): Promise<TopupRequest> {
  const res = await api.post("/credits/request-topup", { credits });
  const data = res.data ?? {};
  const id = data.requestId ?? data.request?.id ?? data.id;
  if (!id) throw new Error("Top-up request created but no id came back.");
  const amount = data.amount ?? data.request?.amount ?? null;
  return { id: String(id), amount: typeof amount === "number" ? amount : null };
}

export async function markTopupPaid(
  requestId: string,
  body: { senderName: string; note?: string },
) {
  const res = await api.post(`/credits/request-topup/${requestId}/paid`, body);
  return res.data;
}
