import React from "react";
import { 
  Sparkles, 
  Video, 
  BookOpen, 
  PieChart, 
  HelpCircle, 
  Accessibility, 
  Cpu, 
  Zap, 
  Check, 
  ArrowRight,
  ChevronRight,
  Compass
} from "lucide-react";

interface LandingViewProps {
  onStart: (tab: string) => void;
}

export default function LandingView({ onStart }: LandingViewProps) {
  return (
    <div className="bg-slate-950 text-white min-h-screen selection:bg-cyan-500 selection:text-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/3 w-[800px] h-[300px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900/80 border border-slate-800 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono text-slate-300">Next-Generation AI Model Live</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-sans tracking-tight font-extrabold text-white leading-tight mb-6">
            Breaking Communication <br />
            <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-400 bg-clip-text text-transparent">
              Barriers with AI
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
            Convert sign language into spoken English text and interactive voice output instantly. Trained on highly accurate spatial hand-landmark models.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={() => onStart("translator")}
              className="w-full sm:w-auto px-8 py-4 bg-white text-slate-950 font-semibold rounded-xl hover:bg-slate-200 transition-all shadow-lg hover:shadow-cyan-500/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              Start Translating
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => onStart("learning")}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 border border-slate-800 hover:border-slate-700 font-semibold rounded-xl text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Watch Demo & Learn
              <Video className="w-5 h-5 text-purple-400" />
            </button>
          </div>
          
          {/* Dashboard Mini Preview */}
          <div className="bg-slate-900/60 border border-slate-800/80 p-2 rounded-2xl max-w-4xl mx-auto shadow-2xl relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl opacity-10 blur-xl group-hover:opacity-20 transition duration-1000" />
            <div className="bg-slate-950 rounded-xl p-4 md:p-6 text-left border border-slate-800 flex flex-col md:flex-row gap-6 relative z-10">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3.5 h-3.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs uppercase font-mono tracking-widest text-slate-400">Live AI Landmark Tracking</span>
                </div>
                <div className="h-44 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-center text-slate-500 overflow-hidden relative">
                  <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
                  {/* Skeletal hand placeholder */}
                  <div className="relative flex flex-col items-center">
                    <Compass className="w-10 h-10 text-cyan-400 animate-spin-slow mb-2" />
                    <span className="text-xs font-mono text-cyan-400/80">Calibration Ready: 21 Core Landmarks Active</span>
                  </div>
                </div>
              </div>
              <div className="w-full md:w-80 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white mb-2">Translation Pipeline Output</h4>
                  <p className="text-xs text-slate-400 mb-4 font-mono">Camera Input → MediaPipe Landmark Analysis → Gemini Corrected Synthesis</p>
                  
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 mb-3">
                    <span className="text-[10px] uppercase font-mono text-slate-500">Sign Sequence</span>
                    <p className="text-sm font-semibold text-white">I WANT WATER FOOD QUICK</p>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] uppercase font-mono text-cyan-500">Gemini Corrected Output</span>
                    <p className="text-sm font-semibold text-cyan-400">"I would like to get some water and food quickly, please."</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Stability Rate: 99.1%</span>
                  <span className="text-xs text-emerald-400 font-semibold font-mono">98.4% Confidence</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust & Stats Bar */}
      <div className="border-y border-slate-900 bg-slate-950/50 py-10">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-slate-400 font-mono">
          <div>
            <p className="text-3xl font-bold text-white mb-1">98.4%</p>
            <p className="text-xs tracking-wider text-slate-500">RECOGNITION ACCURACY</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white mb-1">&lt; 85ms</p>
            <p className="text-xs tracking-wider text-slate-500">INFERENCE LATENCY</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white mb-1">21+</p>
            <p className="text-xs tracking-wider text-slate-500">LANDMARKS PER HAND</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white mb-1">100%</p>
            <p className="text-xs tracking-wider text-slate-500">PWA SUPPORT</p>
          </div>
        </div>
      </div>

      {/* Features Showcase */}
      <div id="features" className="py-24 max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            A Complete Communication Suite
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto">
            Everything you need for seamless sign translation, interactive learning, and customizable gestures.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl hover:border-slate-700 transition">
            <Zap className="w-8 h-8 text-cyan-400 mb-4" />
            <h3 className="text-lg font-bold mb-2 text-white">Live Sign Translator</h3>
            <p className="text-sm text-slate-400">
              Run real-time spatial computer vision tracking inside the browser leveraging lightweight gesture models.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl hover:border-slate-700 transition">
            <Sparkles className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="text-lg font-bold mb-2 text-white">Gemini Grammar Core</h3>
            <p className="text-sm text-slate-400">
              Converts raw fragments of hand signals into natural, fully contextual sentences with commas and emotion.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl hover:border-slate-700 transition">
            <BookOpen className="w-8 h-8 text-emerald-400 mb-4" />
            <h3 className="text-lg font-bold mb-2 text-white">Interactive Learning Hub</h3>
            <p className="text-sm text-slate-400">
              Master ASL through automated gamifed exercises, real-time accuracy scoring, and dynamic XP milestones.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl hover:border-slate-700 transition">
            <Video className="w-8 h-8 text-sky-400 mb-4" />
            <h3 className="text-lg font-bold mb-2 text-white">Live WebRTC Translating</h3>
            <p className="text-sm text-slate-400">
              Overlay clear translation subtitles perfectly positioned directly under your caller's stream screen setup.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl hover:border-slate-700 transition">
            <Accessibility className="w-8 h-8 text-rose-400 mb-4" />
            <h3 className="text-lg font-bold mb-2 text-white">WCAG AA+ Emergency Mode</h3>
            <p className="text-sm text-slate-400">
              High-contrast accessibility cards with larger typography to voice critical alarms with first responder targets.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl hover:border-slate-700 transition">
            <Cpu className="w-8 h-8 text-amber-400 mb-4" />
            <h3 className="text-lg font-bold mb-2 text-white">Dynamic 3D Signer Avatar</h3>
            <p className="text-sm text-slate-400">
              Type standard text sentences and watch our visual vector mesh signer execute fluid physical signs smoothly.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-20 bg-slate-900/20 border-t border-slate-900">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-2">How It Works</h2>
            <p className="text-slate-400">Three core layers optimized for browser performance</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="relative z-10 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl text-center">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 border border-slate-700 mb-4 font-mono font-bold text-white">1</span>
              <h4 className="font-bold text-lg mb-2 text-white">Spatial landmark analysis</h4>
              <p className="text-sm text-slate-400">Your camera instantly tracks 21 core hand joints, plotting spatial vectors.</p>
            </div>
            <div className="relative z-10 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl text-center">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 border border-slate-700 mb-4 font-mono font-bold text-white">2</span>
              <h4 className="font-bold text-lg mb-2 text-white">Classification models</h4>
              <p className="text-sm text-slate-400">Lightweight client-side models classify alphanumeric symbols, shapes, and motion states.</p>
            </div>
            <div className="relative z-10 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl text-center">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 border border-slate-700 mb-4 font-mono font-bold text-white">3</span>
              <h4 className="font-bold text-lg mb-2 text-white">Gemini Context Correction</h4>
              <p className="text-sm text-slate-400">The raw sign queue is polished by server-side Gemini intelligence into robust grammar.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA Block */}
      <div className="py-24 bg-gradient-to-b from-slate-950 to-slate-900 text-center relative border-t border-slate-900">
        <div className="max-w-3xl mx-auto px-6 relative z-10">
          <h2 className="text-4xl font-extrabold pb-4">Empowering Inclusive Communication Today</h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">
            Experience the future of inclusive sign integration with SignSpeak AI. Free tiered platform.
          </p>
          <button
            onClick={() => onStart("dashboard")}
            className="px-8 py-4 bg-cyan-400 hover:bg-cyan-300 font-bold rounded-xl text-slate-950 transition cursor-pointer inline-flex items-center gap-2 shadow-lg"
          >
            Access Platform Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
