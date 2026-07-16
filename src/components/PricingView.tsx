import React from "react";
import { Check, ShieldCheck, Zap, Sparkles } from "lucide-react";

export default function PricingView() {
  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* HUD Header */}
      <div className="text-center space-y-2 max-w-lg mx-auto">
        <h1 className="text-3xl font-extrabold text-white">SaaS Plans & Subscriptions</h1>
        <p className="text-slate-400 text-sm mt-1">Acquire robust high-performance computing capabilities matched to enterprise requirements.</p>
      </div>

      {/* Pricing cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        
        {/* Tier 1: Sandbox Free */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-[450px]">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block mb-1">INDIVIDUAL SANDBOX</span>
              <h3 className="text-xl font-bold text-white">Free Starter</h3>
              <p className="text-xs text-slate-400 mt-1">Excellent for personal spellers learning ASL shapes.</p>
            </div>

            <div className="py-2">
              <span className="text-4xl font-extrabold text-white font-mono">$0</span>
              <span className="text-xs text-slate-500 ml-1">forever free</span>
            </div>

            <div className="space-y-2 border-t border-slate-850 pt-4 text-xs font-sans text-slate-350">
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> Local MediaPipe joint solver</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> Basic ASL Alphabet lessons</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> Direct browser Voice vocalizers</p>
            </div>
          </div>

          <button className="w-full py-2.5 bg-slate-950 border border-slate-800 font-bold hover:bg-slate-850 text-xs text-slate-300 hover:text-white rounded-lg transition cursor-pointer">
            Current Sandbox Tier
          </button>
        </div>

        {/* Tier 2: Pro Core */}
        <div className="bg-slate-900 border border-purple-500 p-6 rounded-2xl flex flex-col justify-between h-[450px] relative shadow-lg shadow-purple-950/10">
          <div className="absolute top-4 right-4 bg-purple-650 text-white border border-purple-400 font-mono text-[9px] px-2.5 py-0.5 rounded-full font-bold">
            MOST POPULAR PLAN
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] text-purple-400 font-mono uppercase tracking-widest block mb-1">POWERED PRESETS</span>
              <h3 className="text-xl font-bold text-white">Pro Professional</h3>
              <p className="text-xs text-slate-400 mt-1">Unlimited Gemini API completions and 3D signing.</p>
            </div>

            <div className="py-2 flex items-baseline">
              <span className="text-4xl font-extrabold text-white font-mono">$29</span>
              <span className="text-xs text-slate-500 ml-1">/ month billed yearly</span>
            </div>

            <div className="space-y-2 border-t border-slate-850 pt-4 text-xs font-sans text-slate-350">
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 flex-shrink-0" /> Everything in Starter</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 flex-shrink-0" /> Unlimited Gemini text synthesizers</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 flex-shrink-0" /> Full academic lessons and Custom Gestures</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 flex-shrink-0" /> Custom training LSTM weights exporters</p>
            </div>
          </div>

          <button className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white rounded-lg transition cursor-pointer shadow-md shadow-purple-500/10">
            Subscribe Upgrade Pro
          </button>
        </div>

        {/* Tier 3: Enterprise Dedicated */}
        <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between h-[450px]">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block mb-1">DEDICATED INSTANCES</span>
              <h3 className="text-xl font-bold text-white">Dedicated Enterprise</h3>
              <p className="text-xs text-slate-400 mt-1">Relational Cloud SQL tables and Org management.</p>
            </div>

            <div className="py-2">
              <span className="text-4xl font-extrabold text-white font-mono">Custom</span>
              <span className="text-xs text-slate-500 ml-1">org volume rates</span>
            </div>

            <div className="space-y-2 border-t border-slate-850 pt-4 text-xs font-sans text-slate-350">
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> Everything in Pro</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> Real-time Redis cache mirroring</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> Multi-hand high density landmark nets</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400 flex-shrink-0" /> 24/7 dedicated support SLA uptime</p>
            </div>
          </div>

          <button className="w-full py-2.5 bg-slate-950 border border-slate-800 font-bold hover:bg-slate-850 text-xs text-slate-300 hover:text-white rounded-lg transition cursor-pointer">
            Initiate Consultation Contact
          </button>
        </div>

      </div>

    </div>
  );
}
