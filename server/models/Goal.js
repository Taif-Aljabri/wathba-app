const { Schema, model } = require('mongoose');
const owner = require('./owned');

const goalSchema = new Schema(
  {
    user: owner,
    title: String,
    dueDate: { type: String, default: '' },
    done: { type: Boolean, default: false },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = model('Goal', goalSchema);
