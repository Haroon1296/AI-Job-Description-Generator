/**
 * User input becomes part of a prompt, so it gets cleaned before it is trusted.
 *
 * This is not a claim to defeat prompt injection outright — the prompt builder
 * also fences user content and tells the model to treat it as data. This step
 * removes the cheap tricks: control characters, fake role markers, and runaway
 * whitespace used to push instructions out of view.
 */

/** Control characters except tab, newline and carriage return. */
/* eslint-disable-next-line no-control-regex -- matching control characters is the point */
const CONTROL_CHARS = new RegExp('[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]', 'g');

/** Chat markers that could impersonate the prompt's own structure. */
const ROLE_MARKERS = /(^|\n)\s*(system|assistant|user|developer)\s*:/gi;

/** Provider special tokens such as <|im_start|>. */
const SPECIAL_TOKENS = /<\|[^|]*\|>/g;

export function sanitizeText(value) {
  if (typeof value !== 'string') return value;

  return value
    .replace(CONTROL_CHARS, '')
    .replace(SPECIAL_TOKENS, '')
    .replace(ROLE_MARKERS, '$1')
    .replace(/```/g, "'''")
    .replace(/[ \t]{3,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Recursively sanitizes every string in a validated payload. */
export function sanitizeDeep(value) {
  if (typeof value === 'string') return sanitizeText(value);
  if (Array.isArray(value)) return value.map(sanitizeDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, sanitizeDeep(item)]),
    );
  }
  return value;
}
