const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, required: true },
    action: { type: String, required: true },
    details: { type: String, required: true },
    status: { type: String, enum: ['Success', 'Failed'], default: 'Success' },
  },
  { timestamps: true }
);

activityLogSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    ret.user = ret.userName;
    ret.timestamp = ret.createdAt;
    delete ret.userName;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
