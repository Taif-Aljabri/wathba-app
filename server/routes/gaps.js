const { Router } = require('express');
const { Gap } = require('../models');
const asyncHandler = require('../middleware/async');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { fieldOf } = require('../services/fields');
const { syncGaps } = require('../services/gaps');
const { addGoal } = require('../services/goals');

const router = Router();

/** Loads one of the current user's gaps or fails with 404. */
async function findGap(req) {
  const gap = await Gap.findOne({ _id: req.params.id, user: req.user._id });
  if (!gap) throw new HttpError('غير موجود', 404);
  return gap;
}

router.get(
  '/gaps',
  asyncHandler(async (req, res) => {
    const field = fieldOf(req.user.field);
    res.json({ field: field ? { key: field.key, name: field.name } : null, gaps: await syncGaps(req.user) });
  })
);

router.put(
  '/gaps/:id',
  asyncHandler(async (req, res) => {
    const gap = await findGap(req);
    const { name, reason } = req.body || {};
    if (name) gap.name = clean(name, 60);
    if (reason !== undefined) gap.reason = clean(reason, 300);
    await gap.save();
    res.json(gap);
  })
);

/** Deleting hides the gap (soft delete) so it does not come back on the next sync. */
router.delete(
  '/gaps/:id',
  asyncHandler(async (req, res) => {
    await Gap.updateOne({ _id: req.params.id, user: req.user._id }, { deleted: true });
    res.json({ ok: true });
  })
);

router.post(
  '/gaps/:id/plan',
  asyncHandler(async (req, res) => {
    const gap = await findGap(req);
    gap.inPlan = true;
    await gap.save();
    res.json(await addGoal(req.user._id, `تعلّم ${gap.name}`));
  })
);

module.exports = router;
