// Adds a demo account with sample data: demo@wathba.app / demo123
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const config = require('./config');
const { connect } = require('./db');
const { User, Achievement, Skill } = require('./models');
const { syncGaps } = require('./services/gaps');
const { addGoal } = require('./services/goals');

const DEMO_EMAIL = 'demo@wathba.app';

async function seed() {
  await connect(config.mongoUri);
  await User.deleteOne({ email: DEMO_EMAIL });

  const user = await User.create({
    name: 'سارة العتيبي',
    email: DEMO_EMAIL,
    passwordHash: await bcrypt.hash('demo123', 10),
    jobTitle: 'مصممة تجربة مستخدم',
    status: 'graduate',
    field: 'uiux',
    about: 'خريجة تفاعل إنسان-حاسب أصمم واجهات عربية بسيطة، وأحب تحويل الأفكار إلى منتجات قابلة للاستخدام.',
    phone: '0500000000',
    city: 'مكة، السعودية',
    links: { linkedin: 'linkedin.com/in/demo', github: 'github.com/demo', portfolio: 'https://demo.dev', extra: [] },
    education: [
      {
        university: 'جامعة أم القرى',
        major: 'تفاعل الإنسان مع الحاسب',
        level: 'بكالوريوس',
        gradYear: '2026',
        gpa: '4.2 / 5'
      }
    ],
    languages: [
      { name: 'العربية', level: 'لغة أم' },
      { name: 'English', level: 'متقدم' }
    ]
  });

  const figmaCert = await Achievement.create({
    user: user._id,
    title: 'شهادة Figma للمصممين',
    date: '2026',
    type: 'certificate'
  });
  await Achievement.create({ user: user._id, title: 'مشروع تطبيق دلّني', date: '2026', type: 'project' });
  await Achievement.create({
    user: user._id,
    title: 'تدريب تعاوني في تصميم المنتجات',
    date: '2025',
    type: 'experience'
  });
  await Skill.create({ user: user._id, name: 'Figma', type: 'tech', achievement: figmaCert._id });
  await Skill.create({ user: user._id, name: 'التواصل وعرض الأفكار', type: 'soft' });
  await addGoal(user._id, 'إكمال دورة بحث المستخدمين', '2026-02-01');
  await addGoal(user._id, 'بناء نظام تصميم لمشروعي', '2026-03-15');
  await syncGaps(user);

  console.log(`تم: ${DEMO_EMAIL} / demo123`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
