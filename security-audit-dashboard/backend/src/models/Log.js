const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  actor: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  role: {
    type: String,
    required: true,
    enum: ['admin', 'user', 'manager', 'auditor', 'developer']
  },
  action: {
    type: String,
    required: true,
    enum: ['DELETE_USER', 'CREATE_USER', 'UPDATE_USER', 'VIEW_LOGS',
           'CONFIG_CHANGE', 'LOGIN', 'LOGOUT', 'DATA_EXPORT',
           'PERMISSION_CHANGE', 'SYSTEM_UPDATE']
  },
  resource: {
    type: String,
    required: true,
    trim: true
  },
  resourceType: {
    type: String,
    required: true,
    enum: ['USER', 'SYSTEM', 'CONFIG', 'DATA', 'API', 'AUTH', 'LOG']
  },
  ipAddress: {
    type: String,
    required: true
  },
  region: {
    type: String,
    required: true,
    enum: ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-south-1',
           'ap-northeast-1', 'sa-east-1', 'me-south-1']
  },
  severity: {
    type: String,
    required: true,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
  },
  status: {
    type: String,
    required: true,
    enum: ['Unresolved', 'In Progress', 'Resolved', 'False Positive'],
    default: 'Unresolved'
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
logSchema.index({ actor: 1, timestamp: -1 });
logSchema.index({ severity: 1, status: 1 });
logSchema.index({ resourceType: 1, action: 1 });
logSchema.index({ region: 1 });
logSchema.index({ timestamp: -1 });
logSchema.index({ actor: 'text', resource: 'text', action: 'text', ipAddress: 'text' });

// Static method for bulk insert
logSchema.statics.bulkInsert = async function(logs) {
  const validatedLogs = logs.map(log => ({
    ...log,
    timestamp: log.timestamp ? new Date(log.timestamp) : new Date()
  }));

  const result = await this.insertMany(validatedLogs, {
    ordered: false
  });

  return {
    insertedCount: result.length
  };
};

module.exports = mongoose.model('Log', logSchema);