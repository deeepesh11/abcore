import { EMAIL_LOGO } from "@/lib/emails/logo";
import type { ContactInput } from "@/lib/validations";

/*
 * Enquiry email, styled after the site: paper background, ink text, hairline borders.
 * Email apps ignore stylesheets and SVG, so this uses tables, inline styles, and a PNG logo.
 * The logo is referenced by content ID: attach EMAIL_LOGO when sending (see mail.ts).
 */
const PAPER = "#f5f4ee";
const INK = "#1a1a1a";
const MUTED = "#4f4e4d";
const LINE = "#bebdb9";

const SANS = "'Source Sans 3','Helvetica Neue',Helvetica,Arial,sans-serif";
const DISPLAY = "'IBM Plex Sans','Helvetica Neue',Helvetica,Arial,sans-serif";
const LOGO = "'Space Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'IBM Plex Mono',Menlo,Consolas,monospace";

const LABEL = `font-family:${MONO};font-size:12px;line-height:18px;color:${MUTED};`;
const LINK = `color:${INK};text-decoration:underline;`;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function mailto(email: string, subject?: string): string {
  const address = encodeURIComponent(email).replace(/%40/g, "@");
  return `mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}

/** `value` must already be escaped. */
function row(label: string, value: string): string {
  return `
            <tr>
              <td width="96" valign="top" style="width:96px;padding:12px 16px 12px 0;border-top:1px solid ${LINE};${LABEL}">${label}</td>
              <td valign="top" style="padding:10px 0;border-top:1px solid ${LINE};font-family:${SANS};font-size:16px;line-height:24px;color:${INK};word-break:break-word;">${value}</td>
            </tr>`;
}

export function enquirySubject(d: ContactInput): string {
  return `New enquiry from ${d.name} (${d.company})`;
}

export function enquiryHtml(d: ContactInput): string {
  const name = escapeHtml(d.name);
  const email = escapeHtml(d.email);
  const service = escapeHtml(d.service);
  const message = escapeHtml(d.message).replace(/\r\n|\r|\n/g, "<br>");
  const reply = escapeHtml(mailto(d.email, `Re: your enquiry to AB core (${d.service})`));

  const rows = [
    row("Company", escapeHtml(d.company)),
    row("Service", service),
    row("Email", `<a href="${escapeHtml(mailto(d.email))}" style="${LINK}">${email}</a>`),
    d.phone
      ? row("Phone", `<a href="tel:${d.phone.replace(/[^+\d]/g, "")}" style="${LINK}">${escapeHtml(d.phone)}</a>`)
      : "",
  ].join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>New website enquiry</title>
</head>
<body style="margin:0;padding:0;background-color:${PAPER};">
  <div style="display:none;max-height:0;overflow:hidden;">${service}: ${escapeHtml(d.message.slice(0, 120))}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPER}" style="background-color:${PAPER};">
    <tr>
      <td align="center" style="padding:32px 20px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;text-align:left;">
          <tr>
            <td style="padding:0 0 24px;border-bottom:1px solid ${INK};">
              <img src="cid:${EMAIL_LOGO.cid}" alt="AB core" width="${EMAIL_LOGO.width}" height="${EMAIL_LOGO.height}" style="display:block;border:0;font-family:${LOGO};font-size:20px;line-height:24px;font-weight:700;color:${INK};">
            </td>
          </tr>
          <tr>
            <td style="padding:32px 0 24px;">
              <p style="margin:0 0 8px;${LABEL}">New website enquiry</p>
              <h1 style="margin:0;font-family:${DISPLAY};font-size:28px;line-height:34px;font-weight:600;color:${INK};word-break:break-word;">${name}</h1>
            </td>
          </tr>
          <tr>
            <td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 0 32px;border-top:1px solid ${LINE};">
              <p style="margin:0 0 8px;${LABEL}">Message</p>
              <p style="margin:0;font-family:${SANS};font-size:17px;line-height:27px;color:${INK};word-break:break-word;">${message}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="${INK}" style="background-color:${INK};">
                    <a href="${reply}" style="display:inline-block;padding:14px 24px;font-family:${SANS};font-size:16px;line-height:20px;font-weight:600;color:${PAPER};text-decoration:none;">Reply by email</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 0 0;border-top:1px solid ${LINE};font-family:${SANS};font-size:14px;line-height:20px;color:${MUTED};">Sent from the contact form on the AB core website.</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Plain version for email apps that do not show HTML. */
export function enquiryText(d: ContactInput): string {
  return [
    "New website enquiry",
    "",
    `Name: ${d.name}`,
    `Company: ${d.company}`,
    `Service: ${d.service}`,
    `Email: ${d.email}`,
    ...(d.phone ? [`Phone: ${d.phone}`] : []),
    "",
    d.message,
  ].join("\n");
}
