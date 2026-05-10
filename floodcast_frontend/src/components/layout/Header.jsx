import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Header({ user, admin, logout, onShowLoginModal, onShowRegisterModal, onShowAdminLoginModal }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        
        {/* Flat SaaS Logo */}
        <div 
          className="flex items-center cursor-pointer transition-opacity hover:opacity-80"
          onClick={() => navigate("/")}
        >
          <div className="flex items-center gap-2.5 text-slate-800">
            <ShieldCheck size={26} className="text-[#1b7b5a]" strokeWidth={1.75} />
            <span className="text-[16px] font-bold tracking-[0.15em] text-slate-800 mt-0.5">FLOODCAST</span>
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3 sm:gap-5">
          {user ? (
            <>
              <div className="flex flex-col items-end mr-1">
                 <span className="text-[12px] text-slate-400 font-medium leading-tight">Logged in as</span>
                 <span className="text-[14px] text-slate-800 font-semibold leading-tight">{user.name || user.cnic}</span>
              </div>
              <button
                onClick={logout}
                className="px-4 py-2 text-slate-500 hover:text-red-600 font-medium transition-colors text-[14px] outline-none"
              >
                Sign out
              </button>
            </>
          ) : admin ? (
             <>
              <div className="flex flex-col items-end mr-1 text-[#1b7b5a]">
                 <span className="text-[12px] opacity-80 font-medium leading-tight uppercase tracking-wider">System Admin</span>
                 <span className="text-[14px] font-bold leading-tight">{admin.username || "Active Session"}</span>
              </div>
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="px-4 py-2 text-slate-500 hover:text-slate-900 font-medium transition-colors text-[14px] outline-none"
              >
                Dashboard
              </button>
              <button
                onClick={logout}
                className="px-4 py-2 text-slate-500 hover:text-red-600 font-medium transition-colors text-[14px] outline-none"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onShowLoginModal}
                className="px-4 py-2 text-slate-500 hover:text-slate-900 font-medium transition-colors text-[14px] outline-none"
              >
                Sign in
              </button>
              <button
                onClick={onShowRegisterModal}
                className="px-5 py-2.5 bg-[#1b7b5a] hover:bg-[#125c43] text-white font-medium rounded-[7px] transition-colors text-[14px] shadow-sm"
              >
                Create account
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
