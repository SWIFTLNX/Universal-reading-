import React, { useState } from "react";
import { Sparkles, ArrowRight, User, Calendar, Award, RotateCcw, Plus, X } from "lucide-react";
import { type EventInput } from "../types.js";

interface NumerologyCalculatorProps {
  onCalculate: (name: string, date: string, event?: EventInput, enrichWithAI?: boolean) => void;
  isLoading: boolean;
}

const PRESETS = [
  {
    label: "Elon Musk",
    name: "Elon Musk",
    date: "1971-06-28",
    event: {
      title: "SpaceX Founding Day",
      type: "business",
      participants: ["Elon Musk", "SpaceX Founders"],
      date: "2002-05-06"
    }
  },
  {
    label: "Steve Jobs / Apple Inc.",
    name: "Stephen Gary Jobs",
    date: "1955-02-24",
    event: {
      title: "Apple Inc. IPO",
      type: "business",
      participants: ["Steve Jobs", "Steve Wozniak", "Apple Computer Inc."],
      date: "1980-12-12"
    }
  },
  {
    label: "World Cup Final 2026",
    name: "United States team",
    date: "2026-07-19",
    event: {
      title: "FIFA World Cup Final",
      type: "sports",
      participants: ["Argentina", "France", "Vibe of MetLife Stadium"],
      date: "2026-07-19"
    }
  }
];

export function NumerologyCalculator({ onCalculate, isLoading }: NumerologyCalculatorProps) {
  const [name, setName] = useState("Elon Musk");
  const [date, setDate] = useState("1971-06-28");
  const [enrichWithAI, setEnrichWithAI] = useState(true);

  // Event specific state
  const [hasEvent, setHasEvent] = useState(true);
  const [eventTitle, setEventTitle] = useState("SpaceX Founding Day");
  const [eventType, setEventType] = useState<"sports" | "business" | "personal" | "custom">("business");
  const [participantInput, setParticipantInput] = useState("");
  const [participants, setParticipants] = useState<string[]>(["Elon Musk", "SpaceX Founders"]);

  const handleAddParticipant = () => {
    if (participantInput.trim()) {
      setParticipants([...participants, participantInput.trim()]);
      setParticipantInput("");
    }
  };

  const handleRemoveParticipant = (index: number) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  const handlePresetSelect = (preset: typeof PRESETS[0]) => {
    setName(preset.name);
    setDate(preset.date);
    if (preset.event) {
      setHasEvent(true);
      setEventTitle(preset.event.title);
      setEventType(preset.event.type as any);
      setParticipants(preset.event.participants);
    } else {
      setHasEvent(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const eventData: EventInput | undefined = hasEvent
      ? {
          title: eventTitle || "Custom Live Event Alignment",
          type: eventType,
          participants: participants.length > 0 ? participants : [name],
          date: date
        }
      : undefined;

    onCalculate(name, date, eventData, enrichWithAI);
  };

  const resetForm = () => {
    setName("");
    setDate(new Date().toISOString().split("T")[0]);
    setHasEvent(false);
    setEventTitle("");
    setParticipants([]);
    setEnrichWithAI(false);
  };

  return (
    <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-[#0c0c0c] rounded-lg p-5 sm:p-6 shadow-2xl relative overflow-hidden">
      {/* Decorative ambient background element */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-mystic-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

      <div className="flex items-center justify-between mb-6 border-b border-[#222] pb-4">
        <h2 className="text-sm font-display font-medium uppercase tracking-widest text-mystic-500 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-mystic-500 animate-pulse" />
          Vibrational Setup
        </h2>
        <button
          onClick={resetForm}
          type="button"
          className="text-[#666] hover:text-mystic-300 transition-colors flex items-center gap-1.5 text-[10px] uppercase font-mono bg-mystic-950 px-2.5 py-1 rounded border border-[#222]"
        >
          <RotateCcw className="w-3 h-3" />
          Clear Fields
        </button>
      </div>

      {/* Preset Buttons */}
      <div className="mb-6">
        <label className="text-[10px] font-mono text-[#666] block mb-2.5 uppercase tracking-widest">
          Quick-Fill Cosmological Presets
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handlePresetSelect(p)}
              disabled={isLoading}
              className="text-[11px] font-sans text-mystic-200 bg-[#080808] hover:bg-[#121212] hover:text-mystic-400 px-3.5 py-1.5 rounded border border-[#222] hover:border-mystic-600/50 transition duration-150 disabled:opacity-50 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Target Name */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-[#aaa] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-mystic-500" />
              Name of Entity
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Stephen Gary Jobs, Google"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#050505] border border-[#222]/80 focus:border-mystic-500 focus:outline-none rounded px-4 py-2.5 text-white placeholder-[#444] text-sm transition font-mono"
              disabled={isLoading}
            />
            <p className="text-[10px] text-[#555] font-light">
              For individuals, use full birth name. For companies, use registered name.
            </p>
          </div>

          {/* Reference Date/Birthdate */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-[#aaa] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-mystic-500" />
              Date of Origin
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#050505] border border-[#222]/80 focus:border-mystic-500 focus:outline-none rounded px-4 py-2.5 text-white placeholder-[#444] text-sm transition font-mono"
              disabled={isLoading}
            />
            <p className="text-[10px] text-[#555] font-light">
              Calculates Day, Month, Year, and Week frequencies.
            </p>
          </div>
        </div>

        {/* AI toggler */}
        <div className="bg-[#080808] rounded p-4 border border-[#222]/60 flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h3 className="text-xs font-mono uppercase tracking-widest text-[#bbb] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-mystic-500" />
              GEMINI INTERPRETATION
            </h3>
            <p className="text-[11px] text-[#666] font-light">
              Synthesizes Life Charts using our deep learning cosmological translation layer.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={enrichWithAI}
              onChange={(e) => setEnrichWithAI(e.target.checked)}
              disabled={isLoading}
            />
            <div className="w-11 h-6 bg-[#222] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-mystic-500"></div>
          </label>
        </div>

        {/* Expandable Event Analyzer section */}
        <div className="border border-[#222] rounded overflow-hidden bg-[#0a0a0a]">
          <button
            type="button"
            onClick={() => setHasEvent(!hasEvent)}
            className="w-full px-4 py-3 bg-[#0d0d0d] hover:bg-[#111] flex items-center justify-between text-left text-xs uppercase font-mono tracking-widest text-mystic-200 border-b border-[#222] transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-mystic-500" />
              <span>Event Alignment Builder</span>
              <span className="text-[9px] bg-[#1a1a1a] text-mystic-400 uppercase px-2 py-0.5 rounded font-mono">
                {hasEvent ? "Active" : "Inactive"}
              </span>
            </div>
            <span className="text-[10px] text-[#555]">{hasEvent ? "Collapse" : "Setup Event"}</span>
          </button>

          {hasEvent && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Event Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#666]">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required={hasEvent}
                    placeholder="e.g. SpaceX Founding, Match against Madrid"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full bg-[#050505] border border-[#222] focus:border-mystic-500 focus:outline-none rounded px-3.5 py-2 text-white placeholder-[#333] text-sm transition font-mono"
                    disabled={isLoading}
                  />
                </div>

                {/* Event Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#666]">
                    Event Category
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as any)}
                    className="w-full bg-[#050505] border border-[#222] focus:border-mystic-500 focus:outline-none rounded px-3.5 py-2 text-white text-sm transition"
                    disabled={isLoading}
                  >
                    <option value="business">💼 Corporate / Deal / Venture</option>
                    <option value="sports">⚽ Sports Match / Physical Event</option>
                    <option value="personal">💍 Personal Milestone / Wedding</option>
                    <option value="custom">🔮 Spiritual / General Milestone</option>
                  </select>
                </div>
              </div>

              {/* Participants Tag Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest text-[#666] block">
                  Add Participants / Entities to Combine energies
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={participantInput}
                    onChange={(e) => setParticipantInput(e.target.value)}
                    placeholder="Name a player, company, partner or investor..."
                    className="w-full bg-[#050505] border border-[#222] focus:border-mystic-500 focus:outline-none rounded px-3.5 py-2 text-white text-sm placeholder-[#333] transition font-mono"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (participantInput.trim()) handleAddParticipant();
                      }
                    }}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={handleAddParticipant}
                    className="bg-[#111] text-mystic-200 border border-[#222] hover:bg-mystic-500 hover:text-mystic-950 px-4 rounded text-xs tracking-wider uppercase font-mono transition cursor-pointer"
                    disabled={isLoading}
                  >
                    <Plus className="w-3.5 h-3.5 inline mr-1" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Tags Readout */}
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {participants.length === 0 ? (
                    <span className="text-[10px] text-[#555] font-light italic">
                      No additional participants defined (will automatically merge entity name if empty)
                    </span>
                  ) : (
                    participants.map((p, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 bg-[#0d0d0d] border border-[#222] text-[#ccc] text-[11px] px-3 py-1 rounded-full font-mono text-white"
                      >
                        {p}
                        <button
                          type="button"
                          onClick={() => handleRemoveParticipant(idx)}
                          className="text-[#555] hover:text-red-400 hover:scale-110 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full cursor-pointer bg-mystic-500 hover:bg-mystic-400 text-[#050505] font-display font-medium py-3.5 px-6 rounded uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition duration-200 shadow-lg"
        >
          {isLoading ? (
            <div className="flex items-center gap-2.5">
              <svg
                className="animate-spin h-4 w-4 text-mystic-950"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>Decrypting Akashic Waves...</span>
            </div>
          ) : (
            <>
              <span>Align Celestial Frequencies</span>
              <ArrowRight className="w-4 h-4 text-mystic-950" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
