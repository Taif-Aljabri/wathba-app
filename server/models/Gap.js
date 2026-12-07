const { Schema, model } = require('mongoose');
const owner = require('./owned');

/**
 * A skill the user is expected to have for their field but does not.
 * `key` is the expected-skill id from data/fields.js; `deleted` hides a gap
 * the user dismissed so it is not regenerated.
 */
const gapSchema = new Schema(
  {
    user: owner,
    key: String,
    name: String,
    type: String,
    reason: String,
    deleted: { type: Boolean, default: false },
    inPlan: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = model('Gap', gapSchema);
