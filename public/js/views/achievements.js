import { $, esc, readForm, selectChip } from '../core/dom.js';
import { api } from '../core/api.js';
import { state } from '../core/state.js';
import { toast, confirmDelete } from '../core/ui.js';
import { TYPE_LABELS } from '../constants.js';
import { backButton, chipRow, errorBox, gapBanner, navBar } from '../components.js';

/* ---------- shared pieces ---------- */

const tabs = (active, achievementCount, skillCount) => `
  <div class="r" style="gap:0;border-bottom:1.5px solid #D8E6F2">
    <button class="tab ${active === 'ach' ? 'ta' : ''}" data-go="#/ach">الإنجازات (${achievementCount})</button>
    <button class="tab ${active === 'skills' ? 'ta' : ''}" data-go="#/skills">المهارات (${skillCount})</button>
  </div>`;

const emptyCard = (text) => `<div class="cd m" style="text-align:center;padding:28px">${text}</div>`;

/** Makes the filter chips of the current screen reload it with the chosen filter. */
function bindFilters(root, refresh) {
  root.querySelectorAll('[data-filter]').forEach((chip) => {
    chip.onclick = () => {
      state.achievementFilter = chip.dataset.filter;
      refresh();
    };
  });
}

/** Loads everything both list screens need, in parallel. */
const loadLists = () => Promise.all([api('GET', '/achievements'), api('GET', '/skills'), api('GET', '/gaps')]);

/* ---------- achievements list ---------- */

const achievementCard = (item, hasSkill) => `
  <div class="cd r">
    <div style="width:56px;height:56px;border-radius:12px;background:#D8E6F2;display:flex;align-items:center;
                justify-content:center;color:#3D5A80;font-weight:700;font-size:20px">${esc(item.title.trim().charAt(0))}</div>
    <div class="f">
      <b>${esc(item.title)}</b>
      <div class="m">${TYPE_LABELS[item.type]}${item.date ? ` · ${esc(item.date)}` : ''}</div>
    </div>
    ${
      hasSkill
        ? '<span class="tg" style="background:#E4EEE9;color:#3F6B5B">✓ مهارة</span>'
        : `<button class="tg" style="background:#D8E6F2;color:#3D5A80;cursor:pointer"
                   data-make-skill="${item._id}" data-title="${esc(item.title)}">+ كمهارة</button>`
    }
    <button class="gh" aria-label="حذف" data-delete-achievement="${item._id}" style="color:#4B6B7C">✕</button>
  </div>`;

export const achievements = {
  cache: true,

  async render() {
    const [items, skills, { gaps }] = await loadLists();
    const filter = ['all', 'certificate', 'project', 'experience'].includes(state.achievementFilter)
      ? state.achievementFilter
      : 'all';
    const visible = items.filter((item) => filter === 'all' || item.type === filter);
    const withSkill = new Set(
      skills.filter((skill) => skill.achievement).map((skill) => String(skill.achievement._id || skill.achievement))
    );

    return `
      <div class="p view">
        <h1 class="h1">إنجازاتي</h1>
        ${gapBanner(gaps.length)}
        ${tabs('ach', items.length, skills.length)}
        ${chipRow(
          [
            ['all', 'الكل'],
            ['certificate', 'شهادات'],
            ['project', 'مشاريع'],
            ['experience', 'خبرات']
          ],
          filter,
          'data-filter'
        )}
        ${
          visible.length
            ? visible.map((item) => achievementCard(item, withSkill.has(String(item._id)))).join('')
            : emptyCard(items.length ? 'ما فيه إنجازات من هذا النوع' : 'ما أضفت إنجازات بعد. ابدأ بأول شهادة أو مشروع.')
        }
        <button class="fab" data-go="#/add-ach">+ إضافة إنجاز</button>
        ${navBar('ach')}
      </div>`;
  },

  bind(root, { refresh }) {
    bindFilters(root, refresh);
    root.querySelectorAll('[data-make-skill]').forEach((button) => {
      button.onclick = async () => {
        try {
          await api('POST', '/skills', {
            name: button.dataset.title.slice(0, 60),
            achievement: button.dataset.makeSkill
          });
          toast('أُضيفت كمهارة');
          refresh();
        } catch (error) {
          toast(error.message);
        }
      };
    });
    root.querySelectorAll('[data-delete-achievement]').forEach((button) => {
      button.onclick = () =>
        confirmDelete('حذف هذا الإنجاز؟', 'سيُحذف نهائيًا من حسابك.', async () => {
          await api('DELETE', `/achievements/${button.dataset.deleteAchievement}`);
          toast('تم الحذف');
          refresh();
        });
    });
  }
};

/* ---------- skills list ---------- */

const skillCard = (skill) => `
  <div class="cd r">
    <b class="f">${esc(skill.name)}</b>
    ${skill.achievement ? `<span class="tg" style="background:#D8E6F2">مرتبطة بـ: ${esc(skill.achievement.title || '')}</span>` : ''}
    <span class="tg" style="background:#F2EFE7">${skill.type === 'soft' ? 'ناعمة' : 'تقنية'}</span>
    <button class="gh" aria-label="حذف" data-delete-skill="${skill._id}" style="color:#4B6B7C">✕</button>
  </div>`;

export const skills = {
  cache: true,

  async render() {
    const [items, list, { gaps }] = await loadLists();
    const filter = ['soft', 'tech'].includes(state.achievementFilter) ? state.achievementFilter : 'all';
    const visible = list.filter((skill) => filter === 'all' || skill.type === filter);

    return `
      <div class="p view">
        <h1 class="h1">إنجازاتي</h1>
        ${gapBanner(gaps.length)}
        ${tabs('skills', items.length, list.length)}
        ${chipRow(
          [
            ['all', 'الكل'],
            ['soft', 'ناعمة'],
            ['tech', 'تقنية']
          ],
          filter,
          'data-filter'
        )}
        ${visible.length ? visible.map(skillCard).join('') : emptyCard('ما أضفت مهارات بعد.')}
        <button class="fab" data-go="#/add-skill">+ إضافة مهارة</button>
        ${navBar('ach')}
      </div>`;
  },

  bind(root, { refresh }) {
    bindFilters(root, refresh);
    root.querySelectorAll('[data-delete-skill]').forEach((button) => {
      button.onclick = async () => {
        try {
          await api('DELETE', `/skills/${button.dataset.deleteSkill}`);
          toast('تم الحذف');
          refresh();
        } catch (error) {
          toast(error.message);
        }
      };
    });
  }
};

/* ---------- add achievement ---------- */

export const addAchievement = {
  async render() {
    return `
      <div class="p nonav view">
        <form id="form" style="display:contents">
          ${backButton('#/ach')}
          <h1 class="h1">إضافة إنجاز</h1>
          <label id="drop" style="height:120px;border:2px dashed #3D5A80;background:#D8E6F2;border-radius:18px;display:flex;
                 flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#3D5A80;font-weight:600;cursor:pointer;text-align:center">
            <span style="font-size:22px">↑</span>
            <span id="fn">اسحب ملفًا أو صورة هنا</span>
            <span class="m">أو اضغط للرفع</span>
            <input type="file" id="file" hidden accept="image/*,.pdf">
          </label>
          <div class="m">أدخل اسم الإنجاز وتاريخه، وأرفق الملف أو الصورة</div>
          <div id="error"></div>
          <input class="in" name="title" placeholder="الاسم" aria-label="الاسم" required maxlength="120">
          <input class="in" name="date" placeholder="السنة / التاريخ" aria-label="السنة / التاريخ" maxlength="20">
          <div class="r" id="types">
            ${Object.entries(TYPE_LABELS)
              .map(
                ([value, label], i) =>
                  `<button type="button" class="ch ${i ? '' : 'on'}" data-ty="${value}">${label}</button>`
              )
              .join('')}
          </div>
          <div class="cd">
            <div class="r">
              <label class="f lb" for="s">إضافتها كمهارة مرتبطة بهذا الإنجاز</label>
              <input id="s" name="asSkill" type="checkbox" style="width:22px;height:22px;accent-color:#3D5A80">
            </div>
            <input class="in" id="sn" name="skillName" placeholder="اسم المهارة" aria-label="اسم المهارة" style="margin-top:10px;display:none">
          </div>
          <button class="bt" style="margin-top:auto">حفظ</button>
        </form>
      </div>`;
  },

  bind(root, { navigate }) {
    let type = 'certificate';
    let fileName = '';

    const typeChips = root.querySelectorAll('[data-ty]');
    typeChips.forEach((chip) => {
      chip.onclick = () => {
        type = chip.dataset.ty;
        selectChip(typeChips, chip);
      };
    });

    // File picker / drag-and-drop: only the file name is stored.
    const useFile = (file) => {
      if (!file) return;
      fileName = file.name;
      $('#fn', root).textContent = file.name;
    };
    $('#file', root).onchange = (event) => useFile(event.target.files[0]);
    const drop = $('#drop', root);
    drop.ondragover = (event) => event.preventDefault();
    drop.ondrop = (event) => {
      event.preventDefault();
      useFile(event.dataTransfer.files[0]);
    };

    // "Add as a skill" reveals the skill name input, pre-filled from the title.
    const checkbox = $('#s', root);
    const skillInput = $('#sn', root);
    checkbox.onchange = () => {
      skillInput.style.display = checkbox.checked ? 'block' : 'none';
      if (checkbox.checked && !skillInput.value) skillInput.value = $('[name=title]', root).value.slice(0, 60);
    };

    $('#form', root).onsubmit = async (event) => {
      event.preventDefault();
      const values = readForm(event.target);
      const button = $('.bt', root);
      button.disabled = true;
      try {
        await api('POST', '/achievements', {
          title: values.title,
          date: values.date,
          type,
          fileName,
          asSkill: values.asSkill && Boolean(values.skillName.trim()),
          skillName: values.skillName
        });
        toast('تم حفظ الإنجاز');
        navigate('#/ach');
      } catch (error) {
        $('#error', root).innerHTML = errorBox(error.message);
        button.disabled = false;
      }
    };
  }
};

/* ---------- add skill ---------- */

export const addSkill = {
  async render() {
    const items = await api('GET', '/achievements');
    return `
      <div class="p nonav view">
        <form id="form" style="display:contents">
          ${backButton('#/skills')}
          <h1 class="h1">إضافة مهارة</h1>
          <div id="error"></div>
          <input class="in" name="name" placeholder="الاسم" aria-label="الاسم" required maxlength="60">
          <div class="r" id="types">
            <button type="button" class="ch on" data-ty="tech">تقنية</button>
            <button type="button" class="ch" data-ty="soft">ناعمة</button>
          </div>
          <select class="in" name="achievement" aria-label="ربط بإنجاز">
            <option value="">ربط بإنجاز (اختياري)</option>
            ${items.map((item) => `<option value="${item._id}">${esc(item.title)}</option>`).join('')}
          </select>
          <button class="bt" style="margin-top:auto">حفظ</button>
        </form>
      </div>`;
  },

  bind(root, { navigate }) {
    let type = 'tech';
    const chips = root.querySelectorAll('[data-ty]');
    chips.forEach((chip) => {
      chip.onclick = () => {
        type = chip.dataset.ty;
        selectChip(chips, chip);
      };
    });

    $('#form', root).onsubmit = async (event) => {
      event.preventDefault();
      const values = readForm(event.target);
      try {
        await api('POST', '/skills', { name: values.name, type, achievement: values.achievement || undefined });
        toast('تمت إضافة المهارة');
        navigate('#/skills');
      } catch (error) {
        $('#error', root).innerHTML = errorBox(error.message);
      }
    };
  }
};
