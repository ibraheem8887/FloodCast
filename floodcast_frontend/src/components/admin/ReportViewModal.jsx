import React from "react";
import generateFloodReportPDF from "../../utils/pdfHelpers";
import ReportHeader from "./ReportHeader";
import ReportContent from "./ReportContent";
import ReportFooter from "./ReportFooter";

/**
 * ReportViewModal: A refactored modal to display flood risk assessment details.
 */
const ReportViewModal = ({ report, onClose, onDownloadPDF }) => {
  if (!report) return null;

  const handleDownloadPDF = (reportData) => {
    if (onDownloadPDF) {
      onDownloadPDF(reportData);
    } else {
      // Default PDF generation fallback
      generateFloodReportPDF(
        reportData.title,
        reportData.description,
        reportData.location,
        {
          probability: reportData.probability,
          severity: reportData.severity,
          riskType: reportData.riskType
        },
        reportData.user
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <ReportHeader reportId={report._id} onClose={onClose} />
        <ReportContent report={report} />
        <ReportFooter 
          onClose={onClose} 
          onDownloadPDF={handleDownloadPDF} 
          report={report} 
        />
      </div>
    </div>
  );
};

export default ReportViewModal;