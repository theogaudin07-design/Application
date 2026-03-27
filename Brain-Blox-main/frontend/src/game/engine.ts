import { Grid, Cell, Shape, GRID_SIZE } from './types';

export const createEmptyGrid = (): Grid => {
  return Array(GRID_SIZE).fill(0).map(() => Array(GRID_SIZE).fill(0));
};

export const canPlaceShape = (grid: Grid, shape: Shape, startX: number, startY: number): boolean => {
  const shapeH = shape.matrix.length;
  const shapeW = shape.matrix[0].length;

  for (let r = 0; r < shapeH; r++) {
    for (let c = 0; c < shapeW; c++) {
      if (shape.matrix[r][c] === 1) {
        const gridX = startX + c;
        const gridY = startY + r;

        // Check bounds
        if (gridX < 0 || gridX >= GRID_SIZE || gridY < 0 || gridY >= GRID_SIZE) {
          return false;
        }

        // Check overlap
        if (grid[gridY][gridX] !== 0) {
          return false;
        }
      }
    }
  }
  return true;
};

export const placeShape = (grid: Grid, shape: Shape, startX: number, startY: number): Grid => {
  const newGrid = grid.map(row => [...row]); // Deep copy
  const shapeH = shape.matrix.length;
  const shapeW = shape.matrix[0].length;

  for (let r = 0; r < shapeH; r++) {
    for (let c = 0; c < shapeW; c++) {
      if (shape.matrix[r][c] === 1) {
        newGrid[startY + r][startX + c] = 1;
      }
    }
  }
  return newGrid;
};

export const checkLines = (grid: Grid): { newGrid: Grid; linesCleared: number } => {
  let newGrid = grid.map(row => [...row]);
  let linesCleared = 0;
  
  const rowsToClear: number[] = [];
  const colsToClear: number[] = [];

  // Check rows
  for (let r = 0; r < GRID_SIZE; r++) {
    if (newGrid[r].every(cell => cell !== 0)) {
      rowsToClear.push(r);
    }
  }

  // Check columns
  for (let c = 0; c < GRID_SIZE; c++) {
    let colFilled = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (newGrid[r][c] === 0) {
        colFilled = false;
        break;
      }
    }
    if (colFilled) {
      colsToClear.push(c);
    }
  }

  // Clear cells
  if (rowsToClear.length > 0 || colsToClear.length > 0) {
    for (let r = 0; r < GRID_SIZE; r++) {
        for(let c = 0; c < GRID_SIZE; c++) {
            if (rowsToClear.includes(r) || colsToClear.includes(c)) {
                newGrid[r][c] = 0;
            }
        }
    }
  }
  
  linesCleared = rowsToClear.length + colsToClear.length;

  return { newGrid, linesCleared };
};

export const checkGameOver = (grid: Grid, shapes: Shape[]): boolean => {
    // For each available shape, check if it can be placed ANYWHERE on the grid
    for (const shape of shapes) {
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (canPlaceShape(grid, shape, c, r)) {
                    return false; // Found a spot
                }
            }
        }
    }
    return true; // No spots found for any shape
}
