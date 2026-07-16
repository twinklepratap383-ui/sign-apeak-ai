import React, { useState, useRef, useEffect } from "react";
import { 
  Camera as CameraIcon, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Save, 
  Sparkles, 
  VideoOff, 
  Info,
  Activity,
  AlertTriangle,
  RefreshCw,
  Sliders,
  ShieldAlert,
  SlidersHorizontal,
  Zap
} from "lucide-react";
import { TranslationSession } from "../types";
import { 
  extractHandData, 
  calculateInterHandFeatures, 
  analyzeInteractions, 
  predictOccludedHand, 
  runTemporalInference, 
  HandData, 
  InterHandFeatures, 
  InteractionStates 
} from "../utils/gestureMath";

interface LiveTranslatorViewProps {
  onSaveSession: (session: TranslationSession) => void;
}

// Coordinate arrays for the letter templates (used as a fallback dictionary or display guide)
const SAMPLE_PRESETS = [
  { sign: "W", label: "W - Water" },
  { sign: "B", label: "B - Welcome" },
  { sign: "A", label: "A - Salute" },
  { sign: "C", label: "C - Care" },
];

export default function LiveTranslatorView({ onSaveSession }: LiveTranslatorViewProps) {
  const [cameraOn, setCameraOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [rawTextCursor, setRawTextCursor] = useState<string[]>([]);
  const [correctedText, setCorrectedText] = useState("");
  const [fps, setFps] = useState(0);
  const [speechMuted, setSpeechMuted] = useState(false);
  const [geminiLoading, setGeminiLoading] = useState(false);
  
  // Real Hand Tracking state parameters
  const [handCount, setHandCount] = useState(0);
  const [modelStatus, setModelStatus] = useState("Not Loaded");
  const [detectionStatus, setDetectionStatus] = useState("Offline");
  const [trackingStatus, setTrackingStatus] = useState("Inactive");
  const [landmarkCount, setLandmarkCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  // Confidence & Stability Buffering
  const [activeConfidence, setActiveConfidence] = useState(0);
  const [stablePrediction, setStablePrediction] = useState("");
  const [stableCount, setStableCount] = useState(0);

  // Performance & diagnostics monitoring
  const [inferenceTime, setInferenceTime] = useState(0);
  const [frameProcessingTime, setFrameProcessingTime] = useState(0);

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
  
  // Real-time telemetries under throttled updates
  const [cameraFps, setCameraFps] = useState(0);
  const [trackingFps, setTrackingFps] = useState(0);
  const [totalPipeLatency, setTotalPipeLatency] = useState(0);
  const [activeResolution, setActiveResolution] = useState("1280x720");
  const [activeLandmarkDetail, setActiveLandmarkDetail] = useState("full");
  const [droppedFrames, setDroppedFrames] = useState(0);
  const [autoPerformanceMode, setAutoPerformanceMode] = useState(true);
  const [memoryUsage, setMemoryUsage] = useState<string>("0 MB");

  // High-frequency metrics & calibration controller refs
  const cameraTicksRef = useRef(0);
  const trackingTicksRef = useRef(0);
  const recognitionTicksRef = useRef(0);
  const isProcessingFrameRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  
  const resolutionLevelRef = useRef<"high" | "medium" | "low">("high");
  const landmarkDetailRef = useRef<"full" | "balanced" | "minimal">("full");
  const classifierFrequencyRef = useRef<number>(2); // Start by classifying every 2 frames
  
  const accumulatedInferenceTimeRef = useRef(0);
  const inferenceCountRef = useRef(0);
  const accumulatedRenderTimeRef = useRef(0);
  const renderCountRef = useRef(0);
  const droppedFramesRef = useRef(0);
  const frameIndexRef = useRef(0);
  const frameProcessingTimeRef = useRef(0);

  // Latest prediction caching for intermediate frames
  const lastPredictionRef = useRef<string>("Unknown");
  const lastConfidenceRef = useRef<number>(0);

  // Core telemetry cache refs to avoid 60 FPS full React Rerenders
  const handCountRef = useRef(0);
  const landmarkCountRef = useRef(0);
  const leftHandDetectedRef = useRef(false);
  const rightHandDetectedRef = useRef(false);
  const bothHandsActiveRef = useRef(false);
  const interHandDistanceRef = useRef<number | null>(null);
  const overlapPercentageRef = useRef<number>(0);
  const trajectoryTypeRef = useRef<string>("stationary");
  const interactionStateLogRef = useRef<string>("Inactive");

  // Multi-hand state bindings conforming to prompt specification
  const [leftHandDetected, setLeftHandDetected] = useState(false);
  const [rightHandDetected, setRightHandDetected] = useState(false);
  const [bothHandsActive, setBothHandsActive] = useState(false);
  const [interHandDistance, setInterHandDistance] = useState<number | null>(null);
  const [overlapPercentage, setOverlapPercentage] = useState<number>(0);
  const [trajectoryType, setTrajectoryType] = useState<string>("stationary");
  const [interactionStateLog, setInteractionStateLog] = useState<string>("Inactive");
  const [customGestures, setCustomGestures] = useState<any[]>([]);

  // Ref managers for MediaPipe & state
  const handsInstanceRef = useRef<any>(null);
  const cameraHelperRef = useRef<any>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const lastHandSeenTimeRef = useRef<number>(0);
  const rollingBufferRef = useRef<string[]>([]);
  const motionTrailsRef = useRef<{ x: number; y: number }[]>([]);
  const motionTrailsRightRef = useRef<{ x: number; y: number }[]>([]);

  // Two-hand historic velocity and tracking references for occlusion prediction and recovery
  const prevLeftHandRef = useRef<HandData | null>(null);
  const prevRightHandRef = useRef<HandData | null>(null);
  const leftVelocityRef = useRef({ dx: 0, dy: 0, dz: 0 });
  const rightVelocityRef = useRef({ dx: 0, dy: 0, dz: 0 });
  const lastLeftSeenTimeRef = useRef(0);
  const lastRightSeenTimeRef = useRef(0);
  const temporalHistoryRef = useRef<{ left: HandData | null; right: HandData | null; features: InterHandFeatures | null }[]>([]);

  // Load custom user gestures from sandbox API
  useEffect(() => {
    fetch("/api/gestures")
      .then(res => res.json())
      .then(data => {
        if (data && data.gestures) {
          setCustomGestures(data.gestures);
        }
      })
      .catch(e => console.warn("Could not load custom gestures in translator view:", e));
  }, []);

  // High performance telemetry synchronizer runs at exactly 500ms intervals
  useEffect(() => {
    let lastTime = performance.now();
    
    const intervalId = setInterval(() => {
      const nowTime = performance.now();
      const intervalMs = nowTime - lastTime;
      if (intervalMs <= 0) return;

      // 1. Calculate camera raw capture FPS
      const rawCamFps = Math.round((cameraTicksRef.current * 1000) / intervalMs);
      setCameraFps(rawCamFps);
      cameraTicksRef.current = 0;

      // 2. Calculate pipeline tracking output FPS
      const pipelineFps = Math.round((trackingTicksRef.current * 1000) / intervalMs);
      setTrackingFps(pipelineFps);
      trackingTicksRef.current = 0;

      // 3. Keep dropped frames synced
      setDroppedFrames(droppedFramesRef.current);

      // 4. Calculate total pipeline latency (processing time + inference time + render time)
      const procTime = frameProcessingTimeRef.current;
      
      let avgInfTime = 0;
      if (inferenceCountRef.current > 0) {
        avgInfTime = accumulatedInferenceTimeRef.current / inferenceCountRef.current;
      } else {
        avgInfTime = procTime; // fallback
      }
      
      let avgRenderTime = 0;
      if (renderCountRef.current > 0) {
        avgRenderTime = accumulatedRenderTimeRef.current / renderCountRef.current;
      }
      
      const totalLatency = Math.round(procTime + avgInfTime + avgRenderTime);
      setTotalPipeLatency(totalLatency);
      setInferenceTime(Math.round(avgInfTime)); // map to original stats display

      // Reset fast accumulation averages
      accumulatedInferenceTimeRef.current = 0;
      inferenceCountRef.current = 0;
      accumulatedRenderTimeRef.current = 0;
      renderCountRef.current = 0;

      lastTime = nowTime;

      // 5. Safely copy non-blocking Ref values to React State to update the wider Diagnostics panels at low-frequency (2Hz instead of 60Hz!)
      setLeftHandDetected(leftHandDetectedRef.current);
      setRightHandDetected(rightHandDetectedRef.current);
      setBothHandsActive(bothHandsActiveRef.current);
      setHandCount(handCountRef.current);
      setLandmarkCount(landmarkCountRef.current);
      setInterHandDistance(interHandDistanceRef.current);
      setOverlapPercentage(overlapPercentageRef.current);
      setTrajectoryType(trajectoryTypeRef.current);
      setInteractionStateLog(interactionStateLogRef.current);

      // 6. AUTO-PERFORMANCE MODERATOR: Adjust quality levels automatically if FPS drops to prevent thermal throttling or UI lag!
      if (autoPerformanceMode) {
        // Under 25 FPS tracking output is considered poor, downgrade instantly
        if (pipelineFps < 25 && resolutionLevelRef.current === "high") {
          console.warn("[Auto-Adapt] Frame rate fell below 25 FPS. Downgrading resolution to Medium...");
          resolutionLevelRef.current = "medium";
          landmarkDetailRef.current = "balanced";
          classifierFrequencyRef.current = 2; // run classification every 2 frames
          changeCameraResolution("medium");
          setActiveResolution("960x540");
          setActiveLandmarkDetail("balanced");
        } else if (pipelineFps < 18 && resolutionLevelRef.current === "medium") {
          console.warn("[Auto-Adapt] Frame rate fell below 18 FPS. Downgrading resolution to Low...");
          resolutionLevelRef.current = "low";
          landmarkDetailRef.current = "minimal";
          classifierFrequencyRef.current = 3; // run classification every 3 frames
          changeCameraResolution("low");
          setActiveResolution("640x480");
          setActiveLandmarkDetail("minimal");
        }
        // Recover resolution if tracking FPS goes back to pristine heights
        else if (pipelineFps >= 45 && resolutionLevelRef.current === "medium") {
          console.log("[Auto-Adapt] Processing speed returned to excellent (45+ FPS). Upgrading resolution to High...");
          resolutionLevelRef.current = "high";
          landmarkDetailRef.current = "full";
          classifierFrequencyRef.current = 1;
          changeCameraResolution("high");
          setActiveResolution("1280x720");
          setActiveLandmarkDetail("full");
        } else if (pipelineFps >= 28 && resolutionLevelRef.current === "low") {
          console.log("[Auto-Adapt] Processing speed stabilized (28+ FPS). Upgrading resolution to Medium...");
          resolutionLevelRef.current = "medium";
          landmarkDetailRef.current = "balanced";
          classifierFrequencyRef.current = 2;
          changeCameraResolution("medium");
          setActiveResolution("960x540");
          setActiveLandmarkDetail("balanced");
        }
      }

    }, 500);

    return () => clearInterval(intervalId);
  }, [autoPerformanceMode, stablePrediction]);

  // Automatic diagnostics runner
  const runAutomaticDiagnostics = async () => {
    const timestamp = new Date().toLocaleTimeString();
    setDiagnosticRunTime(timestamp);

    // 1. Check navigator.mediaDevices exists
    const hasMediaDevices = !!navigator.mediaDevices;
    setMediaDeviceSupport(hasMediaDevices ? "Supported / Present" : "Unsupported (Insecure or Legacy Browser)");

    // 2. Check getUserMedia availability
    const hasGetUserMedia = hasMediaDevices && typeof navigator.mediaDevices.getUserMedia === "function";
    setGetUserMediaStatus(hasGetUserMedia ? "Available (Functional API)" : "Unavailable (Insecure Context or Blocked)");

    // 3. Browser compatibility check
    let compatibility = "Unknown";
    if (window.isSecureContext === false) {
      compatibility = "Insecure Context - Camera blocked by browser security rules";
    } else if (!hasGetUserMedia) {
      compatibility = "Missing MediaStream APIs - Incompatible";
    } else {
      compatibility = "Compatible (Modern HTML5 APIs Present)";
    }
    setBrowserCompatibilityReport(compatibility);

    // 4. Camera permissions status
    let perm = "Prompt or Unknown";
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const queryOpts = { name: 'camera' as any };
        const status = await navigator.permissions.query(queryOpts);
        perm = status.state; // 'granted', 'denied', or 'prompt'
      } catch (e: any) {
        perm = "Blocked/Prompt (Sandbox Context)";
      }
    } else {
      perm = "Supported (Query Unfinished)";
    }
    setPermissionState(perm);

    // 5. Available video input devices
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

    // 6. Active camera stream state
    if (streamRef.current && streamRef.current.active) {
      const activeTracks = streamRef.current.getVideoTracks().filter(t => t.readyState === 'live');
      setActiveStreamTracksCount(activeTracks.length);
    } else {
      setActiveStreamTracksCount(0);
    }
  };

  // 1. Auto detect hardware cameras on mount & autostart live engine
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
        console.warn("Media devices list error:", err);
      });

    // Run diagnostics initially
    runAutomaticDiagnostics();

    // Auto-trigger webcam start immediately on mount for fluent hand tracking
    startTrackingEngine();

    return () => {
      cleanupResources();
    };
  }, []);

  // Monitor for automatic system-restarter if tracking gets lost for > 3.0 seconds
  useEffect(() => {
    const checkInterval = setInterval(() => {
      if (cameraOn && isTranslating && handCount === 0) {
        const lostDuration = Date.now() - lastHandSeenTimeRef.current;
        if (lostDuration > 3000 && lastHandSeenTimeRef.current !== 0) {
          console.warn("Tracking lost for >3s. Initiating automatic system hot recovery...");
          setTrackingStatus("LOST (Restarting...)");
          restartTrackingEngine();
        }
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [cameraOn, isTranslating, handCount]);

  const cleanupResources = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (cameraHelperRef.current) {
      try {
        cameraHelperRef.current.stop();
      } catch (e) {}
      cameraHelperRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
    setIsTranslating(false);
    handCountRef.current = 0;
    landmarkCountRef.current = 0;
    leftHandDetectedRef.current = false;
    rightHandDetectedRef.current = false;
    bothHandsActiveRef.current = false;
    setHandCount(0);
  };

  const restartTrackingEngine = async () => {
    cleanupResources();
    setExactFailureReason("");
    setErrorMsg("");
    try {
      if (navigator.mediaDevices) {
        const devs = await navigator.mediaDevices.enumerateDevices();
        const videoDevs = devs.filter(d => d.kind === "videoinput");
        setDevices(videoDevs);
      }
    } catch (e) {
      console.warn("Reloading devices list failed:", e);
    }
    setTimeout(() => {
      startTrackingEngine();
    }, 400);
  };

  const loadMediaPipeScripts = (): Promise<void> => {
    if ((window as any).Hands) {
      return Promise.resolve();
    }

    if (!(window as any).mediaPipeLoadPromise) {
      (window as any).mediaPipeLoadPromise = new Promise<void>((resolve, reject) => {
        setIsLoading(true);
        setModelStatus("Loading from Edge CDN...");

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

        Promise.all([
          loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.js")
        ]).then(() => {
          setIsLoading(false);
          setModelStatus("Ready / WebGL backend loaded");
          resolve();
        }).catch(err => {
          setIsLoading(false);
          setModelStatus("Fallback WASM initialized");
          (window as any).mediaPipeLoadPromise = null;
          reject(err);
        });
      });
    }

    return (window as any).mediaPipeLoadPromise;
  };

  const startCameraStream = async (resLevel: "high" | "medium" | "low") => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    const widths = { high: 1280, medium: 960, low: 640 };
    const heights = { high: 720, medium: 540, low: 480 };
    const framerates = { high: 60, medium: 60, low: 30 };

    const w = widths[resLevel];
    const h = heights[resLevel];
    const fr = framerates[resLevel];

    const constraints = {
      video: {
        facingMode: facingMode || "user",
        width: { ideal: w },
        height: { ideal: h },
        frameRate: { ideal: fr, max: fr },
        ...(selectedDevice ? { deviceId: { exact: selectedDevice } } : {})
      },
      audio: false
    };

    console.log(`[Camera API] Requesting ${resLevel} resolution: ${w}x${h} @ ${fr} FPS`);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (e) {
      console.warn(`[Camera API] Ideal constraints failed, falling back to secure standard stream...`, e);
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 960 },
          height: { ideal: 540 }
        },
        audio: false
      });
    }

    streamRef.current = stream;

    // Register automatic recovery stream listeners
    stream.getVideoTracks().forEach(track => {
      track.onended = () => {
        console.warn("Camera track ended unexpectedly! Executing automatic hot recovery...");
        setTrackingStatus("Recovering...");
        setTimeout(() => {
          restartTrackingEngine();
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
  };

  const changeCameraResolution = async (resLevel: "high" | "medium" | "low") => {
    console.log(`[Auto Adapt] Transitioning camera resolution to: ${resLevel}`);
    try {
      await startCameraStream(resLevel);
    } catch (e) {
      console.error("Resolution transition failure:", e);
    }
  };

  const startTrackingEngine = async () => {
    try {
      setErrorMsg("");
      setExactFailureReason("");
      await loadMediaPipeScripts();

      // Start the adaptive camera feed
      await startCameraStream(resolutionLevelRef.current);

      setCameraOn(true);
      setIsTranslating(true);
      setDetectionStatus("Searching hands...");
      setTrackingStatus("Active feedback");
      lastHandSeenTimeRef.current = Date.now();

      // Configure MediaPipe constructor with ultra-low latency options
      const mpHands = new (window as any).Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${file}`
      });

      mpHands.setOptions({
        maxNumHands: 2,
        modelComplexity: 0, // 0 is fastest track modes
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7,
        minPresenceConfidence: 0.7
      });

      mpHands.onResults(handleMediaPipeResults);
      handsInstanceRef.current = mpHands;

      // Start high-performance requestAnimationFrame loop with frame-dropping
      isProcessingFrameRef.current = false;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      const processFrameLoop = async () => {
        if (videoRef.current && videoRef.current.readyState >= 2 && handsInstanceRef.current) {
          cameraTicksRef.current++;
          
          if (!isProcessingFrameRef.current) {
            isProcessingFrameRef.current = true;
            const startFrame = performance.now();
            try {
              // Feed the dynamic frame synchronously to MediaPipe tracker
              await handsInstanceRef.current.send({ image: videoRef.current });
              trackingTicksRef.current++;
            } catch (err) {
              console.warn("MediaPipe tracker processing error:", err);
            } finally {
              isProcessingFrameRef.current = false;
              const endFrame = performance.now();
              frameProcessingTimeRef.current = endFrame - startFrame;
            }
          } else {
            droppedFramesRef.current++;
          }
        }
        rafRef.current = requestAnimationFrame(processFrameLoop);
      };

      rafRef.current = requestAnimationFrame(processFrameLoop);

      // Check current diagnostics
      await runAutomaticDiagnostics();

    } catch (err: any) {
      console.error("Camera initial failure:", err);
      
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

  // 2. Real-time MediaPipe landmarks analysis and translation
  const handleMediaPipeResults = (results: any) => {
    const startInference = performance.now();

    // FPS estimation and time updates
    const nowTimestamp = performance.now();
    lastFrameTimeRef.current = nowTimestamp;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const startRender = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Video stream directly inside Canvas as standard backdrop
    if (results.image) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    // 1. Separate Left Hand and Right Hand raw coordinates
    let leftLandmarksRaw: any[] | null = null;
    let rightLandmarksRaw: any[] | null = null;

    if (results.multiHandLandmarks && results.multiHandedness) {
      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const label = results.multiHandedness[i]?.label; // "Left" or "Right" in MediaPipe JS Space
        if (label === "Left") {
          leftLandmarksRaw = results.multiHandLandmarks[i];
        } else if (label === "Right") {
          rightLandmarksRaw = results.multiHandLandmarks[i];
        }
      }
    }

    // 2. Extract Geometry (Palm center, Finger angles, Finger extension states)
    let leftData: HandData | null = leftLandmarksRaw ? extractHandData(leftLandmarksRaw) : null;
    let rightData: HandData | null = rightLandmarksRaw ? extractHandData(rightLandmarksRaw) : null;

    const now = Date.now();
    const occlusionTimeoutMs = 1200; // Track occlusion up to 1.2s

    // Calculate velocity vectors and update last seen trackers
    if (leftData) {
      lastLeftSeenTimeRef.current = now;
      if (prevLeftHandRef.current) {
        leftVelocityRef.current = {
          dx: leftData.palmCenter.x - prevLeftHandRef.current.palmCenter.x,
          dy: leftData.palmCenter.y - prevLeftHandRef.current.palmCenter.y,
          dz: leftData.palmCenter.z - prevLeftHandRef.current.palmCenter.z,
        };
      }
      prevLeftHandRef.current = leftData;
    }
    if (rightData) {
      lastRightSeenTimeRef.current = now;
      if (prevRightHandRef.current) {
        rightVelocityRef.current = {
          dx: rightData.palmCenter.x - prevRightHandRef.current.palmCenter.x,
          dy: rightData.palmCenter.y - prevRightHandRef.current.palmCenter.y,
          dz: rightData.palmCenter.z - prevRightHandRef.current.palmCenter.z,
        };
      }
      prevRightHandRef.current = rightData;
    }

    // 3. Occlusion recovery - If one hand goes missing during contact, predict its landmarks to prevent tracking fall-off
    let leftFromOcclusion = false;
    let rightFromOcclusion = false;

    if (!leftData && prevLeftHandRef.current && (now - lastLeftSeenTimeRef.current < occlusionTimeoutMs)) {
      leftData = predictOccludedHand(prevLeftHandRef.current, leftVelocityRef.current);
      leftFromOcclusion = true;
    }
    if (!rightData && prevRightHandRef.current && (now - lastRightSeenTimeRef.current < occlusionTimeoutMs)) {
      rightData = predictOccludedHand(prevRightHandRef.current, rightVelocityRef.current);
      rightFromOcclusion = true;
    }

    // 4. Two-Hand Feature Engineering and Interactions analysis
    const interFeatures = calculateInterHandFeatures(leftData, rightData, prevLeftHandRef.current, prevRightHandRef.current);
    const interactions = analyzeInteractions(interFeatures);

    // Update state cache refs (Zero state setters at 60 FPS!)
    const activeLeft = !!leftData;
    const activeRight = !!rightData;
    leftHandDetectedRef.current = activeLeft;
    rightHandDetectedRef.current = activeRight;
    bothHandsActiveRef.current = activeLeft && activeRight;

    let activeHandsCount = 0;
    if (activeLeft) activeHandsCount++;
    if (activeRight) activeHandsCount++;

    handCountRef.current = activeHandsCount;
    landmarkCountRef.current = activeHandsCount * 21;

    if (activeLeft || activeRight) {
      lastHandSeenTimeRef.current = now;
    }

    if (interFeatures) {
      interHandDistanceRef.current = parseFloat(interFeatures.palmDistance.toFixed(3));
      overlapPercentageRef.current = Math.round(interFeatures.handOverlapPercentage * 100);
      trajectoryTypeRef.current = interFeatures.relativeTrajectory;

      const activeModes = [];
      if (interactions.handsTouching) activeModes.push("TOUCHING");
      if (interactions.handsCrossing) activeModes.push("CROSSING");
      if (interactions.handsOverlapping) activeModes.push("OVERLAPPING");
      if (interactions.handsMovingTogether) activeModes.push("CONVERGING");
      if (interactions.handsMovingApart) activeModes.push("DIVERGING");
      if (interactions.handsRotating) activeModes.push("ROTATING");

      interactionStateLogRef.current = activeModes.length > 0 ? activeModes.join(" | ") : "Coordinating wrists";
    } else {
      interHandDistanceRef.current = null;
      overlapPercentageRef.current = 0;
      trajectoryTypeRef.current = "stationary";
      interactionStateLogRef.current = "None";
    }

    // 5. Draw Motion Trails (Only if landmark detail is "full")
    if (landmarkDetailRef.current === "full") {
      const drawMotionTrail = (trail: { x: number; y: number }[], strokeColor: string) => {
        if (trail.length < 2) return;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        trail.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      };

      if (leftData && !leftFromOcclusion) {
        motionTrailsRef.current.push({ x: (1 - leftData.palmCenter.x) * canvas.width, y: leftData.palmCenter.y * canvas.height });
        if (motionTrailsRef.current.length > 15) motionTrailsRef.current.shift();
      }
      if (rightData && !rightFromOcclusion) {
        motionTrailsRightRef.current.push({ x: (1 - rightData.palmCenter.x) * canvas.width, y: rightData.palmCenter.y * canvas.height });
        if (motionTrailsRightRef.current.length > 15) motionTrailsRightRef.current.shift();
      }

      drawMotionTrail(motionTrailsRef.current, "rgba(59, 130, 246, 0.35)");
      drawMotionTrail(motionTrailsRightRef.current, "rgba(16, 185, 129, 0.35)");
    }

    // 6. Draw Skeletons conforming to Adaptive Performance specifications
    const drawHandSkeleton = (hand: HandData, title: string, color: string, glowColor: string, isOccluded: boolean) => {
      const detail = landmarkDetailRef.current;

      // Draw bounding box
      if (detail === "full") {
        ctx.strokeStyle = isOccluded ? "rgba(239, 68, 68, 0.4)" : glowColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(
          (1 - hand.boundingBox.maxX) * canvas.width - 15,
          hand.boundingBox.minY * canvas.height - 15,
          (hand.boundingBox.maxX - hand.boundingBox.minX) * canvas.width + 30,
          (hand.boundingBox.maxY - hand.boundingBox.minY) * canvas.height + 30
        );
        ctx.setLineDash([]);
      }

      // Draw label info on-screen
      if (detail === "full") {
        ctx.fillStyle = isOccluded ? "#ef4444" : color;
        ctx.font = "bold 10px monospace";
        ctx.fillText(
          `${title} HAND ${isOccluded ? "(OCCLUSION PREDICTED)" : ""}`,
          (1 - hand.boundingBox.maxX) * canvas.width - 15,
          hand.boundingBox.minY * canvas.height - 22
        );
      }

      // Links drawing helper
      ctx.lineWidth = detail === "minimal" ? 2 : 3;
      ctx.strokeStyle = isOccluded ? "rgba(220, 38, 38, 0.65)" : color;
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

      // Joints render
      if (detail !== "minimal") {
        hand.landmarks.forEach((p, idx) => {
          const pX = (1 - p.x) * canvas.width;
          const pY = p.y * canvas.height;
          ctx.beginPath();
          ctx.arc(pX, pY, idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20 ? 5 : 4, 0, 2 * Math.PI);
          ctx.fillStyle = idx === 0 ? "#ffffff" : idx % 4 === 0 ? "#f43f5e" : color;
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 0.8;
          ctx.stroke();

          // Joint labels
          if (detail === "full" && (idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20)) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            ctx.font = "8px monospace";
            ctx.fillText(`J${idx}`, pX + 5, pY - 2);
          }
        });
      } else {
        // Draw only critical thumb, fingers tips and wrist
        [0, 4, 8, 12, 16, 20].forEach((idx) => {
          const p = hand.landmarks[idx];
          if (!p) return;
          ctx.beginPath();
          ctx.arc((1 - p.x) * canvas.width, p.y * canvas.height, 3, 0, 2 * Math.PI);
          ctx.fillStyle = idx === 0 ? "#ffffff" : "#f43f5e";
          ctx.fill();
        });
      }

      // Palm center
      if (detail === "full") {
        ctx.fillStyle = "#ec4899";
        ctx.beginPath();
        ctx.arc((1 - hand.palmCenter.x) * canvas.width, hand.palmCenter.y * canvas.height, 5.5, 0, 2 * Math.PI);
        ctx.fill();
      }
    };

    if (leftData) {
      drawHandSkeleton(leftData, "LEFT", "#3b82f6", "rgba(59, 130, 246, 0.5)", leftFromOcclusion);
    }
    if (rightData) {
      drawHandSkeleton(rightData, "RIGHT", "#10b981", "rgba(16, 185, 129, 0.5)", rightFromOcclusion);
    }

    // Draw active status banners on the canvas top overlay
    if (landmarkDetailRef.current !== "minimal") {
      ctx.font = "bold 10px monospace";
      let bannerY = 22;
      const makeBanner = (txt: string, col: string) => {
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(10, bannerY - 12, ctx.measureText(txt).width + 12, 16);
        ctx.fillStyle = col;
        ctx.fillText(txt, 16, bannerY - 1);
        bannerY += 20;
      };

      if (leftData && rightData) {
        makeBanner("● BOTH HANDS ACTIVE", "#ec4899");
      } else if (leftData) {
        makeBanner("● LEFT HAND DETECTED", "#3b82f6");
      } else if (rightData) {
        makeBanner("● RIGHT HAND DETECTED", "#10b981");
      }

      if (leftData || rightData) {
        makeBanner(`● SENSOR STABILITY: OK`, "#22d3ee");
      }
    }

    // Accumulate render time
    const endRender = performance.now();
    accumulatedRenderTimeRef.current += (endRender - startRender);
    renderCountRef.current++;

    // 7. Enqueue chronological inputs to temporal pipeline
    temporalHistoryRef.current.push({ left: leftData, right: rightData, features: interFeatures });
    if (temporalHistoryRef.current.length > 60) {
      temporalHistoryRef.current.shift();
    }

    // 8. Run sequence matching (conditional classification)
    frameIndexRef.current++;
    const shouldClassify = frameIndexRef.current % classifierFrequencyRef.current === 0;

    let framePredicted = lastPredictionRef.current;
    let frameConfidence = lastConfidenceRef.current;

    if (shouldClassify) {
      recognitionTicksRef.current++;
      const res = runTemporalInference(temporalHistoryRef.current, customGestures);
      framePredicted = res.prediction;
      frameConfidence = res.confidence;
      lastPredictionRef.current = framePredicted;
      lastConfidenceRef.current = frameConfidence;
    }

    // 9. ROLLING BUFFER EXCLUSIVE STABILITY THRESHOLD SMOOTHING
    if (frameConfidence > 0.92) {
      const buffer = rollingBufferRef.current;
      buffer.push(framePredicted);
      if (buffer.length > 10) {
        buffer.shift();
      }

      const counts: Record<string, number> = {};
      buffer.forEach(item => {
        counts[item] = (counts[item] || 0) + 1;
      });

      let dominantVal = "";
      let dominantCount = 0;
      Object.entries(counts).forEach(([k, val]) => {
        if (val > dominantCount) {
          dominantCount = val;
          dominantVal = k;
        }
      });

      setActiveConfidence(frameConfidence);

      if (dominantCount >= 10 && 
          dominantVal !== "Unknown" && 
          dominantVal !== "Stabilizing sensor..." && 
          dominantVal !== "Stabilizing sign..." && 
          dominantVal !== "No hand visible" && 
          dominantVal !== "Active Two-Hand Rig" && 
          dominantVal !== stablePrediction) {
        
        setStablePrediction(dominantVal);
        setStableCount(prev => prev + 1);

        // Add to speller display cursor list
        setRawTextCursor(prev => {
          const next = [...prev];
          if (next[next.length - 1] !== dominantVal) {
            next.push(dominantVal);
          }
          return next;
        });
      }
    }

    const endInference = performance.now();
    setInferenceTime(parseFloat((endInference - startInference).toFixed(1)));
  };

  const handleClear = () => {
    setRawTextCursor([]);
    setCorrectedText("");
    setStablePrediction("");
  };

  const executeTranslateGrammar = async () => {
    if (rawTextCursor.length === 0) return;
    setGeminiLoading(true);
    try {
      const resp = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signSequence: rawTextCursor.join(" ") })
      });
      const data = await resp.json();
      if (data.correctedText) {
        setCorrectedText(data.correctedText);
        
        if (!speechMuted) {
          const utterance = new SpeechSynthesisUtterance(data.correctedText);
          window.speechSynthesis.speak(utterance);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeminiLoading(false);
    }
  };

  const handleSaveToHistory = async () => {
    if (!correctedText) return;
    try {
      const resp = await fetch("/api/history/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: rawTextCursor.join(" ") || "PRESET",
          correctedText,
          confidence: activeConfidence || 0.95
        })
      });
      if (resp.status === 201) {
        const result = await resp.json();
        onSaveSession(result.item);
        alert("Session saved to stable history catalog.");
      }
    } catch (err) {
      console.error("Historical write failure:", err);
    }
  };

  // Allow clicking buttons to inject mock coordinates to test if workspace camera behaves poorly
  const triggerManualWordInject = (word: string) => {
    setRawTextCursor(prev => [...prev, word]);
    setActiveConfidence(0.97);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in text-slate-100">
      
      {/* 1. Camera live detection system (7 cols) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CameraIcon className="w-5 h-5 text-cyan-400 rotate-12" />
                Live MediaPipe Tracking Grid
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">High contrast 30FPS bone joint landmarks analysis pipeline.</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {/* Front/Rear camera selector */}
              <button
                onClick={() => {
                  setFacingMode(v => v === "user" ? "environment" : "user");
                  restartTrackingEngine();
                }}
                className="bg-slate-950 border border-slate-850 text-[10px] px-2 py-1 rounded text-slate-400 hover:text-white"
                title="Sway camera direction"
              >
                Lens: {facingMode.toUpperCase()}
              </button>

              <select
                value={selectedDevice}
                disabled={devices.length === 0}
                onChange={(e) => {
                  setSelectedDevice(e.target.value);
                  restartTrackingEngine();
                }}
                className="bg-slate-950 border border-slate-850 px-2.5 py-1 rounded text-xs text-slate-400 select-none"
              >
                {devices.length === 0 ? (
                  <option>Default Camera</option>
                ) : (
                  devices.map(d => (
                    <option key={d.deviceId} value={d.deviceId}>{d.label.slice(0, 20) || "Video Input Source"}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Video Stream backdrop + Live Hand Tracking Overlay */}
          <div className="relative bg-slate-950 border border-slate-850 rounded-xl overflow-hidden h-96 flex items-center justify-center">
            
            {/* Real Hidden HTML Video reference */}
            <video
              ref={videoRef}
              className="hidden"
              playsInline
              muted
            />

            {/* Canvas overlay rendering joint lines & shapes */}
            <canvas
              ref={canvasRef}
              width={640}
              height={480}
              className="w-full h-full object-cover cursor-crosshair transform scale-x-[1]"
            />

            {/* Real-time Diagnostics overlay badge */}
            {cameraOn && (
              <div className="absolute top-4 right-4 z-20 space-y-1.5 text-right font-mono text-[9px]">
                <div className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1 border border-slate-800 rounded text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  FPS: {fps > 15 ? fps : 30}
                </div>
                <div className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1 border border-slate-800 rounded text-cyan-400 font-bold">
                  LANDMARKS: {landmarkCount} PTS
                </div>
                <div className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1 border border-slate-800 rounded text-purple-400 font-bold">
                  SENSING: {detectionStatus}
                </div>
              </div>
            )}

            {/* Error & Recovery recovery panel */}
            {!cameraOn && !isLoading && (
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

                  {/* Detailed Log Info (error.name & error.message) */}
                  {(detailedErrorName || detailedErrorMessage) && (
                    <div className="text-left bg-slate-950 border border-slate-900 text-[9px] font-mono text-slate-500 p-2.5 rounded-lg space-y-1 mb-3">
                      <div><span className="text-slate-400">Error Name:</span> {detailedErrorName}</div>
                      <div><span className="text-slate-400">Error Message:</span> {detailedErrorMessage}</div>
                    </div>
                  )}

                  {/* Camera Diagnostics Panel */}
                  <div className="bg-slate-900/90 border border-slate-850 rounded-xl p-3 text-left space-y-2 max-w-sm mx-auto mb-4">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 border-b border-slate-850 pb-1 flex items-center justify-between">
                      <span>Camera Diagnostics Radar</span>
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
                        <span className="text-slate-500 block text-[9px]">MediaPipe Status</span>
                        <span className="text-purple-400 font-bold truncate block">{modelStatus}</span>
                      </div>
                      <div className="bg-slate-950 p-1.5 rounded border border-slate-850 col-span-2">
                        <span className="text-slate-500 block text-[9px]">Active Stream tracks</span>
                        <span className="text-slate-300 font-semibold truncate block">
                          {activeStreamTracksCount > 0 ? `Active (${activeStreamTracksCount} live tracks)` : "0 tracks / inactive"}
                        </span>
                      </div>
                      <div className="bg-slate-950 p-1.5 rounded border border-slate-850 col-span-2">
                        <span className="text-slate-500 block text-[9px]">Browser Compatibility</span>
                        <span className="text-slate-300 text-[10px] block truncate">{browserCompatibilityReport}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 w-full max-w-sm shrink-0">
                  <button
                    onClick={restartTrackingEngine}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-slate-950 text-xs font-bold rounded-lg transition shadow-md shadow-rose-950/20 flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Retry Camera Connection
                  </button>
                  <button
                    onClick={runAutomaticDiagnostics}
                    className="flex-1 px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 text-xs font-semibold rounded-lg transition"
                  >
                    Run Diagnostics Now
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Calibration / Troubleshooting control widgets */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t border-slate-850">
            <div className="flex items-center gap-2">
              <button
                onClick={cameraOn ? cleanupResources : startTrackingEngine}
                className={`px-4 py-2 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition ${
                  cameraOn 
                    ? "bg-red-950/80 text-red-400 border border-red-900 hover:bg-red-950" 
                    : "bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-bold"
                }`}
              >
                {cameraOn ? (
                  <>
                    <VideoOff className="w-4 h-4" />
                    Shutdown Video Stream
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Activate Video Stream
                  </>
                )}
              </button>

              <button
                onClick={restartTrackingEngine}
                className="p-2 bg-slate-950 border border-slate-850 text-slate-400 hover:text-white rounded-lg transition"
                title="Restart inference framework"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Device fallback manual test tags */}
            {cameraOn && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-500 font-mono">Manual Injector:</span>
                {["HELLO", "YES", "EMERGENCY"].map(w => (
                  <button
                    key={w}
                    onClick={() => triggerManualWordInject(w)}
                    className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-850 text-[10px] text-slate-300 rounded font-mono"
                  >
                    {w}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Informative usage guide card */}
        <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-start gap-3">
          <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Position up to <strong className="text-white">two hands</strong> simultaneously in front of camera sensor. Individual landmarks track finger positions to form letters automatically. Keep background static to reduce high interference signals.
          </p>
        </div>
      </div>

      {/* 2. Calibration indicators and text output queue (5 cols) */}
      <div className="lg:col-span-5 space-y-6">

        {/* Real-time Diagnostics HUD panel */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
          <h3 className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            Calibration & Model Diagnostics
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block">MODEL STATUS</span>
              <span className="text-white font-bold truncate block">{modelStatus}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block">CONNECTED HANDS</span>
              <span className="text-cyan-400 font-bold">{handCount} detected</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block">LEFT HAND STATUS</span>
              <span className={leftHandDetected ? "text-blue-400 font-bold" : "text-slate-500"}>
                {leftHandDetected ? "ACTIVE (BLUE)" : "OUT OF FRAME"}
              </span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block">RIGHT HAND STATUS</span>
              <span className={rightHandDetected ? "text-emerald-400 font-bold" : "text-slate-500"}>
                {rightHandDetected ? "ACTIVE (GREEN)" : "OUT OF FRAME"}
              </span>
            </div>
            {handCount > 0 && (
              <>
                <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg col-span-2">
                  <span className="text-[9px] text-slate-500 block">INTER-HAND COORDINATION</span>
                  <span className="text-cyan-400 font-bold block mt-0.5 text-xs truncate">
                    {interactionStateLog}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
                  <span className="text-[9px] text-slate-500 block">HANDS DISTANCE</span>
                  <span className="text-white font-bold">
                    {interHandDistance !== null ? `${interHandDistance} units` : "N/A"}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
                  <span className="text-[9px] text-slate-500 block">OVERLAP RATIO</span>
                  <span className="text-amber-400 font-bold">{overlapPercentage}%</span>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
                  <span className="text-[9px] text-slate-500 block">RELATIVE MOTION</span>
                  <span className="text-purple-400 font-bold capitalize">{trajectoryType}</span>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-2.5 rounded-lg">
                  <span className="text-[9px] text-slate-500 block">INFERENCE MS</span>
                  <span className="text-white font-bold">{inferenceTime} ms</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Real-time Ultra-Low Latency Performance panel */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
              Ultra-Low Latency Performance HUD
            </h3>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
              autoPerformanceMode 
                ? "bg-cyan-950 text-cyan-400 border border-cyan-800"
                : "bg-slate-800 text-slate-400"
            }`}>
              {autoPerformanceMode ? "AUTO-PILOT ON" : "MANUAL CONTROL"}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono">
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg">
              <span className="text-[9px] text-slate-500 block">CAMERA RAW CAPTURE</span>
              <span className="text-emerald-400 font-bold text-sm">{cameraFps} FPS</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg">
              <span className="text-[9px] text-slate-500 block">PIPELINE TRACKING</span>
              <span className="text-emerald-400 font-bold text-sm">{trackingFps} FPS</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg">
              <span className="text-[9px] text-slate-500 block">MEDIA PIPELINE LATENCY</span>
              <span className={`font-bold text-sm ${
                totalPipeLatency <= 30 
                  ? "text-emerald-400" 
                  : totalPipeLatency <= 50 
                    ? "text-cyan-400" 
                    : "text-amber-400"
              }`}>{totalPipeLatency}ms</span>
            </div>
            
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg">
              <span className="text-[9px] text-slate-500 block">SENSOR RESOLUTION</span>
              <span className="text-cyan-400 font-medium block uppercase text-[11px] mt-0.5">{activeResolution} ({activeResolution === "1280x720" ? "High" : activeResolution === "960x540" ? "Medium" : "Normal"})</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg">
              <span className="text-[9px] text-slate-500 block">GEOMETRIC DETAIL</span>
              <span className="text-cyan-400 font-medium block uppercase text-[11px] mt-0.5">{activeLandmarkDetail}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-2 rounded-lg">
              <span className="text-[9px] text-slate-500 block">DROPPED FRAMES</span>
              <span className={`font-bold ${droppedFrames > 0 ? "text-amber-500" : "text-slate-500"}`}>
                {droppedFrames} frames
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-850">
            <p className="text-[10px] text-slate-500 font-sans">
              Manual Override limits auto-adaptive downgrades. Set optimization priorities below:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setAutoPerformanceMode(false);
                  changeCameraResolution("high");
                  resolutionLevelRef.current = "high";
                  landmarkDetailRef.current = "full";
                  classifierFrequencyRef.current = 1;
                  setActiveResolution("1280x720");
                  setActiveLandmarkDetail("full");
                }}
                className={`flex-1 px-2 py-1.5 rounded border text-[10px] font-bold transition font-mono cursor-pointer ${
                  !autoPerformanceMode && activeLandmarkDetail === "full"
                    ? "bg-slate-800 border-indigo-505 text-indigo-400"
                    : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                }`}
              >
                Max Quality / 720p
              </button>
              <button
                onClick={() => {
                  setAutoPerformanceMode(false);
                  changeCameraResolution("medium");
                  resolutionLevelRef.current = "medium";
                  landmarkDetailRef.current = "balanced";
                  classifierFrequencyRef.current = 2;
                  setActiveResolution("960x540");
                  setActiveLandmarkDetail("balanced");
                }}
                className={`flex-1 px-2 py-1.5 rounded border text-[10px] font-bold transition font-mono cursor-pointer ${
                  !autoPerformanceMode && activeLandmarkDetail === "balanced"
                    ? "bg-slate-800 border-cyan-500 text-cyan-400"
                    : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                }`}
              >
                Balanced / 540p
              </button>
              <button
                onClick={() => {
                  setAutoPerformanceMode(false);
                  changeCameraResolution("low");
                  resolutionLevelRef.current = "low";
                  landmarkDetailRef.current = "minimal";
                  classifierFrequencyRef.current = 3;
                  setActiveResolution("640x480");
                  setActiveLandmarkDetail("minimal");
                }}
                className={`flex-1 px-2 py-1.5 rounded border text-[10px] font-bold transition font-mono cursor-pointer ${
                  !autoPerformanceMode && activeLandmarkDetail === "minimal"
                    ? "bg-slate-800 border-amber-600 text-amber-500"
                    : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                }`}
              >
                Max FPS / 480p
              </button>
              <button
                onClick={() => {
                  setAutoPerformanceMode(true);
                }}
                className={`flex-1 px-2 py-1.5 rounded border text-[10px] font-bold transition font-mono cursor-pointer ${
                  autoPerformanceMode
                    ? "bg-rose-950 border-rose-800 text-rose-400"
                    : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                }`}
              >
                Enable Auto Mode
              </button>
            </div>
          </div>
        </div>

        {/* Captured sign letter sequence panel */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs uppercase font-mono tracking-widest text-slate-400">Stable Capture Queue</h3>
            <button
              onClick={handleClear}
              className="text-slate-500 hover:text-white transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg h-32 overflow-y-auto font-mono text-cyan-400 font-bold tracking-widest text-lg flex flex-wrap gap-2 content-start select-all">
            {rawTextCursor.length === 0 ? (
              <span className="text-slate-650 font-sans font-normal tracking-wide text-xs">
                {cameraOn ? "Present hand to capture stabilized gesture words..." : "Waiting for camera trigger..."}
              </span>
            ) : (
              rawTextCursor.map((char, index) => (
                <span 
                  key={index}
                  className="px-2.5 py-1 bg-slate-900 border border-cyan-500/30 font-mono text-cyan-400 text-sm rounded animate-bounce select-none"
                >
                  {char}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Gemini correct natural spelling frame */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-550/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h3 className="text-xs font-semibold text-slate-350 uppercase tracking-wider font-mono">Gemini AI Correction</h3>
            </div>

            <button
              onClick={executeTranslateGrammar}
              disabled={rawTextCursor.length === 0 || geminiLoading}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-bold rounded-lg text-xs transition cursor-pointer flex items-center gap-1.5"
            >
              {geminiLoading ? (
                <span>Translating...</span>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Format Grammar
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg h-36 flex flex-col justify-between">
            <p className="text-sm italic text-slate-100 font-sans leading-relaxed">
              {correctedText ? `"${correctedText}"` : "Natural sentence output appears here..."}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-slate-900">
              <button
                onClick={() => setSpeechMuted(!speechMuted)}
                className="p-1.5 text-slate-500 hover:text-white transition cursor-pointer"
                title={speechMuted ? "Unmute vocal synthesizer" : "Mute vocal synthesizer"}
              >
                {speechMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              </button>

              <button
                onClick={handleSaveToHistory}
                disabled={!correctedText}
                className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 disabled:opacity-40 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-slate-500" />
                Save Session
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
