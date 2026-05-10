import React, { useState, useEffect } from "react";
import { MoveRight, Shield, Target, ShieldCheck, CloudRain, Activity, Leaf, BarChart3 } from "lucide-react";

export default function LandingPage({ onShowLogin, onShowRegister, onExploreGuest, onShowAdminLogin }) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-cyan-100 selection:text-cyan-900 w-full overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        body { font-family: 'Inter', sans-serif; cursor: default; }
      `}</style>

      {/* 🚀 OFFICIAL SYSTEM NAV */}
      <nav className={`fixed top-8 left-1/2 -translate-x-1/2 z-[1000] w-[95%] max-w-6xl px-8 py-4 rounded-xl transition-all duration-500 flex items-center justify-between ${
        isScrolled 
          ? "bg-white/95 backdrop-blur-xl shadow-lg border border-slate-200" 
          : "bg-transparent border border-transparent"
      }`}>
         <div className="flex items-center cursor-default">
            <div className="mr-3">
               <div className={`text-2xl font-bold transition-colors ${isScrolled ? 'text-blue-600' : 'text-white'}`}>FloodCast</div>
               <div className={`text-xs font-medium transition-colors ${isScrolled ? 'text-slate-500' : 'text-cyan-100'}`}>Prediction System</div>
            </div>
         </div>

         <div className="flex items-center gap-6">
            <button onClick={onShowLogin} className={`text-xs font-semibold uppercase tracking-wider transition-colors ${isScrolled ? 'text-slate-600 hover:text-cyan-600' : 'text-slate-200 hover:text-white'}`}>User Login</button>
            <button 
              onClick={onExploreGuest}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider shadow-md shadow-cyan-600/20 hover:shadow-cyan-600/40 hover:-translate-y-0.5 transition-all"
            >
              System Dashboard
            </button>
         </div>
      </nav>

      {/* 🌟 HERO SECTION (BALANCED MOODY) */}
      <header className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center pt-24 pb-16">
        
        {/* Full Image */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('/F-ALERT-00005-PK-25-1.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* Soft, uniform overlay to mute brightness without dramatic gradients */}
        <div className="absolute inset-0 z-0 bg-slate-900/65 pointer-events-none" />

        <div className="max-w-5xl w-full animate-in fade-in slide-in-from-bottom-12 duration-1000 relative z-10 px-4 md:px-0">
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] text-white mb-8">
             Predictive Flood Risk <br/> <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">& Analysis Platform</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-slate-200 text-lg md:text-xl font-medium leading-relaxed mb-10">
            FloodCast leverages Machine Learning and Google Earth Engine (GEE) to provide localized, data-driven flood risk assessments for the meteorological landscape of Pakistan. The system integrates real-time geospatial data to offer actionable forecasting and safety insights.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-5 justify-center">
             <button
               onClick={onExploreGuest}
               className="group flex items-center justify-center gap-3 px-10 py-5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-cyan-900/40 hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto"
             >
               <span>View Dashboard</span>
               <MoveRight size={18} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform" />
             </button>
             
             <button
                onClick={onShowRegister}
                className="px-10 py-5 bg-transparent border-2 border-white/30 text-white rounded-2xl text-sm font-bold uppercase tracking-widest shadow-sm hover:border-white hover:bg-white/10 hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto"
             >
                Create Account
             </button>
          </div>
        </div>
      </header>

      {/* 🧭 SYSTEM CAPABILITIES (TECHNICAL FOCUS) */}
      <section className="py-32 px-6 bg-white border-t border-slate-100 relative">
        <div className="max-w-7xl mx-auto">
           <div className="text-center mb-24 max-w-3xl mx-auto">
              <h2 className="text-4xl font-extrabold tracking-tight mb-6 text-slate-900">Core Functional Modules</h2>
              <p className="text-slate-600 font-medium text-lg leading-relaxed">
                 The system architecture processes remote sensing satellite imagery and historical datasets to generate predictive risk models, enhancing regional disaster preparedness protocols.
              </p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { t: "ML-Driven Flood Prediction", d: "Utilizes trained forecasting models to calculate potential flood probabilities based on current environmental inputs and historical saturation patterns.", i: Activity },
                { t: "Geospatial Safety Mapping", d: "Identifies and maps users to secure evaluation zones by analyzing topographical elevation data against intersecting active risk boundaries.", i: Target },
                { t: "Precipitation Profiling", d: "Integrates GEE APIs to monitor and visualize continuous meteorological metrics, aiding in short-term inundation planning.", i: CloudRain },
                { t: "Historical Trend Histograms", d: "Generates comprehensive graphical analytics of past inundation events and rainfall intensities to identify cyclical risk patterns over time.", i: BarChart3 },
                { t: "Sustainability Analysis", d: "Assesses long-term environmental impacts and structural vulnerabilities within flood-prone regions to guide sustainable planning.", i: Leaf }
              ].map((item, idx) => (
                <div key={idx} className="p-10 rounded-2xl bg-white border border-slate-200 hover:border-cyan-300 hover:shadow-2xl hover:shadow-cyan-900/5 transition-all duration-500 group">
                   <div className="w-14 h-14 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600 mb-8 group-hover:scale-110 group-hover:bg-cyan-500 group-hover:text-white transition-all duration-300">
                      <item.i size={28} strokeWidth={2.5} />
                   </div>
                   <h3 className="text-xl font-bold mb-4 tracking-tight text-slate-900">{item.t}</h3>
                   <p className="text-slate-600 text-base leading-relaxed font-medium">{item.d}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* FOOTER & ADMIN LINK */}
      <footer className="py-20 px-6 bg-slate-900 text-slate-300 border-t border-slate-800 text-center">
         <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-center justify-center gap-3">
               <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-900/50">
                  <ShieldCheck size={20} />
               </div>
               <div className="text-left">
                 <div className="font-bold text-xl tracking-wide uppercase text-white leading-none mb-1">FloodCast</div>
                 <div className="text-[10px] font-semibold text-cyan-400 tracking-widest uppercase">FYP Project</div>
               </div>
            </div>
            
            <p className="text-slate-400 font-medium max-w-xl mx-auto leading-relaxed">
               A Final Year Project developed to enhance proactive disaster resilience in Pakistan through advanced geospatial analysis and predictive algorithmic modeling.
            </p>
            
            <div className="pt-8 flex flex-col items-center gap-6 border-t border-slate-800">
               <div className="flex items-center gap-6 mt-4">
                 <div className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">
                    © 2026 FloodCast FYP Initiative
                 </div>
                 
                 {/* Admin Login Link */}
                 <button 
                   onClick={onShowAdminLogin}
                   className="text-[11px] font-bold text-cyan-500 hover:text-cyan-400 uppercase tracking-widest border border-cyan-500/30 px-3 py-1.5 rounded bg-cyan-500/10 transition-colors flex items-center gap-2"
                 >
                   <Shield size={12} strokeWidth={2.5}/>
                   System Administrator Setup
                 </button>
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
}
