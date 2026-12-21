const { Schema, model } = require('mongoose');
module.exports = model('Service', new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: '' },
}, { timestamps: true }));
