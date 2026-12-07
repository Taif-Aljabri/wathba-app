/** Small DOM helpers. */

export const $ = (selector, root = document) => root.querySelector(selector);

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text before putting it inside an HTML template. Always use it for user data. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

/** Reads every named input of a form/container into a plain object. */
export const readForm = (root) =>
  Object.fromEntries(
    [...root.querySelectorAll('[name]')].map((el) => [el.name, el.type === 'checkbox' ? el.checked : el.value])
  );

/** Marks exactly one button of a group as the active ("on") one. */
export function selectChip(buttons, active) {
  buttons.forEach((button) => button.classList.toggle('on', button === active));
}
