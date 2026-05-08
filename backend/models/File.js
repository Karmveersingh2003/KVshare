const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  roomId: { type: String, required: true, index: true },
  fileUrl: { type: String, required: true },
  publicId: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  uploadedBy: { type: String, required: true },
  uploadedByName: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('File', fileSchema);
