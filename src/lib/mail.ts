import nodemailer from "nodemailer";
import { enquiryHtml, enquirySubject, enquiryText } from "@/lib/emails/enquiry";
import { EMAIL_LOGO } from "@/lib/emails/logo";
import type { ContactInput } from "@/lib/validations";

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
    subject: enquirySubject(d),
    html: enquiryHtml(d),
    text: enquiryText(d),
    attachments: [
      {
        filename: "logo.png",
        content: EMAIL_LOGO.base64,
        encoding: "base64",
        contentType: "image/png",
        contentDisposition: "inline",
        cid: EMAIL_LOGO.cid,
      },
    ],
  });
}
