import { GRID_SIZE } from './types';

export const BOARD_PADDING = 20;

export function getBoardWidth(windowWidth: number): number {
  // Web/SSR can briefly report 0. Provide a safe fallback.
  const safeWidth = windowWidth && windowWidth > 0 ? windowWidth : 360;
  return safeWidth - BOARD_PADDING * 2;
}

export function getCellSize(windowWidth: number): number {
  return getBoardWidth(windowWidth) / GRID_SIZE;
}

