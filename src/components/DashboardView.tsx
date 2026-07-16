import React, { useEffect, useState } from "react";
import { 
  Trophy, 
  Flame, 
  Calendar, 
  Activity, 
  MessageSquareCode, 
  Clock, 
  Video, 
  BookOpen, 
  Accessibility, 
  ArrowRight, 
  FileText, 
  PlusCircle, 
  HelpCircle
} from "lucide-react";
import { UserProgress, TranslationSession } from "../types";

interface DashboardViewProps {
  progress: UserProgress;
  onNavigate: (tab: string) => void;
  history: TranslationSession[];
}

export default function DashboardView({ progress, onNavigate, history }: DashboardViewProps) {
  const [dbHistory, setDbHistory] = useState<TranslationSession[]>(history);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch("/api/history")
      .then(r => r.json())
      .then(data => {
        if (data.history) {
          setDbHistory(data.history);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [history]);

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Top Welcome Panel */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div>
          <span className="text-xs font-mono text-cyan-400 font-semibold tracking-wider uppercase">SignSpeak AI Suite</span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-white">Welcome back, SignSpeak User</h1>
          <p className="text-slate-400 text-sm mt-1 max-w-xl">
            Translate and learn effortlessly. Your in-browser computer-vision capabilities and server-side Gemini intelligence models are calibrated and fully online.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
          <Flame className="w-8 h-8 text-amber-500 fill-amber-500/10" />
          <div>
            <div className="text-xs font-mono text-slate-500 uppercase">Daily Streak</div>
            <div className="text-lg font-bold text-white">{progress.streak} Days Active</div>
          </div>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800/85 p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Daily Learning XP</span>
            <p className="text-3xl font-mono font-bold text-white mt-1">{progress.xp} XP</p>
            <div className="text-[10px] text-cyan-400 mt-1 font-mono">Level {progress.level} progress</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <Trophy className="w-6 h-6 text-yellow-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800/85 p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Average Accuracy</span>
            <p className="text-3xl font-mono font-bold text-emerald-400 mt-1">98.4%</p>
            <div className="text-[10px] text-slate-500 mt-1">Target accuracy standard met</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <Activity className="w-6 h-6 text-emerald-500" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800/85 p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Unlocked Lessons</span>
            <p className="text-3xl font-mono font-bold text-purple-400 mt-1">
              {progress.completedLessons.length} / 12
            </p>
            <div className="text-[10px] text-purple-400 mt-1">Ready for next module</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <BookOpen className="w-6 h-6 text-purple-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800/85 p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Emergency Fast-Access</span>
            <p className="text-3xl font-mono font-bold text-rose-400 mt-1">Safe</p>
            <div className="text-[10px] text-rose-500 mt-1 inline-flex items-center gap-1">
              <span>WCAG accessible dashboard</span>
            </div>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <Accessibility className="w-6 h-6 text-rose-400" />
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Launch Suite (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 font-mono uppercase tracking-wider">Quick Action Suite</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => onNavigate("translator")}
                className="group text-left p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded-xl transition cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2.5 bg-cyan-950 text-cyan-400 rounded-lg">
                    <MessageSquareCode className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition" />
                </div>
                <h4 className="font-bold text-white text-sm mb-1">Live Translator Workspace</h4>
                <p className="text-xs text-slate-400">Launch real-time skeletal hand analysis with on-screen subtitle feed.</p>
              </button>

              <button
                onClick={() => onNavigate("learning")}
                className="group text-left p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 rounded-xl transition cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2.5 bg-purple-950 text-purple-400 rounded-lg">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 group-hover:translate-x-1 transition" />
                </div>
                <h4 className="font-bold text-white text-sm mb-1">Learning Center Modules</h4>
                <p className="text-xs text-slate-400">Improve your hand spelling speed. Earn target XP and capture active achievements.</p>
              </button>

              <button
                onClick={() => onNavigate("avatar")}
                className="group text-left p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2.5 bg-indigo-950 text-indigo-400 rounded-lg">
                    <MessageSquareCode className="w-5 h-5 text-indigo-400" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
                </div>
                <h4 className="font-bold text-white text-sm mb-1">Speech-to-Sign Avatar</h4>
                <p className="text-xs text-slate-400">Convert standard text speech sentences into fluent vector signs.</p>
              </button>

              <button
                onClick={() => onNavigate("call")}
                className="group text-left p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 rounded-xl transition cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2.5 bg-sky-950 text-sky-400 rounded-lg">
                    <Video className="w-5 h-5 text-sky-450" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-sky-400 group-hover:translate-x-1 transition" />
                </div>
                <h4 className="font-bold text-white text-sm mb-1">Video Call Subtitles</h4>
                <p className="text-xs text-slate-400">Overlay translation captions automatically onto target peer frames.</p>
              </button>
            </div>
          </div>

          {/* Achievements Block */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 font-mono uppercase tracking-wider">Unlocked Achievements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 font-bold font-mono">ASL</div>
                <div>
                  <h4 className="text-sm font-bold text-white">ASL Pioneer</h4>
                  <p className="text-[11px] text-slate-400">Completed 1st alphabet challenge</p>
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-950 border border-amber-800 flex items-center justify-center text-amber-400 font-bold font-mono">3D</div>
                <div>
                  <h4 className="text-sm font-bold text-white">Streak Master</h4>
                  <p className="text-[11px] text-slate-400">Completed 3 active consecutive days</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Translation History Sidebar (1 col) */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-300 font-mono uppercase tracking-wider">Recent Activity</h3>
              <Clock className="w-4 h-4 text-slate-500" />
            </div>

            {loading ? (
              <div className="p-4 text-center text-xs text-slate-500">Loading history...</div>
            ) : dbHistory.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No translations recorded yet. Open live translator to begin.
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                {dbHistory.map((item) => (
                  <div key={item.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono mb-1.5">
                      <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-cyan-400 font-semibold font-mono">{(item.confidence * 100).toFixed(0)}% accuracy</span>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-500 uppercase tracking-widest text-[9px]">RAW: {item.rawText}</p>
                      <p className="font-medium text-slate-200">"{item.correctedText}"</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-850">
            <button
              onClick={() => onNavigate("translator")}
              className="w-full text-center py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg font-semibold text-xs text-cyan-400 hover:text-cyan-300 transition cursor-pointer"
            >
              Launch Live Translator workspace
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
