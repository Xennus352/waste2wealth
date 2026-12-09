import sanitizeHtml from "sanitize-html";
import { htmlToText } from "./html";

const COLOR_PATTERNS = [
  /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  /^rgba?\(\s*[\d.]+%?\s*(?:,\s*[\d.]+%?\s*){2,3}\)$/i,
  /^hsla?\(\s*[\d.]+(?:deg)?\s*(?:,\s*[\d.]+%?\s*){2,3}\)$/i,
];

const ALLOWED_TAGS = [
  "p",
  "br",
  "div",
  "span",
  "font",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "del",
  "mark",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "a",
  "img",
  "sup",
  "sub",
];

/**
 * Server-side allowlist sanitizer for community post HTML.
 *
 * The editor produces a small set of formatting tags. Everything else
 * (scripts, event handlers, iframes, dangerous URLs, arbitrary inline CSS)
 * is removed before the content is stored or rendered.
 */
export function sanitizeRichText(input: string): string {
  const html = typeof input === "string" ? input : "";
  if (!html) return "";

  const clean = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title"],
      span: ["style"],
      font: ["color"],
      mark: ["style"],
      p: ["style"],
      div: ["style"],
      h1: ["style"],
      h2: ["style"],
      h3: ["style"],
      blockquote: ["style"],
    },
    allowedStyles: {
      "*": {
        color: COLOR_PATTERNS,
        "background-color": COLOR_PATTERNS,
        "text-align": [/^(?:left|right|center|justify)$/i],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = (attribs.href || "").trim();
        if (!href) return { tagName: "span", attribs: {} };
        const next: Record<string, string> = { href };
        if (attribs.title) next.title = attribs.title;
        if (/^https?:\/\//i.test(href)) {
          next.target = "_blank";
          next.rel = "noopener noreferrer";
        }
        return { tagName, attribs: next };
      },
      font: (_tagName, attribs): sanitizeHtml.Tag => {
        const color = (attribs.color || "").trim();
        const styles: string[] = [];
        if (COLOR_PATTERNS.some((pattern) => pattern.test(color))) {
          styles.push(`color:${color}`);
        }
        if (attribs.style) styles.push(attribs.style);
        return {
          tagName: "span",
          attribs: styles.length ? { style: styles.join(";") } : {},
        };
      },
    },
    exclusiveFilter: (frame) =>
      ["span", "p", "div"].includes(frame.tag) &&
      !frame.text.trim() &&
      !frame.mediaChildren.length,
  });

  return clean.trim();
}

export function richTextLength(html: string): number {
  return htmlToText(html).length;
}
