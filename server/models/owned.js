const { Schema } = require('mongoose');

/** Reference to the owning user. Every document except User belongs to one user. */
module.exports = { type: Schema.Types.ObjectId, ref: 'User', index: true, required: true };
