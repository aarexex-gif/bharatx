import { NextRequest, NextResponse } from "next/server";

// Subscription checkout orders. Amounts are GST-inclusive totals in paise.
// Internal configuration details are never returned to users.
const PLANS: Record<string, number> = {
  plus: 17582,
  premium: 35282,
  premium_plus: 106082,
  ultra: 294882,
  plus_yearly: 175820,
  premium_yearly: 353882,
  premium_plus_yearly: 1061882,
  ultra_yearly: 2948820,
};

const unavailable = () =>
  NextResponse.json(
    { ok: false, error: "Secure checkout is coming soon. No payment has been taken." },
    { status: 503 },
  );

export async function POST(req: NextRequest) {
  const { plan } = await req.json().catch(() => ({ plan: "premium" }));
  const amount = PLANS[plan];
  if (!amount) {
    return NextResponse.json({ ok: false, error: "Please choose a valid plan." }, { status: 400 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) return unavailable();

  try {
    const auth = Buffer.from(`${keyId}:${secret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "content-type": "application/json" },
      body: JSON.stringify({ amount, currency: "INR", receipt: `bharatx_${plan}_${Date.now()}` }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.id) return unavailable();
    return NextResponse.json({ ok: true, keyId, order: { id: data.id, amount, currency: "INR" } });
  } catch {
    return unavailable();
  }
}
