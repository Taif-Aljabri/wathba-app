const { Router } = require('express');
const { Message } = require('../models');
const config = require('../config');
const asyncHandler = require('../middleware/async');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { chat } = require('../agent');

const router = Router();
const HISTORY_LIMIT = 50;

router.get(
  '/assistant',
  asyncHandler(async (req, res) => {
    const latest = await Message.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(HISTORY_LIMIT);
    res.json({ demo: !config.anthropicKey, messages: latest.reverse() });
  })
);

router.post(
  '/assistant',
  asyncHandler(async (req, res) => {
    const text = clean((req.body || {}).message, 1000);
    if (!text) throw new HttpError('اكتب رسالتك');
    res.json(await chat(req.user, text));
  })
);

router.delete(
  '/assistant',
  asyncHandler(async (req, res) => {
    await Message.deleteMany({ user: req.user._id });
    res.json({ ok: true });
  })
);

module.exports = router;
