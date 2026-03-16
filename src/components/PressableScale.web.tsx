/**
 * Pressable - version web sans reanimated
 */
import React from 'react';
import { Pressable, type PressableProps } from 'react-native';

export function PressableScale({ children, style, onPressIn, onPressOut, ...rest }: PressableProps) {
  return (
    <Pressable
      {...rest}
      style={style}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    >
      {children}
    </Pressable>
  );
}
