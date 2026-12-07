const { Achievement, Skill, Goal } = require('../models');
const { syncGaps } = require('./gaps');
const { profileSections, completionPercent } = require('./profile');

/** Numbers shown on the home and account screens. */
async function getOverview(user) {
  const [achievements, skills, goals, gaps] = await Promise.all([
    Achievement.countDocuments({ user: user._id }),
    Skill.countDocuments({ user: user._id }),
    Goal.find({ user: user._id }).sort({ order: 1, createdAt: 1 }),
    syncGaps(user)
  ]);
  const nextGoal = goals.find((goal) => !goal.done);

  return {
    achievements,
    skills,
    gaps: gaps.length,
    goalsDone: goals.filter((goal) => goal.done).length,
    goalsTotal: goals.length,
    completion: completionPercent(profileSections(user)),
    nextGoal: nextGoal ? { id: nextGoal._id, title: nextGoal.title, dueDate: nextGoal.dueDate } : null
  };
}

module.exports = { getOverview };
