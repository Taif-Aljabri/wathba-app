import { $, esc } from '../core/dom.js';
import { api } from '../core/api.js';
import { ASSISTANT_SUGGESTIONS } from '../constants.js';
import { backButton } from '../components.js';

const bubble = (role, text) => `<div class="bub ${role === 'user' ? 'me' : 'bot'}">${esc(text)}</div>`;

export const assistant = {
  async render() {
    const { messages, demo } = await api('GET', '/assistant');
    return `
      <div class="p nonav view" style="padding-bottom:20px;height:100dvh">
        <div class="r">${backButton('#/plan')}</div>
        <div class="r">
          <h1 class="h1 f">المساعد</h1>
          <span class="tg" style="background:#3D5A80;color:#fff;font-weight:700">AI</span>
        </div>
        ${demo ? '<div class="m">الوضع التجريبي: يفهم أوامر بسيطة. يتفعّل الذكاء الكامل بإضافة مفتاح Claude.</div>' : ''}
        <div id="chat" style="display:flex;flex-direction:column;gap:10px;flex:1;overflow-y:auto;min-height:0">
          <div class="bub bot">كيف أساعدك في ترتيب خطتك؟</div>
          ${messages.map((message) => bubble(message.role, message.text)).join('')}
        </div>
        <div class="r" style="flex-wrap:wrap">
          ${ASSISTANT_SUGGESTIONS.map(
            (text) =>
              `<button class="ch" data-suggestion="${esc(text)}" style="background:#D8E6F2;color:#3D5A80">${esc(text)}</button>`
          ).join('')}
        </div>
        <form id="form" class="r">
          <input class="in f" name="m" placeholder="اكتب رسالتك" aria-label="اكتب رسالتك" autocomplete="off" maxlength="1000">
          <button class="bt" aria-label="إرسال" style="width:52px;padding:0;border-radius:50%">↑</button>
        </form>
      </div>`;
  },

  bind(root, { navigate }) {
    const chat = $('#chat', root);
    const input = $('[name=m]', root);
    const scrollDown = () => (chat.scrollTop = chat.scrollHeight);
    scrollDown();

    const addBubble = (text, role) => {
      const el = document.createElement('div');
      el.className = `bub ${role}`;
      el.textContent = text;
      chat.appendChild(el);
      scrollDown();
      return el;
    };

    async function send(text) {
      if (!text.trim()) return;
      input.value = '';
      addBubble(text, 'me');
      const pending = addBubble('...', 'bot');
      input.disabled = true;

      try {
        const reply = await api('POST', '/assistant', { message: text });
        pending.textContent = reply.text;
        if (reply.changed) {
          const link = document.createElement('b');
          link.style.cssText = 'color:#3D5A80;cursor:pointer;display:block;margin-top:6px';
          link.textContent = 'عرض في خطتي ‹';
          link.onclick = () => navigate('#/plan');
          pending.appendChild(link);
        }
      } catch (error) {
        pending.textContent = error.message;
      }
      input.disabled = false;
      input.focus();
      scrollDown();
    }

    $('#form', root).onsubmit = (event) => {
      event.preventDefault();
      send(input.value);
    };
    root.querySelectorAll('[data-suggestion]').forEach((chip) => (chip.onclick = () => send(chip.dataset.suggestion)));
  }
};
