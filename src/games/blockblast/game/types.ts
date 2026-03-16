export type Cell = 0 | 1;
export type Grid = Cell[][];

export interface Shape {
  id: string;
  matrix: Cell[][];
  color: string;
}

export const GRID_SIZE = 8;
