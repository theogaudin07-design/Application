import { Shape } from './types';

export const NEON_COLORS = {
  CYAN: { main: '#00FFFF', glow: 'rgba(0, 255, 255, 0.6)' },
  MAGENTA: { main: '#FF00FF', glow: 'rgba(255, 0, 255, 0.6)' },
  LIME: { main: '#00FF00', glow: 'rgba(0, 255, 0, 0.6)' },
  YELLOW: { main: '#FFFF00', glow: 'rgba(255, 255, 0, 0.6)' },
  ORANGE: { main: '#FFA500', glow: 'rgba(255, 165, 0, 0.6)' },
  PURPLE: { main: '#BF00FF', glow: 'rgba(191, 0, 255, 0.6)' },
  RED: { main: '#FF0000', glow: 'rgba(255, 0, 0, 0.6)' },
  BLUE: { main: '#0000FF', glow: 'rgba(0, 0, 255, 0.6)' },
};

export const SHAPES_DATA = [
  { id: '1x1', matrix: [[1]], theme: NEON_COLORS.YELLOW },
  { id: '2x1', matrix: [[1, 1]], theme: NEON_COLORS.ORANGE },
  { id: '1x2', matrix: [[1], [1]], theme: NEON_COLORS.ORANGE },
  { id: '3x1', matrix: [[1, 1, 1]], theme: NEON_COLORS.LIME },
  { id: '1x3', matrix: [[1], [1], [1]], theme: NEON_COLORS.LIME },
  { id: '2x2', matrix: [[1, 1], [1, 1]], theme: NEON_COLORS.CYAN },
  { id: 'L', matrix: [[1, 0], [1, 0], [1, 1]], theme: NEON_COLORS.PURPLE },
  { id: 'T', matrix: [[1, 1, 1], [0, 1, 0]], theme: NEON_COLORS.MAGENTA },
  { id: 'Z', matrix: [[1, 1, 0], [0, 1, 1]], theme: NEON_COLORS.RED },
  { id: 'S', matrix: [[0, 1, 1], [1, 1, 0]], theme: NEON_COLORS.BLUE },
];

export const getRandomShapes = (count: number = 3): Shape[] => {
  const shapes: Shape[] = [];
  for (let i = 0; i < count; i++) {
    const randomData = SHAPES_DATA[Math.floor(Math.random() * SHAPES_DATA.length)];
    shapes.push({
      id: `${randomData.id}-${Date.now()}-${i}`,
      matrix: randomData.matrix,
      color: randomData.theme.main,
      glowColor: randomData.theme.glow,
    });
  }
  return shapes;
};
