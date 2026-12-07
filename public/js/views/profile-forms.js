import { $, esc, readForm, selectChip } from '../core/dom.js';
import { api, ensureFields } from '../core/api.js';
import { state } from '../core/state.js';
import { toast } from '../core/ui.js';
import { EDUCATION_LEVELS, LANGUAGE_LEVELS, STATUS_LABELS } from '../constants.js';
import { backButton, errorBox, fieldSelect } from '../components.js';

/**
 * The six profile edit screens (route #/p/<section>).
 * Each section has:
 *   fields(user)        the form body (HTML)
 *   bind(root, user)    optional extra behaviour; may return a getter for non-input state
 *   payload(values, extra, root)  the object sent to PUT /me
 */

const label = (text, input) => `<label class="lbl">${text}${input}</label>`;
const header = (title) =>
  `${backButton('#/profile')}<h1 class="h1" style="font-size:22px">${title}</h1><div id="error"></div>`;

/** Wires a group of chips so one stays selected; returns a function reading the current value. */
function chipGroup(root, attribute, initial) {
  let value = initial;
  const chips = root.querySelectorAll(`[${attribute}]`);
  const key = attribute.replace('data-', '').replace(/-./g, (m) => m[1].toUpperCase());
  chips.forEach((chip) => {
    chip.onclick = () => {
      value = chip.dataset[key];
      selectChip(chips, chip);
    };
  });
  return () => value;
}

const chips = (options, current, attribute) =>
  options
    .map(
      ([value, text]) =>
        `<button type="button" class="ch ${current === value ? 'on' : ''}" ${attribute}="${value}">${text}</button>`
    )
    .join('');

/* ---------- language rows (add / remove dynamically) ---------- */

const languageRow = (language) => `
  <div class="cd lrow">
    <input class="in" name="lname" value="${esc(language.name)}" placeholder="اللغة" style="margin-bottom:10px">
    <div class="rd">${chips(
      LANGUAGE_LEVELS.map((l) => [l, l]),
      language.level,
      'data-ll'
    )}</div>
  </div>`;

function bindLanguageRow(row) {
  const buttons = row.querySelectorAll('[data-ll]');
  buttons.forEach((button) => (button.onclick = () => selectChip(buttons, button)));
}

/* ---------- sections ---------- */

const sections = {
  data: {
    title: 'البيانات الشخصية',
    fields: (user) => `
      <div style="align-self:center;width:84px;height:84px;border-radius:50%;background:#D8E6F2;color:#3D5A80;display:flex;
                  align-items:center;justify-content:center;font-size:34px;font-weight:700">${esc(user.name.trim().charAt(0))}</div>
      ${label('الاسم الثنائي', `<input class="in" name="name" value="${esc(user.name)}" required maxlength="200">`)}
      ${label('المسمى الوظيفي (اختياري)', `<input class="in" name="jobTitle" value="${esc(user.jobTitle)}" maxlength="200" placeholder="مثال: مصممة تجربة مستخدم">`)}
      ${label('التخصص', fieldSelect({ selected: user.field }))}
      <div class="r">${chips(Object.entries(STATUS_LABELS), user.status, 'data-status')}</div>`,
    bind: (root, user) => chipGroup(root, 'data-status', user.status),
    payload: (values, status) => ({
      name: values.name,
      jobTitle: values.jobTitle,
      field: values.field,
      status: status()
    })
  },

  about: {
    title: 'نبذة عني',
    fields: (user) => `
      ${label('نبذة عني', `<textarea class="in" name="about" maxlength="300" placeholder="اكتب سطرين أو ثلاثة عن خبرتك وما تبحث عنه">${esc(user.about)}</textarea>`)}
      <div class="m" id="count">${(user.about || '').length} / 300</div>`,
    bind(root) {
      const textarea = $('[name=about]', root);
      textarea.oninput = () => ($('#count', root).textContent = `${textarea.value.length} / 300`);
    },
    payload: (values) => ({ about: values.about })
  },

  contact: {
    title: 'التواصل',
    fields: (user) => `
      ${label('البريد الإلكتروني', `<input class="in" value="${esc(user.email)}" disabled>`)}
      ${label('رقم الجوال', `<input class="in" name="phone" value="${esc(user.phone)}" inputmode="tel" maxlength="200" placeholder="05XXXXXXXX">`)}
      ${label('المدينة والدولة', `<input class="in" name="city" value="${esc(user.city)}" maxlength="200" placeholder="مكة، السعودية">`)}`,
    payload: (values) => ({ phone: values.phone, city: values.city })
  },

  links: {
    title: 'الروابط',
    fields: (user) => `
      ${label('LinkedIn', `<input class="in" name="linkedin" value="${esc(user.links.linkedin)}" dir="ltr" placeholder="linkedin.com/in/…">`)}
      ${label('GitHub', `<input class="in" name="github" value="${esc(user.links.github)}" dir="ltr" placeholder="github.com/…">`)}
      ${label('رابط البورتفوليو', `<input class="in" name="portfolio" value="${esc(user.links.portfolio)}" dir="ltr" placeholder="https://…">`)}
      <div id="extra-links">
        ${(user.links.extra || []).map((link) => `<input class="in" name="extra" value="${esc(link.url)}" dir="ltr" style="margin-bottom:10px">`).join('')}
      </div>
      <button type="button" class="bt sec" id="addx">+ إضافة رابط آخر</button>`,
    bind(root) {
      $('#addx', root).onclick = () => {
        const input = document.createElement('input');
        Object.assign(input, { className: 'in', name: 'extra', dir: 'ltr', placeholder: 'https://…' });
        input.style.marginBottom = '10px';
        $('#extra-links', root).appendChild(input);
        input.focus();
      };
    },
    payload: (values, _extra, root) => ({
      links: {
        linkedin: values.linkedin,
        github: values.github,
        portfolio: values.portfolio,
        extra: [...root.querySelectorAll('[name=extra]')].map((input) => ({ label: '', url: input.value }))
      }
    })
  },

  edu: {
    title: 'التعليم',
    fields(user) {
      const edu = user.education?.[0] || {};
      return `
        ${label('الجامعة أو المعهد', `<input class="in" name="university" value="${esc(edu.university)}" placeholder="اسم الجهة">`)}
        ${label('التخصص', `<input class="in" name="major" value="${esc(edu.major)}" placeholder="التخصص">`)}
        <div class="r">${chips(
          EDUCATION_LEVELS.map((l) => [l, l]),
          edu.level,
          'data-lv'
        )}</div>
        <div class="r">
          ${label('سنة التخرج', `<input class="in" name="gradYear" value="${esc(edu.gradYear)}" placeholder="السنة" inputmode="numeric">`)}
          ${label('المعدل (اختياري)', `<input class="in" name="gpa" value="${esc(edu.gpa)}" placeholder="المعدل">`)}
        </div>`;
    },
    bind: (root, user) => chipGroup(root, 'data-lv', user.education?.[0]?.level || ''),
    payload: (values, level) => ({
      education:
        values.university || values.major
          ? [
              {
                university: values.university,
                major: values.major,
                level: level(),
                gradYear: values.gradYear,
                gpa: values.gpa
              }
            ]
          : []
    })
  },

  lang: {
    title: 'اللغات',
    fields: (user) => `
      <div id="languages" style="display:flex;flex-direction:column;gap:10px">
        ${(user.languages.length ? user.languages : [{ name: '', level: 'متوسط' }]).map(languageRow).join('')}
      </div>
      <button type="button" class="bt sec" id="addl">+ إضافة لغة</button>`,
    bind(root) {
      root.querySelectorAll('.lrow').forEach(bindLanguageRow);
      $('#addl', root).onclick = () => {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = languageRow({ name: '', level: 'متوسط' });
        const row = wrapper.firstElementChild;
        $('#languages', root).appendChild(row);
        bindLanguageRow(row);
      };
    },
    payload: (_values, _extra, root) => ({
      languages: [...root.querySelectorAll('.lrow')].map((row) => ({
        name: $('[name=lname]', row).value,
        level: $('[data-ll].on', row)?.dataset.ll || 'متوسط'
      }))
    })
  }
};

export const profileForm = {
  async render({ arg: key }) {
    const section = sections[key];
    if (!section) return '<div class="p">غير موجود</div>';
    await ensureFields();
    const { user } = await api('GET', '/me');
    state.user = user;

    return `
      <div class="p nonav view">
        <form id="form" style="display:contents">
          ${header(section.title)}
          ${section.fields(user)}
          <button class="bt" id="save" style="margin-top:auto">حفظ</button>
        </form>
      </div>`;
  },

  bind(root, { arg: key, navigate }) {
    const section = sections[key];
    if (!section) return;
    const extra = section.bind?.(root, state.user);

    $('#form', root).onsubmit = async (event) => {
      event.preventDefault();
      try {
        await api('PUT', '/me', section.payload(readForm(event.target), extra, root));
        toast('تم الحفظ');
        navigate('#/profile');
      } catch (error) {
        $('#error', root).innerHTML = errorBox(error.message);
      }
    };
  }
};
