import { useState } from "react";
import { 
  Compass, 
  Calendar, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  Zap, 
  Layers, 
  BookOpen,
  ArrowRight
} from "lucide-react";
import { type NumerologyAnalysis, ENERGY_INTERPRETATIONS, type EnergyInterpretation } from "../types.js";

interface AnalysisDashboardProps {
  analysis: NumerologyAnalysis;
  originDate?: string;
}

export function AnalysisDashboard({ analysis, originDate }: AnalysisDashboardProps) {
  const [selectedChartNum, setSelectedChartNum] = useState<number>(analysis.lifeChart.lifePath);
  const [selectedChartLabel, setSelectedChartLabel] = useState<string>("Life Path Number");
  const [selectedChartDef, setSelectedChartDef] = useState<string>(
    "Calculated from your full calendar date. Defines your primary life trajectory, core talents, and ultimate destination."
  );

  const formattedOriginDate = originDate 
    ? new Date(originDate + "T12:00:00").toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : "N/A";

  const getInterpretation = (num: number): EnergyInterpretation => {
    return ENERGY_INTERPRETATIONS[num] || {
      number: num,
      keyword: "Custom Vibe",
      archetype: "Unknown Entity",
      description: "A customized combined resonance of cosmic waves.",
      pros: ["Adaptable frequency", "Creative resonance"],
      cons: ["Uncertain baseline"]
    };
  };

  const currentChartItem = getInterpretation(selectedChartNum);

  // Active items for Core Five Life Chart
  const chartKeys = [
    { 
      key: "lifePath", 
      label: "Life Path", 
      value: analysis.lifeChart.lifePath, 
      meaning: analysis.lifeChart.lifePathMeaning,
      def: "Calculated from your birthdate. Defines your lifetime journey, primary lessons, and destiny vehicle." 
    },
    { 
      key: "destiny", 
      label: "Destiny", 
      value: analysis.lifeChart.destiny, 
      meaning: analysis.lifeChart.destinyMeaning,
      def: "Calculated from your full name letters. Outlines your natural talents, characteristics, and life goals." 
    },
    { 
      key: "soulUrge", 
      label: "Soul Urge", 
      value: analysis.lifeChart.soulUrge, 
      meaning: analysis.lifeChart.soulUrgeMeaning,
      def: "Calculated from the vowels in your name. Reveals your heart's secret desires, true motives, and inner drive." 
    },
    { 
      key: "personality", 
      label: "Personality", 
      value: analysis.lifeChart.personality, 
      meaning: analysis.lifeChart.personalityMeaning,
      def: "Calculated from the consonants in your name. Represents your outer persona, outer impression, and behavior traits." 
    },
    { 
      key: "maturity", 
      label: "Maturity", 
      value: analysis.lifeChart.maturity, 
      meaning: analysis.lifeChart.maturityMeaning,
      def: "Calculated from Life Path + Destiny. Highlights your ultimate harvest, potential, and wisdom after midlife." 
    }
  ];

  // Logic to calculate vibrational match score (for event alignment)
  const calculateMatchScore = (): number => {
    if (!analysis.event) return 50;
    // Simple algorithmic variance calculation to make a smart score
    const targetEnergy = analysis.name.energy;
    const eventEnergy = analysis.event.totalEnergy;
    const dateEnergy = analysis.date.dayEnergy;
    
    // Variance differences
    const diff1 = Math.abs(targetEnergy - eventEnergy);
    const diff2 = Math.abs(dateEnergy - eventEnergy);
    const totalDiff = diff1 + diff2;
    // Score out of 100
    const score = Math.max(40, 100 - (totalDiff * 6.5));
    return Math.round(score);
  };

  const matchScore = calculateMatchScore();
  const getMatchVibe = (score: number) => {
    if (score >= 85) return { text: "Resonant Harmony", color: "text-green-400 border-green-700/50 bg-green-950/20" };
    if (score >= 65) return { text: "Moderate Alignment", color: "text-blue-400 border-blue-700/50 bg-blue-950/20" };
    return { text: "Frictional Flux / Catalyst", color: "text-orange-400 border-orange-750 bg-orange-950/25" };
  };
  const matchVibe = getMatchVibe(matchScore);

  return (
    <div className="space-y-6">
      
      {/* 1. Core Profile Header */}
      <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-lg p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-mystic-500/5 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5 animate-fade-in">
            <span className="text-[10px] font-mono tracking-[0.2em] text-mystic-500 uppercase bg-[#0d0d0d] px-3 py-1.5 rounded border border-[#222]">
              Personal Signification
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-medium text-white tracking-wide mt-2">
              {analysis.name.value}
            </h2>
            <p className="text-xs text-[#888] font-light">
              Reference Blueprint calculated for origin date: <strong className="text-mystic-300 font-mono font-normal">{formattedOriginDate}</strong>
            </p>
          </div>

          <div className="flex items-center gap-5 bg-[#050505] px-6 py-5 rounded border border-[#1a1a1a] shadow-inner">
            <div className="text-center">
              <span className="text-[9px] font-mono tracking-widest text-[#666] block uppercase mb-1">
                Name Energy
              </span>
              <span className="font-display text-5xl font-light text-mystic-500">
                {analysis.name.energy}
              </span>
            </div>
            <div className="h-10 w-[1px] bg-[#222]" />
            <div className="max-w-[180px]">
              <span className="text-[10px] font-mono text-[#666] uppercase block tracking-widest font-bold mb-1">
                RESONANT VECTOR
              </span>
              <p className="text-xs text-mystic-200 font-light leading-snug">
                {analysis.name.meaning}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Pythagorean Life Chart (The Core Five) - INTERACTIVE PANEL */}
      <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-lg p-5 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-4 border-b border-[#222] pb-3">
          <Layers className="w-4 h-4 text-mystic-500" />
          <h3 className="text-sm font-mono uppercase tracking-widest text-[#aaa]">The Core Five Life Chart</h3>
        </div>
        
        <p className="text-[11px] text-[#666] mb-6 font-light uppercase tracking-wider">
          Pythagorean calculation mapping of core facets. Click any attribute card in the dashboard below to decrypt its profound archetype structure.
        </p>

        {/* The Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5 mb-6">
          {chartKeys.map((item) => {
            const isSelected = selectedChartNum === item.value && selectedChartLabel.startsWith(item.label);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSelectedChartNum(item.value);
                  setSelectedChartLabel(`${item.label} Number`);
                  setSelectedChartDef(item.def);
                }}
                className={`text-left p-4 rounded border transition-all cursor-pointer relative ${
                  isSelected 
                    ? "bg-[#050505] border-mystic-500 shadow-md ring-1 ring-mystic-500/20" 
                    : "bg-[#050505]/40 border-[#1c1c1c] hover:border-[#333]"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#666]">
                    {item.label}
                  </span>
                  {isSelected && <span className="w-1.5 h-1.5 bg-mystic-500 rounded-full animate-pulse" />}
                </div>
                <div className="font-display text-4xl font-light text-white mb-2">{item.value}</div>
                <p className="text-[10px] text-[#888] font-mono leading-snug line-clamp-1">
                  {item.meaning}
                </p>
              </button>
            );
          })}
        </div>

        {/* Decrypted Interpretation detail card */}
        <div className="bg-[#050505] rounded p-5 border border-[#1c1c1c] relative">
          <div className="absolute right-4 top-4 opacity-5 pointer-events-none">
            <span className="font-display font-bold text-9xl">{currentChartItem.number}</span>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1c1c1c]">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-mystic-500 font-bold block uppercase">
                  {selectedChartLabel}
                </span>
                <h4 className="font-display text-2xl font-light text-white mt-1 uppercase tracking-wider">
                  Archetype: <span className="text-mystic-300">{currentChartItem.archetype}</span>
                </h4>
              </div>
              <div className="self-start sm:self-center px-3.5 py-1 bg-[#111] border border-[#222] rounded text-xs text-mystic-200 font-mono">
                Number &bull; <strong className="text-mystic-500 font-bold">{currentChartItem.number}</strong>
              </div>
            </div>

            <p className="text-xs text-mystic-300 leading-relaxed italic border-l border-mystic-500/55 pl-3 py-1 font-serif">
              &ldquo;{selectedChartDef}&rdquo;
            </p>

            <div className="space-y-2">
              <h5 className="text-[10px] font-mono uppercase text-[#666] tracking-widest">Concept Summary</h5>
              <p className="text-xs text-[#aaa] font-light leading-relaxed">
                {currentChartItem.description}
              </p>
            </div>

            {/* Pros and Cons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
              <div className="bg-[#080d0a]/60 border border-emerald-950/80 rounded p-4">
                <h6 className="text-[10px] font-mono font-bold text-emerald-500 uppercase tracking-widest mb-3.5 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  Pros & Favorable Resonances
                </h6>
                <ul className="space-y-2">
                  {currentChartItem.pros.map((pro, i) => (
                    <li key={i} className="text-xs text-[#9eb5a8] flex items-start gap-1.5 leading-relaxed font-light">
                      <span className="text-emerald-500 font-bold">&#8226;</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#0e0809]/60 border border-red-950/80 rounded p-4">
                <h6 className="text-[10px] font-mono font-bold text-red-500 uppercase tracking-widest mb-3.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                  Cons & Volatile Shadows
                </h6>
                <ul className="space-y-2">
                  {currentChartItem.cons.map((con, i) => (
                    <li key={i} className="text-xs text-[#c5a6a9] flex items-start gap-1.5 leading-relaxed font-light">
                      <span className="text-red-500 font-bold">&#8226;</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Temporal Energies Block (Dates & Calendar) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Date Energies Wheel column */}
        <div className="md:col-span-2 bg-[#0c0c0c] border border-[#1a1a1a] rounded-lg p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-[#222] pb-3">
              <Calendar className="w-4 h-4 text-mystic-500" />
              <h3 className="text-sm font-mono uppercase tracking-widest text-[#aaa]">Temporal Origins</h3>
            </div>
            
            <p className="text-[11px] text-[#666] mb-5 font-light uppercase tracking-wider">
              Calendar energies active on origin timeline. Each segment represents dynamic wave frequencies.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {/* Day */}
              <div className="bg-[#050505] p-4 rounded border border-[#1c1c1c] hover:border-[#333] transition">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#666]">Day Sum</span>
                <div className="text-3xl font-display font-light text-white my-1">{analysis.date.dayEnergy}</div>
                <div className="text-[11px] text-mystic-300 font-light line-clamp-2">{analysis.date.dayMeaning}</div>
              </div>

              {/* Month */}
              <div className="bg-[#050505] p-4 rounded border border-[#1c1c1c] hover:border-[#333] transition">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#666]">Month</span>
                <div className="text-3xl font-display font-light text-white my-1">{analysis.date.monthEnergy}</div>
                <div className="text-[11px] text-mystic-300 font-light line-clamp-2">{analysis.date.monthMeaning}</div>
              </div>

              {/* Year */}
              <div className="bg-[#050505] p-4 rounded border border-[#1c1c1c] hover:border-[#333] transition">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#666]">Year Sum</span>
                <div className="text-3xl font-display font-light text-white my-1">{analysis.date.yearEnergy}</div>
                <div className="text-[11px] text-mystic-300 font-light line-clamp-2">{analysis.date.yearMeaning}</div>
              </div>

              {/* Week Number */}
              <div className="bg-[#050505] p-4 rounded border border-[#1c1c1c] hover:border-[#333] transition">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#666]">Week No.</span>
                <div className="text-3xl font-display font-light text-white my-1">{analysis.date.weekEnergy}</div>
                <div className="text-[11px] text-mystic-300 font-light line-clamp-2">{analysis.date.weekMeaning}</div>
              </div>
            </div>
          </div>

          <div className="bg-[#050505] p-3.5 border border-[#1c1c1c] rounded mt-4 flex items-center gap-2 text-xs text-[#888] font-light">
            <Zap className="w-3.5 h-3.5 text-mystic-500 shrink-0" />
            <span>This origin date aggregates into number <strong className="text-mystic-300 font-mono">{analysis.date.dayEnergy}</strong>, signaling <strong className="text-[#bbb] font-normal">&ldquo;{analysis.date.dayMeaning}&rdquo;</strong>.</span>
          </div>
        </div>

        {/* 4. Event Analyzer Widget */}
        {analysis.event && (
          <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-lg p-5 sm:p-6 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#222] pb-3">
                <Compass className="w-4 h-4 text-mystic-500" />
                <h3 className="text-sm font-mono uppercase tracking-widest text-[#aaa]">Event Alignment</h3>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#666]">
                  Target Event
                </span>
                <h4 className="text-base text-white font-medium line-clamp-1">
                  {analysis.event.title}
                </h4>
                <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#111] border border-[#222] text-mystic-300 font-medium capitalize">
                    {analysis.event.type}
                  </span>
                  <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${matchVibe.color}`}>
                    {matchVibe.text}
                  </span>
                </div>
              </div>

              {/* Match Dial */}
              <div className="flex items-center gap-4 bg-[#050505] p-3 rounded border border-[#1c1c1c]">
                <div className="relative w-14 h-14 flex items-center justify-center bg-[#0d0d0d] rounded-full border border-[#222] font-mono text-sm font-bold text-mystic-500 shrink-0">
                  {matchScore}%
                  <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                    <circle
                      cx="28"
                      cy="28"
                      r="25"
                      fill="none"
                      stroke="#111"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r="25"
                      fill="none"
                      stroke="#c5a059"
                      strokeWidth="2.5"
                      strokeDasharray={`${2 * Math.PI * 25}`}
                      strokeDashoffset={`${2 * Math.PI * 25 * (1 - matchScore / 100)}`}
                    />
                  </svg>
                </div>
                <div>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#666] block font-bold">
                    Alignment Rate
                  </span>
                  <p className="text-[11px] text-[#888] font-light leading-tight">
                    Synergy match rate calculated between entity and event frequencies.
                  </p>
                </div>
              </div>

              {/* Event Energy Number */}
              <div className="space-y-1 bg-[#050505] p-3.5 rounded border border-[#1c1c1c]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#666]">Combined Energy</span>
                  <span className="text-2xl font-light font-display text-mystic-500">{analysis.event.totalEnergy}</span>
                </div>
                <p className="text-xs text-[#aaa] font-light pt-1.5">
                  {analysis.event.meaning}
                </p>
              </div>
            </div>

            <div className="text-[10px] font-mono uppercase tracking-widest text-[#555] leading-snug pt-3.5 border-t border-[#1a1a1a] mt-3">
              Core entities: {analysis.event.participants.join(", ")}
            </div>
          </div>
        )}
      </div>

      {/* 5. AI Scroll/Gemini Section */}
      {analysis.aiInsights && (
        <div className="bg-[#0a0a0a] border border-[#1c1c1c] rounded-lg p-5 sm:p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-mystic-500/2 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
          
          <div className="flex items-center justify-between gap-4 border-b border-[#222] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-mystic-500 animate-pulse" />
              <h3 className="text-sm font-mono uppercase tracking-widest text-[#aaa]">
                AI Unified Synthesis
              </h3>
            </div>
            <span className="text-[9px] font-mono bg-mystic-950 text-mystic-500 border border-mystic-500/20 uppercase px-2.5 py-1 rounded">
              Large Language Synthesis
            </span>
          </div>

          <div className="text-xs text-[#aaa] leading-relaxed max-w-none space-y-4 font-light">
            {analysis.aiInsights.split("\n\n").map((para, i) => {
              if (para.trim().startsWith("**")) {
                const headerMatch = para.match(/^\*\*(.*?)\*\*:\s*(.*)/s);
                if (headerMatch) {
                  return (
                    <div key={i} className="space-y-1">
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <ArrowRight className="w-3 h-3 text-mystic-500" />
                        {headerMatch[1]}
                      </h4>
                      <p className="text-xs text-[#999] leading-relaxed font-light pl-5">
                        {headerMatch[2]}
                      </p>
                    </div>
                  );
                }
              }
              const lines = para.split("\n");
              if (lines[0].startsWith("**") && lines[0].endsWith("**")) {
                const header = lines[0].replace(/\*\*/g, "");
                const bodyStr = lines.slice(1).join("\n");
                return (
                  <div key={i} className="space-y-1">
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <ArrowRight className="w-3 h-3 text-mystic-500" />
                      {header}
                    </h4>
                    <p className="text-xs text-[#999] leading-relaxed font-light pl-5">
                      {bodyStr}
                    </p>
                  </div>
                );
              }
              return (
                <p key={i} className="text-xs font-light text-[#999] leading-relaxed pl-5">
                  {para}
                </p>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
