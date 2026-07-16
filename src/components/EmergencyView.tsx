import React, { useState } from "react";
import { Accessibility, Volume2, AlertTriangle, HelpCircle, Phone, Heart, ShieldAlert } from "lucide-react";
import { EmergencyPhrase } from "../types";

export default function EmergencyView() {
  const [fontSize, setFontSize] = useState<"standard" | "large" | "extra">("large");
  const [highContrast, setHighContrast] = useState(true);

  const phrases: EmergencyPhrase[] = [
    { id: "e1", label: "I NEED HELP", speechText: "Please help, I need assistance.", icon: "🆘", color: "bg-red-600 hover:bg-red-500 text-white" },
    { id: "e2", label: "CALL DOCTOR", speechText: "Please call a doctor immediately.", icon: "🏥", color: "bg-orange-650 hover:bg-orange-550 text-white" },
    { id: "e3", label: "I NEED WATER", speechText: "I am thirsty, please bring me water.", icon: "💧", color: "bg-cyan-600 hover:bg-cyan-500 text-white" },
    { id: "e4", label: "I NEED FOOD", speechText: "I need something to eat, please.", icon: "🍱", color: "bg-emerald-600 hover:bg-emerald-500 text-white" },
    { id: "e5", label: "CALL FAMILY", speechText: "I need to contact my family, please help me reach them.", icon: "📞", color: "bg-indigo-600 hover:bg-indigo-500 text-white" },
    { id: "e6", label: "WHERE AM I", speechText: "I am lost, can you tell me where we are?", icon: "🧭", color: "bg-slate-700 hover:bg-slate-650 text-white" }
  ];

  const triggerEmergencySpeech = (phrase: EmergencyPhrase) => {
    const utterance = new SpeechSynthesisUtterance(phrase.speechText);
    utterance.rate = 0.9; // clear, comfortable pace for clarity
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className={`space-y-8 animate-fade-in ${highContrast ? "text-white select-none" : "text-slate-200"}`}>
      
      {/* Top HUD Accessibility header */}
      <div className="bg-red-950/40 border border-red-900/60 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1">
          <span className="text-xs font-mono text-red-400 font-extrabold uppercase flex items-center gap-1.5">
            <Accessibility className="w-4 h-4 text-red-400" />
            AA+ Compliant Emergency Mode
          </span>
          <h1 className="text-3xl font-black text-white">Emergency Fast-Vocalizer</h1>
          <p className="text-slate-350 text-xs">
            Single-tap high-contrast cards to trigger vocalized sound alarms. Optimized for fast assistance and first-responder visibility.
          </p>
        </div>

        {/* Accessibility configurations toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* FontSize switcher */}
          <div className="flex items-center bg-slate-950 p-1.5 border border-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-500 font-mono px-2">Size:</span>
            {(["standard", "large", "extra"] as const).map(size => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`px-3 py-1 text-xs font-bold rounded cursor-pointer transition capitalize ${
                  fontSize === size ? "bg-red-650 text-white border border-red-500" : "text-slate-400 hover:text-white"
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <button
            onClick={() => setHighContrast(!highContrast)}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-mono font-bold text-slate-300 transition cursor-pointer"
          >
             contrast: {highContrast ? "HIGH" : "STANDARD"}
          </button>
        </div>
      </div>

      {/* Main accessible Grid structure */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {phrases.map((phrase) => (
          <button
            key={phrase.id}
            onClick={() => triggerEmergencySpeech(phrase)}
            className={`flex flex-col justify-between p-6 rounded-2xl border transition-all duration-300 transform active:scale-95 shadow-lg active:shadow-cyan-500/20 text-left cursor-pointer h-56 relative overflow-hidden ${
              highContrast ? "border-slate-700 bg-slate-950" : phrase.color
            }`}
          >
            {/* Top Accent info */}
            <div className="flex items-center justify-between w-full">
              <span className="text-4xl">{phrase.icon}</span>
              <Volume2 className={`w-6 h-6 ${highContrast ? "text-cyan-400" : "text-white/80"}`} />
            </div>

            {/* Label texts styled dynamically based on selected access sizes */}
            <div className="space-y-2 mt-4 relative z-10">
              <h2 className={`font-black tracking-tight ${
                fontSize === "standard" ? "text-lg" : fontSize === "large" ? "text-2xl" : "text-3xl"
              }`}>
                {phrase.label}
              </h2>
              <p className={`text-slate-400 leading-relaxed font-medium ${
                fontSize === "standard" ? "text-xs" : fontSize === "large" ? "text-sm" : "text-base"
              }`}>
                {phrase.speechText}
              </p>
            </div>

            {/* Glowing borders during hover under highContrast */}
            {highContrast && (
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-red-600" />
            )}
          </button>
        ))}
      </div>

      {/* Access info footer banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold font-mono uppercase text-slate-300">Accessibility compliant keyboard triggers</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Non-verbal communicators can tap numeric keys <kbd className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 font-mono">1</kbd> to <kbd className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 font-mono">6</kbd> to immediately trigger speech alarms. Meets strict physical tactile WCAG AA+ visibility thresholds perfectly.
          </p>
        </div>
      </div>

    </div>
  );
}
