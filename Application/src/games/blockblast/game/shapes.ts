import type { Cell, Shape } from './types';

const BLOCK_COLORS = ['#8B5CF6', '#FBBF24', '#06B6D4', '#F87171', '#10B981', '#3B82F6', '#F97316', '#EC4899'];

export const SHAPES_DATA: { id: string; matrix: Cell[][] }[] = [
  { id: '1x1', matrix: [[1]] },
  { id: '2x1', matrix: [[1, 1]] },
  { id: '1x2', matrix: [[1], [1]] },
  { id: '3x1', matrix: [[1, 1, 1]] },
  { id: '1x3', matrix: [[1], [1], [1]] },
  { id: '2x2', matrix: [[1, 1], [1, 1]] },
  { id: 'L', matrix: [[1, 0], [1, 0], [1, 1]] },
  { id: 'T', matrix: [[1, 1, 1], [0, 1, 0]] },
  { id: 'Z', matrix: [[1, 1, 0], [0, 1, 1]] },
  { id: 'S', matrix: [[0, 1, 1], [1, 1, 0]] },
];

export const getRandomShapes = (count: number = 3): Shape[] => {
  const shapes: Shape[] = [];
  for (let i = 0; i < count; i++) {
    const randomData = SHAPES_DATA[Math.floor(Math.random() * SHAPES_DATA.length)];
    const color = BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)];
    shapes.push({
      id: `${randomData.id}-${Date.now()}-${i}`,
      matrix: randomData.matrix,
      color,
    });
  }
  return shapes;
};
