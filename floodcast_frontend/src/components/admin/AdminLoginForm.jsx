import React, { useState } from "react";
import { X, AlertCircle, ShieldCheck } from "lucide-react";
import authService from "../../services/authService";
import { useNavigate } from "react-router-dom";

export default function AdminLoginForm({ onClose, setAdmin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.loginAdmin({ username, password });
      localStorage.setItem("adminToken", res.data.token);
      localStorage.setItem("admin", JSON.stringify(res.data.admin));
      setAdmin(res.data.admin);
      setMessage("");
      onClose();
      navigate("/admin/dashboard");
    } catch (err) {
      setMessage(err.response?.data?.msg || "Admin authorization failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
      <div className="bg-slate-50 rounded-xl shadow-2xl w-full max-w-[400px] relative p-6 sm:p-8 border border-slate-200">
        
        <button
          onClick={onClose}
          type="button"
          className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <X size={18} />
        </button>
        
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="flex items-center gap-2 text-slate-800">
            <ShieldCheck size={28} className="text-slate-800" strokeWidth={1.5} />
            <span className="text-xl font-bold tracking-widest text-slate-800">SYSTEM ADMIN</span>
          </div>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded flex items-start gap-2.5 text-red-700 bg-red-50 border border-red-100">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <p className="text-sm leading-snug">{message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[15px] font-medium text-slate-500">Username</label>
            <input
              type="text"
              placeholder="Enter system username"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-slate-400 focus:ring-1 focus:ring-slate-400 outline-none transition-colors placeholder:text-slate-300"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[15px] font-medium text-slate-500">Password</label>
            <input
              type="password"
              placeholder="Enter password"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-slate-400 focus:ring-1 focus:ring-slate-400 outline-none transition-colors placeholder:text-slate-300 tracking-widest"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          


          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-white font-medium text-[15px]
            bg-slate-800 hover:bg-slate-900 
            transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Authenticating..." : "Sign in"}
          </button>
        </form>

      </div>
    </div>
  );
}
