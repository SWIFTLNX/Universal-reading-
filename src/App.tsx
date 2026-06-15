import { useState, useEffect } from "react";
import { Header } from "./components/Header.jsx";
import { NumerologyCalculator } from "./components/NumerologyCalculator.jsx";
import { AnalysisDashboard } from "./components/AnalysisDashboard.jsx";
import { ApiPlayground } from "./components/ApiPlayground.jsx";
import { GoogleDriveSync } from "./components/GoogleDriveSync.jsx";
import { analyzeNumerology } from "./lib/numerology.js";
import { type NumerologyAnalysis, type EventInput } from "./types.js";
import { Compass, Sparkles, Terminal, AlertCircle, LayoutDashboard, Info, CheckCircle, ExternalLink, Cloud } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "api" | "storage">("dashboard");
  const [name, setName] = useState("Elon Musk");
  const [date, setDate] = useState("1971-06-28");
  const [event, setEvent] = useState<EventInput | undefined>({
    title: "SpaceX Founding Day",
    type: "business",
    participants: ["Elon Musk", "SpaceX Founders"],
    date: "2002-05-06"
  });
  const [enrichWithAI, setEnrichWithAI] = useState(true);

  const [analysis, setAnalysis] = useState<NumerologyAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isClientFallback, setIsClientFallback] = useState(false);

  const fetchAnalysis = async (
    targetName: string,
    targetDate: string,
    targetEvent?: EventInput,
    aiFlag: boolean = true
  ) => {
    setIsLoading(true);
    setError(null);
    setIsClientFallback(false);

    try {
      // Attempt fullstack API trigger
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: targetName,
          date: targetDate,
          event: targetEvent,
          enrichWithAI: aiFlag,
        }),
      });

      if (!response.ok) {
        throw new Error(`API returned status code: ${response.status}`);
      }

      const data = (await response.json()) as NumerologyAnalysis;
      setAnalysis(data);
    } catch (err: any) {
      console.warn("Express backend analysis failed, falling back to local deterministic mapping:", err);
      
      // Standalone client fallback in case server has not completed boot or cold startup is slow
      const fallbackData = analyzeNumerology(targetName, targetDate, targetEvent);
      if (aiFlag) {
        fallbackData.aiInsights = "Local fallback calculation active. Configure a GEMINI_API_KEY in the Secrets menu and verify that your dashboard dev server has finished booting to compile deep AI Insights.";
      }
      setAnalysis(fallbackData);
      setIsClientFallback(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Perform initial trigger for "Elon Musk" preset on load
  useEffect(() => {
    fetchAnalysis(name, date, event, enrichWithAI);
  }, []);

  const handleCalculate = (
    newName: string,
    newDate: string,
    newEvent?: EventInput,
    aiChoice?: boolean
  ) => {
    setName(newName);
    setDate(newDate);
    setEvent(newEvent);
    const chosenAi = aiChoice !== undefined ? aiChoice : enrichWithAI;
    setEnrichWithAI(chosenAi);

    fetchAnalysis(newName, newDate, newEvent, chosenAi);
  };

  const handleLoadPreset = (presetName: string, presetDate: string) => {
    setName(presetName);
    setDate(presetDate);
    setEvent(undefined); // Reset active event on manual download
    fetchAnalysis(presetName, presetDate, undefined, enrichWithAI);
    setActiveTab("dashboard"); // Go back to dashboard to view the calculated result instantly!
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#05040a] text-mystic-50">
      <Header />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:py-8 space-y-6">
        {/* Intro Billboard section */}
        <section className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-mystic-950/40 p-5 rounded-2xl border border-mystic-900 shadow-inner">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-display font-medium text-white flex items-center gap-1.5 leading-tight">
              🔮 Universal Numerology Platform
            </h2>
            <p className="text-xs sm:text-sm text-mystic-300 max-w-3xl font-light">
              Decrypt Pythagorean mappings of individual names, enterprise records, date patterns and events. Connect to our web API to map numerical properties dynamically into outward applications.
            </p>
          </div>
          
          <div className="flex bg-mystic-950 p-1 rounded-lg border border-mystic-800 shrink-0 self-stretch sm:self-auto gap-1 overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded text-xs font-mono uppercase tracking-widest transition pointer-events-auto cursor-pointer whitespace-nowrap ${
                activeTab === "dashboard"
                  ? "bg-mystic-500 text-mystic-950 font-bold shadow"
                  : "text-[#666] hover:text-mystic-200 hover:bg-mystic-900/50"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab("api")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded text-xs font-mono uppercase tracking-widest transition pointer-events-auto cursor-pointer whitespace-nowrap ${
                activeTab === "api"
                  ? "bg-mystic-500 text-mystic-950 font-bold shadow"
                  : "text-[#666] hover:text-mystic-200 hover:bg-mystic-900/50"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>API Sandbox</span>
            </button>
            <button
              onClick={() => setActiveTab("storage")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded text-xs font-mono uppercase tracking-widest transition pointer-events-auto cursor-pointer whitespace-nowrap ${
                activeTab === "storage"
                  ? "bg-mystic-500 text-mystic-950 font-bold shadow"
                  : "text-[#666] hover:text-mystic-200 hover:bg-mystic-900/50"
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Google Drive</span>
            </button>
          </div>
        </section>

        {/* Warning Callout for server-side delay or fallback state */}
        {isClientFallback && (
          <div className="bg-yellow-950/15 border border-yellow-800/40 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <h4 className="font-semibold text-yellow-300">Client-Side Autonomy Active</h4>
              <p className="text-yellow-200 font-light">
                The Express fullstack API endpoint had-not completed booting or experienced latency. The application is seamlessly utilizing client-side deterministic algorithms so computations remain 100% accurate, though server-side Gemini generation is currently awaiting container sync.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left panel: Form setups */}
          <div className="lg:col-span-5 space-y-6">
            <NumerologyCalculator onCalculate={handleCalculate} isLoading={isLoading} />
            
            {/* Pros/Cons quick manual view card */}
            <div className="bg-mystic-900/30 border border-mystic-900 rounded-2xl p-4 sm:p-5 space-y-3.5">
              <h3 className="text-sm font-display font-medium text-white flex items-center gap-1.5">
                <Info className="w-4 h-4 text-mystic-400" />
                Platform Scope & Limits
              </h3>
              <div className="space-y-3 font-light text-xs text-mystic-300 leading-relaxed">
                <div className="flex gap-2">
                  <span className="text-emerald-400 font-bold">&#10003;</span>
                  <span><strong>Universal Mapping</strong>: Highly accurate mathematical sums for any person, entity, or historical timeline.</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-emerald-400 font-bold">&#10003;</span>
                  <span><strong>Event Modeling</strong>: Integrates relative participant vectors and date constants directly.</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-orange-400 font-bold">&#9888;</span>
                  <span><strong>Symbolic Guidance</strong>: Numerology provides qualitative symbolic structures, not scientific statistical predictions.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Output dashboards or APIs */}
          <div className="lg:col-span-7">
            {isLoading && !analysis ? (
              <div className="bg-mystic-900 border border-mystic-800 rounded-2xl p-12 text-center space-y-4">
                <div className="w-10 h-10 border-4 border-mystic-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm text-mystic-300 font-mono">Decrypting Celestial Records...</p>
              </div>
            ) : activeTab === "dashboard" ? (
              analysis ? (
                <AnalysisDashboard analysis={analysis} />
              ) : (
                <div className="bg-mystic-900 border border-mystic-800 rounded-2xl p-12 text-center text-sm text-mystic-300">
                  Trigger calculate to compile records.
                </div>
              )
            ) : activeTab === "storage" ? (
              <GoogleDriveSync currentAnalysis={analysis} onLoadPreset={handleLoadPreset} />
            ) : (
              <ApiPlayground currentAnalysis={analysis} name={name} date={date} />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-mystic-900 bg-mystic-950/40 py-6 px-4 text-center text-xs text-mystic-400 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Universal Numerology Analysis Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a 
              href={`/analyze?name=Elon Musk&date=1971-06-28`}
              target="_blank" 
              rel="noreferrer" 
              className="hover:text-white transition flex items-center gap-1"
            >
              <span>Test Raw API Endpoint</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
