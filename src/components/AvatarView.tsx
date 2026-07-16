import React, { useState, useEffect } from "react";
import { Play, Sparkles, Volume2, User, RefreshCw, Layers } from "lucide-react";

export default function AvatarView() {
  const [inputText, setInputText] = useState("WELCOME");
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeWord, setActiveWord] = useState("");
  const [meshAngle, setMeshAngle] = useState(0);
  
  // Kinetic state points for head and joint vector structures
  const [avatarJoints, setAvatarJoints] = useState({
    headAngle: 0,
    leftShroomY: 180,
    rightShroomY: 180,
    leftHandX: 100,
    leftHandY: 240,
    rightHandX: 250,
    rightHandY: 240,
    fingerSplay: 0
  });

  // Kinetic loop that interpolates skeletal structure joints
  useEffect(() => {
    let intervalId: any;
    if (isPlaying) {
      let index = 0;
      const chars = inputText.toUpperCase().replace(/[^A-Z ]/g, "").split("");
      
      intervalId = setInterval(() => {
        if (index >= chars.length) {
          setIsPlaying(false);
          setActiveWord("");
          // Reset avatar home joints configuration position
          setAvatarJoints({
            headAngle: 0,
            leftShroomY: 180,
            rightShroomY: 180,
            leftHandX: 100,
            leftHandY: 240,
            rightHandX: 250,
            rightHandY: 240,
            fingerSplay: 0
          });
          clearInterval(intervalId);
          return;
        }

        const currentChar = chars[index];
        setActiveWord(currentChar === " " ? "_" : currentChar);
        
        // Mathematical bone configuration calculations for different characters
        if (currentChar === " ") {
          setAvatarJoints({
            headAngle: 0,
            leftShroomY: 190,
            rightShroomY: 190,
            leftHandX: 90,
            leftHandY: 250,
            rightHandX: 260,
            rightHandY: 250,
            fingerSplay: 0
          });
        } else {
          // Morph avatar vectors kinetic joints based on the spelling characters
          const charCode = currentChar.charCodeAt(0);
          const swayX = Math.sin(charCode) * 45;
          const swayY = Math.cos(charCode) * 45;

          setAvatarJoints({
            headAngle: Math.sin(charCode) * 15,
            leftShroomY: 175 + Math.sin(index) * 10,
            rightShroomY: 175 - Math.sin(index) * 10,
            leftHandX: 110 + swayX * 0.4,
            leftHandY: 190 + swayY * 0.8,
            rightHandX: 240 - swayX,
            rightHandY: 170 + swayY,
            fingerSplay: 5 + (charCode % 10)
          });
        }

        index++;
      }, 700); // speed translation matching sequence tick rates
    }

    return () => clearInterval(intervalId);
  }, [isPlaying, inputText]);

  const handleStartSigning = () => {
    if (!inputText.trim()) return;
    setIsPlaying(true);
    
    // Vocal vocalizer triggers standard audio context synthesis
    const utterance = new SpeechSynthesisUtterance(inputText);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* HUD Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Speech-to-Sign Avatar Engine</h1>
        <p className="text-slate-400 text-sm mt-1">Convert vocal English speech text inputs into fluid, dynamic 3D skeletal avatars.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Avatar humanoid SVG physical mesh visualization (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between relative overflow-hidden h-[450px]">
          
          {/* Scanning lines */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-cyan-500/20 animate-scan pointer-events-none" />
          
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
              Skeletal Avatar: Vector Mesh Online
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMeshAngle(v => (v + 45) % 360)}
                className="p-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded text-slate-400 hover:text-white text-xs transition cursor-pointer flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Orbital Camera Rotate
              </button>
            </div>
          </div>

          {/* Combined human bones avatar SVG viewport */}
          <div className="bg-slate-950 border border-slate-850 rounded-lg flex-1 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />
            
            {/* Ambient target HUD parameters overlay */}
            <div className="absolute top-4 left-4 font-mono text-[9px] text-slate-500 space-y-1">
              <p>RIGIDITY: STABLE</p>
              <p>PERSPECTIVE: {meshAngle}°</p>
              <p>MAPPED BONES: 18 SEGMENTS</p>
            </div>

            {/* Simulated humanoid skeletal avatar vector bones */}
            <svg 
              viewBox="0 0 350 350" 
              className="w-full h-full max-h-80 select-none transform transition duration-500"
              style={{ transform: `rotateY(${meshAngle}deg)` }}
            >
              <defs>
                <linearGradient id="glowG" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>

              {/* Head & Neck */}
              <g style={{ transform: `rotate(${avatarJoints.headAngle}deg)`, transformOrigin: "175px 120px" }} className="transition">
                {/* Skull */}
                <circle cx="175" cy="80" r="28" fill="none" stroke="url(#glowG)" strokeWidth="3" />
                {/* Face nodes */}
                <circle cx="165" cy="76" r="3" fill="#22d3ee" />
                <circle cx="185" cy="76" r="3" fill="#22d3ee" />
                <path d="M167 92 Q175 98 183 92" fill="none" stroke="#22d3ee" strokeWidth="2" />
                
                {/* Neck bone */}
                <line x1="175" y1="108" x2="175" y2="135" stroke="url(#glowG)" strokeWidth="4" />
              </g>

              {/* Shoulder grid */}
              <line 
                x1="120" y1={avatarJoints.leftShroomY} 
                x2="230" y2={avatarJoints.rightShroomY} 
                stroke="url(#glowG)" 
                strokeWidth="5" 
                className="transition duration-300"
              />
              {/* Joint sockets */}
              <circle cx="120" cy={avatarJoints.leftShroomY} r="7" fill="#a855f7" />
              <circle cx="230" cy={avatarJoints.rightShroomY} r="7" fill="#a855f7" />

              {/* Left arm bones */}
              <line x1="120" y1={avatarJoints.leftShroomY} x2="90" y2="210" stroke="#a855f7" strokeWidth="3.5" />
              <line x1="90" y1="210" x2={avatarJoints.leftHandX} y2={avatarJoints.leftHandY} stroke="#22d3ee" strokeWidth="3" className="transition duration-300" />
              
              {/* Left hand knot */}
              <circle cx={avatarJoints.leftHandX} cy={avatarJoints.leftHandY} r="8" fill="#22d3ee" className="transition duration-300" />

              {/* Right arm bones */}
              <line x1="230" y1={avatarJoints.rightShroomY} x2="260" y2="210" stroke="#a855f7" strokeWidth="3.5" />
              <line x1="260" y1="210" x2={avatarJoints.rightHandX} y2={avatarJoints.rightHandY} stroke="#22d3ee" strokeWidth="3" className="transition duration-300" />
              
              {/* Right hand knot */}
              <circle cx={avatarJoints.rightHandX} cy={avatarJoints.rightHandY} r="8" fill="#ec4899" className="transition duration-300" />

              {/* Hand finger nodes rendering */}
              <g style={{ transform: `translate(${avatarJoints.rightHandX - 8}px, ${avatarJoints.rightHandY - 8}px)` }}>
                <circle cx={-avatarJoints.fingerSplay} cy={-12} r="2" fill="#22d3ee" />
                <circle cx={-avatarJoints.fingerSplay/2} cy={-16} r="2" fill="#22d3ee" />
                <circle cx={0} cy={-18} r="2" fill="#22d3ee" />
                <circle cx={avatarJoints.fingerSplay/2} cy={-16} r="2" fill="#22d3ee" />
                <circle cx={avatarJoints.fingerSplay} cy={-12} r="2" fill="#22d3ee" />
              </g>

              {/* Torso Spine */}
              <line x1="175" y1="135" x2="175" y2="250" stroke="url(#glowG)" strokeWidth="4" />
              <line x1="130" y1="250" x2="220" y2="250" stroke="url(#glowG)" strokeWidth="4" />
            </svg>

            {/* Current letter overlay display */}
            {isPlaying && activeWord && (
              <div className="absolute bottom-6 right-6 bg-purple-600 border border-purple-500 rounded-xl px-5 py-2.5 text-center shadow-lg animate-bounce">
                <span className="text-xs uppercase font-mono tracking-wider text-purple-100 block mb-0.5">Speller Char</span>
                <span className="text-3xl font-black font-mono text-white text-center">{activeWord}</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Translation input controller panel (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-3 font-mono uppercase tracking-wider">Avatar playback deck</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Designate arbitrary English text phrases to play back through the translation avatar. The vector mesh coordinates translate characters letter-by-letter as fluid joints structures.
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono">Sign sequence speller</label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-100 h-28 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-550"
                  placeholder="Type standard English phrases here to synthesize sign spellings..."
                />
              </div>

              {/* Sample playback triggers */}
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-mono uppercase">Quick playback templates</p>
                <div className="flex flex-wrap gap-2">
                  {["WATER", "WELCOME MY FRIEND", "SAFETY HERE", "NEED DOCTOR"].map((p) => (
                    <button
                      key={p}
                      onClick={() => setInputText(p)}
                      className="px-2.5 py-1.5 bg-slate-950 border border-slate-850 hover:border-slate-700 text-xs text-slate-400 rounded-lg transition"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleStartSigning}
            disabled={isPlaying || !inputText}
            className="w-full py-4.5 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 font-bold rounded-xl text-slate-950 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            Synthesize & Play Sign Sequence
          </button>
        </div>

      </div>

    </div>
  );
}
