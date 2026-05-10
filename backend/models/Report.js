const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  title: { type: String },
  description: { type: String },
  probability: { type: Number }, // <--- Added
  severity: { type: String },
  riskType: { type: String },
  location: {
    lat: { type: Number },
    lng: { type: Number },
  },
  pdfPath: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Report", ReportSchema);
