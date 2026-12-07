/** The six profile sections and whether each is complete. */
function profileSections(user) {
  const links = user.links || {};
  return [
    { id: 'data', title: 'البيانات الشخصية', hint: 'الصورة، الاسم، المسمى', done: Boolean(user.name && user.field) },
    { id: 'about', title: 'نبذة عني', hint: 'ملخص قصير', done: (user.about || '').trim().length >= 20 },
    {
      id: 'contact',
      title: 'التواصل',
      hint: 'البريد، الجوال، المدينة',
      done: Boolean(user.email && user.phone && user.city)
    },
    {
      id: 'links',
      title: 'الروابط',
      hint: 'LinkedIn، GitHub، البورتفوليو',
      done: Boolean(links.linkedin || links.github || links.portfolio || (links.extra || []).length)
    },
    { id: 'edu', title: 'التعليم', hint: 'الجامعة، التخصص، سنة التخرج', done: (user.education || []).length > 0 },
    { id: 'lang', title: 'اللغات', hint: 'اللغة ومستواها', done: (user.languages || []).length > 0 }
  ];
}

/** Completion percentage (0-100) across the six sections. */
const completionPercent = (sections) =>
  Math.round((sections.filter((section) => section.done).length / sections.length) * 100);

/** The user fields that are safe to send to the browser. */
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  jobTitle: user.jobTitle,
  status: user.status,
  field: user.field,
  about: user.about,
  phone: user.phone,
  city: user.city,
  links: user.links,
  education: user.education,
  languages: user.languages
});

module.exports = { profileSections, completionPercent, publicUser };
