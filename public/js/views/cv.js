import { $, esc } from '../core/dom.js';
import { api } from '../core/api.js';
import { state } from '../core/state.js';
import { CV_TEMPLATES, TYPE_LABELS } from '../constants.js';
import { backButton } from '../components.js';

const sectionTitle = (text) => `<div class="lb">${text}</div>`;

/** Printable CV markup, styled by the print rules in css/print.css. */
function buildCv({ user, achievements, skills }, template) {
  const { accent, tint } = template;
  const links = user.links || {};
  const education = user.education?.[0];
  const block = (title, body) => (body ? `<h2>${title}</h2>${body}` : '');

  return `
    <div class="cvp" style="--ac:${accent};--bg:${tint}">
      <h1>${esc(user.name)}</h1>
      <div class="sub">${esc(user.jobTitle || '')}</div>
      <div class="sub" style="font-size:13px;margin-top:4px">${[user.email, user.phone, user.city].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="sub" style="font-size:13px" dir="ltr">${[links.linkedin, links.github, links.portfolio].filter(Boolean).map(esc).join(' · ')}</div>
      ${block('نبذة', user.about ? `<div>${esc(user.about)}</div>` : '')}
      ${block(
        'التعليم',
        education
          ? `<div class="row"><b>${esc(education.university)} — ${esc(education.major)}</b><span>${esc(education.gradYear)}</span></div>
             <div class="sub">${esc(education.level || '')}${education.gpa ? ` · المعدل ${esc(education.gpa)}` : ''}</div>`
          : ''
      )}
      ${block(
        'الإنجازات',
        achievements.length
          ? `<ul>${achievements
              .map(
                (a) => `<li><b>${esc(a.title)}</b> · ${TYPE_LABELS[a.type]}${a.date ? ` · ${esc(a.date)}` : ''}</li>`
              )
              .join('')}</ul>`
          : ''
      )}
      ${block('المهارات', skills.length ? `<div>${skills.map((s) => `<span class="pill">${esc(s.name)}</span>`).join('')}</div>` : '')}
      ${block(
        'اللغات',
        user.languages?.length
          ? `<div>${user.languages.map((l) => `<span class="pill">${esc(l.name)} — ${esc(l.level)}</span>`).join('')}</div>`
          : ''
      )}
    </div>`;
}

export const cv = {
  async render() {
    const data = await api('GET', '/cv');
    state.cv.data = data;
    const selection = state.cv;
    selection.achievements ||= new Set(data.achievements.map((a) => a._id));
    selection.skills ||= new Set(data.skills.map((s) => s._id));

    const templateButtons = CV_TEMPLATES.map(
      (template, index) => `
      <button data-template="${index}" aria-label="${template.name}"
              style="flex:1;height:84px;border-radius:12px;background:${template.tint};cursor:pointer;font-family:inherit;
                     color:${template.accent};font-weight:700;border:2.5px solid ${selection.template === index ? '#3D5A80' : 'transparent'}">${template.name}</button>`
    ).join('');

    const achievementList = data.achievements.length
      ? data.achievements
          .map(
            (a) => `
          <label style="display:flex;gap:10px;align-items:center;font-size:14px">
            <input type="checkbox" data-achievement="${a._id}" ${selection.achievements.has(a._id) ? 'checked' : ''} style="width:20px;height:20px;accent-color:#3D5A80">
            ${esc(a.title)}
          </label>`
          )
          .join('')
      : '<span class="m">ما أضفت إنجازات بعد</span>';

    const skillChips = data.skills.length
      ? data.skills
          .map(
            (s) =>
              `<button class="ch ${selection.skills.has(s._id) ? 'on' : ''}" data-skill="${s._id}">${esc(s.name)}</button>`
          )
          .join('')
      : '<span class="m">ما أضفت مهارات بعد</span>';

    const missing = data.missing.length
      ? `<div class="cd r" style="background:#F6E9E6;border:1.5px solid #EBD3CE">
           <span class="f" style="color:#8A5148;font-size:14px"><b>بيانات ناقصة:</b> ${data.missing.join('، ')}</span>
           <button class="bt" data-go="#/profile" style="height:38px;font-size:13px;padding:0 14px;width:auto">أكملها</button>
         </div>`
      : '';

    return `
      <div class="p nonav view">
        ${backButton('#/account')}
        <h1 class="h1" style="font-size:22px">إنشاء السيرة الذاتية</h1>
        ${sectionTitle('القالب')}
        <div class="r">${templateButtons}</div>
        ${sectionTitle('الإنجازات')}
        <div class="cd" style="display:flex;flex-direction:column;gap:10px">${achievementList}</div>
        ${sectionTitle('المهارات')}
        <div class="r" style="flex-wrap:wrap">${skillChips}</div>
        ${missing}
        <button class="bt" id="ex" style="margin-top:auto">تصدير</button>
      </div>`;
  },

  bind(root, { refresh }) {
    const selection = state.cv;

    root.querySelectorAll('[data-template]').forEach((button) => {
      button.onclick = () => {
        selection.template = Number(button.dataset.template);
        refresh();
      };
    });
    root.querySelectorAll('[data-achievement]').forEach((box) => {
      box.onchange = () => selection.achievements[box.checked ? 'add' : 'delete'](box.dataset.achievement);
    });
    root.querySelectorAll('[data-skill]').forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.skill;
        selection.skills.has(id) ? selection.skills.delete(id) : selection.skills.add(id);
        button.classList.toggle('on');
      };
    });

    // Export: render the CV into the hidden print area and open the browser's print dialog (Save as PDF).
    $('#ex', root).onclick = () => {
      const { data } = selection;
      $('#print').innerHTML = buildCv(
        {
          user: data.user,
          achievements: data.achievements.filter((a) => selection.achievements.has(a._id)),
          skills: data.skills.filter((s) => selection.skills.has(s._id))
        },
        CV_TEMPLATES[selection.template]
      );
      setTimeout(() => window.print(), 150);
    };
  }
};
