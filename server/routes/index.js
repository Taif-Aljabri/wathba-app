const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');

const router = Router();

// Public: fields list, signup, login.
router.use(require('./auth'));

// Everything below needs a signed-in user.
router.use(requireAuth);
for (const name of ['profile', 'achievements', 'skills', 'gaps', 'goals', 'cv', 'assistant']) {
  router.use(require(`./${name}`));
}

module.exports = router;
