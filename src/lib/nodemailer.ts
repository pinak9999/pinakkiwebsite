// src/lib/nodemailer.ts
import nodemailer from "nodemailer";

let smtpTransporter: nodemailer.Transporter | null = null;

export function getMailTransporter(): nodemailer.Transporter {
  if (!smtpTransporter) {
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;

    if (!user || !pass) {
      throw new Error(
        "SMTP_USER or SMTP_PASSWORD is not configured in environment variables. Email services disabled."
      );
    }

    smtpTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // True for 465, false for 587
      auth: {
        user,
        pass,
      },
    });
  }
  return smtpTransporter;
}

interface MailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Sends a premium HTML email for receipts, coupons, shipping updates etc.
 */
export async function sendMail(options: MailOptions) {
  const from = process.env.SMTP_FROM || "Neelu Vora Fashion <orders@neeluvorafashion.com>";
  
  try {
    const transporter = getMailTransporter();
    const info = await transporter.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text || "Your premium order details are enclosed inside.",
      html: options.html,
    });
    
    console.log(`Email dispatched successfully. MessageID: ${info.messageId}`);
    return info;
  } catch (err: any) {
    console.error("Nodemailer sendMail failed:", err);
    throw new Error(`Email dispatch failed: ${err.message}`);
  }
}
