type FPSCallback = (fps: number) => void;

let isTracking = false;
let frameCount = 0;
let lastReportTime = 0;
let animationFrameId: number | null = null;
const listeners: Set<FPSCallback> = new Set();

const REPORT_INTERVAL_MS = 500;

function measureFrame(currentTime: number) {
  if (!isTracking) return;

  frameCount++;

  if (lastReportTime === 0) {
    lastReportTime = currentTime;
  }

  const elapsed = currentTime - lastReportTime;

  if (elapsed >= REPORT_INTERVAL_MS) {
    const fps = Math.min(60, Math.round((frameCount / elapsed) * 1000 * 10) / 10);
    
    listeners.forEach(callback => callback(fps));
    
    frameCount = 0;
    lastReportTime = currentTime;
  }

  animationFrameId = requestAnimationFrame(measureFrame);
}

function startTracking() {
  if (isTracking) return;
  
  isTracking = true;
  frameCount = 0;
  lastReportTime = 0;
  animationFrameId = requestAnimationFrame(measureFrame);
}

function stopTracking() {
  isTracking = false;
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

export function subscribeToJsFps(callback: FPSCallback): () => void {
  listeners.add(callback);
  
  if (listeners.size === 1) {
    startTracking();
  }
  
  return () => {
    listeners.delete(callback);
    
    if (listeners.size === 0) {
      stopTracking();
    }
  };
}

export function getIsTracking(): boolean {
  return isTracking;
}
