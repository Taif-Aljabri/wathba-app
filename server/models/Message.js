const { Schema, model } = require('mongoose');
const owner = require('./owned');

/** One chat message between the user and the assistant. */
const messageSchema = new Schema(
  { user: owner, role: { type: String, enum: ['user', 'assistant'] }, text: String },
  { timestamps: true }
);

module.exports = model('Message', messageSchema);
