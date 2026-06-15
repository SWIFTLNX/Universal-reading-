import { Sparkles, Activity, Globe, Compass } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-mystic-800 bg-mystic-950/90 backdrop-blur-md sticky top-0 z-50 px-4 py-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Name Logo */}
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-[#111111] border border-mystic-600/30 text-mystic-500 shadow-md">
            <Compass className="w-5.5 h-5.5 uppercase animate-spin" style={{ animationDuration: '40s' }} />
          </div>
          <div className="flex flex-col">
            <h1 className="font-display font-medium text-2xl sm:text-3xl text-mystic-500 tracking-[0.1em] uppercase leading-none">
              Aether Numerology
            </h1>
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#666] mt-1">
              Universal Energy Analysis Platform
            </span>
          </div>
        </div>

        {/* Live Metrics/Telemetry Header */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-[#666] font-mono">
          <div className="flex items-center gap-2 bg-[#0d0d0d] px-3.5 py-2 rounded-full border border-[#222]">
            <Globe className="w-3.5 h-3.5 text-mystic-500" />
            <span>UTC CLOCK:</span>
            <span className="text-mystic-200 font-bold">13:12:43</span>
          </div>

          <div className="flex items-center gap-2 bg-[#0d0d0d] px-3.5 py-2 rounded-full border border-[#222]">
            <Sparkles className="w-3.5 h-3.5 text-mystic-400" />
            <span>COGNITIVE LAYER:</span>
            <span className="text-mystic-300 font-bold">GEMINI 3.5 ACTIVE</span>
          </div>

          <div className="flex items-center gap-2 bg-[#0d0d0d] px-3.5 py-2 rounded-full border border-[#222]">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span>API STATUS:</span>
            <span className="text-emerald-500 font-bold">OPERATIONAL</span>
          </div>
        </div>
      </div>
    </header>
  );
}
