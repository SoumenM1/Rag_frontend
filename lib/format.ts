export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Splits `context` around `quote`, tolerating whitespace and table-pipe differences. */
export function splitAroundQuote(context: string, quote: string): [string, string, string] | null {
  const words = quote.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!words.length) return null;
  const re = new RegExp(words.map(escapeRe).join("[^\\p{L}\\p{N}]+"), "iu");
  const m = re.exec(context);
  if (!m) return null;
  return [context.slice(0, m.index), m[0], context.slice(m.index + m[0].length)];
}
