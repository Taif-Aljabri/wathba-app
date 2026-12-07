import { $, esc, readForm, selectChip } from '../core/dom.js';
import { api, ensureFields } from '../core/api.js';
import { state, setToken } from '../core/state.js';
import { errorBox, fieldSelect, statusChips } from '../components.js';

const heading = (title, subtitle) => `
  <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
    <h1 class="h1" style="font-size:30px">${title}</h1>
    <div style="width:36px;height:4px;border-radius:2px;background:#C9A66B"></div>
    <div class="m" style="font-size:14px;margin-top:4px">${subtitle}</div>
  </div>`;

/** Stores the session returned by login/signup and opens the home screen. */
function startSession({ token, user }, navigate) {
  setToken(token);
  state.user = user;
  navigate('#/home');
}

/** Submit handler shared by both forms: disables the button, shows server errors inline. */
function handleSubmit(root, action) {
  $('#form', root).onsubmit = async (event) => {
    event.preventDefault();
    const button = $('.bt', root);
    button.disabled = true;
    try {
      await action(readForm(event.target));
    } catch (error) {
      $('#error', root).innerHTML = errorBox(error.message);
      button.disabled = false;
    }
  };
}

export const login = {
  async render() {
    return `
      <div class="p nonav view" style="justify-content:center;gap:14px">
        <form id="form" style="display:contents">
          ${heading('تسجيل الدخول', 'أهلًا بعودتك، أدخل بياناتك للمتابعة')}
          <div id="error"></div>
          <input class="in" name="email" type="email" placeholder="البريد الإلكتروني" aria-label="البريد الإلكتروني" autocomplete="email" required>
          <input class="in" name="password" type="password" placeholder="كلمة المرور" aria-label="كلمة المرور" autocomplete="current-password" required>
          <button class="bt" style="margin-top:8px">دخول</button>
          <div class="m" style="text-align:center;font-size:14px;margin-top:4px">
            ليس لديك حساب؟ <b style="color:#3D5A80;cursor:pointer" data-go="#/signup">إنشاء حساب</b>
          </div>
        </form>
      </div>`;
  },

  bind(root, { navigate }) {
    handleSubmit(root, async (values) => startSession(await api('POST', '/auth/login', values), navigate));
  }
};

export const signup = {
  async render() {
    await ensureFields();
    return `
      <div class="p nonav view" style="justify-content:center;gap:12px">
        <form id="form" style="display:contents">
          ${heading('إنشاء حساب', 'أنشئ حسابك لتبدأ توثيق إنجازاتك')}
          <div id="error"></div>
          <input class="in" name="name" placeholder="الاسم الثنائي" aria-label="الاسم الثنائي" required>
          <input class="in" name="email" type="email" placeholder="البريد الإلكتروني" aria-label="البريد الإلكتروني" required>
          <input class="in" name="password" type="password" placeholder="كلمة المرور (6 أحرف على الأقل)" aria-label="كلمة المرور" minlength="6" required>
          ${fieldSelect({ required: true })}
          <div id="status">${statusChips('student')}</div>
          <button class="bt" style="margin-top:4px">إنشاء حساب</button>
          <div class="m" style="text-align:center;font-size:14px;margin-top:4px">
            لديك حساب؟ <b style="color:#3D5A80;cursor:pointer" data-go="#/login">تسجيل الدخول</b>
          </div>
        </form>
      </div>`;
  },

  bind(root, { navigate }) {
    let status = 'student';
    const chips = root.querySelectorAll('[data-status]');
    chips.forEach((chip) => {
      chip.onclick = () => {
        status = chip.dataset.status;
        selectChip(chips, chip);
      };
    });
    handleSubmit(root, async (values) =>
      startSession(await api('POST', '/auth/signup', { ...values, status }), navigate)
    );
  }
};
