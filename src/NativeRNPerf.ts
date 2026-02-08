import { TurboModuleRegistry, type TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  // Start monitoring UI FPS (native thread)
  startMonitoring(): void;

  // Stop monitoring UI FPS
  stopMonitoring(): void;

  // Add listener for FPS updates
  addListener(eventType: string): void;

  // Remove listeners
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('RNPerf');
