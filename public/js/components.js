import { NAV_ICONS, NAV_ITEMS } from './constants.js';
import { esc } from './core/dom.js';
import { state } from './core/state.js';

/** The Wathba logo mark. `bowl` is the colour of the cup (light on dark backgrounds). */
export const logo = (width, height, bowl = '#EAF2F8') => `
  <svg viewBox="10 4 60 66" width="${width}" height="${height}" role="img" aria-label="شعار وثبة">
    <path d="M20 46 Q20 62 40 62 Q60 62 60 46" fill="none" stroke="${bowl}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="52" cy="34" r="4" fill="#98B4C7"/>
    <circle cx="40" cy="26" r="5.5" fill="#D8E6F2"/>
    <circle cx="28" cy="15" r="7" fill="#C9A66B"/>
  </svg>`;

const navIcon = (key, size, color) => `
  <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}"
       stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${NAV_ICONS[key]}</svg>`;

/** Floating bottom navigation. The active tab shows a dot instead of a label. */
export const navBar = (active) => `
  <nav class="nav" aria-label="التنقل">
    ${NAV_ITEMS.map(({ key, label, href }) =>
      key === active
        ? `<button class="nt" data-go="${href}" aria-label="${label}" aria-current="page">
             ${navIcon(key, 26, '#3D5A80')}<span class="dot"></span>
           </button>`
        : `<button class="nt" data-go="${href}">${navIcon(key, 22, '#4B6B7C')}<span>${label}</span></button>`
    ).join('')}
  </nav>`;

export const backButton = (fallback = '') => `<button class="bk" data-back="${fallback}">→ رجوع</button>`;

export const skeleton = () => `
  <div class="p">
    <div class="sk" style="height:34px;width:50%"></div>
    <div class="sk"></div><div class="sk"></div><div class="sk"></div>
  </div>`;

/** Gold progress bar. */
export const progressBar = (percent) => `
  <div style="height:8px;border-radius:4px;background:#D8E6F2;margin-top:8px">
    <div style="width:${percent}%;height:100%;border-radius:4px;background:#C9A66B"></div>
  </div>`;

export const errorBox = (message) => `<div class="err" role="alert">${esc(message)}</div>`;

/** Rose banner linking to the gaps screen. */
export const gapBanner = (count) => `
  <button class="gp" data-go="#/gaps">
    <span class="f"><b>${count} فجوات في مهاراتك</b><br>
      <span style="font-size:12px">${count ? 'فرصة للتطور' : 'ما عندك فجوات حاليًا'}</span>
    </span>
    <b>عرض ‹</b>
  </button>`;

/** <select> listing the available fields. */
export const fieldSelect = ({ selected = '', name = 'field', id = '', required = false } = {}) => `
  <select class="in" name="${name}" ${id ? `id="${id}"` : ''} aria-label="التخصص" ${required ? 'required' : ''}>
    <option value="">اختر تخصصك</option>
    ${(state.fields || [])
      .map((f) => `<option value="${f.key}" ${f.key === selected ? 'selected' : ''}>${esc(f.name)}</option>`)
      .join('')}
  </select>`;

/** A row of selectable chips. `attr` is the data attribute carrying each chip's value. */
export const chipRow = (options, current, attr) => `
  <div class="r" style="flex-wrap:wrap">
    ${options
      .map(
        ([value, label]) =>
          `<button type="button" class="ch ${current === value ? 'on' : ''}" ${attr}="${value}">${label}</button>`
      )
      .join('')}
  </div>`;

export const statusChips = (current) =>
  chipRow(
    [
      ['student', 'طالب'],
      ['graduate', 'خريج'],
      ['employee', 'موظف']
    ],
    current,
    'data-status'
  );
