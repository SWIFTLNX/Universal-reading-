import { useState } from "react";
import { Terminal, Copy, CheckCircle, Code, Globe, HelpCircle } from "lucide-react";
import { type NumerologyAnalysis } from "../types.js";

interface ApiPlaygroundProps {
  currentAnalysis: NumerologyAnalysis | null;
  name: string;
  date: string;
}

export function ApiPlayground({ currentAnalysis, name, date }: ApiPlaygroundProps) {
  const [copied, setCopied] = useState(false);

  const getFullOriginUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "https://universal-numerology.example.com";
  };

  const origin = getFullOriginUrl();
  const getQueryStr = () => {
    const encodedName = encodeURIComponent(name || "Elon Musk");
    const encodedDate = encodeURIComponent(date || "1971-06-28");
    return `/analyze?name=${encodedName}&date=${encodedDate}`;
  };

  const fullApiUrl = `${origin}${getQueryStr()}`;

  const curlCommand = `curl -X GET "${fullApiUrl}"`;

  const handleCopy = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-lg p-5 sm:p-6 shadow-xl space-y-6">
      <div className="flex items-center gap-2 border-b border-[#222] pb-3">
        <Terminal className="w-4 h-4 text-mystic-500" />
        <h3 className="text-sm font-mono uppercase tracking-widest text-[#aaa]">Developer API Sandbox</h3>
      </div>

      <p className="text-xs text-[#888] font-light leading-relaxed">
        Expose live numerology decryptions to outer services, mobile apps, or corporate trackers. The backend endpoints parse coordinates, sum digits case-insensitively, and compute core ratios.
      </p>

      {/* Endpoint summary table */}
      <div className="space-y-3 bg-[#050505] p-4 rounded border border-[#1c1c1c]">
        <div className="flex items-center gap-2 border-b border-[#1c1c1c] pb-2">
          <Globe className="w-3.5 h-3.5 text-emerald-500" />
          <h4 className="text-[10px] font-mono font-bold text-emerald-500 uppercase tracking-widest">
            ACTIVE ENDPOINT DEFINITION
          </h4>
        </div>

        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 border-b border-[#1c1c1c]/50 pb-2">
            <span className="text-[11px] text-[#666] font-mono uppercase tracking-wider">Method:</span>
            <span className="text-[10px] font-bold font-mono text-emerald-400 uppercase bg-emerald-950/20 px-2.5 py-0.5 rounded border border-emerald-900/30">
              GET
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 border-b border-[#1c1c1c]/50 pb-2">
            <span className="text-[11px] text-[#666] font-mono uppercase tracking-wider">Router Path:</span>
            <span className="text-xs font-semibold font-mono text-mystic-300 bg-[#111] px-2.5 py-0.5 rounded">
              /analyze
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5">
            <span className="text-[11px] text-[#666] font-mono uppercase tracking-wider">Parameters:</span>
            <span className="text-xs text-mystic-200 text-right">
              <code>name</code> (string) &bull; <code>date</code> (YYYY-MM-DD)
            </span>
          </div>
        </div>
      </div>

      {/* Live cURL tool */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-mono uppercase tracking-widest text-[#666] block">
          Live cURL Command Example
        </label>
        <div className="relative">
          <pre className="overflow-x-auto bg-[#050505] border border-[#1c1c1c] rounded p-4 text-[11px] font-mono text-mystic-200 leading-relaxed pr-12 scrollbar-thin">
            {curlCommand}
          </pre>
          <button
            onClick={handleCopy}
            className="absolute right-3 top-3 p-2 bg-[#121212] hover:bg-[#1a1a1a] text-[#666] hover:text-mystic-300 rounded border border-[#222] transition cursor-pointer"
            title="Copy cURL Command"
          >
            {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Live Response Payload JSON Viewer */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-mono uppercase tracking-widest text-[#666] block">
            JSON Response Format
          </label>
          <span className="text-[9px] font-mono text-[#555] uppercase tracking-wider font-light">
            {currentAnalysis ? "Displaying current calculation" : "Displaying default prototype payload"}
          </span>
        </div>

        <div className="bg-[#050505] border border-[#1c1c1c] rounded p-4 overflow-hidden">
          <div className="flex items-center gap-1.5 border-b border-[#1c1c1c] pb-2.5 mb-2.5">
            <Code className="w-3.5 h-3.5 text-[#555]" />
            <span className="text-[11px] font-mono text-[#666]">application/json</span>
          </div>

          <pre className="text-[11px] font-mono text-mystic-300 hover:text-white leading-relaxed overflow-y-auto max-h-72 scrollbar-thin select-all">
            {JSON.stringify(
              currentAnalysis || {
                name: {
                  value: "Stephen Gary Jobs",
                  energy: 2,
                  meaning: "Duality, balance, sensitivity"
                },
                date: {
                  dayEnergy: 7,
                  monthEnergy: 6,
                  yearEnergy: 9,
                  weekEnergy: 8,
                  dayMeaning: "Tactical, analytical, patient",
                  monthMeaning: "Responsibility, stability, harmony",
                  yearMeaning: "Chaos, courage, dramatic outcomes",
                  weekMeaning: "Power, intensity, decisive moments"
                },
                lifeChart: {
                  lifePath: 7,
                  destiny: 2,
                  soulUrge: 5,
                  personality: 6,
                  maturity: 9
                },
                event: {
                  totalEnergy: 8,
                  meaning: "Power, intensity, decisive moments"
                }
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>

      <div className="bg-[#050505] p-3 border border-[#1c1c1c] rounded flex items-start gap-2.5 text-xs text-[#888] font-light leading-relaxed">
        <HelpCircle className="w-4 h-4 text-mystic-500 shrink-0 mt-0.5" />
        <div>
          Any external service of your choice can command this endpoint directly! Returns the single-digit reduced energy mappings, life chart coordinates (Life Path, Destiny, Soul Urge, etc.), and matches custom event parameters dynamically.
        </div>
      </div>
    </div>
  );
}
