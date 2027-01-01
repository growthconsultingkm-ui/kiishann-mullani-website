import { site } from "@/site.config";

/** Resolve the public site URL without ever inventing a domain. */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  // Production fallback: the live domain (override with NEXT_PUBLIC_SITE_URL).
  return process.env.NODE_ENV === "production" ? "https://kmgrowth.in" : "http://localhost:3000";
}

export const isDev = process.env.NODE_ENV !== "production";

export function absoluteUrl(path = "/"): string {
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export const activeSocials = site.socials.filter((s) => s.url.trim() !== "");

/** wa.me link with the pre-filled message, or "" when no number is set. */
export const whatsappUrl = site.contact.whatsapp
  ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(site.contact.whatsappMessage)}`
  : "";

export const servicePath = (slug: string) => `/work-with-me/${slug}`;

export const visibleVentures = site.ventures.filter((v) => v.show);

/**
 * Contact-form delivery via Gmail SMTP.
 * - GMAIL_USER: the Gmail account that sends (defaults to contact.email in site.config.ts).
 * - GMAIL_APP_PASSWORD: a 16-character Google App Password (needs 2-Step Verification).
 * - CONTACT_TO_EMAIL: optional inbox for enquiries (defaults to the same Gmail address).
 * - SMTP_HOST / SMTP_PORT: optional, only for a mail server other than Gmail.
 */
export function getContactDelivery() {
  const user = process.env.GMAIL_USER?.trim() || site.contact.email;
  // Google shows app passwords in groups of four; spaces are not part of the password.
  const pass = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
  const to = process.env.CONTACT_TO_EMAIL?.trim() || user;
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;
  return { user, pass, to, host, port, configured: Boolean(user && pass && to) };
}

export const contactFormConfigured = getContactDelivery().configured;

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}
