# وثبة (Wathba)

تطبيق ويب يوثّق إنجازات المستخدم، ويكتشف فجوات مهاراته حسب تخصصه، ويخطط له مع مساعد ذكي، ويبني سيرته الذاتية.

**التقنيات:** Node.js + Express + MongoDB (Mongoose) + واجهة JavaScript بدون أدوات بناء، ومساعد بـ Claude API يستدعي أدوات تنفذ على بيانات المستخدم.

## التشغيل

```bash
npm install
cp .env.example .env      # ثم عبّئ MONGODB_URI (وJWT_SECRET)
npm start                 # http://localhost:3000
npm run seed              # اختياري: حساب تجريبي demo@wathba.app / demo123
```

المتطلبات: Node.js 18 أو أحدث، وقاعدة MongoDB (محلية أو Atlas).

## ربط MongoDB Atlas
1. أنشئ مجموعة مجانية (M0) في mongodb.com/atlas.
2. Database Access: أضف مستخدمًا بكلمة مرور.
3. Network Access: أضف عنوان IP الخاص بك (أو 0.0.0.0/0 للتجربة فقط).
4. Connect ثم Drivers: انسخ الرابط والصقه في `MONGODB_URI` وضع اسم القاعدة `wathba` قبل علامة `?`.

## المساعد (الايجينت)
- بدون `ANTHROPIC_API_KEY`: وضع تجريبي يفهم أوامر بسيطة («أضف هدف ...»، «رتّب أهدافي»، «وش فجواتي؟»).
- مع المفتاح: Claude يقرأ حالة المستخدم وينفّذ التغييرات بنفسه عبر أدوات: `get_overview`، `list_goals`، `add_goal`، `update_goal`، `complete_goal`، `delete_goal`، `reorder_goals`، `list_gaps`، `add_gap_to_plan`. الكود في `server/agent.js`.

## كيف تُحسب الفجوات
لكل تخصص قائمة مهارات معروفة في `server/fields.js`. تظهر المهارة المفقودة كفجوة، وتختفي تلقائيًا عند إضافتها إلى مهاراتك. الحذف والتعديل محفوظان.

## الاختبارات
```bash
npm test          # الـAPI وحلقة الايجينت (تحتاج MongoDB، وتستعمل قاعدة wathba_test)
npm run test:e2e  # واجهة كاملة بمتصفح (تحتاج playwright والسيرفر شغال)
```

## الهيكل
```
server/
  index.js · app.js · db.js · seed.js     تشغيل السيرفر وبناء التطبيق والاتصال
  config/        الإعدادات من .env
  models/        نماذج MongoDB (User, Achievement, Skill, Gap, Goal, Message)
  routes/        مسارات الـAPI (auth, profile, achievements, skills, gaps, goals, cv, assistant)
  services/      منطق العمل (الفجوات، الأهداف، الملف الشخصي، النظرة العامة)
  middleware/    المصادقة ومعالجة الأخطاء
  agent/         المساعد: حلقة Claude، الأدوات، الوضع التجريبي، التعليمات
  data/          قائمة التخصصات والمهارات المتوقعة
  utils/         دوال مساعدة
public/
  index.html
  css/           base · components · print
  js/
    main.js · constants.js · components.js
    core/        api · router · state · ui · dom · pageCache
    views/       شاشة لكل ملف (home, achievements, gaps, plan, assistant, account, profile-forms, cv, auth, splash)
test/            api.test.js · agent.test.js · e2e.js · lag-proxy.js
```

تنسيق الكود: `npm run format`
