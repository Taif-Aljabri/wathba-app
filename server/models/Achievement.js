const { Schema, model } = require('mongoose');
const owner = require('./owned');

const achievementSchema = new Schema(
  {
    user: owner,
    title: String,
    date: String,
    type: { type: String, enum: ['certificate', 'project', 'experience'], default: 'certificate' },
    fileName: String
  },
  { timestamps: true }
);

module.exports = model('Achievement', achievementSchema);
