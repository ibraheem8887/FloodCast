import React, { useState, useEffect } from "react";
import adminService from "../services/adminService";
import reportService from "../services/reportService";

import AdminHeader from "../components/admin/AdminHeader";
import AdminTabs from "../components/admin/AdminTabs";
import Overview from "../components/admin/OverviewTab";
import UsersTable from "../components/admin/UsersTab";
import ReportsTable from "../components/admin/ReportsTab";
import MonitorTab from "../components/admin/MonitorTab";
export default function AdminDashboard({ admin, logout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalReports: 0,
    mostFloodedArea: "N/A",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      
      try {
        console.log("📊 Loading admin dashboard data...");
        
        // 1. Load Users
        const usersRes = await adminService.getAllUsers();
        console.log("Users API response:", usersRes);
        
        // SAFELY extract users array
        let usersData = [];
        if (Array.isArray(usersRes.data)) {
          usersData = usersRes.data;
        } else if (usersRes.data?.users && Array.isArray(usersRes.data.users)) {
          usersData = usersRes.data.users;
        } else if (usersRes.data?.data && Array.isArray(usersRes.data.data)) {
          usersData = usersRes.data.data;
        } else {
          console.warn("Unexpected users response format:", usersRes.data);
          usersData = [];
        }
        
        setUsers(usersData);
        console.log(`✅ Loaded ${usersData.length} users`);
        
        // 2. Load Reports
        const reportsRes = await reportService.getAllReports();
        console.log("Reports API response:", reportsRes);
        
        // SAFELY extract reports array
        let reportsData = [];
        if (Array.isArray(reportsRes.data)) {
          reportsData = reportsRes.data;
        } else if (reportsRes.data?.reports && Array.isArray(reportsRes.data.reports)) {
          reportsData = reportsRes.data.reports;
        } else if (reportsRes.data?.data && Array.isArray(reportsRes.data.data)) {
          reportsData = reportsRes.data.data;
        } else {
          console.warn("Unexpected reports response format:", reportsRes.data);
          reportsData = [];
        }
        
        setReports(reportsData);
        console.log(`✅ Loaded ${reportsData.length} reports`);
        
        // 3. Calculate stats
        let mostFloodedArea = "N/A";
        if (reportsData.length > 0) {
          const areaCounts = {};
          reportsData.forEach(r => {
            const area = r.location?.address || 
                        `Lat:${r.location?.lat?.toFixed(2)} Lng:${r.location?.lng?.toFixed(2)}` || 
                        "Unknown";
            areaCounts[area] = (areaCounts[area] || 0) + 1;
          });

          if (Object.keys(areaCounts).length > 0) {
            const sortedAreas = Object.entries(areaCounts).sort((a, b) => b[1] - a[1]);
            mostFloodedArea = sortedAreas[0][0];
          }
        }

        setStats({
          totalUsers: usersData.length,
          totalReports: reportsData.length,
          mostFloodedArea: mostFloodedArea,
        });
        
      } catch (err) {
        console.error("❌ Dashboard fetch error:", err);
        console.error("Error response:", err.response?.data);
        
        setError(err.response?.data?.message || err.message || "Failed to load dashboard data");
        
        // Set empty arrays on error
        setUsers([]);
        setReports([]);
        
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [activeTab]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && users.length === 0 && reports.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-lg">
          <h3 className="text-red-600 text-xl font-bold mb-4">Error Loading Dashboard</h3>
          <p className="text-gray-700 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800"
            >
              Refresh Page
            </button>
            <button
              onClick={logout}
              className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminHeader admin={admin} logout={logout} />

      <AdminTabs active={activeTab} setActive={setActiveTab} />

      <div className="max-w-7xl mx-auto p-6">
        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-700">⚠️ Partial data loaded: {error}</p>
          </div>
        )}
        
        {activeTab === "overview" && <Overview stats={stats} />}
        {activeTab === "monitor" && <MonitorTab />}
        {activeTab === "users" && (
          <UsersTable users={users} reports={reports} setUsers={setUsers} />
        )}
        {activeTab === "reports" && (
          <ReportsTable reports={reports} setReports={setReports} />
        )}
      </div>
    </div>
  );
}