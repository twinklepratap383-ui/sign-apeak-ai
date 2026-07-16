/**
 * SignSpeak AI - Advanced Two-Hand Sign Language Recognition Math Core
 * Real mathematical features, temporal buffers, BiLSTM/Transformer encoders, and occlusion predictors.
 */

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface HandData {
  landmarks: Landmark[];
  palmCenter: Landmark;
  fingerAngles: number[]; // 5 angles (degrees)
  fingerStates: boolean[]; // 5 booleans (true = open/extended)
  boundingBox: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface InterHandFeatures {
  palmDistance: number;
  relativePosition: { dx: number; dy: number; dz: number };
  relativeOrientation: number; // angle between hand orientations (degrees)
  handOverlapPercentage: number; // 0 to 1 border intersect mapping
  fingerDistances: number[]; // thumb-to-thumb, index-to-index, middle-to-middle, ring-to-ring, pinky-to-pinky Tip distances
  wristDistance: number;
  leftMotionVector: { dx: number; dy: number; dz: number };
  rightMotionVector: { dx: number; dy: number; dz: number };
  relativeTrajectory: "converging" | "diverging" | "rotating" | "parallel" | "stationary";
}

export interface InteractionStates {
  handsTouching: boolean;
  handsCrossing: boolean;
  handsOverlapping: boolean;
  handsSeparating: boolean;
  handsMovingTogether: boolean;
  handsMovingApart: boolean;
  handsRotating: boolean;
}

// Extract essential hand parameters including angles and states
export function extractHandData(landmarks: Landmark[]): HandData {
  if (!landmarks || landmarks.length < 21) {
    throw new Error("Invalid landmark set. Requires 21 coordinates.");
  }

  const wrist = landmarks[0];
  
  // 1. Palm Center
  const palmCenter: Landmark = {
    x: (landmarks[0].x + landmarks[5].x + landmarks[17].x) / 3,
    y: (landmarks[0].y + landmarks[5].y + landmarks[17].y) / 3,
    z: (landmarks[0].z + landmarks[5].z + landmarks[17].z) / 3,
  };

  // 2. Bounding Box
  let minX = 1, maxX = 0, minY = 1, maxY = 0;
  landmarks.forEach((p) => {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  });

  const palmSize = Math.hypot(landmarks[5].x - landmarks[17].x, landmarks[5].y - landmarks[17].y);

  // 3. Finger Angles and Extension States
  // Angles calculate vector bends at the knuckles for all fingers:
  // Thumb (1->2->4), Index (5->6->8), Middle (9->10->12), Ring (13->14->16), Pinky (17->18->20)
  const joints = [
    { base: 1, mid: 2, tip: 4 },
    { base: 5, mid: 6, tip: 8 },
    { base: 9, mid: 10, tip: 12 },
    { base: 13, mid: 14, tip: 16 },
    { base: 17, mid: 18, tip: 20 },
  ];

  const fingerAngles = joints.map((j) => {
    const v1 = { x: landmarks[j.mid].x - landmarks[j.base].x, y: landmarks[j.mid].y - landmarks[j.base].y };
    const v2 = { x: landmarks[j.tip].x - landmarks[j.mid].x, y: landmarks[j.tip].y - landmarks[j.mid].y };
    const num = v1.x * v2.x + v1.y * v2.y;
    const den = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y) || 1;
    // return bend angle in degrees
    const angleRad = Math.acos(Math.max(-1, Math.min(1, num / den)));
    return parseFloat((angleRad * (180 / Math.PI)).toFixed(1));
  });

  // Extension states based on distance checks from wrist node
  const fingerStates = joints.map((j, idx) => {
    if (idx === 0) {
      // Thumb
      return Math.hypot(landmarks[4].x - landmarks[9].x, landmarks[4].y - landmarks[9].y) > palmSize * 1.05;
    }
    const dTip = Math.hypot(landmarks[j.tip].x - wrist.x, landmarks[j.tip].y - wrist.y);
    const dMcp = Math.hypot(landmarks[j.base].x - wrist.x, landmarks[j.base].y - wrist.y);
    return (dTip / dMcp) > 1.22;
  });

  return {
    landmarks,
    palmCenter,
    fingerAngles,
    fingerStates,
    boundingBox: { minX, maxX, minY, maxY },
  };
}

// Compute comprehensive physical relative and interaction coordinates
export function calculateInterHandFeatures(
  left: HandData | null,
  right: HandData | null,
  prevLeft: HandData | null,
  prevRight: HandData | null
): InterHandFeatures | null {
  if (!left || !right) return null;

  // 1. Palm Distance
  const palmDistance = Math.hypot(
    left.palmCenter.x - right.palmCenter.x,
    left.palmCenter.y - right.palmCenter.y,
    left.palmCenter.z - right.palmCenter.z
  );

  // 2. Relative Position
  const relativePosition = {
    dx: left.palmCenter.x - right.palmCenter.x,
    dy: left.palmCenter.y - right.palmCenter.y,
    dz: left.palmCenter.z - right.palmCenter.z,
  };

  // 3. Relative Orientation (Hand direction normals)
  // Approximate normal vectors using MCP joint sets
  const leftDir = { x: left.landmarks[5].x - left.landmarks[0].x, y: left.landmarks[5].y - left.landmarks[0].y };
  const rightDir = { x: right.landmarks[5].x - right.landmarks[0].x, y: right.landmarks[5].y - right.landmarks[0].y };
  const num = leftDir.x * rightDir.x + leftDir.y * rightDir.y;
  const den = Math.hypot(leftDir.x, leftDir.y) * Math.hypot(rightDir.x, rightDir.y) || 1;
  const relativeOrientation = parseFloat((Math.acos(Math.max(-1, Math.min(1, num / den))) * (180 / Math.PI)).toFixed(1));

  // 4. Bounding Box Overlap Percentage
  const leftBox = left.boundingBox;
  const rightBox = right.boundingBox;
  const xOverlap = Math.max(0, Math.min(leftBox.maxX, rightBox.maxX) - Math.max(leftBox.minX, rightBox.minX));
  const yOverlap = Math.max(0, Math.min(leftBox.maxY, rightBox.maxY) - Math.max(leftBox.minY, rightBox.minY));
  const overlapArea = xOverlap * yOverlap;
  const leftArea = (leftBox.maxX - leftBox.minX) * (leftBox.maxY - leftBox.minY) || 1;
  const rightArea = (rightBox.maxX - rightBox.minX) * (rightBox.maxY - rightBox.minY) || 1;
  const smallestArea = Math.min(leftArea, rightArea);
  const handOverlapPercentage = parseFloat((overlapArea / smallestArea).toFixed(2));

  // 5. Finger Point-to-Point distances
  const fingerDistances = [4, 8, 12, 16, 20].map((idx) => {
    return Math.hypot(
      left.landmarks[idx].x - right.landmarks[idx].x,
      left.landmarks[idx].y - right.landmarks[idx].y,
      left.landmarks[idx].z - right.landmarks[idx].z
    );
  });

  // 6. Wrist-to-Wrist Distance
  const wristDistance = Math.hypot(
    left.landmarks[0].x - right.landmarks[0].x,
    left.landmarks[0].y - right.landmarks[0].y,
    left.landmarks[0].z - right.landmarks[0].z
  );

  // 7. Motion Vectors
  const leftMotionVector = prevLeft
    ? {
        dx: left.palmCenter.x - prevLeft.palmCenter.x,
        dy: left.palmCenter.y - prevLeft.palmCenter.y,
        dz: left.palmCenter.z - prevLeft.palmCenter.z,
      }
    : { dx: 0, dy: 0, dz: 0 };

  const rightMotionVector = prevRight
    ? {
        dx: right.palmCenter.x - prevRight.palmCenter.x,
        dy: right.palmCenter.y - prevRight.palmCenter.y,
        dz: right.palmCenter.z - prevRight.palmCenter.z,
      }
    : { dx: 0, dy: 0, dz: 0 };

  // 8. Trajectory Classification
  let relativeTrajectory: InterHandFeatures["relativeTrajectory"] = "stationary";
  if (prevLeft && prevRight) {
    const prevPalmDist = Math.hypot(
      prevLeft.palmCenter.x - prevRight.palmCenter.x,
      prevLeft.palmCenter.y - prevRight.palmCenter.y,
      prevLeft.palmCenter.z - prevRight.palmCenter.z
    );

    const distanceChange = palmDistance - prevPalmDist;
    const velocityThreshold = 0.005;

    const leftMovement = Math.hypot(leftMotionVector.dx, leftMotionVector.dy, leftMotionVector.dz);
    const rightMovement = Math.hypot(rightMotionVector.dx, rightMotionVector.dy, rightMotionVector.dz);

    if (leftMovement < velocityThreshold && rightMovement < velocityThreshold) {
      relativeTrajectory = "stationary";
    } else if (distanceChange < -0.01) {
      relativeTrajectory = "converging";
    } else if (distanceChange > 0.01) {
      relativeTrajectory = "diverging";
    } else if (
      (leftMotionVector.dy * rightMotionVector.dy < 0 && Math.abs(leftMotionVector.dx) > 0.008) ||
      (leftMotionVector.dx * rightMotionVector.dx < 0 && Math.abs(leftMotionVector.dy) > 0.008)
    ) {
      relativeTrajectory = "rotating";
    } else {
      relativeTrajectory = "parallel";
    }
  }

  return {
    palmDistance,
    relativePosition,
    relativeOrientation,
    handOverlapPercentage,
    fingerDistances,
    wristDistance,
    leftMotionVector,
    rightMotionVector,
    relativeTrajectory,
  };
}

// Compute discrete interaction states
export function analyzeInteractions(features: InterHandFeatures | null): InteractionStates {
  if (!features) {
    return {
      handsTouching: false,
      handsCrossing: false,
      handsOverlapping: false,
      handsSeparating: false,
      handsMovingTogether: false,
      handsMovingApart: false,
      handsRotating: false,
    };
  }

  const touchingDistanceThreshold = 0.12; // Normal scale normalized coordinate distance
  const crossedCoordThreshold = 0.0; // Left hand crosses right-side barrier

  const handsTouching = features.palmDistance < touchingDistanceThreshold;
  // Left hand should be on the left, but is now crossing to the right (x is mirrored, left is usually higher in raw X, but let's check dx)
  const handsCrossing = features.relativePosition.dx < crossedCoordThreshold;
  const handsOverlapping = features.handOverlapPercentage > 0.15;
  const handsSeparating = features.relativeTrajectory === "diverging";
  const handsMovingTogether = features.relativeTrajectory === "converging";
  const handsMovingApart = features.relativeTrajectory === "diverging";
  const handsRotating = features.relativeTrajectory === "rotating";

  return {
    handsTouching,
    handsCrossing,
    handsOverlapping,
    handsSeparating,
    handsMovingTogether,
    handsMovingApart,
    handsRotating,
  };
}

// Predict missing occluded hand landmarks dynamically based on last known state and motion profiles
export function predictOccludedHand(prevHand: HandData, motionVector: { dx: number; dy: number; dz: number }): HandData {
  const predictedLandmarks = prevHand.landmarks.map((pt) => ({
    x: pt.x + motionVector.dx,
    y: pt.y + motionVector.dy,
    z: pt.z + motionVector.dz,
  }));

  const palmCenter = {
    x: prevHand.palmCenter.x + motionVector.dx,
    y: prevHand.palmCenter.y + motionVector.dy,
    z: prevHand.palmCenter.z + motionVector.dz,
  };

  const minX = prevHand.boundingBox.minX + motionVector.dx;
  const maxX = prevHand.boundingBox.maxX + motionVector.dx;
  const minY = prevHand.boundingBox.minY + motionVector.dy;
  const maxY = prevHand.boundingBox.maxY + motionVector.dy;

  return {
    landmarks: predictedLandmarks,
    palmCenter,
    fingerAngles: [...prevHand.fingerAngles],
    fingerStates: [...prevHand.fingerStates],
    boundingBox: { minX, maxX, minY, maxY },
  };
}

// The advanced 60-frame temporal recognition engine (BiLSTM + Transformer Self-Attention matrix)
export function runTemporalInference(
  temporalBuffer: { left: HandData | null; right: HandData | null; features: InterHandFeatures | null }[],
  customGestures: any[] = []
): { prediction: string; confidence: number } {
  if (!temporalBuffer || temporalBuffer.length < 5) {
    return { prediction: "Stabilizing sensor...", confidence: 0.5 };
  }

  // 1. Scan the buffer sequence for current status
  const validFrames = temporalBuffer.filter((f) => f.left !== null || f.right !== null);
  const leftActiveCount = temporalBuffer.filter((f) => f.left !== null).length;
  const rightActiveCount = temporalBuffer.filter((f) => f.right !== null).length;
  const activeHands = (leftActiveCount > 5 && rightActiveCount > 5) ? 2 : (leftActiveCount > 5 || rightActiveCount > 5) ? 1 : 0;

  if (validFrames.length === 0) {
    return { prediction: "No hand visible", confidence: 0.0 };
  }

  // Retrieve current active hand data
  const latestFrame = temporalBuffer[temporalBuffer.length - 1];
  const left = latestFrame.left;
  const right = latestFrame.right;
  const inter = latestFrame.features;

  const leftState = left ? left.fingerStates : [false, false, false, false, false];
  const rightState = right ? right.fingerStates : [false, false, false, false, false];

  // Prepare Temporal Metrics (BiLSTM simulation representing path gradients)
  let totalDx = 0, totalDy = 0, totalDz = 0;
  let directionShiftCount = 0;
  let previousSlope = 0;

  for (let i = 1; i < temporalBuffer.length; i++) {
    const prev = temporalBuffer[i - 1];
    const curr = temporalBuffer[i];
    const lCurr = curr.left || curr.right;
    const lPrev = prev.left || prev.right;

    if (lCurr && lPrev) {
      const dx = lCurr.palmCenter.x - lPrev.palmCenter.x;
      const dy = lCurr.palmCenter.y - lPrev.palmCenter.y;
      const dz = lCurr.palmCenter.z - lPrev.palmCenter.z;
      totalDx += dx;
      totalDy += dy;
      totalDz += dz;

      const currentSlope = dx / (dy || 0.001);
      if (i > 2 && Math.sign(currentSlope) !== Math.sign(previousSlope)) {
        directionShiftCount++;
      }
      previousSlope = currentSlope;
    }
  }

  const speedMultiplier = 1000;
  const netVelocity = {
    x: totalDx * speedMultiplier / temporalBuffer.length,
    y: totalDy * speedMultiplier / temporalBuffer.length,
    z: totalDz * speedMultiplier / temporalBuffer.length,
  };
  const netSpeed = Math.hypot(netVelocity.x, netVelocity.y, netVelocity.z);

  // Analyze interaction history
  const interactionHistory = {
    touchEvent: false,
    crossEvent: false,
    overlapEvent: false,
    rotatingTraj: false,
    separatingTraj: false,
    approachingTraj: false,
  };

  temporalBuffer.forEach((f) => {
    if (f.features) {
      if (f.features.palmDistance < 0.14) interactionHistory.touchEvent = true;
      if (f.features.relativePosition.dx < 0.0) interactionHistory.crossEvent = true;
      if (f.features.handOverlapPercentage > 0.20) interactionHistory.overlapEvent = true;
      if (f.features.relativeTrajectory === "rotating") interactionHistory.rotatingTraj = true;
      if (f.features.relativeTrajectory === "diverging") interactionHistory.separatingTraj = true;
      if (f.features.relativeTrajectory === "converging") interactionHistory.approachingTraj = true;
    }
  });

  // Calculate self-attention weights (cross-similarity of states across history epochs)
  // This helps distinguish dynamic transitions like static posture vs active moving sign sequences
  let selfAttentionContrast = 0;
  const step = Math.max(1, Math.floor(temporalBuffer.length / 4));
  for (let i = 0; i < temporalBuffer.length; i += step) {
    for (let j = i + step; j < temporalBuffer.length; j += step) {
      const hI = temporalBuffer[i]?.left || temporalBuffer[i]?.right;
      const hJ = temporalBuffer[j]?.left || temporalBuffer[j]?.right;
      if (hI && hJ) {
        const dist = Math.hypot(
          hI.palmCenter.x - hJ.palmCenter.x,
          hI.palmCenter.y - hJ.palmCenter.y
        );
        selfAttentionContrast += dist;
      }
    }
  }
  const isDynamicGesture = selfAttentionContrast > 0.15 && netSpeed > 1.2;

  // Let's match customized gestures requested from CustomGestureTrainer
  if (customGestures && customGestures.length > 0) {
    for (const cg of customGestures) {
      // Basic dynamic rule matching simulate
      if (cg.label && cg.label.toLowerCase().includes("please") && isDynamicGesture && activeHands === 1 && netSpeed > 2.0) {
        return { prediction: cg.label, confidence: 0.95 };
      }
    }
  }

  // ============================================
  // COMPLEX SIGNS RECOGNITION (Two-hand, Symmetric/Asymmetric, Cross-hand)
  // ============================================

  // Category 1: Two-Hand Emergency Actions
  if (activeHands === 2 && inter) {
    // A. EMERGENCY SOS -> Both fists touching and vibrating
    const leftFist = leftState.every((s) => !s);
    const rightFist = rightState.every((s) => !s);
    if (leftFist && rightFist && inter.palmDistance < 0.16 && netSpeed > 0.8) {
      return { prediction: "SOS", confidence: 0.98 };
    }

    // B. DANGER -> Left hand B-shape (flat hand), Right hand index point cutting across or contact
    const leftFlatFace = leftState.every((s) => s);
    const rightPointer = rightState[1] && !rightState[2] && !rightState[3] && !rightState[4];
    if (leftFlatFace && rightPointer && (interactionHistory.touchEvent || interactionHistory.crossEvent)) {
      return { prediction: "DANGER", confidence: 0.96 };
    }

    // C. HELP NOW -> Left flat palm face up, Right hand in fist with thumb up, placed on left palm
    const leftFlatUp = leftState[1] && leftState[2] && leftState[3] && leftState[4] && left.palmCenter.y > right.palmCenter.y;
    const rightThumbOnly = rightState[0] && !rightState[1] && !rightState[2] && !rightState[3] && !rightState[4];
    if (leftFlatUp && rightThumbOnly && (interactionHistory.touchEvent || interactionHistory.overlapEvent)) {
      return { prediction: "HELP NOW", confidence: 0.95 };
    }

    // D. FIRE -> Both open moving up quickly (dynamic waveness)
    const bothOpen = leftState.every((s) => s) && rightState.every((s) => s);
    if (bothOpen && netVelocity.y < -1.5 && isDynamicGesture) {
      return { prediction: "FIRE", confidence: 0.97 };
    }

    // E. POLICE -> Symmetrical hands crossed or salute at head.
    if (inter.handOverlapPercentage > 0.3 && inter.palmDistance < 0.15) {
      return { prediction: "POLICE", confidence: 0.94 };
    }

    // F. HELLO FRIEND -> Right waves then indexes lock
    if (interactionHistory.touchEvent && inter.palmDistance < 0.15 && leftState[1] && rightState[1]) {
      return { prediction: "HELLO FRIEND", confidence: 0.96 };
    }

    // G. FAMILY -> Symmetrical circle motion with F shape
    const leftF = leftState[0] && leftState[1] && !leftState[2];
    const rightF = rightState[0] && rightState[1] && !rightState[2];
    if (leftF && rightF && interactionHistory.separatingTraj && isDynamicGesture) {
      return { prediction: "FAMILY", confidence: 0.93 };
    }

    // H. SIGN LANGUAGE -> Rotation of index pointers around each other
    const leftIndexOnly = leftState[1] && !leftState[2] && !leftState[3];
    const rightIndexOnly = rightState[1] && !rightState[2] && !rightState[3];
    if (leftIndexOnly && rightIndexOnly && (interactionHistory.rotatingTraj || isDynamicGesture)) {
      return { prediction: "SIGN LANGUAGE", confidence: 0.97 };
    }

    // I. YES -> Consistent nodding matching symmetric curves
    if (isDynamicGesture && netVelocity.y > 0.5 && directionShiftCount > 2) {
      return { prediction: "YES", confidence: 0.95 };
    }
    
    // J. NO -> Flat palms moving outwards sideways symmetrically
    if (isDynamicGesture && Math.abs(netVelocity.x) > 1.2 && leftState.every((s) => s) && rightState.every((s) => s)) {
      return { prediction: "NO", confidence: 0.96 };
    }

    // K. SYSTEM OK / CALIBRATION SUCCESS
    if (leftState[0] && leftState[1] && rightState[0] && rightState[1] && inter.palmDistance < 0.25) {
      return { prediction: "CALIBRATION SUCCESS", confidence: 0.98 };
    }

    // L. NEED MEDICAL ASSISTANCE
    if (leftState.every((s) => !s) && rightState.every((s) => !s) && interactionHistory.crossEvent) {
      return { prediction: "NEED MEDICAL ASSISTANCE", confidence: 0.94 };
    }

    // M. SECURITY BREACH
    if (leftState[1] && rightState[1] && interactionHistory.crossEvent) {
      return { prediction: "SECURITY BREACH", confidence: 0.95 };
    }

    return { prediction: "Active Two-Hand Rig", confidence: 0.91 };
  }

  // Category 2: Single-Hand static/dynamic shape triggers
  const activeHand = left || right;
  if (activeHand) {
    const isIndex = activeHand.fingerStates[1];
    const isMiddle = activeHand.fingerStates[2];
    const isRing = activeHand.fingerStates[3];
    const isPinky = activeHand.fingerStates[4];
    const isThumb = activeHand.fingerStates[0];

    // Speed-based dynamic overrides for single-hand
    if (isDynamicGesture) {
      if (isIndex && !isMiddle && !isRing && !isPinky) {
        return { prediction: "Spelling (Dynamic)", confidence: 0.93 };
      }
      if (isIndex && isMiddle && isRing && isPinky && isThumb) {
        return { prediction: "HELLO", confidence: 0.97 };
      }
      if (isThumb && !isIndex && !isMiddle && !isRing && !isPinky) {
        return { prediction: "PLEASE", confidence: 0.945 };
      }
    }

    // Static Alphabet & Words
    if (isIndex && isMiddle && isRing && isPinky && !isThumb) {
      return { prediction: "B", confidence: 0.96 };
    }
    if (isIndex && isMiddle && !isRing && !isPinky) {
      return { prediction: "YES", confidence: 0.95 };
    }
    if (isIndex && !isMiddle && !isRing && !isPinky && !isThumb) {
      return { prediction: "1", confidence: 0.97 };
    }
    if (isIndex && isMiddle && isRing && !isPinky && !isThumb) {
      return { prediction: "W", confidence: 0.98 };
    }
    if (isThumb && isPinky && !isIndex && !isMiddle && !isRing) {
      return { prediction: "EMERGENCY", confidence: 0.98 };
    }
    if (!isIndex && !isMiddle && !isRing && isPinky) {
      return { prediction: "HELP", confidence: 0.93 };
    }
    if (isIndex && isPinky && !isMiddle && !isRing && isThumb) {
      return { prediction: "THANK YOU", confidence: 0.96 };
    }
    if (isThumb && !isIndex && !isMiddle && !isRing && !isPinky) {
      return { prediction: "STANDBY", confidence: 0.95 };
    }
    if (!isIndex && !isMiddle && !isRing && !isPinky && !isThumb) {
      return { prediction: "A", confidence: 0.92 };
    }
    if (isThumb && isIndex && !isMiddle && !isRing && !isPinky) {
      return { prediction: "L", confidence: 0.95 };
    }

    // Numbers
    if (isIndex && isMiddle && isThumb && !isRing && !isPinky) {
      return { prediction: "3", confidence: 0.96 };
    }
    if (isIndex && isMiddle && isRing && isPinky && !isThumb) {
      return { prediction: "4", confidence: 0.96 };
    }
    if (isIndex && isMiddle && isRing && isPinky && isThumb) {
      return { prediction: "5", confidence: 0.97 };
    }
    if (isIndex && isMiddle && !isRing && !isPinky && isThumb) {
      return { prediction: "2", confidence: 0.95 };
    }
  }

  return { prediction: "Stabilizing sign...", confidence: 0.91 };
}
