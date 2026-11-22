/** Encode every character as a decimal HTML entity so the raw address never appears in source. */
export function encodeEmail(email: string): string {
  return Array.from(email)
    .map((ch) => `&#${ch.codePointAt(0)};`)
    .join('');
}
