# وثبة (Wathba)

تطبيق ويب عربي يوثّق إنجازات المستخدم، ويكتشف فجوات مهاراته حسب تخصصه، ويخطط له مع مساعد ذكي، ويبني سيرته الذاتية.
مشروع هاكاثون نمكن 2026.

## الفكرة
- **وثّق:** إنجازاتك وشهاداتك ومهاراتك في مكان واحد.
- **اكتشف:** تقارن وثبة مهاراتك بما هو متوقع في تخصصك وتعرض لك الفجوات.
- **خطّط:** حوّل أي فجوة إلى هدف في خطتك، أو اطلب من المساعد أن يضيف الأهداف ويرتبها ويكملها عنك.
- **صدّر:** سيرة ذاتية جاهزة (PDF) من بياناتك بقالب تختاره.

## لمحة عن الشاشات
| الرئيسية | الإنجازات | الفجوات | الخطة |
|:--:|:--:|:--:|:--:|
| <img src="docs/screenshots/1-home.png" width="200"> | <img src="docs/screenshots/2-achievements.png" width="200"> | <img src="docs/screenshots/3-gaps.png" width="200"> | <img src="docs/screenshots/4-plan.png" width="200"> |

| المساعد | حسابي | السيرة الذاتية |
|:--:|:--:|:--:|
| <img src="docs/screenshots/5-assistant.png" width="200"> | <img src="docs/screenshots/6-account.png" width="200"> | <img src="docs/screenshots/7-cv.png" width="200"> |

## للتجربة السريعة (حساب تجريبي)
بعد التشغيل نفّذ `npm run seed` ثم سجّل الدخول بـ:
**demo@wathba.app** / **demo123**
الحساب معبّأ بإنجازات ومهارات وفجوات وخطة، وجرّب المساعد بكتابة: «أضف هدف تعلّم اختبار قابلية الاستخدام».

## التنفيذ الفعلي
وثبة ليست تصميمًا فقط، بل تطبيق مبني ويعمل فعليًا:
- **الخلفية:** Node.js + Express، مع مصادقة JWT وتشفير كلمات المرور.
- **قاعدة البيانات:** MongoDB Atlas (Mongoose) تحفظ المستخدمين والإنجازات والمهارات والفجوات والأهداف ومحادثات المساعد.
- **المساعد الذكي:** وكيل (Agent) يعمل بـClaude API، يقرأ حالة المستخدم وينفّذ التغييرات بنفسه عبر أدوات (إضافة هدف، إنجازه، ترتيبه، إضافة فجوة للخطة).
- **الواجهة:** عربية بالكامل (RTL) بـJavaScript بدون أدوات بناء.
- **الجودة:** 27 اختبارًا للـAPI واختبار لحلقة المساعد و24 فحصًا للواجهة بمتصفح حقيقي.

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
- مع المفتاح: Claude يقرأ حالة المستخدم وينفّذ التغييرات بنفسه عبر أدوات: `get_overview`، `list_goals`، `add_goal`، `update_goal`، `complete_goal`، `delete_goal`، `reorder_goals`، `list_gaps`، `add_gap_to_plan`. الكود في `server/agent/`.

## كيف تُحسب الفجوات
لكل تخصص قائمة مهارات معروفة في `server/data/fields.js`. تظهر المهارة المفقودة كفجوة، وتختفي تلقائيًا عند إضافتها إلى مهاراتك. الحذف والتعديل محفوظان.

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
