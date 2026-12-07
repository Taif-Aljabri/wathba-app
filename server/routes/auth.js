const { Router } = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const asyncHandler = require('../middleware/async');
const { HttpError } = require('../utils/errors');
const { clean } = require('../utils/text');
const { fieldOf, listFields } = require('../services/fields');
const { signToken } = require('../services/auth');
const { publicUser } = require('../services/profile');

const router = Router();
const STATUSES = ['student', 'graduate', 'employee'];
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

router.get('/fields', (req, res) => res.json(listFields()));

router.post(
  '/auth/signup',
  asyncHandler(async (req, res) => {
    const { name, email, password, field, status } = req.body || {};
    if (!clean(name) || !EMAIL_PATTERN.test(email || '') || (password || '').length < 6) {
      throw new HttpError('تحقق من الاسم والبريد وكلمة المرور (6 أحرف على الأقل)');
    }
    const fieldDefinition = fieldOf(field);
    if (!fieldDefinition) throw new HttpError('اختر تخصصك من القائمة');
    if (await User.findOne({ email: String(email).toLowerCase() })) {
      throw new HttpError('هذا البريد مسجّل مسبقًا', 409);
    }

    const user = await User.create({
      name: clean(name),
      email,
      passwordHash: await bcrypt.hash(password, 10),
      field,
      jobTitle: fieldDefinition.name,
      status: STATUSES.includes(status) ? status : 'student'
    });
    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

router.post(
  '/auth/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: String(email || '').toLowerCase() });
    const valid = user && (await bcrypt.compare(password || '', user.passwordHash));
    if (!valid) throw new HttpError('البريد أو كلمة المرور غير صحيحة', 401);
    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

module.exports = router;
