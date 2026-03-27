import React from 'react';
import { View, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { GRID_SIZE } from '../game/types';
import { useGameStore } from '../store/gameStore';
import { useBlockBlastTheme } from '../themeAdapter';
import { BlockRenderer } from './BlockRenderer';
import { getBoardWidth, getCellSize } from '../game/layout';

export const Board = () => {
  const { grid, gridColors } = useGameStore();
  const themeColors = useBlockBlastTheme();
  const { width } = useWindowDimensions();
  const boardWidth = getBoardWidth(width);
  const cellSize = getCellSize(width);

  return (
    <View
      style={[
        styles.boardContainer,
        {
          width: boardWidth,
          height: boardWidth,
          backgroundColor: themeColors.surface,
          borderColor: themeColors.gridColor,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
            },
            android: { elevation: 12 },
          }),
        },
      ]}
    >
      {grid.map((row, y) => (
        <View key={`row-${y}`} style={styles.row}>
          {row.map((cell, x) => {
            const blockColor = gridColors?.[y]?.[x];
            return (
              <View
                key={`cell-${y}-${x}`}
                style={[
                  styles.cell,
                  {
                    width: cellSize,
                    height: cellSize,
                    borderColor: themeColors.gridColor,
                    backgroundColor: 'rgba(0,0,0,0.02)',
                  },
                ]}
              >
                {cell === 1 && blockColor && (
                  <BlockRenderer color={blockColor} size={cellSize} />
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  boardContainer: {
    flexDirection: 'column',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  row: { flexDirection: 'row' },
  cell: {
    borderWidth: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
