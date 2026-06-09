// src/lib/twilio.ts
import twilio from "twilio";

let twilioClient: twilio.Twilio | null = null;

export function getTwilio(): twilio.Twilio {
  if (!twilioClient) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;

    if (!sid || !token) {
      throw new Error(
        "TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN is not configured in environment variables."
      );
    }
    twilioClient = twilio(sid, token);
  }
  return twilioClient;
}

/**
 * Sends a premium transactional notification via WhatsApp.
 * Commonly used for manual confirmation of high-value international orders or status updates.
 */
export async function sendWhatsAppNotification(toPhoneNumber: string, messageBody: string) {
  const fromWhatsApp = process.env.TWILIO_WHATSAPP_FROM || "whatsapp:+14155238886";
  
  // Format international number to standard Twilio WhatsApp format: e.g. "whatsapp:+919876543210"
  let formattedTo = toPhoneNumber;
  if (!formattedTo.startsWith("whatsapp:")) {
    formattedTo = `whatsapp:${formattedTo.startsWith("+") ? "" : "+"}${formattedTo}`;
  }

  try {
    const client = getTwilio();
    const message = await client.messages.create({
      body: messageBody,
      from: fromWhatsApp,
      to: formattedTo,
    });
    
    console.log(`WhatsApp message sent successfully. SID: ${message.sid}`);
    return message;
  } catch (err: any) {
    console.error("Twilio send whatsapp notification error:", err);
    throw new Error(`WhatsApp notification failed: ${err.message}`);
  }
}
