const { User } = require('../models');
const config = require('../config');
const { readToken } = require('../services/auth');
const { HttpError } = require('../utils/errors');
const asyncHandler = require('./async');

/**
 * Short-lived in-memory user cache. It saves a database round trip on every
 * request; the cached document is the same object routes modify and save.
 */
const cache = new Map();

/** Drops a cached user (call when a save fails so memory cannot drift from the database). */
const forgetUser = (id) => cache.delete(String(id));

/** Requires a valid token and sets `req.user`. */
const requireAuth = asyncHandler(async (req, res, next) => {
  const id = readToken(req.headers.authorization);
  if (id) {
    const hit = cache.get(id);
    if (hit && Date.now() - hit.at < config.userCacheTtlMs) {
      req.user = hit.user;
    } else {
      req.user = await User.findById(id);
      if (req.user) cache.set(id, { user: req.user, at: Date.now() });
    }
  }
  if (!req.user) throw new HttpError('يلزم تسجيل الدخول', 401);
  next();
});

module.exports = { requireAuth, forgetUser };
