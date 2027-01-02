import { NextResponse } from "next/server";
import { getSmtpConfig, sendContactEmail } from "@/lib/mail";
import { clientAddress, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validations";

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 422 });
  }
  const d = parsed.data;

  // Honeypot: people never see this field. Pretend it worked so bots learn nothing.
  if (d.website) {
    return NextResponse.json({ ok: true });
  }

  const retryAfter = rateLimit(clientAddress(request));
  if (retryAfter > 0) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      console.error("Contact form: SMTP_USER / SMTP_PASS / CONTACT_TO_EMAIL not configured.");
      return NextResponse.json({ error: "Email service is not configured." }, { status: 500 });
    }
    console.info("[contact:dev] SMTP not configured; submission:", d);
    return NextResponse.json({ ok: true });
  }

  try {
    await sendContactEmail(d, smtp);
  } catch (error) {
    console.error("SMTP error", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We couldn't send your message. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
