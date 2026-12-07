const { Goal } = require('../models');

/**
 * Adds a goal at the end of the plan.
 * `order` is a timestamp, which avoids a read before the write; it is renumbered
 * to 0..n whenever the user reorders manually.
 */
const addGoal = (userId, title, dueDate = '') => Goal.create({ user: userId, title, dueDate, order: Date.now() });

/** Applies a new order. Ids not listed keep their relative order after the listed ones. */
async function reorderGoals(userId, ids) {
  const goals = await Goal.find({ user: userId }).sort({ order: 1 });
  const byId = new Map(goals.map((goal) => [String(goal._id), goal]));
  const placed = new Set();
  const ordered = [];

  for (const id of ids) {
    const goal = byId.get(String(id));
    if (goal && !placed.has(String(id))) {
      placed.add(String(id));
      ordered.push(goal);
    }
  }
  for (const goal of goals) if (!placed.has(String(goal._id))) ordered.push(goal);

  await Promise.all(
    ordered.map((goal, index) => (goal.order === index ? null : Goal.updateOne({ _id: goal._id }, { order: index })))
  );
}

module.exports = { addGoal, reorderGoals };
