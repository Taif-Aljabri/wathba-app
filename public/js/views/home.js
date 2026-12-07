import { esc } from '../core/dom.js';
import { api } from '../core/api.js';
import { state } from '../core/state.js';
import { gapBanner, logo, navBar, progressBar } from '../components.js';

const statCard = (label, value) => `
  <div class="cd f" style="background:#F2EFE7;border:0">
    <div class="m">${label}</div><b style="font-size:28px">${value}</b>
  </div>`;

const header = (name) => `
  <div style="position:relative;height:210px;flex:none;background:linear-gradient(160deg,#2B3F63,#1B263B 70%);
              border-radius:0 0 36px 36px;overflow:hidden;padding:24px 20px;display:flex;flex-direction:column;gap:22px">
    <div aria-hidden="true" style="position:absolute;left:-90px;top:-100px;width:280px;height:280px;border-radius:50%;border:1.5px solid rgba(216,230,242,.13)"></div>
    <div aria-hidden="true" style="position:absolute;left:-40px;top:-50px;width:180px;height:180px;border-radius:50%;border:1.5px solid rgba(216,230,242,.13)"></div>
    <div style="position:relative;display:flex;align-items:center;gap:10px">
      ${logo(31, 34)}<span style="font-size:22px;font-weight:700;color:#fff">وثبة</span>
    </div>
    <div></div>
    <h1 class="h1" style="color:#fff;position:relative">مرحباً، ${esc(name)}</h1>
  </div>`;

const nextGoalCard = (goal) => `
  <button class="cd" data-go="#/plan">
    <div class="m">أقرب مهمة في خطتي</div>
    <b style="font-size:17px">${goal ? esc(goal.title) : 'ما عندك مهام بعد، أضف هدفك الأول'}</b>
    ${goal?.dueDate ? `<div class="m" style="margin-top:4px">الموعد · ${esc(goal.dueDate)}</div>` : ''}
  </button>`;

export const home = {
  cache: true,

  async render() {
    const { user, overview } = await api('GET', '/me');
    state.user = user;
    return `
      <div class="p view" style="padding:0;gap:0">
        ${header(user.name)}
        <div style="display:flex;flex-direction:column;gap:14px;padding:0 20px 118px">
          <button data-go="#/profile" style="margin-top:-52px;position:relative;border:0;border-radius:20px;background:#fff;
                  color:#1B263B;padding:18px;font-family:inherit;text-align:right;box-shadow:0 6px 20px rgba(27,38,59,.14);cursor:pointer">
            <div class="r">
              <span class="f" style="font-size:15px">اكتمال الملف الشخصي</span>
              <b style="font-size:24px;color:#3D5A80">${overview.completion}%</b>
              <span style="color:#4B6B7C">‹</span>
            </div>
            ${progressBar(overview.completion)}
          </button>
          ${gapBanner(overview.gaps)}
          <div class="r">${statCard('إنجازات', overview.achievements)}${statCard('مهارات', overview.skills)}</div>
          ${nextGoalCard(overview.nextGoal)}
        </div>
        ${navBar('home')}
      </div>`;
  }
};
