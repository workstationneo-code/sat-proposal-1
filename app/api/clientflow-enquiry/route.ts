import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.CLIENTFLOW_WEBHOOK_SECRET;
  const endpoint = process.env.CLIENTFLOW_WEBHOOK_URL || "https://clientflow-crm-workstationneo-5718.vercel.app/api/enquiries";
  if (!secret) {
    return NextResponse.json({ error: "Clientflow integration is not configured." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim().slice(0, 180);
  const email = String(body.email ?? "").trim().slice(0, 254);
  const phone = String(body.phone ?? "").trim().slice(0, 80);
  const message = String(body.message ?? "").trim().slice(0, 4000);
  const inquiryId = String(body.inquiry_id ?? "").trim().slice(0, 100);
  const sourceName = String(body.source_name ?? "Abdullah Khaled SAT Math").trim();
  if (!["Abdullah Khaled SAT Math","Gabr Academy SAT English"].includes(sourceName)) {
    return NextResponse.json({ error: "Unknown proposal source." }, { status: 400 });
  }
  if (!name || !email || !inquiryId) {
    return NextResponse.json({ error: "Name, email and enquiry ID are required." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-clientflow-webhook-secret": secret,
      },
      body: JSON.stringify({
        source_name: sourceName,
        source_external_id: inquiryId,
        contact_name: name,
        email,
        phone: phone || null,
        company_name: null,
        message,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.error("Clientflow enquiry sync request failed:", error);
    return NextResponse.json({ error: "The enquiry was saved locally but workspace sync timed out." }, { status: 502 });
  }

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    console.error("Clientflow enquiry sync failed:", upstream.status, detail.slice(0, 500));
    return NextResponse.json({ error: "The enquiry was saved locally but could not sync to Clientflow." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
