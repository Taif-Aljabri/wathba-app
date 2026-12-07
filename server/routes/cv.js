const { Router } = require('express');
const { Achievement, Skill } = require('../models');
const asyncHandler = require('../middleware/async');
const { publicUser } = require('../services/profile');

const router = Router();

/** CV data plus the list of profile sections still missing (shown as a warning). */
router.get(
  '/cv',
  asyncHandler(async (req, res) => {
    const user = req.user;
    const [achievements, skills] = await Promise.all([
      Achievement.find({ user: user._id }).sort({ createdAt: -1 }),
      Skill.find({ user: user._id })
    ]);

    const missing = [];
    if (!user.about) missing.push('نبذة عني');
    if (!user.phone || !user.city) missing.push('بيانات التواصل');
    if (!user.education.length) missing.push('التعليم');
    if (!user.languages.length) missing.push('اللغات');

    res.json({ user: publicUser(user), achievements, skills, missing });
  })
);

module.exports = router;
