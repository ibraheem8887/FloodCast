import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Header from "./components/layout/Header.jsx";
import LoginForm from "./components/auth/LoginForm.jsx";
import RegisterForm from "./components/auth/RegisterForm.jsx";
import AdminLoginForm from "./components/admin/AdminLoginForm.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import ModuleDashboard from "./pages/ModuleDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

import authService from "./services/authService.js";

// Helpers & Data
import { detectUserLocation } from "./utils/homeHelpers";
const DEFAULT_PAK = { lat: 30.3753, lng: 69.3451, name: "Pakistan" };

// Protected Route Component
const ProtectedRoute = ({ element, condition, redirectTo }) => {
  return condition ? element : <Navigate to={redirectTo} />;
};

function App() {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [location, setLocation] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check for existing authentication & Initial Location on mount
  useEffect(() => {
    const userToken = localStorage.getItem("userToken");
    const adminToken = localStorage.getItem("adminToken");
    const userData = localStorage.getItem("user");
    const adminData = localStorage.getItem("admin");

    if (userToken && userData) {
      setUser(JSON.parse(userData));
    }
    if (adminToken && adminData) {
      setAdmin(JSON.parse(adminData));
    }

    // Detect location once globally
    detectUserLocation(DEFAULT_PAK).then((loc) => setLocation(loc));

    setLoading(false);
  }, []);

  const logout = () => {
    setUser(null);
    setAdmin(null);
    authService.logoutAll();
  };

  const handleAdminLoginModal = () => {
    setShowAdminLoginModal(true);
  };

  const handleCloseAdminLoginModal = () => {
    setShowAdminLoginModal(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        {/* Landing Hub (No Header) */}
        <Route 
          path="/" 
          element={
            <LandingPage 
              onShowLogin={() => setShowLoginModal(true)} 
              onShowRegister={() => setShowRegisterModal(true)} 
              onExploreGuest={() => window.location.href = "/dashboard"} 
              onShowAdminLogin={() => setShowAdminLoginModal(true)}
            />
          } 
        />

        {/* Unified Tabbed Dashboard (With Header) */}
        <Route 
          path="/dashboard" 
          element={
            <>
              <Header
                user={user}
                admin={admin}
                logout={logout}
                onShowLoginModal={() => setShowLoginModal(true)}
                onShowRegisterModal={() => setShowRegisterModal(true)}
                onShowAdminLoginModal={() => setShowAdminLoginModal(true)}
              />
              <ModuleDashboard 
                user={user} 
                location={location} 
                setLocation={setLocation} 
                isModalOpen={showLoginModal || showRegisterModal || showAdminLoginModal} 
              />
            </>
          } 
        />

        {/* Admin Routes */}
        <Route path="/admin" element={<Navigate to="/" />} />
        <Route
          path="/admin/dashboard"
          element={
            admin ? (
              <>
                <Header user={user} admin={admin} logout={logout} />
                <AdminDashboard admin={admin} logout={logout} />
              </>
            ) : (
              <Navigate to="/" />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {/* Render Modals at Root Level */}
      {showLoginModal && (
        <LoginForm 
          onClose={() => setShowLoginModal(false)} 
          setUser={setUser} 
          onShowRegisterModal={() => setShowRegisterModal(true)}
        />
      )}
      {showRegisterModal && (
        <RegisterForm 
          onClose={() => setShowRegisterModal(false)} 
          setUser={setUser} 
          onShowLoginModal={() => setShowLoginModal(true)}
        />
      )}
      {showAdminLoginModal && (
        <AdminLoginForm onClose={handleCloseAdminLoginModal} setAdmin={setAdmin} />
      )}
    </BrowserRouter>
  );
}

export default App;
