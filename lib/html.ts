const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  copy: "©",
  reg: "®",
  trade: "™",
  times: "×",
  divide: "÷",
  bull: "•",
  middot: "·",
};

function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const hex = entity[1]?.toLowerCase() === "x";
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

/**
 * Convert trusted or untrusted rich text into a readable plain-text string.
 * Safe to call on the server and in the browser (no DOM dependency).
 */
export function htmlToText(html: string): string {
  const withoutTags = String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?[a-z][^>]*>/gi, "");

  return decodeEntities(withoutTags)
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Some older posts were stored with their HTML escaped (for example
 * `&lt;blockquote&gt;`). Decode those values once so the details page can
 * render the original rich-text structure instead of showing literal tags.
 * Values that already contain real markup are left untouched.
 */
export function normalizeRichTextHtml(value: string): string {
  let text = String(value || "").trim();
  if (!text) return "";

  for (let round = 0; round < 2; round += 1) {
    if (/<[a-z][^>]*>/i.test(text)) break;
    if (!/&lt;\/?[a-z][^>]*&gt;/i.test(text)) break;
    text = decodeEntities(text).trim();
  }

  return text;
}

export function htmlHasText(html: string): boolean {
  return htmlToText(html).replace(/\s+/g, " ").trim().length > 0;
}

export function htmlToSingleLine(html: string, maxLength = 180): string {
  const text = htmlToText(html).replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}
