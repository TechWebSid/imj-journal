import nodemailer from "nodemailer";
import { siteConfig } from "@/src/config/site";

export type EmailEvent =
  | "submission"
  | "revision_requested"
  | "rejected"
  | "accepted"
  | "payment_done"
  | "payment_rejected"
  | "published"
  | "reviewer_assigned";

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

interface SendEmailParams {
  to: string;
  event: EmailEvent;
  paperId: string;
  paperTitle: string;
  note?: string;
  attachments?: EmailAttachment[];
}

const SUBJECT_MAP: Record<EmailEvent, string> = {
  submission: "Manuscript Submission Received",
  revision_requested: "Revision Requested for Your Manuscript",
  rejected: "Editorial Decision on Your Manuscript",
  accepted: "Manuscript Accepted for Publication",
  payment_done: "Processing Charge Payment Confirmed",
  payment_rejected: "Action Required: Payment Verification Issue",
  published: "Manuscript Published Online",
  reviewer_assigned: "New Peer-Review Assignment",
};

export async function sendJournalEmail({
  to,
  event,
  paperId,
  paperTitle,
  note,
  attachments,
}: SendEmailParams): Promise<void> {
  if (!to) return;

  const subject = `[${siteConfig.shortName}] ${SUBJECT_MAP[event]} (${paperId})`;
  const text = [
    `${siteConfig.name} (${siteConfig.shortName})`,
    "",
    `Paper ID: ${paperId}`,
    `Title: ${paperTitle}`,
    `Status Update: ${SUBJECT_MAP[event]}`,
    note ? `Note: ${note}` : "",
    "",
    `Visit your portal: ${siteConfig.url}/login`,
  ]
    .filter(Boolean)
    .join("\n");

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();

  // 1. Prefer Gmail SMTP when configured (sends directly from techwebsid@gmail.com to any recipient)
  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      await transporter.sendMail({
        from: `${siteConfig.shortName} Editorial <${gmailUser}>`,
        to,
        subject,
        text,
        attachments: attachments?.map((att) => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType ?? "application/pdf",
        })),
      });
      return;
    } catch (error) {
      console.error("Gmail SMTP error:", error);
    }
  }

  // 2. Fallback to Resend API
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
  if (!apiKey) {
    console.info(`[Email skipped — no email provider configured] To: ${to} | ${subject}`);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${siteConfig.shortName} Editorial <${from}>`,
        to: [to],
        subject,
        text,
        attachments: attachments?.map((att) => ({
          filename: att.filename,
          content: att.content.toString("base64"),
        })),
      }),
    });

    if (!res.ok) {
      console.error("Resend API error:", await res.text());
    }
  } catch (error) {
    console.error("Email send failed:", error);
  }
}
