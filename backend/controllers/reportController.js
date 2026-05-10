// controllers/reportController.js
const Report = require('../models/Report');


// -----------------------------------------
// 1️⃣ CREATE REPORT (USER)
// -----------------------------------------
exports.createReport = async (req, res) => {
  try {
    const { title, description, severity, probability, riskType, location } = req.body;

    const report = new Report({
      title,
      description,
      severity,
      probability,
      riskType,
      location
    });

    await report.save();

    res.json({
      success: true,
      message: "Report created successfully",
      reportId: report._id
    });

  } catch (err) {
    console.error("CREATE REPORT ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};




// -----------------------------------------
// 3️⃣ ADMIN — GET ALL REPORTS
// -----------------------------------------
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('user')
      .sort({ createdAt: -1 });

    res.json({ success: true, reports });

  } catch (err) {
    console.error("GET ALL REPORTS ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
};


// -----------------------------------------
// 4️⃣ ADMIN — GET SINGLE REPORT
// -----------------------------------------
exports.getSingleReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).populate('user');

    if (!report)
      return res.status(404).json({ msg: "Report not found" });

    res.json({ success: true, report });

  } catch (err) {
    console.error("GET REPORT ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found"
      });
    }

   
    await Report.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Report deleted successfully"
    });

  } catch (err) {
    console.error("DELETE REPORT ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};