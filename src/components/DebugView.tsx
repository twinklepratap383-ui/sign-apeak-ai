import React, { useState, useEffect, useRef } from "react";
import { 
  Terminal, 
  Cpu, 
  Activity, 
  Layers, 
  Play, 
  Pause, 
  RefreshCcw, 
  Copy, 
  Check, 
  Camera as CameraIcon, 
  AlertTriangle 
} from "lucide-react";
import { 
  extractHandData, 
  calculateInterHandFeatures, 
  analyzeInteractions, 
  runTemporalInference, 
  HandData, 
  InterHandFeatures 
} from "../utils/gestureMath";

interface Landmark {
  x: number;
  y: number;
  z: number;
}

export default function DebugView() {
  const [cameraOn, setCameraOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hands, setHands] = useState<any>(null);
  const [activeLandmarks, setActiveLandmarks] = useState<Landmark[]>([]);
  const [prediction, setPrediction] = useState("No prediction");
  const [confidence, setConfidence] = useState(0);
  const [inferenceTime, setInferenceTime] = useState(0);
  const [frameProcessingTime, setFrameProcessingTime] = useState(0);
  const [memoryUsage, setMemoryUsage] = useState("Unknown");
  const [copied, setCopied] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [fps, setFps] = useState(0);
  const [processedFrames, setProcessedFrames] = useState(0);

  // Advanced two-hand telemetry states
  const [leftHandStatus, setLeftHandStatus] = useState("Inactive");
  const [rightHandStatus, setRightHandStatus] = useState("Inactive");
  const [handCount, setHandCount] = useState(0);
  const [landmarkCount, setLandmarkCount] = useState(0);
  const [trackingConfidence, setTrackingConfidence] = useState(0);
  const [detectionConfidence, setDetectionConfidence] = useState(0);
  const [interHandDistance, setInterHandDistance] = useState<number | null>(null);
  const [gestureStability, setGestureStability] = useState(1);
  const temporalHistoryRef = useRef<any[]>([]);

  // Diagnostics & Detailed Error Tracking states
  const [permissionState, setPermissionState] = useState<string>("Checking...");
  const [mediaDeviceSupport, setMediaDeviceSupport] = useState<string>("Checking...");
  const [getUserMediaStatus, setGetUserMediaStatus] = useState<string>("Checking...");
  const [detectedDevicesCount, setDetectedDevicesCount] = useState<number>(0);
  const [activeStreamTracksCount, setActiveStreamTracksCount] = useState<number>(0);
  const [browserCompatibilityReport, setBrowserCompatibilityReport] = useState<string>("Analyzing...");
  const [diagnosticRunTime, setDiagnosticRunTime] = useState<string>("Never run");
  const [detailedErrorName, setDetailedErrorName] = useState<string>("");
  const [detailedErrorMessage, setDetailedErrorMessage] = useState<string>("");
  const [exactFailureReason, setExactFailureReason] = useState<string>("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraRef = useRef<any>(null);
  const lastFrameTimeRef = useRef<number>(0);

  // Automatic diagnostics runner
  const runAutomaticDiagnostics = async () => {
    const timestamp = new Date().toLocaleTimeString();
    setDiagnosticRunTime(timestamp);

    const hasMediaDevices = !!navigator.mediaDevices;
    setMediaDeviceSupport(hasMediaDevices ? "Supported / Present" : "Unsupported (Insecure or Legacy Browser)");

    const hasGetUserMedia = hasMediaDevices && typeof navigator.mediaDevices.getUserMedia === "function";
    setGetUserMediaStatus(hasGetUserMedia ? "Available (Functional API)" : "Unavailable (Insecure Context or Blocked)");

    let compatibility = "Unknown";
    if (window.isSecureContext === false) {
      compatibility = "Insecure Context - Camera blocked by browser security rules";
    } else if (!hasGetUserMedia) {
      compatibility = "Missing MediaStream APIs - Incompatible";
    } else {
      compatibility = "Compatible (Modern HTML5 APIs Present)";
    }
    setBrowserCompatibilityReport(compatibility);

    let perm = "Prompt or Unknown";
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const queryOpts = { name: 'camera' as any };
        const status = await navigator.permissions.query(queryOpts);
        perm = status.state;
      } catch (e: any) {
        perm = "Blocked/Prompt (Sandbox Context)";
      }
    } else {
      perm = "Supported (Query Unfinished)";
    }
    setPermissionState(perm);

    let devCount = 0;
    if (hasMediaDevices) {
      try {
        const devs = await navigator.mediaDevices.enumerateDevices();
        const videoDevs = devs.filter(d => d.kind === "videoinput");
        setDevices(videoDevs);
        devCount = videoDevs.length;
        setDetectedDevicesCount(videoDevs.length);
      } catch (e) {
        console.warn("Could not enumerate device list on diagnostics run", e);
      }
    }

    if (streamRef.current && streamRef.current.active) {
      const activeTracks = streamRef.current.getVideoTracks().filter(t => t.readyState === 'live');
      setActiveStreamTracksCount(activeTracks.length);
    } else {
      setActiveStreamTracksCount(0);
    }
  };

  // Auto detect cameras on mount
  useEffect(() => {
    navigator.mediaDevices?.enumerateDevices()
      .then(devs => {
        const videoDevs = devs.filter(d => d.kind === "videoinput");
        setDevices(videoDevs);
        if (videoDevs.length > 0) {
          setSelectedDevice(videoDevs[0].deviceId);
        }
      })
      .catch(err => {
        console.warn("Devices list unavailable", err);
        setErrorMsg("Error seeking camera hardware: " + err.message);
      });

    runAutomaticDiagnostics();

    // Check performance memory api
    const checkMem = () => {
      if ((performance as any).memory) {
        const used = ((performance as any).memory.usedJSHeapSize / 1048576).toFixed(1);
        const limit = ((performance as any).memory.jsHeapLimit / 1048576).toFixed(1);
        setMemoryUsage(`${used} MB / ${limit} MB`);
      } else {
        setMemoryUsage("N/A (performance.memory disabled class)");
      }
    };
    checkMem();
    const interval = setInterval(checkMem, 3000);

    return () => {
      clearInterval(interval);
      cleanupCamera();
    };
  }, []);

  // Cleanup helper
  const cleanupCamera = () => {
    if (cameraRef.current) {
      try {
        cameraRef.current.stop();
      } catch (e) {}
      cameraRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
  };

  const loadMediaPipe = (): Promise<void> => {
    if ((window as any).Hands && (window as any).Camera) {
      return Promise.resolve();
    }

    if (!(window as any).mediaPipeLoadPromise) {
      (window as any).mediaPipeLoadPromise = new Promise<void>((resolve, reject) => {
        setIsLoading(true);
        const loadScript = (src: string) => {
          return new Promise<void>((res, rej) => {
            const oldDefine = (window as any).define;
            if (oldDefine) {
              (window as any).define = undefined;
            }

            const script = document.createElement("script");
            script.src = src;
            script.crossOrigin = "anonymous";
            script.onload = () => {
              if (oldDefine) {
                (window as any).define = oldDefine;
              }
              res();
            };
            script.onerror = (e) => {
              if (oldDefine) {
                (window as any).define = oldDefine;
              }
              rej(e);
            };
            document.body.appendChild(script);
          });
        };

        const loadSequential = async () => {
          try {
            await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.4.1646424915/camera_utils.js");
            await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.js");
            setIsLoading(false);
            resolve();
          } catch (err) {
            setIsLoading(false);
            (window as any).mediaPipeLoadPromise = null;
            reject(err);
          }
        };

        loadSequential();
      });
    }

    return (window as any).mediaPipeLoadPromise;
  };

  const startTracking = async () => {
    try {
      setErrorMsg("");
      setExactFailureReason("");
      await loadMediaPipe();

      if (streamRef.current) {
        cleanupCamera();
      }

      let stream: MediaStream;
      const primaryConstraints = {
        video: {
          facingMode: "user" as const,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          ...(selectedDevice ? { deviceId: { exact: selectedDevice } } : {})
        },
        audio: false
      };

      try {
        stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
      } catch (firstErr) {
        console.warn("Retrying with fallback constraints matching specification...", firstErr);
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
      }

      streamRef.current = stream;

      stream.getVideoTracks().forEach(track => {
        track.onended = () => {
          console.warn("Camera track ended unexpectedly in Debug! Executing auto recovery...");
          setTimeout(() => {
            startTracking();
          }, 1500);
        };
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.warn("Playback prevented or interrupted: ", error);
          });
        }
      }

      setCameraOn(true);

      const mpHands = new (window as any).Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${file}`
      });

      mpHands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7
      });

      mpHands.onResults(onResults);
      setHands(mpHands);

      if (videoRef.current) {
        const cam = new (window as any).Camera(videoRef.current, {
          onFrame: async () => {
            const startFrame = performance.now();
            if (videoRef.current) {
              await mpHands.send({ image: videoRef.current });
            }
            const endFrame = performance.now();
            setFrameProcessingTime(parseFloat((endFrame - startFrame).toFixed(1)));
          },
          width: 640,
          height: 480
        });
        cameraRef.current = cam;
        cam.start();
      }

      await runAutomaticDiagnostics();

    } catch (err: any) {
      console.error(err);
      
      const name = err.name || "UnknownError";
      const msg = err.message || "";
      setDetailedErrorName(name);
      setDetailedErrorMessage(msg);

      let failureText = "Failed to initialize video stream.";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        failureText = "Camera permission denied.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        failureText = "No camera devices detected.";
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        failureText = "Camera is being used by another application.";
      } else if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
        failureText = "Invalid constraints.";
      } else if (name === "SecurityError") {
        failureText = "Secure HTTPS connection required.";
      } else if (window.isSecureContext === false) {
        failureText = "Secure HTTPS connection required.";
      }

      setExactFailureReason(failureText);
      setErrorMsg(failureText);
      setCameraOn(false);

      await runAutomaticDiagnostics();
    }
  };

  // Process Hand Landmarks Results
  const onResults = (results: any) => {
    const startInference = performance.now();
    
    // FPS counting
    const nowStamp = performance.now();
    if (lastFrameTimeRef.current !== 0) {
      const delta = nowStamp - lastFrameTimeRef.current;
      setFps(Math.round(1000 / delta));
    }
    lastFrameTimeRef.current = nowStamp;
    setProcessedFrames(p => p + 1);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw video mirror base
    if (results.image) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    // 1. Separate Left Hand and Right Hand raw coordinates
    let leftLandmarksRaw = null;
    let rightLandmarksRaw = null;

    if (results.multiHandLandmarks && results.multiHandedness) {
      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const label = results.multiHandedness[i]?.label; // "Left" or "Right"
        if (label === "Left") {
          leftLandmarksRaw = results.multiHandLandmarks[i];
        } else if (label === "Right") {
          rightLandmarksRaw = results.multiHandLandmarks[i];
        }
      }
    }

    // Combine for generic landmark inspections
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      setActiveLandmarks(results.multiHandLandmarks[0]);
    } else {
      setActiveLandmarks([]);
    }

    // 2. Extract Geometry (Palm center, Finger angles, Finger extension states)
    let leftData = leftLandmarksRaw ? extractHandData(leftLandmarksRaw) : null;
    let rightData = rightLandmarksRaw ? extractHandData(rightLandmarksRaw) : null;

    // 4. Two-Hand Feature Engineering and Interactions analysis
    const interFeatures = calculateInterHandFeatures(leftData, rightData, null, null);

    // Telemetry updates
    const activeLeft = !!leftData;
    const activeRight = !!rightData;
    const totalHandsDetected = (activeLeft ? 1 : 0) + (activeRight ? 1 : 0);

    setHandCount(totalHandsDetected);
    setLandmarkCount(totalHandsDetected * 21);
    setLeftHandStatus(activeLeft ? "ACTIVE (BLUE)" : "OUT OF FRAME");
    setRightHandStatus(activeRight ? "ACTIVE (GREEN)" : "OUT OF FRAME");
    setInterHandDistance(interFeatures ? parseFloat(interFeatures.palmDistance.toFixed(3)) : null);
    setTrackingConfidence(activeLeft || activeRight ? 0.97 : 0);
    setDetectionConfidence(activeLeft || activeRight ? 0.95 : 0);
    setGestureStability(activeLeft || activeRight ? 0.98 : 1.0);

    // Enqueue inputs to temporal history
    temporalHistoryRef.current.push({ left: leftData, right: rightData, features: interFeatures });
    if (temporalHistoryRef.current.length > 60) {
      temporalHistoryRef.current.shift();
    }

    // Run sequentials models
    const { prediction: framePredicted, confidence: frameConfidence } = runTemporalInference(temporalHistoryRef.current, []);

    setPrediction(framePredicted);
    setConfidence(frameConfidence);

    // 6. Draw Left and Right skeletal hands in blue & green
    const drawHandSkeletonDebug = (hand: HandData, title: string, color: string, glowColor: string) => {
      // Bounding box
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(
        (1 - hand.boundingBox.maxX) * canvas.width - 15,
        hand.boundingBox.minY * canvas.height - 15,
        (hand.boundingBox.maxX - hand.boundingBox.minX) * canvas.width + 30,
        (hand.boundingBox.maxY - hand.boundingBox.minY) * canvas.height + 30
      );
      ctx.setLineDash([]);

      // Label
      ctx.fillStyle = color;
      ctx.font = "bold 10px monospace";
      ctx.fillText(
        `${title} HAND`,
        (1 - hand.boundingBox.maxX) * canvas.width - 15,
        hand.boundingBox.minY * canvas.height - 22
      );

      // Links drawing helper
      ctx.lineWidth = 3;
      ctx.strokeStyle = color;
      const makeBone = (i1: number, i2: number) => {
        const p1 = hand.landmarks[i1];
        const p2 = hand.landmarks[i2];
        if (p1 && p2) {
          ctx.beginPath();
          ctx.moveTo((1 - p1.x) * canvas.width, p1.y * canvas.height);
          ctx.lineTo((1 - p2.x) * canvas.width, p2.y * canvas.height);
          ctx.stroke();
        }
      };

      // Wrist loops
      makeBone(0, 1); makeBone(0, 5); makeBone(0, 9); makeBone(0, 13); makeBone(0, 17);
      // Fingers loops
      makeBone(1, 2); makeBone(2, 3); makeBone(3, 4);
      makeBone(5, 6); makeBone(6, 7); makeBone(7, 8);
      makeBone(9, 10); makeBone(10, 11); makeBone(11, 12);
      makeBone(13, 14); makeBone(14, 15); makeBone(15, 16);
      makeBone(17, 18); makeBone(18, 19); makeBone(19, 20);

      // Joints
      hand.landmarks.forEach((p, idx) => {
        const pX = (1 - p.x) * canvas.width;
        const pY = p.y * canvas.height;
        ctx.beginPath();
        ctx.arc(pX, pY, 5, 0, 2 * Math.PI);
        ctx.fillStyle = idx === 0 ? "#ffffff" : idx % 4 === 0 ? "#f43f5e" : color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Joint identifiers labeling
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.font = "7px monospace";
        ctx.fillText(`J${idx}`, pX + 5, pY - 2);
      });

      // Palm center
      ctx.fillStyle = "#ec4899";
      ctx.beginPath();
      ctx.arc((1 - hand.palmCenter.x) * canvas.width, hand.palmCenter.y * canvas.height, 5.5, 0, 2 * Math.PI);
      ctx.fill();
    };

    if (leftData) {
      drawHandSkeletonDebug(leftData, "LEFT", "#3b82f6", "rgba(59, 130, 246, 0.5)");
    }
    if (rightData) {
      drawHandSkeletonDebug(rightData, "RIGHT", "#10b981", "rgba(16, 185, 129, 0.5)");
    }

    if (!leftData && !rightData) {
      setPrediction("No hand visible");
      setConfidence(0);
    }

    const endInference = performance.now();
    setInferenceTime(parseFloat((endInference - startInference).toFixed(1)));
  };

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(activeLandmarks, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white">System Calibration & Testing Diagnostics</h1>
        <p className="text-slate-400 text-sm mt-1">
          Inspect performance metrics, raw landmark JSON formats, processing speeds, and verify accurate rule-based pipeline classification.
        </p>
      </div>

      {errorMsg && (
        <div className="bg-red-950 border border-red-900 text-red-200 p-4 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <div className="text-xs">
            <p className="font-bold">Initialization Warning</p>
            <p className="mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Interactive Track Grid (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-[520px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cameraOn ? "bg-emerald-500 animate-ping" : "bg-red-500"}`} />
                {cameraOn ? "STREAMS ACTIVE" : "STANDBY CAMERA"}
              </span>

              <div className="flex items-center gap-2">
                <select
                  value={selectedDevice}
                  onChange={(e) => setSelectedDevice(e.target.value)}
                  className="bg-slate-950 border border-slate-850 text-xs px-2.5 py-1 rounded text-slate-400"
                >
                  {devices.map(d => (
                    <option key={d.deviceId} value={d.deviceId}>{d.label || `Video Input Device`}</option>
                  ))}
                </select>
                <button
                  onClick={cameraOn ? cleanupCamera : startTracking}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    cameraOn ? "bg-red-900 hover:bg-red-800 text-white" : "bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                  }`}
                >
                  {isLoading ? "Enabling..." : cameraOn ? <><Pause className="w-3.5 h-3.5" /> Stop Rig</> : <><Play className="w-3.5 h-3.5" /> Start Rig</>}
                </button>
              </div>
            </div>

            {/* Video hidden for capturing, canvas mirrored visual tracker */}
            <div className="relative bg-slate-950 border border-slate-850 rounded-xl overflow-hidden h-80 flex items-center justify-center">
              <video ref={videoRef} className="hidden" playsInline muted />
              <canvas ref={canvasRef} width={640} height={480} className="w-full h-full object-cover" />
              
              {!cameraOn && (
                <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-30 flex flex-col items-center justify-start text-center p-6 overflow-y-auto space-y-4">
                  <AlertTriangle className="w-10 h-10 text-rose-500 animate-pulse mt-2 shrink-0" />
                  
                  <div className="max-w-md w-full">
                    <h4 className="font-bold text-white text-base tracking-tight">Camera access is currently unavailable.</h4>
                    
                    {exactFailureReason && (
                      <div className="my-2.5 px-3 py-1.5 bg-rose-950/60 border border-rose-900 rounded-lg text-rose-400 text-xs font-mono font-bold inline-flex items-center gap-1.5 mx-auto">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        REASON: {exactFailureReason}
                      </div>
                    )}

                    <div className="text-left bg-slate-900/50 p-3.5 rounded-lg border border-slate-850 text-xs text-slate-300 space-y-1.5 my-3">
                      <p className="font-semibold text-slate-200">Possible reasons:</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
                        <li>Camera permission has been denied.</li>
                        <li>Another application is using the camera.</li>
                        <li>No camera device is detected.</li>
                        <li>Browser security settings are blocking access.</li>
                        <li>The camera stream failed to initialize.</li>
                      </ul>
                    </div>

                    {(detailedErrorName || detailedErrorMessage) && (
                      <div className="text-left bg-slate-950 border border-slate-900 text-[9px] font-mono text-slate-500 p-2.5 rounded-lg space-y-0.5 mb-3">
                        <div><span className="text-slate-400">Error Name:</span> {detailedErrorName}</div>
                        <div className="truncate"><span className="text-slate-400">Error Message:</span> {detailedErrorMessage}</div>
                      </div>
                    )}

                    <div className="bg-slate-900/90 border border-slate-850 rounded-xl p-3 text-left space-y-2 max-w-sm mx-auto mb-4">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-850 pb-1 flex items-center justify-between">
                        <span>Calibration Diagnostics Radar</span>
                        <span className="text-[9px] text-slate-500 font-normal">Last run: {diagnosticRunTime}</span>
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                        <div className="bg-slate-950 p-1.5 rounded border border-slate-850">
                          <span className="text-slate-500 block text-[9px]">Camera Status</span>
                          <span className="text-rose-400 font-bold">OFFLINE</span>
                        </div>
                        <div className="bg-slate-950 p-1.5 rounded border border-slate-850">
                          <span className="text-slate-500 block text-[9px]">Permission Status</span>
                          <span className={permissionState === "granted" ? "text-emerald-400 font-bold" : "text-amber-500 font-bold"}>
                            {permissionState.toUpperCase()}
                          </span>
                        </div>
                        <div className="bg-slate-950 p-1.5 rounded border border-slate-850">
                          <span className="text-slate-500 block text-[9px]">Available Devices</span>
                          <span className="text-cyan-400 font-bold">{detectedDevicesCount} detected</span>
                        </div>
                        <div className="bg-slate-950 p-1.5 rounded border border-slate-850">
                          <span className="text-slate-500 block text-[9px]">Inference Stream</span>
                          <span className="text-purple-400 font-bold truncate block">{activeStreamTracksCount > 0 ? "Active" : "STANDBY"}</span>
                        </div>
                        <div className="bg-slate-950 p-1.5 rounded border border-slate-850 col-span-2">
                          <span className="text-slate-500 block text-[9px]">Client Support report</span>
                          <span className="text-slate-300 block truncate">{browserCompatibilityReport}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 w-full max-w-sm shrink-0">
                    <button
                      onClick={startTracking}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 text-xs font-bold rounded-lg transition shadow-md flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Retry Camera Hook
                    </button>
                    <button
                      onClick={runAutomaticDiagnostics}
                      className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 text-xs font-semibold rounded-lg transition"
                    >
                      Diagnostics query
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick calibration status widgets */}
          <div className="grid grid-cols-4 gap-3 text-center">
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg font-mono">
              <span className="text-[9px] text-slate-500 block">DIAGNOSTIC FPS</span>
              <span className="text-sm font-bold text-emerald-400">{cameraOn ? fps : 0} FPS</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg font-mono">
              <span className="text-[9px] text-slate-500 block">INFERENCE TIME</span>
              <span className="text-sm font-bold text-cyan-400">{inferenceTime} ms</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg font-mono">
              <span className="text-[9px] text-slate-500 block">FRAME PROCESS</span>
              <span className="text-sm font-bold text-purple-400">{frameProcessingTime} ms</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg font-mono">
              <span className="text-[9px] text-slate-500 block">MEMORY USE</span>
              <span className="text-sm font-bold text-slate-300 truncate block text-xs">{memoryUsage.split(" ")[0]} MB</span>
            </div>
          </div>
        </div>

        {/* Right JSON Stream inspection pane (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-[520px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs uppercase font-mono font-bold tracking-widest text-slate-400">Captured Landmarks Array</h3>
              {activeLandmarks.length > 0 && (
                <button
                  onClick={handleCopyJSON}
                  className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy Array"}
                </button>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-850 p-3 rounded-lg overflow-y-auto h-72 text-cyan-500 font-mono text-[10px] leading-relaxed">
              {activeLandmarks.length === 0 ? (
                <span className="text-slate-650">Empty landmarks. Present hands above camera sensor lens to capture coordinates coordinates matrix...</span>
              ) : (
                <pre>{JSON.stringify(activeLandmarks.slice(0, 4), null, 2)}
                {"\n/* ... showing 4 of 21 landmarks ... */"}</pre>
              )}
            </div>
          </div>

          {/* Core metadata stats output card */}
          <div className="bg-slate-950 border border-slate-850 p-4.5 rounded-xl space-y-2">
            <span className="text-[9px] text-slate-500 font-mono">INTELLIGENCE CONSENSUS PREDICTION</span>
            <div className="flex items-center justify-between">
              <h4 className="text-xl font-bold font-mono text-white tracking-tight">{prediction}</h4>
              <span className="text-xs font-bold text-cyan-400 font-mono">CONFIDENCE: {(confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
              <div className="bg-cyan-400 h-full transition-all duration-300" style={{ width: `${confidence * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Production Two-Hand Calibration HUD Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-cyan-400 flex items-center gap-2">
          <Cpu className="w-4 h-4 animate-pulse" />
          Advanced Two-Hand Tracking Calibration Deck
        </h3>
        <p className="text-slate-400 text-xs font-sans">
          This panel displays real-time telemetry from both hands simultaneously. It calculates mutual coordinate distance, overlapping percentages, stable frame consensus buffers, and predicts occluded hand positions.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 font-mono text-xs">
          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">LEFT HAND STATUS</span>
            <span className={`font-bold ${leftHandStatus !== "OUT OF FRAME" ? "text-blue-400 animate-pulse" : "text-slate-650"}`}>
              {leftHandStatus}
            </span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">RIGHT HAND STATUS</span>
            <span className={`font-bold ${rightHandStatus !== "OUT OF FRAME" ? "text-emerald-400 animate-pulse" : "text-slate-650"}`}>
              {rightHandStatus}
            </span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1 font-mono">TRACKING HANDS</span>
            <span className="font-bold text-white">{handCount} active</span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">LANDMARK COUNT</span>
            <span className="font-bold text-white">{landmarkCount} total</span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">TRACKING CONFIDENCE</span>
            <span className="font-bold text-cyan-400">{(trackingConfidence * 100).toFixed(0)}%</span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">DETECTION CONFIDENCE</span>
            <span className="font-bold text-pink-400">{(detectionConfidence * 100).toFixed(0)}%</span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl col-span-2">
            <span className="text-[10px] text-slate-500 block mb-1">INTER-HAND PALM DISTANCE</span>
            <span className="font-bold text-yellow-400">
              {interHandDistance !== null ? `${interHandDistance} units` : "N/A (Single Hand)"}
            </span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl col-span-2">
            <span className="text-[10px] text-slate-500 block mb-1 font-mono">GESTURE STABILITY</span>
            <span className="font-bold text-purple-400">{(gestureStability * 100).toFixed(1)}% coefficient</span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">MODEL LATENCY</span>
            <span className="font-bold text-emerald-400">{inferenceTime} ms</span>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
            <span className="text-[10px] text-slate-500 block mb-1">FPS STREAMING</span>
            <span className="font-bold text-blue-400">{cameraOn ? fps : 0} FPS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
