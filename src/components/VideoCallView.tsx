import React, { useState, useEffect } from "react";
import { Video, PhoneOff, Mic, MicOff, VideoOff, Settings, Sparkles, User, RefreshCw } from "lucide-react";

export default function VideoCallView() {
  const [callActive, setCallActive] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [captions, setCaptions] = useState("");
  const [webRtcLatency, setWebRtcLatency] = useState(42);

  // Simulated live translator subtitles popping up under call peer frames
  useEffect(() => {
    let intervalId: any;
    if (callActive) {
      const messages = [
        "Hello! Reaching out on SignSpeak video link.",
        "Yes, I can hear you clearly now.",
        "I wanted to ask if we can meet up tomorrow?",
        "That works perfectly for me. See you then!",
        "Thank you so much. Have a wonderful day!"
      ];
      let msgIndex = 0;

      intervalId = setInterval(() => {
        setCaptions(messages[msgIndex % messages.length]);
        msgIndex++;
        setWebRtcLatency(35 + Math.floor(Math.random() * 15));
      }, 4000);
    } else {
      setCaptions("");
    }
    return () => clearInterval(intervalId);
  }, [callActive]);

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Top section */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Video Call Overlay Link</h1>
        <p className="text-slate-400 text-sm mt-1">Simulate instant P2P calls and translate incoming sign signals directly into subtitle frames.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Dynamic peer calls screen (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between h-[480px]">
          
          {/* Peer Frame or Call Standby View */}
          <div className="flex-1 bg-slate-950 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-15" />
            
            {callActive ? (
              <div className="w-full h-full relative">
                
                {/* Peer Stream Feed */}
                <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center">
                  <User className="w-20 h-20 text-purple-400/80 mb-2 animate-pulse" />
                  <span className="text-xs font-mono text-slate-400 font-semibold uppercase">PEER FEED STREAM</span>
                </div>

                {/* Corner User webcam self feed overlay */}
                {!videoOff && (
                  <div className="absolute top-4 right-4 w-32 h-24 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex items-center justify-center shadow-lg">
                    <span className="text-[9px] font-mono text-cyan-400 font-extrabold">CAMERA ACTIVE</span>
                  </div>
                )}

                {/* Subtitle feeds overlay bottom centered */}
                {captions && (
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-11/12 md:max-w-xl text-center bg-slate-950/90 border border-slate-800 px-5 py-3 rounded-xl shadow-2xl animate-fade-in relative z-20">
                    <span className="text-[9px] font-mono text-cyan-400 font-bold block mb-1">CAPTION OVERLAY</span>
                    <p className="text-xs md:text-sm text-slate-100 italic leading-relaxed">
                      "{captions}"
                    </p>
                  </div>
                )}

                {/* Dynamic WebRTC connections signal status badge */}
                <div className="absolute top-4 left-4 font-mono text-[9px] bg-slate-900/80 backdrop-blur-md px-2.5 py-1.5 border border-slate-800 rounded rounded-md space-y-0.5 space-y-1 text-slate-400">
                  <p className="font-semibold text-emerald-400">● CALL ACTIVE</p>
                  <p>SPEED: {webRtcLatency}ms RTT</p>
                </div>

              </div>
            ) : (
              <div className="text-center space-y-4 max-w-sm">
                <Video className="w-12 h-12 text-slate-700 mx-auto" />
                <div>
                  <h4 className="font-bold text-slate-400">P2P Peer translation bridge</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">
                    Begin call links to load peer and overlay speech subtitle captions. Requires frame permissions of cameras.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom call settings block */}
          <div className="bg-slate-950 border-t border-slate-850 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMicMuted(!micMuted)}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  micMuted ? "bg-red-950/80 border-red-900 text-red-400" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setVideoOff(!videoOff)}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  videoOff ? "bg-red-950/80 border-red-900 text-red-400" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {videoOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </button>
            </div>

            <button
              onClick={() => setCallActive(!callActive)}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                callActive 
                  ? "bg-red-600 hover:bg-red-500 text-white" 
                  : "bg-cyan-400 hover:bg-cyan-300 text-slate-950"
              }`}
            >
              {callActive ? (
                <>
                  <PhoneOff className="w-4 h-4" />
                  Terminate Session
                </>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  Start Simulated WebRTC Call
                </>
              )}
            </button>
          </div>

        </div>

        {/* Right Tab: Connection instruction card details (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-mono tracking-widest text-purple-400 font-bold">Link setup manual</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              We leverage real WebRTC Peer Connection interfaces to establish safe and clean visual translations in-call. 
            </p>

            <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg space-y-3">
              <span className="text-[10px] text-slate-500 font-mono">CONNECTION STEPS</span>
              
              <div className="space-y-2 text-xs">
                <p className="text-slate-350"><strong className="text-cyan-400 font-mono">1. Generate link</strong> - Tap the button on call decks to spawn unique P2P bridge tokens.</p>
                <p className="text-slate-350"><strong className="text-cyan-400 font-mono">2. Stream handshake</strong> - The call handshakes and mirrors active videostreams in both viewport scales.</p>
                <p className="text-slate-350"><strong className="text-cyan-400 font-mono">3. Landmark subtitles</strong> - Subtitle overlays parse active signs directly on the fly.</p>
              </div>
            </div>
          </div>

          {/* Secure channels indicator */}
          <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-lg flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs text-slate-400 font-mono">CHANNEL SECURITY: P2P TLS SECURED</span>
          </div>
        </div>

      </div>

    </div>
  );
}
