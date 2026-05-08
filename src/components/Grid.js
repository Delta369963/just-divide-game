import React, { useState } from 'react';
import { Tile } from './Tile';
import './Grid.css';

export function Grid({ grid, onDrop, hintCells, activeTileVal }) {
  const [dragOver, setDragOver] = useState(null);
  const [draggingFrom, setDraggingFrom] = useState(null);

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (grid[index] === null) setDragOver(index);
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    setDragOver(null);
    if (grid[index] === null) onDrop(index);
  };

  const handleDragLeave = () => setDragOver(null);

  return (
    <div className="grid">
      {grid.map((value, index) => {
        const isHint = hintCells.includes(index);
        const isDragOver = dragOver === index;
        return (
          <div
            key={index}
            className={`grid__cell ${isDragOver && value === null ? 'grid__cell--dragover' : ''} ${isHint && value === null ? 'grid__cell--hint' : ''}`}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={(e) => handleDrop(e, index)}
            onDragLeave={handleDragLeave}
            onClick={() => value === null && onDrop(index)}
          >
            {value !== null && (
              <Tile value={value} />
            )}
          </div>
        );
      })}
    </div>
  );
}
