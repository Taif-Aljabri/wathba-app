import { esc } from '../core/dom.js';
import { api, ensureFields, fieldName } from '../core/api.js';
import { state, setToken } from '../core/state.js';
import { clearPageCache } from '../core/pageCache.js';
import { toast } from '../core/ui.js';
import { STATUS_LABELS } from '../constants.js';
import { backButton, navBar, progressBar } from '../components.js';

const avatar = (name, size, fontSize) => `
  <div style="width:${size}px;height:${size}px;border-radius:50%;background:#D8E6F2;color:#3D5A80;display:flex;
              align-items:center;justify-content:center;font-size:${fontSize}px;font-weight:700">${esc(name.trim().charAt(0))}</div>`;

const stat = (label, value) => `
  <div class="cd f" style="background:#F2EFE7;border:0"><div class="m">${label}</div><b style="font-size:24px">${value}</b></div>`;

export const account = {
  cache: true,

  async render() {
    const [{ user, overview }] = await Promise.all([api('GET', '/me'), ensureFields()]);
    state.user = user;
    const subtitle = user.jobTitle || fieldName(user.field) || STATUS_LABELS[user.status];

    return `
      <div class="p view">
        <div class="cd r">
          ${avatar(user.name, 64, 24)}
          <div class="f">
            <div style="font-size:18px;font-weight:700">${esc(user.name)}</div>
            <div class="m">${esc(subtitle)}</div>
          </div>
        </div>
        <button class="cd" data-go="#/profile">
          <div class="r"><b class="f">الملف الشخصي</b><b>${overview.completion}%</b></div>
          ${progressBar(overview.completion)}
        </button>
        <div class="r">
          ${stat('إنجازات', overview.achievements)}${stat('مهارات', overview.skills)}${stat('أهداف منجزة', overview.goalsDone)}
        </div>
        <button class="bt" data-go="#/cv">إنشاء السيرة الذاتية</button>
        <button class="cd r" id="reminders" style="font-size:15px"><span class="f">التذكيرات</span>‹</button>
        <button class="cd r" id="settings" style="font-size:15px"><span class="f">الإعدادات</span>‹</button>
        <button class="gh" id="logout" style="color:#8A5148;font-weight:600;height:44px">تسجيل الخروج</button>
        ${navBar('acc')}
      </div>`;
  },

  bind(root, { navigate }) {
    root.querySelector('#logout').onclick = () => {
      setToken('');
      clearPageCache();
      state.user = null;
      navigate('#/login');
    };
    root.querySelector('#reminders').onclick = () => toast('التذكيرات قادمة قريبًا');
    root.querySelector('#settings').onclick = () => toast('الإعدادات قادمة قريبًا');
  }
};

/** Overview of the six profile sections with their completion state. */
export const profile = {
  cache: true,

  async render() {
    const { sections } = await api('GET', '/me');
    const percent = Math.round((sections.filter((section) => section.done).length / sections.length) * 100);

    return `
      <div class="p nonav view">
        ${backButton('#/account')}
        <div class="r"><h1 class="h1 f">الملف الشخصي</h1><b>${percent}%</b></div>
        ${progressBar(percent)}
        ${sections
          .map(
            (section) => `
          <button class="cd r" data-go="#/p/${section.id}">
            <span class="f"><b style="font-size:15px">${section.title}</b><br><span class="m">${section.hint}</span></span>
            ${
              section.done
                ? '<span class="tg" style="background:#E4EEE9;color:#3F6B5B">✓ مكتمل</span>'
                : '<span class="tg" style="background:#F6E9E6;color:#8A5148">ناقص</span>'
            }‹
          </button>`
          )
          .join('')}
      </div>`;
  }
};
