const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema({
  actorType: { type: String, enum: ['user','admin','system'], default: 'system' },
  actorId: { type: mongoose.Schema.Types.ObjectId, refPath: 'actorType' },
  action: { type: String, required: true },
  details: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Log', LogSchema);
