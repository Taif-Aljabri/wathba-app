const { Goal } = require('../models');
const { syncGaps } = require('../services/gaps');
const { addGoal, reorderGoals } = require('../services/goals');

const ADD_GOAL = /^(?:أضف|اضف|ضيف|أضيف)\s+(?:لي\s+)?(?:هدف|هدفًا|هدفا)?\s*[:：]?\s*(.+)$/;

const HELP =
  'أنا في الوضع التجريبي الحين (بدون مفتاح). أقدر أضيف هدف («أضف هدف ...»)، أرتّب أهدافك («رتّب خطتي»)، أو أعرض فجواتك («وش فجواتي؟»).';

/** «أضف هدف X» */
async function handleAddGoal(user, title) {
  const goal = await addGoal(user._id, title.trim());
  return { text: `أضفت الهدف «${goal.title}» إلى خطتك.`, changed: true };
}

/** «رتّب خطتي»: unfinished goals first, by due date. */
async function handleReorder(user) {
  const goals = await Goal.find({ user: user._id }).sort({ order: 1 });
  const dueKey = (goal) => String(goal.dueDate || '9999');
  const sorted = [...goals].sort((a, b) => a.done - b.done || dueKey(a).localeCompare(dueKey(b)));
  await reorderGoals(
    user._id,
    sorted.map((goal) => goal._id)
  );
  return { text: 'رتّبت أهدافك: غير المنجزة أولًا حسب الموعد.', changed: true };
}

/** «وش فجواتي؟» / «أضف فجوة إلى خطتي» */
async function handleGaps(user, text) {
  const gaps = await syncGaps(user);
  if (!gaps.length) {
    return { text: 'ما عندك فجوات حاليًا. إن لم تحدد تخصصك بعد فاختره من حسابي.', changed: false };
  }
  if (/خطت|أضف|اضف/.test(text)) {
    const gap = gaps.find((item) => !item.inPlan) || gaps[0];
    gap.inPlan = true;
    await gap.save();
    await addGoal(user._id, `تعلّم ${gap.name}`);
    return { text: `أضفت «تعلّم ${gap.name}» إلى خطتك.`, changed: true };
  }
  const names = gaps
    .slice(0, 5)
    .map((gap) => gap.name)
    .join('، ');
  return { text: `فجواتك: ${names}. قل «أضف فجوة إلى خطتي» لأضيف أول واحدة.`, changed: false };
}

/** «وش خطتي؟» */
async function handleShowPlan(user) {
  const goals = await Goal.find({ user: user._id }).sort({ order: 1 });
  if (!goals.length) return { text: 'خطتك فارغة. قل مثلًا: أضف هدف تعلّم Git.', changed: false };
  return { text: `أهدافك: ${goals.map((goal) => (goal.done ? '✓ ' : '') + goal.title).join('، ')}.`, changed: false };
}

/**
 * Keyword-based fallback used when no ANTHROPIC_API_KEY is set. It runs the same
 * operations the real agent exposes as tools, so the app is fully demoable offline.
 */
async function demoReply(user, message) {
  const text = message.trim();
  const add = text.match(ADD_GOAL);
  if (add) return handleAddGoal(user, add[1]);
  if (/رتّب|رتب/.test(text)) return handleReorder(user);
  if (/فجو/.test(text)) return handleGaps(user, text);
  if (/خطت|هدف|أهداف/.test(text)) return handleShowPlan(user);
  return { text: HELP, changed: false };
}

module.exports = { demoReply };
