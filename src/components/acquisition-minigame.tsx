'use client';

import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { Progress } from './ui/progress';
import { usePlayerState } from '@/hooks/use-player-state';

const GRID_SIZE = 4;

type Tile = number | null;
type Board = Tile[][];

const addRandomTile = (board: Board): void => {
  const emptyTiles: { r: number; c: number }[] = [];
  board.forEach((row, r) => {
    row.forEach((tile, c) => {
      if (tile === null) {
        emptyTiles.push({ r, c });
      }
    });
  });

  if (emptyTiles.length === 0) return;

  const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
};

const generateInitialBoard = (): Board => {
  const board: Board = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
  addRandomTile(board);
  addRandomTile(board);
  return board;
};

const slideAndMerge = (row: Tile[]): { newRow: Tile[], mergedScore: number } => {
    const filteredRow = row.filter(tile => tile !== null);
    const newRow: Tile[] = Array(GRID_SIZE).fill(null);
    let mergedScore = 0;
    let writeIndex = 0;
    let i = 0;

    while (i < filteredRow.length) {
        if (i + 1 < filteredRow.length && filteredRow[i] === filteredRow[i+1]) {
            const mergedValue = (filteredRow[i] as number) * 2;
            newRow[writeIndex] = mergedValue;
            mergedScore += mergedValue;
            i += 2;
        } else {
            newRow[writeIndex] = filteredRow[i];
            i += 1;
        }
        writeIndex++;
    }
    return { newRow, mergedScore };
};

const moveLeft = (board: Board): { newBoard: Board, score: number, moved: boolean } => {
  let score = 0;
  let moved = false;
  const newBoard = board.map(row => {
    const { newRow, mergedScore } = slideAndMerge(row);
    if (JSON.stringify(newRow) !== JSON.stringify(row)) {
      moved = true;
    }
    score += mergedScore;
    return newRow;
  });
  return { newBoard, score, moved };
};

const rotateBoard = (board: Board): Board => {
    const newBoard = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
    for(let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            newBoard[c][GRID_SIZE - 1 - r] = board[r][c];
        }
    }
    return newBoard;
};

const moveRight = (board: Board): { newBoard: Board, score: number, moved: boolean } => {
    const rotated = rotateBoard(rotateBoard(board));
    const { newBoard: slidBoard, score, moved } = moveLeft(rotated);
    return { newBoard: rotateBoard(rotateBoard(slidBoard)), score, moved };
};

const moveUp = (board: Board): { newBoard: Board, score: number, moved: boolean } => {
    const rotated = rotateBoard(rotateBoard(rotateBoard(board)));
    const { newBoard: slidBoard, score, moved } = moveLeft(rotated);
    return { newBoard: rotateBoard(slidBoard), score, moved };
}

const moveDown = (board: Board): { newBoard: Board, score: number, moved: boolean } => {
    const rotated = rotateBoard(board);
    const { newBoard: slidBoard, score, moved } = moveLeft(rotated);
    return { newBoard: rotateBoard(rotateBoard(rotateBoard(slidBoard))), score, moved };
}

const isGameOver = (board: Board): boolean => {
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (board[r][c] === null) return false;
            if (r < GRID_SIZE - 1 && board[r][c] === board[r+1][c]) return false;
            if (c < GRID_SIZE - 1 && board[r][c] === board[r][c+1]) return false;
        }
    }
    return true;
}


const TileComponent = React.memo(({ value }: { value: Tile }) => {
    const tileValue = value || 0;
    const colorClasses: Record<number, string> = {
        0: 'bg-black/30',
        2: 'bg-chart-1/20 text-chart-1',
        4: 'bg-chart-1/40 text-chart-1',
        8: 'bg-chart-2/30 text-chart-2',
        16: 'bg-chart-2/50 text-chart-2',
        32: 'bg-chart-3/40 text-chart-3',
        64: 'bg-chart-3/60 text-chart-3',
        128: 'bg-yellow-500/50 text-yellow-300',
        256: 'bg-yellow-500/70 text-yellow-200',
        512: 'bg-purple-500/60 text-purple-300',
        1024: 'bg-purple-500/80 text-purple-200',
        2048: 'bg-pink-500/70 text-pink-200',
    };

    const sizeClass = value && value > 1000 ? 'text-2xl' : 'text-3xl';
    
    return (
        <div className={cn(
            'w-full h-full flex items-center justify-center rounded-md font-bold transition-all duration-200 aspect-square',
            sizeClass,
            colorClasses[tileValue] || 'bg-red-500/80 text-white'
        )}>
            {value}
        </div>
    )
});
TileComponent.displayName = 'TileComponent';

const AcquisitionMinigameComponent = memo(({ difficulty, onComplete, isTraining = false }: { difficulty: 1 | 2 | 3; onComplete: (success: boolean) => void; isTraining?: boolean }) => {
    const { playerState } = usePlayerState();
    const [board, setBoard] = useState<Board>(() => generateInitialBoard());
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'downloading' | 'won' | 'lost'>('playing');
    const [progress, setProgress] = useState(0);
    const touchStartRef = useRef<{ x: number, y: number } | null>(null);

    const targetScores = { 1: 250, 2: 500, 3: 750 };
    const targetScore = isTraining ? 100 : targetScores[difficulty];
    const isGhostMatrixEquipped = playerState.gear1 === 'ghost_gear_6' || playerState.gear2 === 'ghost_gear_6';

    useEffect(() => {
        if (isGhostMatrixEquipped) {
            setGameState('won');
        }
    }, [isGhostMatrixEquipped]);

    const performMove = useCallback((moveFn: (b: Board) => { newBoard: Board; score: number; moved: boolean; }) => {
        if (gameState !== 'playing') return;

        const result = moveFn(board);

        if (result.moved) {
            const newBoardWithTile = [...result.newBoard.map(row => [...row])]; // Deep copy
            addRandomTile(newBoardWithTile);
            setBoard(newBoardWithTile);
            const newScore = score + result.score;
            setScore(newScore);

            if (newScore >= targetScore) {
                setGameState('downloading');
            } else if (isGameOver(newBoardWithTile)) {
                setGameState('lost');
            }
        }
    }, [board, gameState, score, targetScore]);


    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        switch (e.key) {
            case 'ArrowUp':
                performMove(moveUp);
                break;
            case 'ArrowDown':
                 performMove(moveDown);
                break;
            case 'ArrowLeft':
                 performMove(moveLeft);
                break;
            case 'ArrowRight':
                 performMove(moveRight);
                break;
            default:
                return;
        }
        e.preventDefault();
    }, [performMove]);


    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleKeyDown]);

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
        if (!touchStartRef.current) return;

        const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
        const dx = touchEnd.x - touchStartRef.current.x;
        const dy = touchEnd.y - touchStartRef.current.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) > 50) { // Swipe threshold
            if (absDx > absDy) {
                if (dx > 0) {
                    performMove(moveRight);
                } else {
                    performMove(moveLeft);
                }
            } else {
                if (dy > 0) {
                    performMove(moveDown);
                } else {
                    performMove(moveUp);
                }
            }
        }

        touchStartRef.current = null;
    };

    useEffect(() => {
        if (gameState === 'downloading') {
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(interval);
                        setGameState('won');
                        return 100;
                    }
                    return prev + 5; // Adjust speed as needed
                });
            }, 100);
            return () => clearInterval(interval);
        }
    }, [gameState]);
    
    const handleAcknowledge = () => {
        onComplete(gameState === 'won');
    }

    if (isGhostMatrixEquipped && gameState !== 'lost') {
         return (
            <div className="text-center p-4 space-y-4">
                <h3 className="font-headline text-2xl text-primary">GHOST MATRIX ACTIVE</h3>
                <p className="text-muted-foreground">Bypassing acquisition lock...</p>
                <Button onClick={() => onComplete(true)}>Acknowledge</Button>
            </div>
        )
    }

    if (gameState === 'downloading') {
         return (
            <div className="p-6 space-y-6">
                <div>
                    <h3 className="font-bold text-primary">// SECURING CONNECTION...</h3>
                    <p className="text-sm text-muted-foreground">Downloading package...</p>
                </div>
                 <Progress value={progress} className="w-full" />
                 <p className='text-center font-mono text-primary'>{Math.round(progress)}%</p>
            </div>
        );
    }

    if (gameState === 'lost' || gameState === 'won') {
        return (
            <div className="text-center p-4 space-y-4">
                <h3 className={cn("font-headline text-2xl", gameState === 'won' ? 'text-primary' : 'text-destructive')}>
                    {gameState === 'won' ? (isTraining ? '// SIMULATION COMPLETE' : '// DOWNLOAD COMPLETE') : (isTraining ? '// SIMULATION FAILED' : '// FIREWALL TRIGGERED')}
                </h3>
                <p className="text-muted-foreground">
                    {gameState === 'won' ? (isTraining ? 'Practice complete.' : 'Package secured.') : (isTraining ? 'Practice failed.' : 'The system has locked you out. The package is lost.')}
                </p>
                <Button onClick={handleAcknowledge}>Acknowledge</Button>
            </div>
        )
    }

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                 <div>
                    <h3 className="font-bold text-primary">{isTraining ? '// TRAINING SIM: RESOURCE MGMT' : '// SECURE PACKAGE'}</h3>
                    <p className="text-xs text-muted-foreground">Merge tiles to reach the target score.</p>
                 </div>
                 <div className='text-right'>
                    <div className="text-sm font-bold">SCORE: <span className='text-primary'>{score}</span></div>
                    <div className="text-xs text-muted-foreground">TARGET: {targetScore}</div>
                 </div>
            </div>
            
            <div 
                className="bg-black/50 p-2 rounded-md aspect-square grid grid-cols-4 grid-rows-4 gap-2 touch-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {board.flat().map((value, i) => (
                    <TileComponent key={i} value={value} />
                ))}
            </div>
             <p className='text-center text-xs text-muted-foreground mt-4'>Use arrow keys or swipe to move tiles.</p>
        </div>
    );
});
AcquisitionMinigameComponent.displayName = 'AcquisitionMinigame';
export const AcquisitionMinigame = AcquisitionMinigameComponent;
export default AcquisitionMinigame;
