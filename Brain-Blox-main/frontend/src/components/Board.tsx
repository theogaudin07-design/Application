import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Grid, GRID_SIZE } from '../game/types';
import { useGameStore } from '../store/gameStore';
import { useTheme } from '../theme/ThemeContext';
import { BlockRenderer } from './BlockRenderer';
import { getBoardWidth, getCellSize } from '../game/layout';

export const Board = () => {
  const { grid, gridColors } = useGameStore();
  const { themeColors } = useTheme();
  const { width } = useWindowDimensions();
  const boardWidth = getBoardWidth(width);
  const cellSize = getCellSize(width);

  return (
    <View style={[styles.boardContainer, { 
        width: boardWidth,
        height: boardWidth,
        backgroundColor: themeColors.surface, // Use surface for board bg
        borderColor: themeColors.gridColor
    }]}>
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
                      backgroundColor: 'transparent', 
                    }
                  ]}
                >
                    {cell === 1 && blockColor && (
                        <BlockRenderer 
                            color={blockColor} 
                            size={cellSize} 
                        />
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
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    borderWidth: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
