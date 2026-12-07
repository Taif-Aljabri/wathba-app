const { Router } = require('express');
const { Achievement, Skill } = require('../models');
const asyncHandler = require('../middleware/async');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { syncGaps } = require('../services/gaps');

const router = Router();
const TYPES = ['certificate', 'project', 'experience'];

router.get(
  '/achievements',
  asyncHandler(async (req, res) => {
    res.json(await Achievement.find({ user: req.user._id }).sort({ createdAt: -1 }));
  })
);

/** Creates an achievement and, optionally, a skill linked to it. */
router.post(
  '/achievements',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    if (!clean(body.title)) throw new HttpError('اسم الإنجاز مطلوب');

    const achievement = await Achievement.create({
      user: req.user._id,
      title: clean(body.title),
      date: clean(body.date, 20),
      type: TYPES.includes(body.type) ? body.type : 'certificate',
      fileName: clean(body.fileName)
    });

    let skill = null;
    if (body.asSkill && clean(body.skillName)) {
      skill = await Skill.create({
        user: req.user._id,
        name: clean(body.skillName, 60),
        type: body.skillType === 'soft' ? 'soft' : 'tech',
        achievement: achievement._id
      });
      await syncGaps(req.user);
    }
    res.json({ achievement, skill });
  })
);

router.put(
  '/achievements/:id',
  asyncHandler(async (req, res) => {
    const achievement = await Achievement.findOne({ _id: req.params.id, user: req.user._id });
    if (!achievement) throw new HttpError('غير موجود', 404);
    const { title, date, type } = req.body || {};
    if (title !== undefined) achievement.title = clean(title);
    if (date !== undefined) achievement.date = clean(date, 20);
    if (TYPES.includes(type)) achievement.type = type;
    await achievement.save();
    res.json(achievement);
  })
);

router.delete(
  '/achievements/:id',
  asyncHandler(async (req, res) => {
    await Promise.all([
      Achievement.deleteOne({ _id: req.params.id, user: req.user._id }),
      Skill.updateMany({ user: req.user._id, achievement: req.params.id }, { $unset: { achievement: 1 } })
    ]);
    res.json({ ok: true });
  })
);

module.exports = router;
