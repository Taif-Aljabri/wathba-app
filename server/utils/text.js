/** Trims a string value and caps its length; non-strings become ''. */
const clean = (value, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Normalises a skill name for comparison: lowercase, no spaces or punctuation. */
const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[\s\-_.()/]+/g, '');

module.exports = { clean, normalize };
