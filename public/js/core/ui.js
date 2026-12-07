import { $, esc } from './dom.js';

let toastTimer;

/** Shows a short message at the top of the screen. */
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export function closeSheet() {
  const modal = $('#modal');
  modal.classList.remove('show');
  modal.innerHTML = '';
}

/** Opens a bottom sheet with the given HTML and returns the modal element. */
export function openSheet(html) {
  const modal = $('#modal');
  modal.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  modal.classList.add('show');
  modal.onclick = (event) => event.target === modal && closeSheet();
  return modal;
}

/**
 * Asks the user to confirm a deletion. `onConfirm` may throw; its message is shown as a toast.
 * `detail` (optional) is shown in a highlighted box, e.g. the name of the thing being deleted.
 */
export function confirmDelete(title, detail, onConfirm) {
  const modal = openSheet(`
    <b style="font-size:17px">${esc(title)}</b>
    ${detail ? `<div class="cd" style="background:#F6E9E6;border-color:#EBD3CE;color:#8A5148">${esc(detail)}</div>` : ''}
    <div class="r">
      <button class="bt sec f" id="no">إلغاء</button>
      <button class="bt rose f" id="ok">حذف</button>
    </div>`);
  $('#no', modal).onclick = closeSheet;
  $('#ok', modal).onclick = async () => {
    try {
      await onConfirm();
    } catch (error) {
      toast(error.message);
    }
    closeSheet();
  };
}
