import { useEffect, useState } from 'react';
import { NativeEventEmitter } from 'react-native';
import RNPerf from './NativeRNPerf';
import { subscribeToJsFps } from './jsFpsTracker';

export interface FPSData {
  jsFps: number;
  uiFps: number;
  isJsWarning: boolean;
  isUiWarning: boolean;
  isWarning: boolean;
}

const WARNING_THRESHOLD = 30;

export function useFPS(): FPSData {
  const [jsFps, setJsFps] = useState(60);
  const [uiFps, setUiFps] = useState(60);

  useEffect(() => {
    // Subscribe to JS FPS updates
    const unsubscribeJs = subscribeToJsFps((fps) => {
      setJsFps(fps);
    });

    // Subscribe to native UI FPS updates
    const eventEmitter = new NativeEventEmitter(RNPerf);
    const subscription = eventEmitter.addListener('onFPSUpdate', (event: any) => {
      if (event && typeof event.uiFps === 'number') {
        setUiFps(event.uiFps);
      }
    });

    // Start native monitoring
    RNPerf.startMonitoring();

    return () => {
      unsubscribeJs();
      subscription.remove();
      RNPerf.stopMonitoring();
    };
  }, []);

  const isJsWarning = jsFps < WARNING_THRESHOLD;
  const isUiWarning = uiFps < WARNING_THRESHOLD;

  return {
    jsFps,
    uiFps,
    isJsWarning,
    isUiWarning,
    isWarning: isJsWarning || isUiWarning,
  };
}

// Manual control functions
export function startMonitoring(): void {
  RNPerf.startMonitoring();
}

export function stopMonitoring(): void {
  RNPerf.stopMonitoring();
}
