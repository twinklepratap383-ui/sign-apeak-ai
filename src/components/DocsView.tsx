import React, { useState } from "react";
import { FileText, Database, Server, Cpu, Cloud, HelpCircle, Terminal } from "lucide-react";

export default function DocsView() {
  const [activeSubTab, setActiveSubTab] = useState<"architecture" | "api" | "db" | "deployment">("architecture");

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* HUD Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">System Documentation Bridge</h1>
        <p className="text-slate-400 text-sm mt-1">Review operational, REST schema, database relationship diagrams, and deployment guidelines.</p>
      </div>

      {/* Docs Sub Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-900 pb-3">
        <button
          onClick={() => setActiveSubTab("architecture")}
          className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
            activeSubTab === "architecture" ? "bg-slate-800 text-cyan-400 border border-slate-705" : "text-slate-400 hover:text-white"
          }`}
        >
          1. Architecture Diagram
        </button>
        <button
          onClick={() => setActiveSubTab("api")}
          className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
            activeSubTab === "api" ? "bg-slate-800 text-cyan-400 border border-slate-705" : "text-slate-400 hover:text-white"
          }`}
        >
          2. REST & WebSocket API Docs
        </button>
        <button
          onClick={() => setActiveSubTab("db")}
          className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
            activeSubTab === "db" ? "bg-slate-800 text-cyan-400 border border-slate-705" : "text-slate-400 hover:text-white"
          }`}
        >
          3. ER Schema Database Diagram
        </button>
        <button
          onClick={() => setActiveSubTab("deployment")}
          className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
            activeSubTab === "deployment" ? "bg-slate-800 text-cyan-400 border border-slate-755" : "text-slate-400 hover:text-white"
          }`}
        >
          4. Production Deployment Guide
        </button>
      </div>

      {/* Docs Body Content */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl min-h-[400px]">
        
        {activeSubTab === "architecture" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              Skeletal Recognition & Translation Architecture
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed font-sans">
              The SignSpeak software pipeline spans low-latency in-browser coordinate classification up towards complex natural language correction powered by server-side Gemini 3.5 LLMs.
            </p>

            <div className="bg-slate-950 border border-slate-850 p-5 rounded-lg font-mono text-xs text-cyan-400 space-y-1 overflow-x-auto leading-relaxed">
              <p className="text-orange-400"># -------------------------------------------------------------</p>
              <p className="text-orange-400"># SIGNSPEAK AI PIPELINE SYSTEM TOPOLOGY</p>
              <p className="text-orange-400"># -------------------------------------------------------------</p>
              <br />
              <p>[Client Camera] --(Frames @ 30fps)-----------------&gt; [MediaPipe Hands Engine]</p>
              <p>                                                       |</p>
              <p>                                                    (Coordinates Matrix: L-21 S-3D)</p>
              <p>                                                       |</p>
              <p>                                                       v</p>
              <p>[Vocal Speech Synthesis] &lt;-[Corrected Sentence] &lt;-- [Dense Neural Net Classifier] (Local Fallback)</p>
              <p>                                                       |</p>
              <p>                                                    (Raw Capital Tokens String Queue)</p>
              <p>                                                       |</p>
              <p>                                                       v</p>
              <p>[Express api/translate] --(Authentication Bearer)--&gt; [Gemini-3.5-Flash Core Model]</p>
              <p>                                                       |</p>
              <p>                                                    (Grammar Formatted Correct String)</p>
              <p>                                                       |</p>
              <p>                                                       v</p>
              <p>[Skeletal Avatar Signer Link] &lt;----------------------- [Client-Side Output Dispatcher]</p>
            </div>
          </div>
        )}

        {activeSubTab === "api" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Server className="w-5 h-5 text-purple-400" />
              REST API Interface Specifications & WS Streams
            </h3>

            <div className="space-y-4 text-xs font-mono">
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg space-y-2">
                <p className="text-emerald-400">POST /api/translate</p>
                <p className="text-slate-400 font-sans">Corrects raw alphabet sequences into natural English sentences with grammar and punctuation.</p>
                <p className="text-slate-500">Request: {"{ \"signSequence\": \"HELLO I WANT WATER\" }"}</p>
                <p className="text-slate-500">Response: {"{ \"success\": true, \"correctedText\": \"Hello, I want some water.\", \"confidence\": 0.97 }"}</p>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg space-y-2">
                <p className="text-emerald-400">GET /api/history</p>
                <p className="text-slate-400 font-sans">Retrieves recent translation sessions stored in memory database.</p>
                <p className="text-slate-500">Response: {"{ \"history\": [{ \"id\": \"1\", \"rawText\": \"HELLO\", \"correctedText\": \"Hello!\" }] }"}</p>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg space-y-2">
                <p className="text-teal-400">WS /ws/recognize</p>
                <p className="text-slate-400 font-sans">Streams compressed integer landmarks representation down to training model classifiers.</p>
                <p className="text-slate-500">Payload: Binary Int16Array of float coordinate ranges [x, y, z].</p>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === "db" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              Entity-Relationship Relational Database Schema
            </h3>

            <div className="bg-slate-950 border border-slate-850 p-5 rounded-lg font-mono text-xs text-emerald-400 space-y-4 overflow-x-auto">
              <div>
                <p className="text-white">TABLE Users (</p>
                <p className="pl-4">id VARCHAR(64) PRIMARY KEY,</p>
                <p className="pl-4">email VARCHAR(128) UNIQUE NOT NULL,</p>
                <p className="pl-4">xp_score INTEGER DEFAULT 0,</p>
                <p className="pl-4">active_streak INTEGER DEFAULT 1,</p>
                <p className="pl-4">unlocked_level INTEGER DEFAULT 1</p>
                <p>);</p>
              </div>

              <div>
                <p className="text-white">TABLE TranslationHistory (</p>
                <p className="pl-4">id SERIAL PRIMARY KEY,</p>
                <p className="pl-4">user_id VARCHAR(64) REFERENCES Users(id),</p>
                <p className="pl-4">raw_tokens VARCHAR(512) NOT NULL,</p>
                <p className="pl-4">corrected_sentence VARCHAR(1024) NOT NULL,</p>
                <p className="pl-4">confidence_score FLOAT CHECK (confidence_score &gt;= 0.0),</p>
                <p className="pl-4">created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP</p>
                <p>);</p>
              </div>

              <div>
                <p className="text-white">TABLE CustomGestures (</p>
                <p className="pl-4">id SERIAL PRIMARY KEY,</p>
                <p className="pl-4">user_id VARCHAR(64) REFERENCES Users(id),</p>
                <p className="pl-4">gesture_label VARCHAR(64) NOT NULL,</p>
                <p className="pl-4">landmarks_coordinates TEXT NOT NULL, -- Compressed XYZ matrix string</p>
                <p className="pl-4">created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP</p>
                <p>);</p>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === "deployment" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Cloud className="w-5 h-5 text-sky-450" />
              Production Deployment Guidelines
            </h3>

            <div className="space-y-4 text-xs font-mono text-slate-300 leading-relaxed max-w-2xl">
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg space-y-1">
                <p className="text-slate-400"># Build compilation setup commands</p>
                <p className="text-yellow-400">npm install</p>
                <p className="text-yellow-400">npm run build</p>
                <p className="text-yellow-400">npm run start</p>
              </div>

              <div className="space-y-2 font-sans text-xs">
                <p className="text-slate-450 font-bold font-mono">ENVIRONMENT VARIABLES SETUP:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-400">
                  <li><strong className="text-white font-mono">GEMINI_API_KEY</strong> - Required for Gemini sentence formatting logic pipelines.</li>
                  <li><strong className="text-white font-mono">PORT</strong> - Port used by Express HTTP servers (Container defaults to port <span className="text-cyan-400 font-semibold font-mono">3000</span>).</li>
                  <li><strong className="text-white font-mono">NODE_ENV</strong> - Set to <span className="text-cyan-400 font-semibold font-mono">"production"</span> for optimal client bundling.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
