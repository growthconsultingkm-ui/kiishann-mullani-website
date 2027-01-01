"use client";

import { MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

type Props = { href: string; placement: "contact" | "footer"; className?: string };

export function WhatsAppLink({ href, placement, className = "" }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("whatsapp_click", { placement })}
      className={`inline-flex min-h-12 items-center gap-3 whitespace-nowrap rounded-full px-6 py-3 text-[0.95rem] font-medium tracking-[-0.01em] transition-colors duration-300 ${className}`}
    >
      <MessageCircle aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
      Chat on WhatsApp
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
