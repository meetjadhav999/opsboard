const mongoose = require('mongoose');

// Allowed status changes. A resolved incident can be reopened.
const TRANSITIONS = {
  open: ['investigating'],
  investigating: ['resolved', 'open'],
  resolved: ['open'],
};

const timelineSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: Object.keys(TRANSITIONS), required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    status: { type: String, enum: Object.keys(TRANSITIONS), default: 'open' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: Date,
    timeline: [timelineSchema],
  },
  { timestamps: true, optimisticConcurrency: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });

incidentSchema.methods.changeStatus = function (next, note, author) {
  if (!TRANSITIONS[this.status].includes(next)) {
    const error = new Error(`Cannot move from ${this.status} to ${next}`);
    error.statusCode = 409;
    throw error;
  }
  this.status = next;
  this.resolvedAt = next === 'resolved' ? new Date() : undefined;
  this.timeline.push({ note, status: next, author });
};

module.exports = mongoose.model('Incident', incidentSchema);
