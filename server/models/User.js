const { Schema, model } = require('mongoose');

const userSchema = new Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true, trim: true },
    passwordHash: String,
    jobTitle: { type: String, default: '' },
    status: { type: String, enum: ['student', 'graduate', 'employee'], default: 'student' },
    field: { type: String, default: '' },
    about: { type: String, default: '' },
    phone: { type: String, default: '' },
    city: { type: String, default: '' },
    links: {
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      portfolio: { type: String, default: '' },
      extra: [{ label: String, url: String }]
    },
    education: [{ university: String, major: String, level: String, gradYear: String, gpa: String }],
    languages: [{ name: String, level: String }]
  },
  { timestamps: true }
);

module.exports = model('User', userSchema);
