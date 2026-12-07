const { Router } = require('express');
const { Goal } = require('../models');
const asyncHandler = require('../middleware/async');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { addGoal, reorderGoals } = require('../services/goals');

const router = Router();

router.get(
  '/goals',
  asyncHandler(async (req, res) => {
    res.json(await Goal.find({ user: req.user._id }).sort({ order: 1, createdAt: 1 }));
  })
);

router.post(
  '/goals',
  asyncHandler(async (req, res) => {
    const { title, dueDate } = req.body || {};
    if (!clean(title)) throw new HttpError('عنوان الهدف مطلوب');
    res.json(await addGoal(req.user._id, clean(title, 120), clean(dueDate, 20)));
  })
);

// Must be declared before '/goals/:id' so "order" is not read as an id.
router.put(
  '/goals/order',
  asyncHandler(async (req, res) => {
    await reorderGoals(req.user._id, (req.body || {}).ids || []);
    res.json({ ok: true });
  })
);

router.put(
  '/goals/:id',
  asyncHandler(async (req, res) => {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) throw new HttpError('غير موجود', 404);
    const { title, dueDate, done } = req.body || {};
    if (title !== undefined) goal.title = clean(title, 120);
    if (dueDate !== undefined) goal.dueDate = clean(dueDate, 20);
    if (done !== undefined) goal.done = Boolean(done);
    await goal.save();
    res.json(goal);
  })
);

router.delete(
  '/goals/:id',
  asyncHandler(async (req, res) => {
    await Goal.deleteOne({ _id: req.params.id, user: req.user._id });
    res.json({ ok: true });
  })
);

module.exports = router;
