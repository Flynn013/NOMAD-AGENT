'use client';

import React, { useState, useEffect, memo } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePlayerState } from '@/hooks/use-player-state';

const GRID_SIZE = 5;
const pathLength = 7;

const generateMaze = (): { grid: number[][]; path: { r: number; c: number }[] } => {
  const grid = Array(GRID_SIZE).fill(0).map(() => Array(GRID_SIZE).fill(0));
  const path: { r: number; c: number }[] = [];
  
  let r = Math.floor(Math.random() * GRID_SIZE);
  let c = 0;
  path.push({ r, c });
  grid[r][c] = 1; // Mark path

  while (c < GRID_SIZE - 1 && path.length < pathLength) {
    const moves: ('right' | 'up' | 'down')[] = ['right'];
    if (r > 0 && !path.some(p => p.r === r - 1 && p.c === c)) moves.push('up');
    if (r < GRID_SIZE - 1 && !path.some(p => p.r === r + 1 && p.c === c)) moves.push('down');

    const move = moves[Math.floor(Math.random() * moves.length)];

    if (move === 'right') c++;
    if (move === 'up') r--;
    if (move === 'down') r++;

    if (c < GRID_SIZE) {
      path.push({ r, c });
      grid[r][c] = 1;
    }
  }

  // Ensure path reaches the end
  while (c < GRID_SIZE - 1) {
    c++;
    path.push({ r, c });
    grid[r][c] = 1;
  }
  
  grid[path[0].r][0] = 2; // Start
  grid[r][GRID_SIZE - 1] = 3; // End
  
  return { grid, path };
};

const HiddenStashMinigameComponent = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const mazeData = React.useMemo(() => generateMaze(), []);
  const [grid] = useState(mazeData.grid);
  const [solutionPath] = useState(mazeData.path);
  const [playerPath, setPlayerPath] = useState<number[]>([solutionPath[0].r * GRID_SIZE + solutionPath[0].c]);
  const [status, setStatus] = useState<'playing' | 'won'>('playing');
  const { playerState } = usePlayerState();
  const hasFieldMastery = playerState.mod === 'mod_tech_4';

  useEffect(() => {
    if (hasFieldMastery && Math.random() < 0.5) {
      setStatus('won');
      setTimeout(() => onComplete(true), 500);
    }
  }, [hasFieldMastery, onComplete]);

  const handleTileClick = (r: number, c: number) => {
    if (status !== 'playing') return;

    const currentIndex = playerPath[playerPath.length - 1];
    const currentRow = Math.floor(currentIndex / GRID_SIZE);
    const currentCol = currentIndex % GRID_SIZE;
    
    // Allow clicking only adjacent correct path tiles
    const solutionIndex = solutionPath.findIndex(p => p.r === r && p.c === c);
    const lastPlayerSolutionIndex = solutionPath.findIndex(p => p.r === currentRow && p.c === currentCol);
    
    if (solutionIndex === lastPlayerSolutionIndex + 1) {
      const newPlayerPath = [...playerPath, r * GRID_SIZE + c];
      setPlayerPath(newPlayerPath);
      
      if (grid[r][c] === 3) {
        setStatus('won');
        setTimeout(() => onComplete(true), 500);
      }
    }
  };

  if (hasFieldMastery && status === 'won') {
    return (
     <div className="text-center p-4">
       <h3 className="font-headline text-primary text-xl">FIELD MASTERY ACTIVE</h3>
       <p className="text-muted-foreground mt-2">Bypassing lock...</p>
     </div>
    )
  }

  return (
    <div>
      <div className="my-4 grid grid-cols-5 gap-1 p-2 bg-black/50 border rounded-md aspect-square">
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isPlayerOn = playerPath.includes(r * GRID_SIZE + c);
            return (
              <div
                key={`${r}-${c}`}
                className={cn(
                  'w-full aspect-square border transition-colors duration-300',
                  {
                    'bg-muted/20 border-muted/30 cursor-pointer hover:bg-accent/20': status === 'playing' && cell === 1,
                    'bg-primary border-primary': isPlayerOn,
                    'bg-yellow-500/50 border-yellow-500': cell === 2 && !isPlayerOn, // Start
                    'bg-green-500/50 border-green-500': cell === 3 && !isPlayerOn, // End
                    'bg-black/20 border-black/30': cell === 0
                  }
                )}
                onClick={() => handleTileClick(r, c)}
              />
            );
          })
        )}
      </div>
      <div className="mt-4">
         <Button onClick={() => onComplete(true)} className="w-full">
            {status === 'won' ? 'Locker Unlocked!' : 'Bypass Lock'}
         </Button>
      </div>
    </div>
  );
};

HiddenStashMinigameComponent.displayName = 'HiddenStashMinigame';
export const HiddenStashMinigame = memo(HiddenStashMinigameComponent);
export default HiddenStashMinigame;
