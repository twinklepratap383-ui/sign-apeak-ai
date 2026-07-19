import React, { useState, useEffect } from "react";
import { Settings, Volume2, ShieldCheck, Camera, Bell, Check, Sparkles } from "lucide-react";
import { VoiceOption } from "../types";
import { getSpeechSettings, setSpeechSettings, speakText } from "../utils/speechHelper";

export default function SettingsView() {
  const initialSettings = getSpeechSettings();
  const [volume, setVolume] = useState(initialSettings.volume * 100);
  const [speed, setSpeed] = useState(initialSettings.rate);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [modelType, setModelType] = useState("gemini-3.5-flash");

  const [useGnani, setUseGnani] = useState(initialSettings.useGnani);
  const [gnaniLang, setGnaniLang] = useState(initialSettings.language);
  const [gnaniVoice, setGnaniVoice] = useState(initialSettings.voice);

  useEffect(() => {
    setSpeechSettings({
      volume: volume / 100,
      rate: speed,
      useGnani,
      language: gnaniLang,
      voice: gnaniVoice
    });
  }, [volume, speed, useGnani, gnaniLang, gnaniVoice]);

  useEffect(() => {
    // Populate browser speech synthesis voices natively so they fit target selections
    const updateVoices = () => {
      const synVoices = window.speechSynthesis.getVoices();
      const mapped = synVoices.map(v => ({ name: v.name, lang: v.lang }));
      setVoices(mapped);
      if (mapped.length > 0) {
        setSelectedVoice(mapped[0].name);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  const handleTestVolume = () => {
    speakText("SignSpeak voice synthesis check. Welcome aboard.", {
      language: gnaniLang,
      voice: gnaniVoice,
      volume: volume / 100,
      rate: speed
    });
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* HUD Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">System Configuration Suite</h1>
        <p className="text-slate-400 text-sm mt-1">Calibrate computer-vision sensitivity thresholds, vocalizers, and active AI model networks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Card: TTS Vocalizer settings */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300 font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-cyan-400" />
              Speech Vocal Synthesis Settings
            </h3>
            <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 border border-cyan-800/40 rounded font-mono font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
              GNANI POWERED
            </span>
          </div>

          <div className="space-y-4">
            
            {/* Toggle between Gnani AI and Native SpeechSynthesis */}
            <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-850 rounded-lg">
              <div>
                <p className="text-xs font-bold text-slate-200">Gnani AI Voice Synthesis</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Ultra-realistic, low-latency regional speech voices.</p>
              </div>
              <button
                type="button"
                onClick={() => setUseGnani(!useGnani)}
                className={`px-3 py-1 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                  useGnani 
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30" 
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                {useGnani ? "ENABLED" : "NATIVE ONLY"}
              </button>
            </div>

            {useGnani ? (
              <>
                {/* Gnani Language Selection */}
                <div className="space-y-2 animate-fade-in">
                  <label className="text-xs font-mono text-slate-400">Speech Language Locale</label>
                  <select
                    value={gnaniLang}
                    onChange={(e) => setGnaniLang(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs text-white"
                  >
                    <option value="en-IN">English (India - en-IN)</option>
                    <option value="hi-IN">Hindi (India - hi-IN)</option>
                    <option value="pa-IN">Punjabi (India - pa-IN)</option>
                  </select>
                </div>

                {/* Gnani Voice Gender Selection */}
                <div className="space-y-2 animate-fade-in">
                  <label className="text-xs font-mono text-slate-400">Vocalist Gender Accent</label>
                  <select
                    value={gnaniVoice}
                    onChange={(e) => setGnaniVoice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs text-white"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </div>
              </>
            ) : (
              /* Selected system voice option dropdown for native TTS */
              <div className="space-y-2 animate-fade-in">
                <label className="text-xs font-mono text-slate-400">Available Synthesizer Voice option</label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs text-white"
                >
                  {voices.length === 0 ? (
                    <option>System Default Voice</option>
                  ) : (
                    voices.slice(0, 15).map(v => (
                      <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                    ))
                  )}
                </select>
              </div>
            )}

            {/* Volume slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-450">
                <span>Output Vocal Volume</span>
                <span>{volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full bg-slate-950 h-1.5 rounded-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Vocal speed rate slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-450">
                <span>Vocalizer Pace Speed Rate</span>
                <span>{speed}x speed</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full bg-slate-950 h-1.5 rounded-full accent-cyan-400 cursor-pointer"
              />
            </div>

          </div>

          <div className="pt-4 border-t border-slate-850">
            <button
              onClick={handleTestVolume}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs text-slate-350 hover:text-white transition cursor-pointer"
            >
              Test Vocal Speech Voice
            </button>
          </div>
        </div>

        {/* Right Card: Machine learning thresholds */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6">
          <h3 className="text-sm font-semibold text-slate-300 font-mono text-purple-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
            Machine Learning Recognizer Thresholds
          </h3>

          <div className="space-y-5">
            
            {/* Confidence trigger limit */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-450">
                <span>Confidence Match Trigger Limit</span>
                <span>&gt; {confidenceThreshold}% Limit</span>
              </div>
              <input
                type="range"
                min="50"
                max="98"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className="w-full bg-slate-950 h-1.5 rounded-full accent-purple-500 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Predictions lower than target percentage will immediately be flagged and rejected by the consensus smoothing prediction filters.
              </p>
            </div>

            {/* Selected back-end LLM correction engine */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400">Back-end Correction Model Type</label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs text-white"
              >
                <option value="gemini-3.5-flash">Gemini 3.5 Flash Model (Default / Ultra Fast)</option>
                <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro Model (Complex Math / Reasoning)</option>
              </select>
            </div>

            {/* Local offline parsing fallback options */}
            <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-lg text-xs">
              <div>
                <p className="font-bold text-slate-300">Offline Fallback Logic</p>
                <p className="text-[10px] text-slate-405 leading-relaxed mt-1">Enable localized spellers if connection degrades.</p>
              </div>
              <div className="w-5 h-5 rounded bg-cyan-950 text-cyan-400 flex items-center justify-center font-bold">
                <Check className="w-3.5 h-3.5" />
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
