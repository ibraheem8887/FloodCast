import { useState } from "react";
import reportService from "../../services/reportService";
import ReportViewModal from "./ReportViewModal";

export default function ReportsTab({ reports = [], setReports }) {
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const safeReports = Array.isArray(reports) ? reports : [];

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    try {
      await reportService.deleteReport(id);

      setReports((prev) =>
        Array.isArray(prev) ? prev.filter((r) => r._id !== id) : []
      );

      alert("Report deleted successfully");
    } catch (err) {
      alert(`Failed to delete report: ${err.response?.data?.msg || err.message}`);
    }
  };

  const handleView = (report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  return (
    <div className="p-2 md:p-4">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-semibold tracking-tight text-gray-800">
          Manage Reports
        </h2>

        <span className="text-sm px-3 py-1 bg-gray-100 rounded-full shadow-sm text-gray-600">
          Total: {safeReports.length}
        </span>
      </div>

      {/* MAIN CARD */}
      <div className="bg-white/90 backdrop-blur-xl shadow-xl rounded-2xl border border-gray-200 overflow-hidden">

        {safeReports.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-300 text-7xl mb-4">📊</div>
            <p className="text-gray-500 text-lg font-medium">No reports found</p>
            <p className="text-gray-400 text-sm mt-1">
              Reports will appear once users submit them
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50/80 backdrop-blur-lg">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Title
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                  Date & Time
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {safeReports.map((report) => (
                <tr
                  key={report._id}
                  className="hover:bg-gray-50 transition-all duration-200"
                >
                
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">
                      {report.title || "Untitled Report"}
                    </p>
                  </td>

                  {/* DATE */}
                  <td className="px-6 py-4">
                    <p className="text-gray-800 font-medium">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(report.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">

                      {/* VIEW */}
                      <button
                        onClick={() => handleView(report)}
                        className="px-4 py-1.5 text-sm rounded-full bg-blue-600/90 
                        hover:bg-blue-700 text-white shadow-sm transition-all"
                      >
                        View
                      </button>

                      {/* DELETE */}
                      <button
                        onClick={() => handleDelete(report._id)}
                        className="px-4 py-1.5 text-sm rounded-full bg-red-50 
                        hover:bg-red-100 text-red-600 shadow-sm transition-all"
                      >
                        Delete
                      </button>

                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>

      {/* MODAL */}
      {showModal && selectedReport && (
        <ReportViewModal
          report={selectedReport}
          onClose={() => {
            setShowModal(false);
            setSelectedReport(null);
          }}
          onDownloadPDF={(report) => {
            console.log("Download PDF for report:", report);
          }}
        />
      )}
    </div>
  );
}
