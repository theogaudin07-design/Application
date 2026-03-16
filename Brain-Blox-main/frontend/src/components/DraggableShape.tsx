import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  withTiming,
} from 'react-native-reanimated';
import { Shape } from '../game/types';
import { BOARD_PADDING, getCellSize } from '../game/layout';
import { useGameStore } from '../store/gameStore';
import * as Haptics from 'expo-haptics';
import { BlockRenderer } from './BlockRenderer';

interface Props {
  shape: Shape;
  boardY: number; 
}

const SCALE_IN_HAND = 0.7;
const SCALE_DRAG = 1.0; 

export const DraggableShape = ({ shape, boardY }: Props) => {
  const tryPlaceShape = useGameStore((state) => state.tryPlaceShape);
  const { width } = useWindowDimensions();
  const cellSize = getCellSize(width);
  
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const scale = useSharedValue(SCALE_IN_HAND);
  const opacity = useSharedValue(1);
  const zIndex = useSharedValue(1);

  const context = useSharedValue({ startX: 0, startY: 0 });

  const pan = Gesture.Pan()
    .onStart(() => {
      context.value = { startX: translationX.value, startY: translationY.value };
      scale.value = withSpring(SCALE_DRAG); 
      zIndex.value = 100;
      opacity.value = 0.9;
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    })
    .onUpdate((event) => {
      translationX.value = event.translationX + context.value.startX;
      translationY.value = event.translationY + context.value.startY;
    })
    .onEnd((event) => {
      runOnJS(handleDrop)(translationX.value, translationY.value, event.absoluteX, event.absoluteY);
    });

  function handleDrop(tx: number, ty: number, absX: number, absY: number) {
     // 1. Calculate Shape Dimensions
     const shapeW = shape.matrix[0].length * cellSize;
     const shapeH = shape.matrix.length * cellSize;
     
     // 2. Calculate Top-Left of the shape relative to the Board
     // We assume the user grabs the CENTER of the shape visually.
     // So the Top-Left is: FingerPosition - (ShapeSize / 2)
     // Then we subtract the Board's position to get local grid coordinates.
     
     const relativeX = absX - BOARD_PADDING - (shapeW / 2);
     const relativeY = absY - boardY - (shapeH / 2);
     
     // 3. Snap to nearest cell index
     const gridX = Math.round(relativeX / cellSize);
     const gridY = Math.round(relativeY / cellSize);
     
     console.log(`Drop Logic: Abs(${absX}, ${absY}) BoardY(${boardY}) -> Grid(${gridX}, ${gridY})`);

     const success = tryPlaceShape(shape, gridX, gridY);

     if (success) {
        opacity.value = withTiming(0, { duration: 200 });
        scale.value = withTiming(0);
     } else {
        // Snap back to original position
        translationX.value = withSpring(0);
        translationY.value = withSpring(0);
        scale.value = withSpring(SCALE_IN_HAND);
        zIndex.value = 1;
        opacity.value = 1;
     }
  }

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translationX.value },
        { translateY: translationY.value },
        { scale: scale.value },
      ],
      zIndex: zIndex.value,
      opacity: opacity.value,
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {shape.matrix.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((val, c) => {
                if (val === 0) return <View key={`${r}-${c}`} style={{width: cellSize, height: cellSize}} />;
                
                return (
                    <BlockRenderer 
                        key={`${r}-${c}`}
                        color={shape.color} 
                        size={cellSize} 
                    />
                );
            })}
          </View>
        ))}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
  },
});
