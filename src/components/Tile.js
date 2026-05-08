import React from 'react';
import './Tile.css';

// Color mapping based on value ranges
function getTileColor(value) {
  if (value === null) return null;
  if (value <= 3) return 'green';
  if (value <= 6) return 'orange';
  if (value <= 12) return 'red';
  if (value <= 18) return 'yellow';
  if (value <= 27) return 'purple';
  return 'blue';
}

export function Tile({ value, draggable, onDragStart, style, className = '', onClick }) {
  const color = getTileColor(value);

  if (value === null) return null;

  return (
    <div
      className={`tile tile--${color} ${className}`}
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      style={style}
    >
      <span className="tile__number">{value}</span>
    </div>
  );
}
