/**
 * Revio Automotive & L.s Performance SMS Notification Dispatcher
 * Dispatches instant SMS alerts to staff (+264 81 684 3094) on customer lead or sell submissions.
 */

export async function sendSMSNotification(message: string, recipientPhone = "+264816843094") {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;

    if (accountSid && authToken && fromPhone) {
      const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
      const body = new URLSearchParams({
        To: recipientPhone,
        From: fromPhone,
        Body: message,
      });

      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      });
      return res.ok;
    }

    // Fallback SMS Webhook URL (e.g. Clickatell, Africa's Talking, Bulksms)
    const smsWebhookUrl = process.env.SMS_WEBHOOK_URL;
    if (smsWebhookUrl) {
      await fetch(smsWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: recipientPhone, message }),
      });
      return true;
    }
  } catch (err) {
    console.warn("SMS notification dispatch note:", err);
  }
  return false;
}
