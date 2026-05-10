import React from "react";

/**
 * ReportFooter component: Handles Close, Download PDF, and Print actions.
 */
const ReportFooter = ({ onClose, onDownloadPDF, report }) => {
  return (
    <div className="sticky bottom-0 bg-white border-t p-6 flex justify-between">
      <button
        onClick={onClose}
        className="px-5 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
      >
        Close
      </button>
      <div className="space-x-3">
        <button
          onClick={() => onDownloadPDF(report)}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          📄 Download PDF
        </button>
        <button
          onClick={() => window.print()}
          className="px-5 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
        >
          🖨️ Print Report
        </button>
      </div>
    </div>
  );
};

export default ReportFooter;
