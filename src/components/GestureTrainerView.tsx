import React, { useState, useEffect } from "react";
import { 
  PlusCircle, 
  Database, 
  Cpu, 
  RotateCcw, 
  Check, 
  Share2, 
  Download, 
  Info,
  Terminal,
  Activity
} from "lucide-react";
import { DynamicGesture } from "../types";

export default function GestureTrainerView() {
  const [gestures, setGestures] = useState<DynamicGesture[]>([
    { id: "g1", label: "Thank You", landmarksCount: 42, durationMs: 1200, description: "Waving hand from chin forward" },
    { id: "g2", label: "Please", landmarksCount: 38, durationMs: 1000, description: "Flat hand rubbing chest clockwise" }
  ]);

  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [frameCount, setFrameCount] = useState(0);
  const [isTraining, setIsTraining] = useState(false);
  const [trainProgress, setTrainProgress] = useState(0);

  // Sync saved custom gestures from server
  useEffect(() => {
    fetch("/api/gestures")
      .then(res => res.json())
      .then(data => {
        if (data.gestures) {
          setGestures(data.gestures);
        }
      })
      .catch(err => console.error(err));
  }, []);

  // Simulate record progression
  useEffect(() => {
    let intervalId: any;
    if (isRecording) {
      intervalId = setInterval(() => {
        setRecordProgress(v => {
          if (v >= 100) {
            setIsRecording(false);
            clearInterval(intervalId);
            return 100;
          }
          setFrameCount(f => f + 1);
          return v + 5;
        });
      }, 100);
    }
    return () => clearInterval(intervalId);
  }, [isRecording]);

  // Simulate NN model calibration training progression
  useEffect(() => {
    let intervalId: any;
    if (isTraining) {
      intervalId = setInterval(() => {
        setTrainProgress(p => {
          if (p >= 100) {
            setIsTraining(false);
            clearInterval(intervalId);
            return 100;
          }
          return p + 10;
        });
      }, 150);
    }
    return () => clearInterval(intervalId);
  }, [isTraining]);

  const handleStartRecord = () => {
    if (!label) {
      alert("Please designate a target Gesture Label name first!");
      return;
    }
    setRecordProgress(0);
    setFrameCount(0);
    setIsRecording(true);
  };

  const handleTriggerTrain = () => {
    if (frameCount === 0) {
      alert("No captured data sequences found to train. Please record hand landmarks first.");
      return;
    }
    setTrainProgress(0);
    setIsTraining(true);
  };

  const handleSaveGesture = async () => {
    if (!label) return;
    try {
      const resp = await fetch("/api/gestures/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          description,
          landmarksCount: frameCount * 21,
          durationMs: frameCount * 130
        })
      });
      if (resp.ok) {
        const result = await resp.json();
        setGestures(prev => [...prev, result.gesture]);
        alert(`Gesture "${label}" successfully trained and synchronized to database!`);
        // Reset states
        setLabel("");
        setDescription("");
        setFrameCount(0);
        setRecordProgress(0);
        setTrainProgress(0);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportJSON = () => {
    // High fidelity export dataset feature
    const mockDataset = {
      datasetName: "SignSpeak Custom Gestures Pack",
      timestamp: new Date().toISOString(),
      gesturesCount: gestures.length,
      coordinateSystem: "MediaPipe Hands L-21 S-3D",
      data: gestures.map(g => ({
        id: g.id,
        label: g.label,
        spatialLandmarksRecorded: g.landmarksCount,
        durationMs: g.durationMs,
        description: g.description,
        frames: Array.from({ length: 15 }, (_, i) => ({
          frameId: i,
          accuracyMetric: 0.992,
          landmarks: Array.from({ length: 21 }, () => [
            parseFloat((Math.random() * 200).toFixed(2)),
            parseFloat((Math.random() * 200).toFixed(2)),
            parseFloat((Math.random() * -50).toFixed(2))
          ])
        }))
      }))
    };

    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(mockDataset, null, 2));
    const btn = document.createElement("a");
    btn.setAttribute("href", dataUri);
    btn.setAttribute("download", `${label.replace(/\s+/g, '_') || "signspeak_custom_gestures"}_dataset.json`);
    btn.click();
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* HUD Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Custom Gesture Model Trainer</h1>
        <p className="text-slate-400 text-sm mt-1">Record unique hand motion sequences offline, configure target layers, and train localized LSTM nets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Recording control sandbox (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-6">
          <h2 className="text-sm font-semibold tracking-wider uppercase font-mono text-cyan-400">Sequence calibration rig</h2>

          {/* Form fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-mono">1. Gesture Label Name</label>
              <input
                type="text"
                placeholder="e.g. Thank You, Water, Food"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-2.5 text-xs text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-mono">2. Gesture Pattern Description</label>
              <input
                type="text"
                placeholder="Motion description (rubbing chest, etc.)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-2.5 text-xs text-white"
              />
            </div>
          </div>

          {/* Progress Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Capture Bar */}
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg flex flex-col justify-between h-36">
              <div>
                <span className="text-[10px] text-slate-500 font-mono">STEP A: CAPTURE LANDMARKS</span>
                <p className="text-xs text-slate-350 mt-1">Position wrist properly under camera grid and trigger record capture loops.</p>
              </div>

              <div>
                {isRecording ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-cyan-400 font-mono">
                      <span>Recording: {recordProgress}%</span>
                      <span>{frameCount} landmarks sequence</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                      <div className="bg-cyan-500 h-full" style={{ width: `${recordProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleStartRecord}
                    className="w-full py-2 bg-cyan-900/40 hover:bg-cyan-900/60 border border-cyan-800 rounded font-semibold text-xs text-cyan-400 cursor-pointer transition"
                  >
                    {frameCount > 0 ? "Re-record Landmark Stream" : "Record Landmark Sequence"}
                  </button>
                )}
              </div>
            </div>

            {/* Neural Net Calibration training */}
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg flex flex-col justify-between h-36">
              <div>
                <span className="text-[10px] text-slate-500 font-mono">STEP B: LSTM TRAINING REVOLUTION</span>
                <p className="text-xs text-slate-350 mt-1">Run LSTM / Dense classification pipeline optimizations client side.</p>
              </div>

              <div>
                {isTraining ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-purple-400 font-mono">
                      <span>Processing NN calibration: {trainProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                      <div className="bg-purple-500 h-full" style={{ width: `${trainProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleTriggerTrain}
                    disabled={frameCount === 0}
                    className="w-full py-2 bg-purple-900/40 hover:bg-purple-900/60 disabled:opacity-40 border border-purple-800 disabled:border-slate-800 rounded font-semibold text-xs text-purple-400 cursor-pointer transition"
                  >
                    Launch Dense Training Core
                  </button>
                )}
              </div>
            </div>

          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-850">
            <button
              onClick={handleExportJSON}
              className="px-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition"
            >
              <Download className="w-4 h-4 text-slate-500" />
              Export Gesture Dataset
            </button>

            <button
              onClick={handleSaveGesture}
              disabled={frameCount === 0 || trainProgress < 100}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 font-bold rounded-lg text-xs text-white shadow-md cursor-pointer transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Save Gesture Pack
            </button>
          </div>

        </div>

        {/* Right Tab: List of saved custom gesture packs (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 font-mono uppercase tracking-wider">Trained localized definitions</h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {gestures.map((item) => (
                <div key={item.id} className="bg-slate-950 border border-slate-850 p-3.5 rounded-lg text-xs">
                  <div className="flex justify-between font-mono font-bold text-cyan-400 mb-1.5">
                    <span>{item.label}</span>
                    <span className="text-[10px] text-slate-500 uppercase">{item.id}</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed mb-2">{item.description}</p>
                  
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono bg-slate-900 p-1.5 rounded border border-slate-850">
                    <span>LANDMARKS: {item.landmarksCount} pts</span>
                    <span>DURATION: {item.durationMs}ms</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/50 p-3 mt-4 rounded-lg border border-slate-850 flex items-start gap-2 text-[11px] text-slate-500">
            <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <span>Sharing a Gesture Pack exports coordinates aligned with the WCAG and OpenCV dataset specification standard format.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
