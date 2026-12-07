// يختبر حلقة الايجينت (استدعاء الأدوات) بعميل Claude وهمي، بدون شبكة أو مفتاح حقيقي.
process.env.ANTHROPIC_API_KEY = 'test-key';
const assert = require('assert');
const calls = [];
const script = [
  {
    stop_reason: 'tool_use',
    content: [
      { type: 'text', text: 'سأضيف الهدف' },
      {
        type: 'tool_use',
        id: 't1',
        name: 'add_goal',
        input: { title: 'تعلّم Figma Variables', due_date: '2026-02-01' }
      },
      { type: 'tool_use', id: 't2', name: 'list_goals', input: {} }
    ]
  },
  { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: 't3', name: 'reorder_goals', input: { ids: [] } }] },
  { stop_reason: 'end_turn', content: [{ type: 'text', text: 'أضفت هدف «تعلّم Figma Variables» إلى خطتك.' }] }
];
class FakeAnthropic {
  constructor(o) {
    assert.equal(o.apiKey, 'test-key');
    this.messages = {
      create: async (req) => {
        calls.push(JSON.parse(JSON.stringify(req)));
        return script[calls.length - 1];
      }
    };
  }
}
require.cache[require.resolve('@anthropic-ai/sdk')] = { id: 'x', filename: 'x', loaded: true, exports: FakeAnthropic };
const mongoose = require('mongoose');
const { connect } = require('../server/db');
const { User, Goal, Message } = require('../server/models');
const { chat, TOOLS } = require('../server/agent');
(async () => {
  await connect(
    (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wathba').replace(/\/[^/?]*(\?|$)/, '/wathba_test2$1')
  );
  await mongoose.connection.dropDatabase();
  const u = await User.create({ name: 'طيف', email: 'a@a.com', passwordHash: 'x', field: 'uiux', jobTitle: 'مصممة' });
  const out = await chat(u, 'أضف هدف تعلّم Figma Variables');
  assert.equal(calls.length, 3, 'three model turns');
  assert.ok(out.changed && !out.demo, 'changed flag, not demo');
  assert.match(out.text, /Figma Variables/);
  assert.ok(
    calls[0].tools.length === TOOLS.length && /طيف/.test(calls[0].system),
    'tools + system prompt with user context sent'
  );
  assert.equal(calls[0].messages[0].role, 'user');
  const last = calls[2].messages[calls[2].messages.length - 1];
  assert.equal(last.role, 'user');
  assert.equal(last.content[0].type, 'tool_result');
  const t1 = calls[1].messages.at(-1).content;
  assert.equal(t1.length, 2, 'both tool results returned together');
  assert.ok(JSON.parse(t1[1].content).length === 1, 'list_goals saw the new goal');
  assert.equal(await Goal.countDocuments({ user: u._id }), 1, 'goal persisted by tool');
  assert.equal(await Message.countDocuments({ user: u._id }), 2, 'chat saved');
  console.log('✓ حلقة الايجينت تعمل: 3 أدوار، أدوات تنفّذ على القاعدة، والرد محفوظ');
  // فشل الاتصال بـ Claude لا يكسر التطبيق
  script.length = 0;
  FakeAnthropic.prototype.x = 1;
  calls.length = 0;
  const r = await chat(u, 'مرحبا');
  assert.ok(r.error && /تعذّر/.test(r.text));
  console.log('✓ خطأ Claude يرجع رسالة واضحة بدل انهيار');
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
})().catch((e) => {
  console.error('✗', e.message);
  process.exit(1);
});
