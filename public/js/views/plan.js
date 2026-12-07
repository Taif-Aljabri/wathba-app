import { $, esc } from '../core/dom.js';
import { api } from '../core/api.js';
import { toast, openSheet, closeSheet, confirmDelete } from '../core/ui.js';
import { navBar } from '../components.js';

const LONG_PRESS_MS = 550;

/** Create/edit dialog. Pass a goal to edit it, or null to create a new one. */
function goalDialog(goal, onDone) {
  const modal = openSheet(`
    <b style="font-size:18px">${goal ? 'تعديل الهدف' : 'هدف جديد'}</b>
    <input class="in" id="t" placeholder="عنوان الهدف" value="${esc(goal?.title)}" maxlength="120" aria-label="عنوان الهدف">
    <input class="in" id="d" placeholder="الموعد (مثال: 2026-03-01)" value="${esc(goal?.dueDate)}" maxlength="20" aria-label="الموعد">
    <button class="bt" id="ok">حفظ</button>
    <button class="bt sec" id="no">إلغاء</button>`);

  $('#t', modal).focus();
  $('#no', modal).onclick = closeSheet;
  $('#ok', modal).onclick = async () => {
    const title = $('#t', modal).value.trim();
    if (!title) return toast('اكتب عنوان الهدف');
    const body = { title, dueDate: $('#d', modal).value };
    try {
      await (goal ? api('PUT', `/goals/${goal._id}`, body) : api('POST', '/goals', body));
      closeSheet();
      onDone();
    } catch (error) {
      toast(error.message);
    }
  };
}

/** One step of the journey: a status circle with a connecting line, and the goal card. */
function goalRow(goal, index, goals, currentIndex) {
  const done = goal.done;
  const isCurrent = index === currentIndex;
  const circleStyle = done
    ? 'background:#3F6B5B;border:2px solid #3F6B5B;color:#fff'
    : isCurrent
      ? 'background:#fff;border:2.5px solid #3D5A80'
      : 'background:#fff;border:2px solid #98B4C7';
  const cardStyle = done ? 'background:#E4EEE9;border:0' : isCurrent ? 'border:2px solid #3D5A80' : '';

  return `
    <div class="r" style="align-items:stretch;gap:12px">
      <div style="display:flex;flex-direction:column;align-items:center">
        <button data-toggle="${goal._id}" data-value="${!done}" aria-label="${done ? 'إلغاء الإنجاز' : 'تم'}"
                style="width:28px;height:28px;border-radius:50%;padding:0;font-size:14px;cursor:pointer;${circleStyle}">${done ? '✓' : ''}</button>
        ${index < goals.length - 1 ? `<div style="flex:1;width:2px;background:${done ? '#3F6B5B' : '#B9CCDB'}"></div>` : ''}
      </div>
      <div class="cd f goal" data-id="${goal._id}" style="position:relative;margin-bottom:12px;cursor:pointer;${cardStyle}">
        <button data-delete="${goal._id}" aria-label="حذف" style="position:absolute;top:2px;left:4px;border:0;background:none;color:#4B6B7C;padding:6px;cursor:pointer">✕</button>
        <b style="${done ? 'text-decoration:line-through;color:#4B6B7C' : ''}">${esc(goal.title)}</b>
        ${goal.dueDate ? `<div class="m">الموعد · ${esc(goal.dueDate)}</div>` : ''}
        <div class="move-bar" style="display:none;gap:8px;margin-top:8px">
          <button class="ch" data-move="up" data-id="${goal._id}">▲ أعلى</button>
          <button class="ch" data-move="down" data-id="${goal._id}">▼ أسفل</button>
          <button class="ch" data-move="close">تم</button>
        </div>
      </div>
    </div>`;
}

export const plan = {
  cache: true,

  async render() {
    const goals = await api('GET', '/goals');
    const currentIndex = goals.findIndex((goal) => !goal.done);

    return `
      <div class="p view">
        <div class="r">
          <h1 class="h1 f">خطتي</h1>
          <button data-go="#/assistant" aria-label="المساعد" style="width:46px;height:46px;border-radius:50%;border:0;
                  background:#3D5A80;color:#fff;font-family:inherit;font-weight:700;cursor:pointer">AI</button>
        </div>
        <div class="m">اضغط الهدف للتعديل · اضغط مطولًا لإعادة الترتيب</div>
        ${
          goals.length
            ? goals.map((goal, index) => goalRow(goal, index, goals, currentIndex)).join('')
            : '<div class="cd m" style="text-align:center;padding:28px">خطتك فارغة. أضف أول هدف أو اطلب من المساعد.</div>'
        }
        <button class="bt sec" id="add">+ إضافة هدف</button>
        ${navBar('plan')}
      </div>`;
  },

  bind(root, { refresh }) {
    const order = [...root.querySelectorAll('.goal')].map((card) => card.dataset.id);

    $('#add', root).onclick = () => goalDialog(null, refresh);

    root.querySelectorAll('[data-toggle]').forEach((button) => {
      button.onclick = async (event) => {
        event.stopPropagation();
        await api('PUT', `/goals/${button.dataset.toggle}`, { done: button.dataset.value === 'true' });
        refresh();
      };
    });

    root.querySelectorAll('[data-delete]').forEach((button) => {
      button.onclick = (event) => {
        event.stopPropagation();
        confirmDelete('حذف هذا الهدف؟', '', async () => {
          await api('DELETE', `/goals/${button.dataset.delete}`);
          toast('تم حذف الهدف');
          refresh();
        });
      };
    });

    // Tap = edit. Long press = reveal move buttons.
    root.querySelectorAll('.goal').forEach((card) => {
      let timer;
      let longPressed = false;
      const start = () => {
        longPressed = false;
        timer = setTimeout(() => {
          longPressed = true;
          $('.move-bar', card).style.display = 'flex';
          navigator.vibrate?.(20);
        }, LONG_PRESS_MS);
      };
      const cancel = () => clearTimeout(timer);

      card.addEventListener('pointerdown', start);
      card.addEventListener('pointerup', cancel);
      card.addEventListener('pointerleave', cancel);
      card.addEventListener('contextmenu', (event) => event.preventDefault());
      card.onclick = async (event) => {
        if (longPressed || event.target.closest('button')) return;
        const goals = await api('GET', '/goals');
        goalDialog(
          goals.find((goal) => goal._id === card.dataset.id),
          refresh
        );
      };
    });

    root.querySelectorAll('[data-move]').forEach((button) => {
      button.onclick = async (event) => {
        event.stopPropagation();
        if (button.dataset.move === 'close') return refresh();
        const from = order.indexOf(button.dataset.id);
        const to = button.dataset.move === 'up' ? from - 1 : from + 1;
        if (to < 0 || to >= order.length) return;
        [order[from], order[to]] = [order[to], order[from]];
        await api('PUT', '/goals/order', { ids: order });
        refresh();
      };
    });
  }
};
