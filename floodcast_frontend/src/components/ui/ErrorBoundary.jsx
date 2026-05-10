import React from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Critical Module Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full min-h-[400px] flex flex-col items-center justify-center p-12 bg-white border-2 border-red-50 rounded-[40px] text-center shadow-lg shadow-red-500/5">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-8 animate-pulse">
            <AlertTriangle size={36} strokeWidth={2.5} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tighter uppercase leading-none">Intelligence Engine <br/> Halted</h2>
          <p className="text-slate-500 max-w-sm mb-10 font-medium text-sm leading-relaxed">
            The data stream for this module encountered an unexpected interruption.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-full hover:bg-blue-600 transition-all shadow-xl"
          >
            <RefreshCcw size={14} strokeWidth={3} />
            <span>Re-Sync Engine</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
