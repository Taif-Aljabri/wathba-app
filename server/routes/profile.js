const { Router } = require('express');
const asyncHandler = require('../middleware/async');
const { forgetUser } = require('../middleware/auth');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { fieldOf } = require('../services/fields');
const { syncGaps } = require('../services/gaps');
const { getOverview } = require('../services/overview');
const { profileSections, publicUser } = require('../services/profile');

const router = Router();
const STATUSES = ['student', 'graduate', 'employee'];
const MAX_ITEMS = 10;

/** Copies the allowed fields of the request body onto the user document. */
function applyProfileChanges(user, body) {
  for (const key of ['name', 'jobTitle', 'phone', 'city']) {
    if (body[key] !== undefined) user[key] = clean(body[key]);
  }
  if (body.about !== undefined) user.about = clean(body.about, 300);
  if (STATUSES.includes(body.status)) user.status = body.status;

  if (body.field !== undefined) {
    if (body.field && !fieldOf(body.field)) throw new HttpError('تخصص غير معروف');
    user.field = body.field;
  }
  if (body.links) {
    const { linkedin, github, portfolio, extra = [] } = body.links;
    user.links = {
      linkedin: clean(linkedin),
      github: clean(github),
      portfolio: clean(portfolio),
      extra: extra
        .slice(0, MAX_ITEMS)
        .map((link) => ({ label: clean(link.label, 40), url: clean(link.url) }))
        .filter((link) => link.url)
    };
  }
  if (body.education) {
    user.education = body.education.slice(0, MAX_ITEMS).map((item) => ({
      university: clean(item.university, 100),
      major: clean(item.major, 100),
      level: clean(item.level, 100),
      gradYear: clean(item.gradYear, 100),
      gpa: clean(item.gpa, 100)
    }));
  }
  if (body.languages) {
    user.languages = body.languages
      .slice(0, MAX_ITEMS)
      .map((item) => ({ name: clean(item.name, 40), level: clean(item.level, 20) }))
      .filter((item) => item.name);
  }
}

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    res.json({
      user: publicUser(req.user),
      sections: profileSections(req.user),
      overview: await getOverview(req.user)
    });
  })
);

router.put(
  '/me',
  asyncHandler(async (req, res) => {
    const user = req.user;
    const body = req.body || {};
    applyProfileChanges(user, body);
    try {
      await user.save();
    } catch (error) {
      forgetUser(user._id);
      throw error;
    }
    if (body.field !== undefined) await syncGaps(user);
    res.json({ user: publicUser(user), sections: profileSections(user) });
  })
);

module.exports = router;
