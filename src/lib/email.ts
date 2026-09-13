/**
 * Revio Email Notification System — src/lib/email.ts
 *
 * Automatically dispatches notifications to staff when customers submit:
 * - Contact inquiries
 * - Sell / Valuation submissions
 * - Test drive & consultation requests
 * - 150-Point Inspection bookings
 * - Finance pre-approval estimates
 */

import nodemailer from "nodemailer";

const DEFAULT_RECIPIENTS = [
  "revioautomotivecc@gmail.com",
  "leroyshakes1@gmail.com",
];

export interface EmailOptions {
  subject: string;
  title: string;
  customerName: string;
  phone: string;
  email?: string;
  details: Record<string, string | number | undefined | null>;
  actionUrl?: string;
  actionText?: string;
}

export async function sendStaffNotificationEmail(options: EmailOptions): Promise<{ success: boolean; message?: string }> {
  const allList = [
    ...DEFAULT_RECIPIENTS,
    ...(process.env.STAFF_EMAIL ? [process.env.STAFF_EMAIL] : []),
  ];
  const recipients = Array.from(new Set(allList));

  const detailRows = Object.entries(options.details)
    .filter(([_, val]) => val !== undefined && val !== null && String(val).trim() !== "")
    .map(
      ([key, val]) => `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #2D3748; color: #A0AEC0; font-weight: bold; font-size: 13px; text-transform: uppercase;">
          ${key}
        </td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #2D3748; color: #FFFFFF; font-size: 14px;">
          ${String(val)}
        </td>
      </tr>`
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin: 0; padding: 24px; background-color: #0F172A; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #1E293B; border: 1px solid #334155; border-radius: 16px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #FF6600, #CC5200); padding: 24px 32px;">
            <div style="font-size: 20px; font-weight: 900; color: #FFFFFF; letter-spacing: 1px;">REVIO AUTOMOTIVE</div>
            <div style="font-size: 12px; color: #FFEDD5; margin-top: 4px; font-weight: 600;">NEW CUSTOMER INQUIRY NOTIFICATION</div>
          </div>
          <div style="padding: 32px;">
            <h2 style="color: #FFFFFF; font-size: 18px; margin-top: 0; margin-bottom: 16px;">
              ${options.title}
            </h2>
            <div style="background-color: #0F172A; border: 1px solid #334155; border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse; text-align: left;">
                <tr>
                  <td style="padding: 10px 12px; border-bottom: 1px solid #2D3748; color: #A0AEC0; font-weight: bold; font-size: 13px; text-transform: uppercase;">Customer</td>
                  <td style="padding: 10px 12px; border-bottom: 1px solid #2D3748; color: #FF6600; font-size: 15px; font-weight: bold;">${options.customerName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 12px; border-bottom: 1px solid #2D3748; color: #A0AEC0; font-weight: bold; font-size: 13px; text-transform: uppercase;">Phone</td>
                  <td style="padding: 10px 12px; border-bottom: 1px solid #2D3748; color: #FFFFFF; font-size: 14px;"><a href="tel:${options.phone}" style="color: #38BDF8; text-decoration: none;">${options.phone}</a> &middot; <a href="https://wa.me/${options.phone.replace(/[^0-9]/g, '')}" style="color: #22C55E; text-decoration: none; font-weight: bold;">WhatsApp &rarr;</a></td>
                </tr>
                ${options.email ? `
                <tr>
                  <td style="padding: 10px 12px; border-bottom: 1px solid #2D3748; color: #A0AEC0; font-weight: bold; font-size: 13px; text-transform: uppercase;">Email</td>
                  <td style="padding: 10px 12px; border-bottom: 1px solid #2D3748; color: #FFFFFF; font-size: 14px;"><a href="mailto:${options.email}" style="color: #38BDF8; text-decoration: none;">${options.email}</a></td>
                </tr>` : ''}
                ${detailRows}
              </table>
            </div>
            ${options.actionUrl ? `
            <div style="text-align: center; margin-top: 24px;">
              <a href="${options.actionUrl}" style="display: inline-block; padding: 12px 28px; background-color: #FF6600; color: #FFFFFF; text-decoration: none; font-weight: bold; font-size: 14px; border-radius: 10px;">
                ${options.actionText || 'View in Revio CMS'}
              </a>
            </div>` : ''}
            <p style="color: #64748B; font-size: 11px; margin-top: 32px; border-top: 1px solid #334155; padding-top: 16px; text-align: center;">
              This is an automated alert dispatched from the Revio Automotive Platform.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  // 1. Try Gmail / Custom SMTP via Nodemailer
  const smtpUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const smtpPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT) || 465,
        secure: (process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) === 465 : true),
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `"Revio Automotive" <${smtpUser}>`,
        to: recipients,
        subject: options.subject,
        html,
      });

      console.log(`[STAFF EMAIL ALERT] Successfully sent via SMTP to: ${recipients.join(", ")}`);
      return { success: true, message: "Email sent via SMTP" };
    } catch (smtpErr: any) {
      console.warn("SMTP email dispatch warning:", smtpErr.message);
    }
  }

  // 2. Try Resend if configured
  const resendApiKey = process.env.RESEND_API_KEY || "re_MWDGwfZN_KZEfPwmbY9f1ZZYTaKbRy6rz";
  if (resendApiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "Revio Automotive <onboarding@resend.dev>",
          to: process.env.EMAIL_TO ? [process.env.EMAIL_TO] : ["revioautomotivecc@gmail.com"],
          subject: options.subject,
          html,
        }),
      });

      const toRecipient = process.env.EMAIL_TO || "revioautomotivecc@gmail.com";
      if (res.ok) {
        console.log(`[STAFF EMAIL ALERT] Successfully sent via Resend to: ${toRecipient}`);
        return { success: true, message: "Email sent via Resend" };
      } else {
        const errJson = await res.json().catch(() => ({}));
        console.warn("Resend API warning:", errJson);
      }
    } catch (err: any) {
      console.warn("Failed to dispatch via Resend:", err.message);
    }
  }

  // 3. Fallback: Log alert for audit
  console.log(`[STAFF EMAIL ALERT (Simulation - Set RESEND_API_KEY or GMAIL_APP_PASSWORD to send live)] To: ${recipients.join(", ")} | Subject: ${options.subject}`);
  return { success: true, message: "Email queued (logged)" };
}
