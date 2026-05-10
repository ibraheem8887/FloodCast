import React from "react";
import { X, HelpCircle, Lightbulb, AlertCircle } from "lucide-react";
import { createPortal } from "react-dom";

export default function ModuleToolkit({ title, description, items, isOpen, onClose }) {
  if (!isOpen) return null;

  return createPortal(
    /* Backdrop */
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[999998] p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/*
        Modal is a FLEX COLUMN with fixed max-height.
        Header and Footer are flex-shrink-0 (always visible).
        Only the items list in the middle scrolls.
      */}
      <div
        className="bg-white rounded-[40px] shadow-2xl w-full max-w-xl flex flex-col"
        style={{ maxHeight: "88vh" }}
      >
        {/* ── HEADER (never scrolls) ── */}
        <div className="flex-shrink-0 px-8 pt-8 pb-6 border-b border-slate-100 relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-10 h-10 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-full flex items-center justify-center transition-all"
          >
            <X size={18} strokeWidth={3} />
          </button>

          <div className="flex items-center gap-4 pr-12">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 flex-shrink-0">
              <Lightbulb size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter leading-tight">{title}</h2>
              <p className="text-slate-400 text-sm font-medium mt-1 leading-snug">{description}</p>
            </div>
          </div>
        </div>

        {/* ── ITEMS (scrolls independently) ── */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4 min-h-0">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex gap-5 p-6 bg-slate-50 rounded-[28px] hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-500 flex-shrink-0 mt-0.5">
                <HelpCircle size={20} strokeWidth={2.5} />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-black text-slate-900 text-base tracking-tight">{item.t}</h4>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{item.d}</p>
                {item.hint && (
                  <div className="flex items-start gap-2 pt-1 text-blue-600 text-[10px] font-black uppercase tracking-widest">
                    <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                    <span>Action: {item.hint}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ── FOOTER (never scrolls) ── */}
        <div className="flex-shrink-0 px-8 pb-8 pt-4 border-t border-slate-50">
          <button
            onClick={onClose}
            className="w-full py-4 bg-slate-900 text-white rounded-full font-black uppercase tracking-[0.2em] text-[10px] hover:bg-blue-600 active:scale-95 transition-all shadow-xl"
          >
            Got it ✓
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
