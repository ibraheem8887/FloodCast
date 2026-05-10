import React from "react";

/**
 * ReportHeader component: Displays the ID and close button.
 */
const ReportHeader = ({ reportId, onClose }) => {
  return (
    <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Report Details</h2>
        <p className="text-gray-500 text-sm mt-1">
          Report ID: {reportId?.slice(-8) || 'N/A'}
        </p>
      </div>
      <button
        onClick={onClose}
        className="text-gray-500 hover:text-gray-700 text-2xl"
      >
        ×
      </button>
    </div>
  );
};

export default ReportHeader;
