const mongoose = require('mongoose');

const importLogSchema = new mongoose.Schema({
  feedUrl: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  totalFetched: { type: Number, default: 0 },
  newJobs: { type: Number, default: 0 },
  updatedJobs: { type: Number, default: 0 },
  failedJobs: { type: Number, default: 0 },
  totalImported: { type: Number, get: function() { return this.newJobs + this.updatedJobs; } },
  reasons: [String], // Failed reasons
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' }
});

module.exports = mongoose.model('ImportLog', importLogSchema);
