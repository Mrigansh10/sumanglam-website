import { siteConfig } from "@/lib/site";

export type LeadAlert = {
  name: string;
  phone: string;
  email?: string | null;
  projectType: string;
  requirements: string;
  preferredContactMethod?: string | null;
};

const readable = (value: string) => value.toLowerCase().replace(/_/g, " ");

/**
 * Emails the showroom about a new consultation, through Resend's HTTP API.
 * Off until RESEND_API_KEY is set. Never throws: the enquiry is already saved
 * and visible in the admin, so a failed email must not look like a failed form.
 */
export async function sendLeadAlert(lead: LeadAlert) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[lead-alert] RESEND_API_KEY is not set, so no email was sent.");
    return;
  }

  const lines = [
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    lead.email ? `Email: ${lead.email}` : null,
    `Project: ${readable(lead.projectType)}`,
    lead.preferredContactMethod ? `Prefers: ${readable(lead.preferredContactMethod)}` : null,
    "",
    lead.requirements,
    "",
    `All enquiries: ${siteConfig.url.replace(/\/$/, "")}/admin/consultations`,
  ].filter((line) => line !== null);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEAD_ALERT_FROM || "Sumanglam Website <website@sumanglam.co>",
        to: [process.env.LEAD_ALERT_TO || siteConfig.contact.email],
        subject: `New enquiry from ${lead.name}`,
        text: lines.join("\n"),
        ...(lead.email ? { reply_to: lead.email } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.error("[lead-alert] email rejected:", response.status, await response.text());
  } catch (error) {
    console.error("[lead-alert] email failed:", error);
  }
}
