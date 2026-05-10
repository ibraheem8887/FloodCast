import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

/**
 * TermTooltip — inline "?" badge with a positioned popover.
 * Uses mouse clientX/clientY from the click event for bulletproof placement.
 */
export default function TermTooltip({ term, definition }) {
  const [pos, setPos] = useState(null); // null = closed

  // Close on any outside click
  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [pos]);

  const handleClick = (e) => {
    e.stopPropagation();
    if (pos) { setPos(null); return; }

    const POP_W = 260;
    const GAP = 12;

    // clientX / clientY are always exact viewport coords — works with position:fixed
    let left = e.clientX + GAP;
    if (left + POP_W > window.innerWidth - 12) {
      left = e.clientX - POP_W - GAP;
    }

    let top = e.clientY - 40;
    // Clamp vertically
    top = Math.max(8, Math.min(top, window.innerHeight - 160));

    setPos({ top, left });
  };

  return (
    <span className="inline-flex items-center gap-1 select-none">
      <span>{term}</span>

      {/* ? badge */}
      <button
        onClick={handleClick}
        onMouseDown={(e) => e.stopPropagation()}
        className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-full bg-slate-200 hover:bg-blue-500 hover:text-white text-slate-500 text-[9px] font-black transition-all flex-shrink-0"
        aria-label={`What does ${term} mean?`}
      >
        ?
      </button>

      {/* Popover Portal */}
      {pos && createPortal(
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            width: 260,
            zIndex: 999999,
          }}
          className="bg-slate-900 text-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] p-5"
        >
          <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-2">{term}</p>
          <p className="text-sm font-medium text-slate-300 leading-relaxed">{definition}</p>
          <button
            onClick={() => setPos(null)}
            className="mt-4 text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-200 transition-colors"
          >
            Close ✕
          </button>
        </div>,
        document.body
      )}
    </span>
  );
}
