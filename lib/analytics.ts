/** Sends a Google Analytics event if analytics is loaded. Never pass personal details. */
export function trackEvent(name: string, params: Record<string, string>) {
  (window as Window & { gtag?: (...args: unknown[]) => void }).gtag?.("event", name, params);
}
