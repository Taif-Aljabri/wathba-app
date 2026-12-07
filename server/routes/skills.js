const { Router } = require('express');
const { Skill } = require('../models');
const asyncHandler = require('../middleware/async');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { syncGaps } = require('../services/gaps');

const router = Router();

router.get(
  '/skills',
  asyncHandler(async (req, res) => {
    res.json(await Skill.find({ user: req.user._id }).populate('achievement', 'title').sort({ createdAt: -1 }));
  })
);

router.post(
  '/skills',
  asyncHandler(async (req, res) => {
    const { name, type, achievement } = req.body || {};
    if (!clean(name)) throw new HttpError('اسم المهارة مطلوب');
    const skill = await Skill.create({
      user: req.user._id,
      name: clean(name, 60),
      type: type === 'soft' ? 'soft' : 'tech',
      achievement: achievement || undefined
    });
    await syncGaps(req.user);
    res.json(skill);
  })
);

router.delete(
  '/skills/:id',
  asyncHandler(async (req, res) => {
    await Skill.deleteOne({ _id: req.params.id, user: req.user._id });
    await syncGaps(req.user);
    res.json({ ok: true });
  })
);

module.exports = router;
