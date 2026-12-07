import { $, esc } from '../core/dom.js';
import { api, ensureFields } from '../core/api.js';
import { toast, openSheet, closeSheet, confirmDelete } from '../core/ui.js';
import { backButton, fieldSelect } from '../components.js';

const outlineButton =
  'border:1.5px solid #EBD3CE;border-radius:12px;background:#fff;height:36px;padding:0 14px;font-size:13px';

/* ---------- dialogs shared by the list and detail screens ---------- */

/** Edit dialog for a gap's name and reason. `onDone` runs after saving. */
async function editGap(id, onDone) {
  const { gaps } = await api('GET', '/gaps');
  const gap = gaps.find((item) => item._id === id);
  if (!gap) return;

  const modal = openSheet(`
    <b style="font-size:18px">تعديل الفجوة</b>
    <input class="in" id="gn" value="${esc(gap.name)}" maxlength="60" aria-label="اسم المهارة">
    <textarea class="in" id="gr" style="height:110px" maxlength="300" aria-label="السبب">${esc(gap.reason)}</textarea>
    <button class="bt" id="ok">حفظ</button>
    <button class="bt sec" id="no">إلغاء</button>`);

  $('#no', modal).onclick = closeSheet;
  $('#ok', modal).onclick = async () => {
    try {
      await api('PUT', `/gaps/${id}`, { name: $('#gn', modal).value, reason: $('#gr', modal).value });
      closeSheet();
      toast('تم التعديل');
      onDone();
    } catch (error) {
      toast(error.message);
    }
  };
}

const deleteGap = (id, name, onDone) =>
  confirmDelete('هل تريد حذف هذه الفجوة؟', name, async () => {
    await api('DELETE', `/gaps/${id}`);
    toast('تم حذف الفجوة');
    onDone();
  });

/* ---------- gaps list ---------- */

const fieldPicker = () => `
  <div class="cd">
    <b>اختر تخصصك لنكتشف فجواتك</b>
    <div style="margin:10px 0">${fieldSelect({ id: 'field-select' })}</div>
    <button class="bt" id="save-field">حفظ التخصص</button>
  </div>`;

const gapCard = (gap) => `
  <div class="cd" style="background:#F6E9E6;border:1.5px solid #EBD3CE">
    <div class="r" style="align-items:flex-start">
      <div class="f" data-gap="${gap._id}" style="cursor:pointer">
        <b>${esc(gap.name)}</b>
        <div class="m" style="color:#8A5148;margin-top:2px">${esc(gap.reason)}</div>
        <div class="r" style="margin-top:12px">
          <button class="gh" data-edit-gap="${gap._id}" style="${outlineButton}">تعديل</button>
          <button class="gh" data-delete-gap="${gap._id}" data-name="${esc(gap.name)}" style="${outlineButton};color:#8A5148">حذف</button>
        </div>
      </div>
      ${
        gap.inPlan
          ? '<span class="tg" style="background:#E4EEE9;color:#3F6B5B">✓ في خطتك</span>'
          : `<button class="bt" data-plan-gap="${gap._id}" style="height:40px;font-size:13px;padding:0 14px;width:auto">أضف لخطتي</button>`
      }
    </div>
  </div>`;

export const gaps = {
  cache: true,

  async render() {
    const { field, gaps: list } = await api('GET', '/gaps');
    if (!field) await ensureFields();

    return `
      <div class="p nonav view">
        ${backButton('#/ach')}
        <h1 class="h1">فجواتي</h1>
        ${
          field
            ? `<div class="m">تخصصك: <b>${esc(field.name)}</b> · نقارن مهاراتك بما هو معروف لهذا التخصص</div>`
            : fieldPicker()
        }
        ${
          list.length
            ? list.map(gapCard).join('')
            : field
              ? '<div class="cd m" style="text-align:center;padding:28px">ما عندك فجوات حاليًا، مهاراتك تغطي ما نعرفه عن تخصصك.</div>'
              : ''
        }
      </div>`;
  },

  bind(root, { refresh, navigate }) {
    const saveField = $('#save-field', root);
    if (saveField) {
      saveField.onclick = async () => {
        const field = $('#field-select', root).value;
        if (!field) return toast('اختر تخصصك أولًا');
        await api('PUT', '/me', { field });
        refresh();
      };
    }

    root.querySelectorAll('[data-gap]').forEach((card) => {
      card.onclick = (event) => !event.target.closest('button') && navigate(`#/gap/${card.dataset.gap}`);
    });
    root.querySelectorAll('[data-plan-gap]').forEach((button) => {
      button.onclick = async () => {
        try {
          await api('POST', `/gaps/${button.dataset.planGap}/plan`);
          toast('أُضيفت إلى خطتك');
          refresh();
        } catch (error) {
          toast(error.message);
        }
      };
    });
    root.querySelectorAll('[data-edit-gap]').forEach((b) => (b.onclick = () => editGap(b.dataset.editGap, refresh)));
    root
      .querySelectorAll('[data-delete-gap]')
      .forEach((b) => (b.onclick = () => deleteGap(b.dataset.deleteGap, b.dataset.name, refresh)));
  }
};

/* ---------- gap detail ---------- */

export const gap = {
  async render({ arg: id }) {
    const [{ gaps: list }, { user }] = await Promise.all([api('GET', '/gaps'), api('GET', '/me')]);
    const item = list.find((entry) => entry._id === id);
    if (!item)
      return `<div class="p nonav">${backButton('#/gaps')}<div class="cd">الفجوة غير موجودة أو حُذفت.</div></div>`;

    return `
      <div class="p nonav view">
        ${backButton('#/gaps')}
        <h1 class="h1">${esc(item.name)}</h1>
        <div class="cd">
          <b>لماذا ظهرت هذه الفجوة؟</b>
          <div style="margin-top:8px;font-size:14px;line-height:1.7">
            ${esc(item.reason)}${user.jobTitle ? `<br>حسب مسماك الوظيفي: ${esc(user.jobTitle)}` : ''}
          </div>
        </div>
        <div class="m">يمكنك إضافتها لخطتك أو تعديلها أو حذفها</div>
        <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px">
          ${item.inPlan ? '<div class="cd m" style="text-align:center">✓ موجودة في خطتك</div>' : '<button class="bt" id="plan">أضف لخطتي</button>'}
          <button class="bt sec" id="edit">تعديل</button>
          <button class="bt rose" id="delete">حذف</button>
        </div>
      </div>`;
  },

  bind(root, { arg: id, refresh, navigate }) {
    const plan = $('#plan', root);
    if (plan) {
      plan.onclick = async () => {
        await api('POST', `/gaps/${id}/plan`);
        toast('أُضيفت إلى خطتك');
        navigate('#/plan');
      };
    }
    $('#edit', root).onclick = () => editGap(id, refresh);
    $('#delete', root).onclick = () => deleteGap(id, $('h1', root).textContent, () => navigate('#/gaps'));
  }
};
