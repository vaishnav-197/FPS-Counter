import React, { useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { useFPS } from './useFPS';

interface FPSOverlayProps {
  /** Initial X position (default: 10) */
  initialX?: number;
  /** Initial Y position (default: 50) */
  initialY?: number;
  /** Show only when warning threshold is hit */
  showOnlyOnWarning?: boolean;
}

const getFpsColor = (fps: number): string => {
  if (fps >= 50) return '#4CAF50'; // Green
  if (fps >= 30) return '#FF9800'; // Yellow/Orange  
  return '#F44336'; // Red
};

export function FPSOverlay({
  initialX = 10,
  initialY = 50,
  showOnlyOnWarning = false,
}: FPSOverlayProps): React.ReactElement | null {
  const { jsFps, uiFps, isWarning } = useFPS();
  
  const pan = useRef(new Animated.ValueXY({ x: initialX, y: initialY })).current;
  const [isDragging, setIsDragging] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        setIsDragging(false);
        pan.flattenOffset();
      },
    })
  ).current;

  // Hide if showOnlyOnWarning is true and there's no warning
  if (showOnlyOnWarning && !isWarning) {
    return null;
  }

  const jsColor = getFpsColor(jsFps);
  const uiColor = getFpsColor(uiFps);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateX: pan.x }, { translateY: pan.y }],
          opacity: isDragging ? 0.8 : 1,
        },
      ]}
      {...panResponder.panHandlers}
    >
      <View style={styles.row}>
        <Text style={styles.label}>JS</Text>
        <Text style={[styles.value, { color: jsColor }]}>
          {jsFps.toFixed(0)}
        </Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.label}>UI</Text>
        <Text style={[styles.value, { color: uiColor }]}>
          {uiFps.toFixed(0)}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  } as ViewStyle,
  row: {
    alignItems: 'center',
  } as ViewStyle,
  label: {
    color: '#888',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  } as TextStyle,
  value: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  divider: {
    width: 1,
    height: 28,
    backgroundColor: '#444',
    marginHorizontal: 10,
  } as ViewStyle,
});
