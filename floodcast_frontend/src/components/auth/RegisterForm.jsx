import React, { useState } from "react";
import { X, AlertCircle, CheckCircle, ShieldCheck } from "lucide-react";
import authService from "../../services/authService";

export default function RegisterForm({ onClose, setUser, onShowLoginModal }) {
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !cnic || !phone) {
      setMessage("Name, CNIC, and phone are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.registerUser({
        name,
        cnic,
        phone,
        lat: null, 
        lng: null,
      });

      setMessage("Registration successful!");
      setTimeout(() => onClose(), 1500);
    } catch (err) {
      setMessage(err.response?.data?.msg || "Registration failed. Please check your inputs.");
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
            <span className="text-xl font-bold tracking-widest text-slate-800">FLOODCAST</span>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded flex items-start gap-2.5 border ${
             message.includes("successful") ? "text-emerald-700 bg-emerald-50 border-emerald-100" : "text-red-700 bg-red-50 border-red-100"
          }`}>
            {message.includes("successful") ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : <AlertCircle size={16} className="shrink-0 mt-0.5" />}
            <p className="text-sm leading-snug">{message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[15px] font-medium text-slate-500">Full Name</label>
            <input
              type="text"
              placeholder="John Smith"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-slate-400 focus:ring-1 focus:ring-slate-400 outline-none transition-colors placeholder:text-slate-300"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[15px] font-medium text-slate-500">CNIC Number</label>
            <input
              type="text"
              placeholder="12345-1234567-1"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-slate-400 focus:ring-1 focus:ring-slate-400 outline-none transition-colors placeholder:text-slate-300"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[15px] font-medium text-slate-500">Phone Number</label>
            <input
              type="tel"
              placeholder="03XXXXXXXXX"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-slate-400 focus:ring-1 focus:ring-slate-400 outline-none transition-colors placeholder:text-slate-300"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-lg text-white font-medium text-[15px]
            bg-slate-800 hover:bg-slate-900 
            transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Registering..." : "Sign up"}
          </button>

          <div className="mt-5 text-center">
             <button
                type="button"
                onClick={() => {
                  onClose();
                  onShowLoginModal();
                }}
                className="text-[15px] font-medium text-[#1b7b5a] hover:text-[#125c43] hover:underline transition-colors outline-none"
             >
                Already have an account?
             </button>
          </div>
        </form>

      </div>
    </div>
  );
}
