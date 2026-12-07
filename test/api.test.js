// اختبار شامل لمسارات الـAPI. يحتاج MongoDB شغّال (MONGODB_URI أو المحلي). يستخدم قاعدة اختبار منفصلة.
process.env.ANTHROPIC_API_KEY = '';
const assert = require('assert');
const { connect } = require('../server/db');
const { build } = require('../server/app');
const mongoose = require('mongoose');
(async () => {
  const base = (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wathba').replace(
    /\/[^/?]*(\?|$)/,
    '/wathba_test$1'
  );
  await connect(base);
  await mongoose.connection.dropDatabase();
  const srv = build().listen(0);
  const port = srv.address().port;
  const url = `http://127.0.0.1:${port}`;
  let tok = '';
  let n = 0;
  const call = async (m, p, b) => {
    const r = await fetch(url + p, {
      method: m,
      headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) },
      body: b ? JSON.stringify(b) : undefined
    });
    const j = await r.json().catch(() => ({}));
    return { s: r.status, j };
  };
  const ok = (name, c) => {
    assert.ok(c, name);
    n++;
    console.log('✓', name);
  };
  let r = await call('POST', '/api/auth/signup', {
    name: 'طيف',
    email: 'taif@test.com',
    password: '123456',
    field: 'uiux'
  });
  ok('signup', r.s === 200 && r.j.token);
  tok = r.j.token;
  r = await call('POST', '/api/auth/signup', { name: 'x', email: 'taif@test.com', password: '123456', field: 'uiux' });
  ok('duplicate email rejected', r.s === 409);
  r = await call('POST', '/api/auth/login', { email: 'taif@test.com', password: 'bad' });
  ok('bad login rejected', r.s === 401);
  r = await call('POST', '/api/auth/login', { email: 'taif@test.com', password: '123456' });
  ok('login', r.s === 200);
  tok = '';
  r = await call('GET', '/api/me');
  ok('auth required', r.s === 401);
  tok = (await call('POST', '/api/auth/login', { email: 'taif@test.com', password: '123456' })).j.token;
  r = await call('GET', '/api/fields');
  ok('fields list', r.j.length === 8);
  r = await call('POST', '/api/auth/signup', { name: 'ج', email: 'c@test.com', password: '123456' });
  ok('signup requires a field from the list', r.s === 400);
  let q = 0;
  mongoose.set('debug', () => {
    q++;
  });
  r = await call('GET', '/api/me');
  mongoose.set('debug', false);
  console.log('  (طلبات القاعدة لتحميل الرئيسية لأول مرة:', q + ')');
  ok('home load uses few DB round trips (<=9)', q <= 9);
  r = await call('GET', '/api/gaps');
  ok('gaps generated from field', r.j.gaps.length === 8);
  r = await call('POST', '/api/achievements', {
    title: 'شهادة Figma',
    date: '2026',
    type: 'certificate',
    asSkill: true,
    skillName: 'Figma',
    skillType: 'tech'
  });
  ok('achievement + skill', r.s === 200 && r.j.skill);
  r = await call('GET', '/api/gaps');
  ok('owning a skill removes its gap', r.j.gaps.length === 7 && !r.j.gaps.find((g) => g.name === 'Figma'));
  const gid = r.j.gaps[0]._id;
  r = await call('PUT', '/api/gaps/' + gid, { reason: 'سبب معدل' });
  ok('edit gap', r.j.reason === 'سبب معدل');
  r = await call('POST', '/api/gaps/' + gid + '/plan');
  ok('gap to plan creates goal', r.s === 200 && /^تعلّم/.test(r.j.title));
  const g2 = (await call('GET', '/api/gaps')).j.gaps[1]._id;
  await call('DELETE', '/api/gaps/' + g2);
  r = await call('GET', '/api/gaps');
  ok('delete gap sticks (not regenerated)', r.j.gaps.length === 6);
  r = await call('POST', '/api/goals', { title: 'هدف ب', dueDate: '2026-12-30' });
  const gb = r.j._id;
  r = await call('POST', '/api/goals', { title: 'هدف أ', dueDate: '2026-01-01' });
  const ga = r.j._id;
  r = await call('PUT', '/api/goals/' + ga, { done: true });
  ok('complete goal', r.j.done === true);
  r = await call('PUT', '/api/goals/order', { ids: [ga, gb] });
  r = await call('GET', '/api/goals');
  ok('reorder', r.j[0]._id === ga);
  r = await call('PUT', '/api/me', {
    about: 'مصممة تجربة مستخدم مهتمة بالواجهات العربية',
    phone: '0500000000',
    city: 'مكة',
    links: { linkedin: 'linkedin.com/in/x' },
    education: [{ university: 'جامعة أم القرى', major: 'HCI', gradYear: '2026' }],
    languages: [{ name: 'العربية', level: 'متقدم' }]
  });
  r = await call('GET', '/api/me');
  ok('profile completion 100%', r.j.overview.completion === 100);
  r = await call('POST', '/api/assistant', { message: 'أضف هدف تعلّم اختبار قابلية الاستخدام' });
  ok('assistant adds goal (demo)', r.j.changed && r.j.demo);
  r = await call('GET', '/api/goals');
  ok(
    'assistant goal persisted',
    r.j.some((g) => /قابلية/.test(g.title))
  );
  r = await call('POST', '/api/assistant', { message: 'رتب خطتي' });
  ok('assistant reorders', r.j.changed);
  r = await call('GET', '/api/assistant');
  ok('chat history stored', r.j.messages.length === 4);
  // أدوات الايجينت مباشرة
  const { runTool } = require('../server/agent');
  const { User } = require('../server/models');
  const u = await User.findOne({ email: 'taif@test.com' });
  const gl = await runTool(u, 'list_goals');
  const del = await runTool(u, 'delete_goal', { id: gl[gl.length - 1].id });
  ok('agent tool delete_goal', del.deleted);
  const bad = await runTool(u, 'complete_goal', { id: '64b000000000000000000000' });
  ok('agent tool handles missing id', bad.error);
  r = await call('GET', '/api/cv');
  ok('cv data', r.j.achievements.length === 1 && r.j.skills.length === 1 && r.j.missing.length === 0);
  r = await call('DELETE', '/api/achievements/' + r.j.achievements[0]._id);
  ok('delete achievement', r.j.ok);
  // عزل المستخدمين
  const t2 = (
    await call('POST', '/api/auth/signup', { name: 'ب', email: 'b@test.com', password: '123456', field: 'data' })
  ).j.token;
  tok = t2;
  r = await call('GET', '/api/goals');
  ok('users are isolated', r.j.length === 0);
  r = await call('PUT', '/api/goals/' + ga, { title: 'اختراق' });
  ok("cannot edit another user's goal", r.s === 404);
  console.log(`\n${n} اختبار نجح`);
  srv.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
})().catch((e) => {
  console.error('✗ فشل:', e.message);
  process.exit(1);
});
