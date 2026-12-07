const { Schema, model } = require('mongoose');
const owner = require('./owned');

const skillSchema = new Schema(
  {
    user: owner,
    name: String,
    type: { type: String, enum: ['tech', 'soft'], default: 'tech' },
    achievement: { type: Schema.Types.ObjectId, ref: 'Achievement' }
  },
  { timestamps: true }
);

module.exports = model('Skill', skillSchema);
