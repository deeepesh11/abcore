import nodemailer from "nodemailer";
import type { ContactInput } from "@/lib/validations";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  to: string;
  from: string;
};

function required(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

/** Gmail app passwords are often copied with spaces. Other providers allow spaces in passwords. */
function smtpPassword(host: string): string | undefined {
  const value = required("SMTP_PASS");
  return host === "smtp.gmail.com" ? value?.replace(/\s+/g, "") : value;
}

export function getSmtpConfig(): SmtpConfig | null {
  const host = required("SMTP_HOST") ?? "smtpout.secureserver.net";
  const user = required("SMTP_USER");
  const pass = smtpPassword(host);
  const to = required("CONTACT_TO_EMAIL");
  if (!user || !pass || !to) return null;

  const parsedPort = Number(required("SMTP_PORT") ?? "465");
  const port = Number.isFinite(parsedPort) ? parsedPort : 465;
  // Port 465 uses TLS from the start; other ports upgrade with STARTTLS.
  const secure = (required("SMTP_SECURE") ?? String(port === 465)).toLowerCase() === "true";
  const from = required("CONTACT_FROM_EMAIL") ?? `AB core Website <${user}>`;

  return { host, port, secure, user, pass, to, from };
}

export function enquiryHtml(d: ContactInput): string {
  return `
    <h2>New website enquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(d.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(d.email)}</p>
    <p><strong>Company:</strong> ${escapeHtml(d.company)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(d.phone || "-")}</p>
    <p><strong>Service:</strong> ${escapeHtml(d.service)}</p>
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(d.message).replace(/\n/g, "<br>")}</p>`;
}

export async function sendContactEmail(d: ContactInput, config: SmtpConfig): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
  });

  await transporter.sendMail({
    from: config.from,
    to: config.to,
    replyTo: d.email,
    subject: `New enquiry from ${d.name} (${d.company})`,
    html: enquiryHtml(d),
    text: [
      "New website enquiry",
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Company: ${d.company}`,
      `Phone: ${d.phone || "-"}`,
      `Service: ${d.service}`,
      "",
      d.message,
    ].join("\n"),
  });
}
