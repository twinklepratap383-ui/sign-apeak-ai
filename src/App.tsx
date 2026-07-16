import React, { useState } from "react";
import { 
  Compass, 
  LayoutDashboard, 
  MessageSquareCode, 
  BookOpen, 
  PieChart, 
  Cpu, 
  UserSquare2, 
  Video, 
  Accessibility, 
  Settings as SettingsIcon, 
  Sparkles, 
  Info,
  CreditCard,
  FileText,
  Menu,
  X,
  Volume2
} from "lucide-react";

// Import modular panels
import LandingView from "./components/LandingView";
import DashboardView from "./components/DashboardView";
import LiveTranslatorView from "./components/LiveTranslatorView";
import LearningCenterView from "./components/LearningCenterView";
import AnalyticsView from "./components/AnalyticsView";
import GestureTrainerView from "./components/GestureTrainerView";
import AvatarView from "./components/AvatarView";
import VideoCallView from "./components/VideoCallView";
import EmergencyView from "./components/EmergencyView";
import SettingsView from "./components/SettingsView";
import PricingView from "./components/PricingView";
import DocsView from "./components/DocsView";
import DebugView from "./components/DebugView";

import { UserProgress, TranslationSession } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("landing");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Gamification progress state to coordinate academic modules
  const [userProgress, setUserProgress] = useState<UserProgress>({
    xp: 220,
    level: 2,
    streak: 3,
    unlockedBadges: ["ASL Pioneer", "First Word Match"],
    completedLessons: ["l1"]
  });

  // Recent in-app translation log state
  const [logs, setLogs] = useState<TranslationSession[]>([
    { id: "1", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), rawText: "HELLO WELCOME", correctedText: "Hello, welcome!", confidence: 0.95 },
    { id: "2", timestamp: new Date(Date.now() - 360000 * 4).toISOString(), rawText: "I WANT WATER QUICK", correctedText: "I would like to get some water quickly.", confidence: 0.94 }
  ]);

  const handleUpdateProgress = (updates: Partial<UserProgress>) => {
    setUserProgress(prev => ({
      ...prev,
      ...updates
    }));
  };

  const handleSaveSession = (newSession: TranslationSession) => {
    setLogs(prev => [newSession, ...prev]);
  };

  const handleQuickNavigation = (targetTab: string) => {
    setActiveTab(targetTab);
    setIsSidebarOpen(false);
  };

  // Automatically switch tab on URL intercept for direct test rig testing
  React.useEffect(() => {
    if (window.location.pathname === "/debug" || window.location.hash === "#debug") {
      setActiveTab("debug");
    }
  }, []);

  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "translator", label: "Live Translator", icon: MessageSquareCode },
    { id: "learning", label: "Learning Center", icon: BookOpen },
    { id: "trainer", label: "Custom Trainer", icon: Cpu },
    { id: "avatar", label: "3D Avatar Signer", icon: UserSquare2 },
    { id: "call", label: "Call Translation", icon: Video },
    { id: "emergency", label: "Emergency AA+", icon: Accessibility },
    { id: "analytics", label: "Analytics", icon: PieChart },
    { id: "pricing", label: "SaaS Plans", icon: CreditCard },
    { id: "settings", label: "Settings", icon: SettingsIcon },
    { id: "docs", label: "Docs", icon: FileText },
    { id: "debug", label: "Test Rig /debug", icon: Cpu }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between selection:bg-cyan-500 selection:text-slate-900 border-none">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div 
            onClick={() => handleQuickNavigation("landing")} 
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-85 select-none transition"
          >
            <Compass className="w-7 h-7 text-cyan-400 rotate-12" />
            <div>
              <span className="font-extrabold text-lg text-white font-sans tracking-tight">SIGNSPEAK</span>
              <span className="font-bold text-xs font-mono text-cyan-400 ml-1.5 bg-cyan-950 px-2 py-0.5 border border-cyan-900/50 rounded-full">AI v3.5</span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden xl:flex items-center gap-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleQuickNavigation(item.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer flex items-center gap-1.5 ${
                    isActive 
                      ? "bg-slate-900 text-cyan-400 border border-slate-800" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Header action values */}
          <div className="flex items-center gap-3">
            {/* Landing page quick shortcut toggle */}
            {activeTab !== "landing" && (
              <button
                onClick={() => handleQuickNavigation("landing")}
                className="hidden sm:inline-flex px-4 py-2 bg-slate-900 border border-slate-800/80 rounded-xl text-xs font-semibold hover:bg-slate-800 cursor-pointer text-slate-300 hover:text-white transition"
              >
                Go Landing Page
              </button>
            )}

            {/* Level counter HUD badge */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl px-3 py-1.5 text-center hidden sm:block">
              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block">Level</span>
              <span className="text-xs font-bold text-purple-400 font-mono">Rank {userProgress.level}</span>
            </div>

            {/* Mobile Menu layout toggle */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="xl:hidden p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition cursor-pointer"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Slideout Overlay Panel */}
      {isSidebarOpen && (
        <div className="xl:hidden fixed inset-y-0 right-0 z-50 w-72 bg-slate-950 border-l border-slate-900 shadow-2xl p-6 flex flex-col justify-between animate-slide-in">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">Platform Navigation</span>
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="p-1 px-2.5 bg-slate-900 rounded cursor-pointer hover:text-white"
              >
                Close
              </button>
            </div>

            <nav className="flex flex-col gap-1.5">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleQuickNavigation(item.id)}
                    className={`p-3 rounded-lg text-xs font-semibold text-left transition cursor-pointer flex items-center gap-2.5 ${
                      isActive 
                        ? "bg-slate-900 text-cyan-400 border border-slate-850" 
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-slate-900 pt-4 text-center">
            <button
              onClick={() => handleQuickNavigation("landing")}
              className="w-full py-2.5 bg-slate-900 text-xs font-bold text-white rounded-xl border border-slate-800"
            >
              Exit to Landing Page
            </button>
          </div>
        </div>
      )}

      {/* Main Panel Content container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {activeTab === "landing" && <LandingView onStart={handleQuickNavigation} />}
        {activeTab === "dashboard" && <DashboardView progress={userProgress} onNavigate={handleQuickNavigation} history={logs} />}
        {activeTab === "translator" && <LiveTranslatorView onSaveSession={handleSaveSession} />}
        {activeTab === "learning" && <LearningCenterView progress={userProgress} onUpdateProgress={handleUpdateProgress} />}
        {activeTab === "analytics" && <AnalyticsView />}
        {activeTab === "trainer" && <GestureTrainerView />}
        {activeTab === "avatar" && <AvatarView />}
        {activeTab === "call" && <VideoCallView />}
        {activeTab === "emergency" && <EmergencyView />}
        {activeTab === "settings" && <SettingsView />}
        {activeTab === "pricing" && <PricingView />}
        {activeTab === "docs" && <DocsView />}
        {activeTab === "debug" && <DebugView />}
      </main>

      {/* Dynamic Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-10 mt-12 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
          <p>© 2026 SignSpeak AI SaaS Technologies. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-450 cursor-pointer">Security SLA</span>
            <span>•</span>
            <span className="hover:text-slate-450 cursor-pointer">Terms of Services</span>
            <span>•</span>
            <span className="hover:text-slate-450 cursor-pointer">Accessibility Checklist</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
