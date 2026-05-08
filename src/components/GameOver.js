import React from 'react';
import './GameOver.css';

export function GameOver({ score, bestScore, onRestart }) {
  return (
    <div className="gameover-overlay">
      <div className="gameover-modal">
        <div className="gameover-cat">😺</div>
        <h2 className="gameover-title">Game Over!</h2>
        <div className="gameover-scores">
          <div className="score-row">
            <span className="score-label">Your Score</span>
            <span className="score-value score-value--current">{score}</span>
          </div>
          <div className="score-row">
            <span className="score-label">Best Score</span>
            <span className="score-value score-value--best">{bestScore}</span>
          </div>
        </div>
        {score >= bestScore && score > 0 && (
          <div className="gameover-newbest">🎉 New Best Score!</div>
        )}
        <button className="gameover-btn" onClick={onRestart}>
          Play Again
        </button>
        <p className="gameover-hint">Press <kbd>R</kbd> to restart</p>
      </div>
    </div>
  );
}
