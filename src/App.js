import React, { useRef } from 'react';
import { useGameState } from './hooks/useGameState';
import { Grid } from './components/Grid';
import { RightPanel } from './components/RightPanel';
import { GameOver } from './components/GameOver';
import './App.css';

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function App() {
  const {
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
  } = useGameState();

  const { grid, queue, keepVal, score, level, trashCount, hintsEnabled, timer, gameOver } = state;

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', 'active-tile');
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleGridDrop = (index) => {
    placeTile(index);
  };

  return (
    <div className="app">
      {/* Bubble background */}
      <div className="bg-bubbles">
        {[...Array(14)].map((_, i) => (
          <div key={i} className={`bubble bubble--${i}`} />
        ))}
      </div>

      <div className="game-container">
        {/* Header */}
        <header className="header">
          <button className="icon-btn icon-btn--purple" onClick={undo} title="Undo (Z)">
            <span>⏸</span>
          </button>
          <div className="header-center">
            <h1 className="game-title">JUST DIVIDE</h1>
            <div className="timer-row">
              <span className="timer-icon">⏳</span>
              <span className="timer-text">{formatTime(timer)}</span>
            </div>
          </div>
          <button className="icon-btn icon-btn--green" onClick={toggleHints} title="Toggle Hints (G)">
            <span>?</span>
          </button>
        </header>

        {/* Subtitle */}
        <div className="subtitle">
          <span className="subtitle__dot" />
          DIVIDE WITH THE NUMBERS TO SOLVE THE ROWS AND COLUMNS.
        </div>

        {/* Main play area */}
        <div className="play-area">
          <div className="grid-column">
            {/* Cat */}
            <div className="cat-wrapper">
              {/* Try to load Cat.png, fallback to emoji */}
              <img
                src="/assets/Cat.png"
                alt="Cat"
                className="cat-img"
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='block'; }}
              />
              <span className="cat-emoji" style={{display:'none'}}>😸</span>
            </div>

            {/* Level + Score badges */}
            <div className="badges">
              <div className="badge badge--red">LEVEL {level}</div>
              <div className="badge badge--red">SCORE {score}</div>
            </div>

            {/* Grid */}
            <Grid
              grid={grid}
              onDrop={handleGridDrop}
              hintCells={hintsEnabled ? hintCells : []}
              activeTileVal={activeTile}
            />
          </div>

          {/* Right Panel */}
          <RightPanel
            queue={queue}
            keepVal={keepVal}
            trashCount={trashCount}
            onKeep={useKeep}
            onTrash={useTrash}
            onDragStart={handleDragStart}
          />
        </div>

        {/* Controls hint */}
        <div className="controls-hint">
          <span>Z: Undo</span>
          <span>R: Restart</span>
          <span>G: {hintsEnabled ? 'Hints ON' : 'Hints OFF'}</span>
          <span>Best: {bestScore}</span>
        </div>
      </div>

      {/* Game Over Modal */}
      {gameOver && (
        <GameOver score={score} bestScore={bestScore} onRestart={restart} />
      )}
    </div>
  );
}
