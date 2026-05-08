import { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 16;
const MAX_UNDO = 10;
const TRASH_PER_LEVEL = 3;

// Generate a random tile value appropriate for the level
function randomTileValue(level) {
  const pools = [
    [2, 3, 4, 6, 8, 9, 12],
    [2, 3, 4, 6, 8, 9, 12, 15, 16, 18],
    [2, 3, 4, 6, 8, 9, 12, 15, 16, 18, 24, 27, 32, 36],
  ];
  const pool = pools[Math.min(level - 1, 2)];
  return pool[Math.floor(Math.random() * pool.length)];
}

// Generate initial queue of 3 tiles
function generateQueue(level) {
  return [randomTileValue(level), randomTileValue(level), randomTileValue(level)];
}

function getNeighbors(index) {
  const row = Math.floor(index / 4);
  const col = index % 4;
  const neighbors = [];
  if (row > 0) neighbors.push(index - 4);
  if (row < 3) neighbors.push(index + 4);
  if (col > 0) neighbors.push(index - 1);
  if (col < 3) neighbors.push(index + 1);
  return neighbors;
}

// Check if two tile values can merge
function canMerge(a, b) {
  if (a === b) return true;
  const large = Math.max(a, b);
  const small = Math.min(a, b);
  return large % small === 0;
}

// Perform merge and return result value (or null if removed)
function mergeValues(a, b) {
  if (a === b) return null; // both disappear
  const large = Math.max(a, b);
  const small = Math.min(a, b);
  const result = large / small;
  if (result === 1) return null;
  return result;
}

// Resolve all merges in grid starting from a placed index, returns {grid, points}
function resolveGrid(grid, startIndex) {
  let g = [...grid];
  let points = 0;
  let changed = true;

  while (changed) {
    changed = false;
    for (let i = 0; i < GRID_SIZE; i++) {
      if (g[i] === null) continue;
      const neighbors = getNeighbors(i);
      for (const ni of neighbors) {
        if (g[ni] === null) continue;
        if (canMerge(g[i], g[ni])) {
          const result = mergeValues(g[i], g[ni]);
          points += 10;
          const large = Math.max(g[i], g[ni]);
          const largeIdx = g[i] === large ? i : ni;
          const smallIdx = g[i] === large ? ni : i;
          g[smallIdx] = null;
          g[largeIdx] = result;
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
  }
  return { grid: g, points };
}

// Check if game is over: grid full and no valid merges possible with any queue tile
function isGameOver(grid, queue) {
  const hasEmpty = grid.some(v => v === null);
  if (hasEmpty) return false;
  // check if any queue tile can merge with any neighbor
  for (const tileVal of queue) {
    for (let i = 0; i < GRID_SIZE; i++) {
      if (grid[i] === null) continue;
      const neighbors = getNeighbors(i);
      for (const ni of neighbors) {
        if (grid[ni] !== null && canMerge(tileVal, grid[ni])) return false;
        if (grid[ni] === null) return false;
      }
    }
  }
  return true;
}

// Get hint cells: empty cells where placing the tile would create a merge
function getHintCells(grid, tileVal) {
  const hints = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    if (grid[i] !== null) continue;
    const neighbors = getNeighbors(i);
    for (const ni of neighbors) {
      if (grid[ni] !== null && canMerge(tileVal, grid[ni])) {
        hints.push(i);
        break;
      }
    }
  }
  return hints;
}

const initialState = () => {
  const level = 1;
  const queue = generateQueue(level);
  return {
    grid: Array(GRID_SIZE).fill(null),
    queue,
    keepVal: null,
    score: 0,
    level: 1,
    trashCount: TRASH_PER_LEVEL,
    hintsEnabled: false,
    timer: 0,
    undoStack: [],
    gameOver: false,
  };
};

export function useGameState() {
  const [state, setState] = useState(initialState);
  const [bestScore, setBestScore] = useState(() => {
    try { return parseInt(localStorage.getItem('justDivide_best') || '0', 10); } catch { return 0; }
  });
  const timerRef = useRef(null);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setState(s => s.gameOver ? s : { ...s, timer: s.timer + 1 });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'z' || e.key === 'Z') undo();
      if (e.key === 'r' || e.key === 'R') restart();
      if (e.key === 'g' || e.key === 'G') toggleHints();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const saveUndo = (s) => {
    const snap = {
      grid: [...s.grid],
      queue: [...s.queue],
      keepVal: s.keepVal,
      score: s.score,
      level: s.level,
      trashCount: s.trashCount,
    };
    return [...s.undoStack.slice(-MAX_UNDO + 1), snap];
  };

  const placeTile = useCallback((cellIndex) => {
    setState(s => {
      if (s.gameOver || s.grid[cellIndex] !== null) return s;
      const activeTile = s.queue[0];
      const newUndo = saveUndo(s);
      const newGrid = [...s.grid];
      newGrid[cellIndex] = activeTile;
      const { grid: resolvedGrid, points } = resolveGrid(newGrid, cellIndex);
      const newScore = s.score + points;
      const newLevel = Math.floor(newScore / 10) + 1;
      const leveledUp = newLevel > s.level;
      const newQueue = [s.queue[1], s.queue[2], randomTileValue(newLevel)];
      const over = isGameOver(resolvedGrid, newQueue);

      if (over && newScore > bestScore) {
        setBestScore(newScore);
        try { localStorage.setItem('justDivide_best', String(newScore)); } catch {}
      }

      return {
        ...s,
        grid: resolvedGrid,
        queue: newQueue,
        score: newScore,
        level: newLevel,
        trashCount: leveledUp ? s.trashCount + TRASH_PER_LEVEL : s.trashCount,
        undoStack: newUndo,
        gameOver: over,
      };
    });
  }, [bestScore]);

  const useKeep = useCallback(() => {
    setState(s => {
      if (s.gameOver) return s;
      const activeTile = s.queue[0];
      const newUndo = saveUndo(s);
      if (s.keepVal === null) {
        // Store current tile, advance queue
        return {
          ...s,
          keepVal: activeTile,
          queue: [s.queue[1], s.queue[2], randomTileValue(s.level)],
          undoStack: newUndo,
        };
      } else {
        // Swap keep and active
        const swapped = s.keepVal;
        return {
          ...s,
          keepVal: activeTile,
          queue: [swapped, s.queue[1], s.queue[2]],
          undoStack: newUndo,
        };
      }
    });
  }, []);

  const useTrash = useCallback(() => {
    setState(s => {
      if (s.gameOver || s.trashCount <= 0) return s;
      const newUndo = saveUndo(s);
      return {
        ...s,
        trashCount: s.trashCount - 1,
        queue: [s.queue[1], s.queue[2], randomTileValue(s.level)],
        undoStack: newUndo,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setState(s => {
      if (s.undoStack.length === 0) return s;
      const prev = s.undoStack[s.undoStack.length - 1];
      return {
        ...s,
        ...prev,
        undoStack: s.undoStack.slice(0, -1),
        gameOver: false,
      };
    });
  }, []);

  const restart = useCallback(() => {
    setState(initialState());
  }, []);

  const toggleHints = useCallback(() => {
    setState(s => ({ ...s, hintsEnabled: !s.hintsEnabled }));
  }, []);

  const activeTile = state.queue[0];
  const hintCells = state.hintsEnabled && activeTile ? getHintCells(state.grid, activeTile) : [];

  return {
    state,
    bestScore,
    activeTile,
    hintCells,
    placeTile,
    useKeep,
    useTrash,
    undo,
    restart,
    toggleHints,
  };
}
