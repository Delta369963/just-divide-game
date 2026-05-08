import React from 'react';
import { Tile } from './Tile';
import './RightPanel.css';

export function RightPanel({ queue, keepVal, trashCount, onKeep, onTrash, onDragStart }) {
  const activeTile = queue[0];

  return (
    <div className="right-panel">
      {/* Keep slot */}
      <div className="panel-section">
        <div className="keep-slot" onClick={onKeep} title="Click to keep/swap tile">
          {keepVal !== null ? (
            <Tile value={keepVal} />
          ) : (
            <div className="keep-slot__empty" />
          )}
        </div>
        <div className="panel-label panel-label--green">KEEP</div>
      </div>

      {/* Queue */}
      <div className="queue-section">
        <div
          className="queue-tile queue-tile--active"
          draggable
          onDragStart={onDragStart}
          onClick={onKeep}
          title="Drag to grid or click KEEP"
        >
          {activeTile !== undefined && <Tile value={activeTile} draggable={false} />}
        </div>
        <div className="queue-tile queue-tile--next">
          {queue[1] !== undefined && <Tile value={queue[1]} draggable={false} />}
        </div>
      </div>

      {/* Trash */}
      <div className="panel-section panel-section--trash">
        <div className="panel-label panel-label--red">TRASH</div>
        <div
          className={`trash-slot ${trashCount <= 0 ? 'trash-slot--disabled' : ''}`}
          onClick={onTrash}
          title="Discard active tile"
        >
          <span className="trash-icon">🗑</span>
          <span className="trash-count">X{trashCount}</span>
        </div>
      </div>
    </div>
  );
}
