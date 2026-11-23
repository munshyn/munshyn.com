type Umami = { track?: (name: string, data?: Record<string, string>) => void };

/** Fire-and-forget Umami event; does nothing if the script is absent or blocked. */
export function track(name: string, data?: Record<string, string>): void {
  try {
    (window as unknown as { umami?: Umami }).umami?.track?.(name, data);
  } catch {
    /* analytics must never break the game */
  }
}
