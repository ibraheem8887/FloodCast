import React, { useState, useEffect } from "react";
import StatisticsCard from "./StatisticsCard";
import adminService from "../../services/adminService";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function MonitorTab() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const res = await adminService.getSystemPerformance();
        if (active) {
          setMetrics(res.data.data);
          setError(false);
        }
      } catch (err) {
        console.error("Failed to fetch system metrics", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMetrics();
    // Refresh every 10 seconds
    const interval = setInterval(fetchMetrics, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (loading && !metrics) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  // FR-50: "Data not found"
  if (error || !metrics) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Monitor System Performance</h2>
        <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block text-lg font-medium border border-red-200 shadow-sm">
          ⚠️ Data not found / Metrics unavailable
        </div>
      </div>
    );
  }

  // Anomaly checks (FR-47)
  const isLatencyHigh = metrics.latencyMs > 1500;
  const isMlDown = metrics.mlError;

  const hasAnomalies = isLatencyHigh || isMlDown;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Monitor System Performance</h2>
        <p className="text-gray-500 text-sm mt-1">Live metrics from Node.js & Machine Learning module</p>
      </div>

      {/* FR-48: Highlight warnings if anomalies are detected */}
      {hasAnomalies && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="text-red-500" size={20} />
            <h3 className="font-bold text-red-800">Performance Anomalies Detected</h3>
          </div>
          <ul className="mt-2 list-disc list-inside text-red-700 text-sm space-y-1">
            {isMlDown && <li>Machine Learning API is unresponsive or threw an error.</li>}
            {isLatencyHigh && !isMlDown && <li>High API Latency detected ({metrics.latencyMs}ms). Expected &lt; 1500ms.</li>}
          </ul>
        </div>
      )}

      {/* FR-49: Normal performance status if no anomalies */}
      {!hasAnomalies && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="text-green-600" size={20} />
            <span className="font-medium text-green-800">System is performing optimally. No anomalies detected.</span>
          </div>
        </div>
      )}

      {/* Metrics Cards (FR-46) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <StatisticsCard 
          title="Uptime" 
          value={metrics.uptime} 
          icon="activity"
          color="blue"
        />

        {/* Latency Card - Highlight Red if anomaly */}
        <div className={`shadow-sm rounded-xl p-6 border transition-colors ${isLatencyHigh || isMlDown ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'}`}>
          <div className="flex justify-between items-start">
            <h3 className={`text-sm font-medium ${isLatencyHigh || isMlDown ? 'text-red-800' : 'text-gray-500'}`}>Server Latency</h3>
          </div>
          <div className={`mt-4 text-3xl font-bold ${isLatencyHigh || isMlDown ? 'text-red-600' : 'text-gray-900'}`}>
            {isMlDown ? "ERR" : `${metrics.latencyMs}ms`}
          </div>
        </div>

      </div>
    </div>
  );
}
