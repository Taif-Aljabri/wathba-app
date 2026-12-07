const { Goal, Gap } = require('../models');
const { syncGaps } = require('../services/gaps');
const { getOverview } = require('../services/overview');
const { addGoal, reorderGoals } = require('../services/goals');

const NO_INPUT = { type: 'object', properties: {} };

/** Tool definitions sent to Claude. Descriptions are written for the model (Arabic app context). */
const TOOLS = [
  {
    name: 'get_overview',
    description: 'ملخص حالة المستخدم: عدد الإنجازات والمهارات والفجوات واكتمال الملف وأقرب هدف.',
    input_schema: NO_INPUT
  },
  { name: 'list_goals', description: 'قائمة أهداف خطة المستخدم بالترتيب مع معرفاتها.', input_schema: NO_INPUT },
  {
    name: 'add_goal',
    description: 'إضافة هدف جديد إلى الخطة.',
    input_schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        due_date: { type: 'string', description: 'الموعد بصيغة نصية مثل 2026-02-01 (اختياري)' }
      },
      required: ['title']
    }
  },
  {
    name: 'update_goal',
    description: 'تعديل عنوان هدف أو موعده.',
    input_schema: {
      type: 'object',
      properties: { id: { type: 'string' }, title: { type: 'string' }, due_date: { type: 'string' } },
      required: ['id']
    }
  },
  {
    name: 'complete_goal',
    description: 'وضع علامة منجز على هدف (أو إلغاؤها).',
    input_schema: {
      type: 'object',
      properties: { id: { type: 'string' }, done: { type: 'boolean' } },
      required: ['id']
    }
  },
  {
    name: 'delete_goal',
    description: 'حذف هدف من الخطة.',
    input_schema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] }
  },
  {
    name: 'reorder_goals',
    description: 'إعادة ترتيب الأهداف: مصفوفة معرفات بالترتيب الجديد.',
    input_schema: {
      type: 'object',
      properties: { ids: { type: 'array', items: { type: 'string' } } },
      required: ['ids']
    }
  },
  { name: 'list_gaps', description: 'فجوات المهارات الحالية للمستخدم مع معرفاتها.', input_schema: NO_INPUT },
  {
    name: 'add_gap_to_plan',
    description: 'إضافة فجوة إلى الخطة كهدف تعلّم.',
    input_schema: { type: 'object', properties: { gap_id: { type: 'string' } }, required: ['gap_id'] }
  }
];

/** Tools that only read; they do not count as "the assistant changed something". */
const READ_ONLY = new Set(['get_overview', 'list_goals', 'list_gaps']);

const NOT_FOUND_GOAL = { error: 'الهدف غير موجود' };
const goalView = (goal) => ({
  id: String(goal._id),
  title: goal.title,
  due_date: goal.dueDate,
  done: goal.done
});
const findGoal = (userId, id) => Goal.findOne({ _id: id, user: userId });

/** Each tool runs against the signed-in user's data only. */
const HANDLERS = {
  get_overview: (user) => getOverview(user),

  list_goals: async (user) => (await Goal.find({ user: user._id }).sort({ order: 1, createdAt: 1 })).map(goalView),

  add_goal: async (user, { title, due_date }) => goalView(await addGoal(user._id, title, due_date || '')),

  update_goal: async (user, { id, title, due_date }) => {
    const goal = await findGoal(user._id, id);
    if (!goal) return NOT_FOUND_GOAL;
    if (title) goal.title = title;
    if (due_date !== undefined) goal.dueDate = due_date;
    await goal.save();
    return goalView(goal);
  },

  complete_goal: async (user, { id, done }) => {
    const goal = await findGoal(user._id, id);
    if (!goal) return NOT_FOUND_GOAL;
    goal.done = done !== false;
    await goal.save();
    return goalView(goal);
  },

  delete_goal: async (user, { id }) => {
    const result = await Goal.deleteOne({ _id: id, user: user._id });
    return { deleted: result.deletedCount === 1 };
  },

  reorder_goals: async (user, { ids }) => {
    await reorderGoals(user._id, ids || []);
    return (await Goal.find({ user: user._id }).sort({ order: 1 })).map(goalView);
  },

  list_gaps: async (user) =>
    (await syncGaps(user)).map((gap) => ({
      id: String(gap._id),
      skill: gap.name,
      reason: gap.reason,
      in_plan: gap.inPlan
    })),

  add_gap_to_plan: async (user, { gap_id }) => {
    const gap = await Gap.findOne({ _id: gap_id, user: user._id });
    if (!gap) return { error: 'الفجوة غير موجودة' };
    gap.inPlan = true;
    await gap.save();
    return goalView(await addGoal(user._id, `تعلّم ${gap.name}`));
  }
};

/** Runs a tool by name. Unknown tools return an error object the model can read. */
async function runTool(user, name, input = {}) {
  const handler = HANDLERS[name];
  return handler ? handler(user, input) : { error: 'أداة غير معروفة' };
}

module.exports = { TOOLS, READ_ONLY, runTool };
