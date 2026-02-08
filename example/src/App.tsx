import React, { useState, useCallback, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { FPSOverlay } from 'fpscounter';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function App() {
  const [activeTask, setActiveTask] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [stressBoxes, setStressBoxes] = useState<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Throttle JS thread with chunked work (shows gradual FPS drop)
  const throttleJsFps = useCallback(() => {
    // Start countdown warning
    setCountdown(3);
    setActiveTask('⚠️ JS Thread stress test starting in 3 seconds...');

    let count = 3;
    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        setCountdown(count);
        setActiveTask(`⚠️ JS Thread stress test starting in ${count} seconds...`);
      } else {
        clearInterval(countdownInterval);
        setCountdown(null);
        startJsStressTest();
      }
    }, 1000);
  }, []);

  const startJsStressTest = useCallback(() => {
    setActiveTask('🔥 JS Thread: Running heavy computations in chunks...');

    let iteration = 0;
    const totalIterations = 30; // 30 chunks over ~3 seconds
    const chunkSize = 50_000_000; // 50 million ops per chunk

    intervalRef.current = setInterval(() => {
      // Heavy synchronous work per chunk - blocks JS briefly
      let result = 0;
      for (let i = 0; i < chunkSize; i++) {
        result += Math.sqrt(i) * Math.sin(i) * Math.cos(i);
      }

      iteration++;
      const progress = Math.round((iteration / totalIterations) * 100);
      setActiveTask(`🔥 JS Thread: ${progress}% complete (chunk ${iteration}/${totalIterations})`);

      if (iteration >= totalIterations) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setActiveTask('✅ JS Thread stress test completed!');
        setTimeout(() => setActiveTask(null), 2000);
      }
    }, 16); // ~60fps timing between chunks
  }, []);

  // Throttle UI thread by forcing heavy layout recalculations
  const throttleUiFps = useCallback(() => {
    setActiveTask('⚡ UI Thread: Forcing rapid layout recalculations...');

    let iteration = 0;
    const totalIterations = 100;

    // Create initial boxes
    setStressBoxes(Array.from({ length: 100 }, (_, i) => i));

    intervalRef.current = setInterval(() => {
      // Force layout recalculation with LayoutAnimation
      LayoutAnimation.configureNext({
        duration: 16,
        update: { type: LayoutAnimation.Types.easeInEaseOut },
      });

      // Randomly resize boxes - forces layout recalc on UI thread
      setStressBoxes((prev) =>
        prev.map(() => Math.floor(Math.random() * 100))
      );

      iteration++;
      const progress = Math.round((iteration / totalIterations) * 100);
      setActiveTask(`⚡ UI Thread: ${progress}% complete (layout ${iteration}/${totalIterations})`);

      if (iteration >= totalIterations) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setStressBoxes([]);
        setActiveTask('✅ UI Thread stress test completed!');
        setTimeout(() => setActiveTask(null), 2000);
      }
    }, 16); // Target 60fps updates
  }, []);

  // Stop any running test
  const stopTest = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setStressBoxes([]);
    setActiveTask(null);
    setCountdown(null);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>FPS Monitor Demo</Text>
      <Text style={styles.subtitle}>Drag the FPS overlay to move it</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.jsButton]}
          onPress={throttleJsFps}
          activeOpacity={0.7}
          disabled={activeTask !== null}
        >
          <Text style={styles.buttonText}>🔥 Throttle JS FPS</Text>
          <Text style={styles.buttonSubtext}>Heavy computations</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.uiButton]}
          onPress={throttleUiFps}
          activeOpacity={0.7}
          disabled={activeTask !== null}
        >
          <Text style={styles.buttonText}>⚡ Throttle UI FPS</Text>
          <Text style={styles.buttonSubtext}>Layout recalculations</Text>
        </TouchableOpacity>
      </View>

      {activeTask && (
        <View style={styles.taskContainer}>
          {countdown !== null && (
            <Text style={styles.countdownText}>{countdown}</Text>
          )}
          <Text style={styles.taskDescription}>{activeTask}</Text>
          <TouchableOpacity style={styles.stopButton} onPress={stopTest}>
            <Text style={styles.stopButtonText}>Stop Test</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Stress boxes for UI thread testing - render many boxes with changing sizes */}
      {stressBoxes.length > 0 && (
        <View style={styles.stressContainer}>
          {stressBoxes.map((size, index) => (
            <View
              key={index}
              style={[
                styles.stressBox,
                { width: 10 + (size % 30), height: 10 + (size % 30) },
              ]}
            />
          ))}
        </View>
      )}

      <FPSOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 40,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 30,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 150,
    alignItems: 'center',
  },
  jsButton: {
    backgroundColor: '#e74c3c',
  },
  uiButton: {
    backgroundColor: '#9b59b6',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonSubtext: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginTop: 4,
  },
  taskContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 12,
    maxWidth: '90%',
    alignItems: 'center',
    marginBottom: 20,
  },
  countdownText: {
    color: '#e74c3c',
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  taskDescription: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  stopButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  stopButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  stressContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    opacity: 0.3,
  },
  stressBox: {
    backgroundColor: '#9b59b6',
    margin: 1,
    borderRadius: 2,
  },
});
