# Just Divide - Kid Mode

A math-based puzzle game for children aged 7–12, built in ReactJS.

## Setup & Run

```bash
npm install
npm start
```

Then visit `http://localhost:3000`.

## Build for Production

```bash
npm run build
```

## Asset Setup

Place the following PNG files into `/public/assets/`:

| File | Used For |
|---|---|
| `Cat.png` | Cat mascot displayed above the grid |
| `red.png` | Red tile texture (optional — CSS fallback exists) |
| `orange.png` | Orange tile texture |
| `blue.png` | Blue tile texture |
| `pink.png` | Pink tile texture |
| `purpule.png` | Purple tile texture |
| `Placement_Box.png` | Grid cell background |
| `Levels_and_Score.png` | Level/Score badge background |
| `Desktop_JustDivide_Game_2.png` | Desktop background reference |
| `Landscape_JustDivide_Game_2.png` | Landscape background |
| `Potraite_JustDivide_Game_2.png` | Portrait background |

All assets should go into `public/assets/` as-is. The game will display CSS fallbacks for any missing images.

## Architecture

### Key Decisions

- **No game engine**: All logic is pure JS functions in `useGameState.js`.
- **Drag-and-drop**: Native HTML5 DnD API — no library needed, works on desktop; click-to-place works on touch.
- **State management**: Single `useState` with a snapshot-based undo stack (up to 10 moves).
- **Merge resolution**: Loop until no more merges are possible after each placement.
- **localStorage**: Best score persists across sessions.

### Component Structure

```
App.js              — Main layout, keyboard shortcuts, drag coordination
hooks/
  useGameState.js   — All game state, logic, and actions
components/
  Grid.js           — 4×4 drop target grid
  Tile.js           — Individual colored tile
  RightPanel.js     — Keep slot, queue, trash
  GameOver.js       — Game over modal
```

### Merge Rules Implemented

1. **Equal tiles** — both removed, +10 points
2. **Divisible tiles** — larger ÷ smaller, result replaces larger, smaller removed, +10 points
3. **Result of 1** — the resulting tile is removed (both gone)
4. Merges cascade: after each placement, the grid is re-scanned until stable

### Leveling

- Every 10 points = +1 level
- Each level-up grants 3 more trash uses
- Tile value pool expands at levels 2 and 3+

## Controls

| Key | Action |
|---|---|
| Drag tile | Place on grid cell |
| Click cell | Place active tile |
| Z | Undo last move |
| R | Restart game |
| G | Toggle hints |

## What I'd Improve

- Touch drag-and-drop (currently uses click-to-place on mobile)
- Sound effects and more elaborate animations
- More level variety and difficulty curves
- Animated merge effects (tiles flying together)
- Tutorial / onboarding overlay for new players
- Persistent session stats (games played, average score)
