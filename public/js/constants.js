/** Arabic labels and icon paths shared across the UI. */

export const TYPE_LABELS = { certificate: 'شهادة', project: 'مشروع', experience: 'خبرة' };
export const STATUS_LABELS = { student: 'طالب', graduate: 'خريج', employee: 'موظف' };
export const LANGUAGE_LEVELS = ['مبتدئ', 'متوسط', 'متقدم', 'لغة أم'];
export const EDUCATION_LEVELS = ['دبلوم', 'بكالوريوس', 'ماجستير', 'دكتوراه'];

/** SVG path data for the bottom navigation icons (24x24 grid). */
export const NAV_ICONS = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  ach: '<circle cx="12" cy="9" r="6"/><path d="M8 14l-2 7 6-3 6 3-2-7"/>',
  plan: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
  acc: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'
};

export const NAV_ITEMS = [
  { key: 'home', label: 'الرئيسية', href: '#/home' },
  { key: 'ach', label: 'إنجازاتي', href: '#/ach' },
  { key: 'plan', label: 'خطتي', href: '#/plan' },
  { key: 'acc', label: 'حسابي', href: '#/account' }
];

/** Quick-reply chips shown in the assistant screen. */
export const ASSISTANT_SUGGESTIONS = ['رتّب أهدافي', 'وش فجواتي؟', 'أضف فجوة إلى خطتي', 'أضف هدف تعلّم Git'];

/** CV colour templates. */
export const CV_TEMPLATES = [
  { name: 'كلاسيكي', accent: '#3D5A80', tint: '#D8E6F2' },
  { name: 'ذهبي', accent: '#8A6A2E', tint: '#F2EFE7' },
  { name: 'داكن', accent: '#1B263B', tint: '#D8E6F2' }
];
