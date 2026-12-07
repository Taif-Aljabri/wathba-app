require('dotenv').config();

/**
 * Central configuration. Values are read lazily (getters) so that tests
 * can change process.env before the first use.
 */
module.exports = {
  get port() {
    return process.env.PORT || 3000;
  },
  get mongoUri() {
    return process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wathba';
  },
  get jwtSecret() {
    return process.env.JWT_SECRET || 'dev-secret-change-me';
  },
  get anthropicKey() {
    return process.env.ANTHROPIC_API_KEY || '';
  },
  get claudeModel() {
    return process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
  },
  jwtExpiresIn: '30d',
  userCacheTtlMs: 5 * 60 * 1000,
  slowRequestMs: 600
};
