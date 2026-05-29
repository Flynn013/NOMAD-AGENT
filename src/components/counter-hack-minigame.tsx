'use client';

import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ShieldAlert, Timer } from 'lucide-react';

const GRID_SIZE_COUNTER_HACK = 4;
const WIN_SCORE = 150;

type TileCounterHack = number | null;
type BoardCounterHack = TileCounterHack[][];

const addRandomTileCounterHack = (board: BoardCounterHack): void => {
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

const generateInitialBoardCounterHack = (): BoardCounterHack => {
  const board: BoardCounterHack = Array(GRID_SIZE_COUNTER_HACK).fill(null).map(() => Array(GRID_SIZE_COUNTER_HACK).fill(null));
  addRandomTileCounterHack(board);
  addRandomTileCounterHack(board);
  return board;
};

const slideAndMergeCounterHack = (row: TileCounterHack[]): { newRow: TileCounterHack[], mergedScore: number } => {
    const filteredRow = row.filter(tile => tile !== null);
    const newRow: TileCounterHack[] = Array(GRID_SIZE_COUNTER_HACK).fill(null);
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

const moveLeftCounterHack = (board: BoardCounterHack): { newBoard: BoardCounterHack, score: number, moved: boolean } => {
  let score = 0;
  let moved = false;
  const newBoard = board.map(row => {
    const { newRow, mergedScore } = slideAndMergeCounterHack(row);
    if (JSON.stringify(newRow) !== JSON.stringify(row)) {
      moved = true;
    }
    score += mergedScore;
    return newRow;
  });
  return { newBoard, score, moved };
};

const rotateBoardCounterHack = (board: BoardCounterHack): BoardCounterHack => {
    const newBoard = Array(GRID_SIZE_COUNTER_HACK).fill(null).map(() => Array(GRID_SIZE_COUNTER_HACK).fill(null));
    for(let r = 0; r < GRID_SIZE_COUNTER_HACK; r++) {
        for (let c = 0; c < GRID_SIZE_COUNTER_HACK; c++) {
            newBoard[c][GRID_SIZE_COUNTER_HACK - 1 - r] = board[r][c];
        }
    }
    return newBoard;
};

const moveRightCounterHack = (board: BoardCounterHack): { newBoard: BoardCounterHack, score: number, moved: boolean } => {
    const rotated = rotateBoardCounterHack(rotateBoardCounterHack(board));
    const { newBoard: slidBoard, score, moved } = moveLeftCounterHack(rotated);
    return { newBoard: rotateBoardCounterHack(rotateBoardCounterHack(slidBoard)), score, moved };
};

const moveUpCounterHack = (board: BoardCounterHack): { newBoard: BoardCounterHack, score: number, moved: boolean } => {
    const rotated = rotateBoardCounterHack(rotateBoardCounterHack(rotateBoardCounterHack(board)));
    const { newBoard: slidBoard, score, moved } = moveLeftCounterHack(rotated);
    return { newBoard: rotateBoardCounterHack(slidBoard), score, moved };
}

const moveDownCounterHack = (board: BoardCounterHack): { newBoard: BoardCounterHack, score: number, moved: boolean } => {
    const rotated = rotateBoardCounterHack(board);
    const { newBoard: slidBoard, score, moved } = moveLeftCounterHack(rotated);
    return { newBoard: rotateBoardCounterHack(rotateBoardCounterHack(rotateBoardCounterHack(slidBoard))), score, moved };
}

const isGameOverCounterHack = (board: BoardCounterHack): boolean => {
    for (let r = 0; r < GRID_SIZE_COUNTER_HACK; r++) {
        for (let c = 0; c < GRID_SIZE_COUNTER_HACK; c++) {
            if (board[r][c] === null) return false;
            if (r < GRID_SIZE_COUNTER_HACK - 1 && board[r][c] === board[r+1][c]) return false;
            if (c < GRID_SIZE_COUNTER_HACK - 1 && board[r][c] === board[r][c+1]) return false;
        }
    }
    return true;
}

const TileComponentCounterHack = React.memo(({ value }: { value: TileCounterHack }) => {
    const tileValue = value || 0;
    const colorClasses: Record<number, string> = {
        0: 'bg-destructive/10',
        2: 'bg-destructive/20 text-destructive-foreground',
        4: 'bg-destructive/30 text-destructive-foreground',
        8: 'bg-destructive/40 text-destructive-foreground',
        16: 'bg-destructive/50 text-destructive-foreground',
        32: 'bg-destructive/60 text-destructive-foreground',
        64: 'bg-destructive/70 text-destructive-foreground',
        128: 'bg-destructive/80 text-destructive-foreground',
        256: 'bg-destructive/90 text-destructive-foreground',
        512: 'bg-destructive text-destructive-foreground',
        1024: 'bg-red-700 text-white animate-pulse ring-2 ring-white',
        2048: 'bg-red-800 text-white animate-pulse ring-4 ring-white',
    };

    const sizeClass = value && value >= 1024 ? 'text-2xl' : 'text-3xl';
    
    return (
        <div className={cn(
            'w-full h-full flex items-center justify-center rounded-md font-bold transition-all duration-200 aspect-square',
            sizeClass,
            colorClasses[tileValue] || 'bg-red-900 text-white'
        )}>
            {value}
        </div>
    )
});
TileComponentCounterHack.displayName = 'TileComponentCounterHack';

const CounterHackMinigameComponent = memo(({ onComplete, isTraining = false }: { onComplete: (success: boolean) => void; isTraining?: boolean }) => {
    const [board, setBoard] = useState<BoardCounterHack>(() => generateInitialBoardCounterHack());
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
    const [timeLeft, setTimeLeft] = useState(90);
    const touchStartRef = useRef<{ x: number, y: number } | null>(null);

    useEffect(() => {
        if (gameState !== 'playing' || timeLeft <= 0) {
            if(gameState === 'playing' && timeLeft <= 0) {
                setGameState('lost');
            }
            return;
        };

        const timer = setTimeout(() => {
            setTimeLeft(t => t - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [gameState, timeLeft]);


    const performMove = useCallback((moveFn: (b: BoardCounterHack) => { newBoard: BoardCounterHack; score: number; moved: boolean; }) => {
        if (gameState !== 'playing') return;

        const result = moveFn(board);

        if (result.moved) {
            const newBoardWithTile = [...result.newBoard.map(row => [...row])];
            addRandomTileCounterHack(newBoardWithTile);
            setBoard(newBoardWithTile);
            const newScore = score + result.score;
            setScore(newScore);

            if (newScore >= WIN_SCORE) {
                setGameState('won');
            } else if (isGameOverCounterHack(newBoardWithTile)) {
                setGameState('lost');
            }
        }
    }, [board, gameState, score]);


    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        switch (e.key) {
            case 'ArrowUp':
                performMove(moveUpCounterHack);
                break;
            case 'ArrowDown':
                 performMove(moveDownCounterHack);
                break;
            case 'ArrowLeft':
                 performMove(moveLeftCounterHack);
                break;
            case 'ArrowRight':
                 performMove(moveRightCounterHack);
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
                    performMove(moveRightCounterHack);
                } else {
                    performMove(moveLeftCounterHack);
                }
            } else {
                if (dy > 0) {
                    performMove(moveDownCounterHack);
                } else {
                    performMove(moveUpCounterHack);
                }
            }
        }

        touchStartRef.current = null;
    };
    
    const handleAcknowledge = () => {
        onComplete(gameState === 'won');
    }

    if (gameState === 'lost' || gameState === 'won') {
        return (
            <div className="text-center p-4 space-y-4">
                <h3 className={cn("font-headline text-2xl", gameState === 'won' ? 'text-primary' : 'text-destructive')}>
                    {gameState === 'won' ? (isTraining ? '// SIMULATION COMPLETE' : '// COUNTER-HACK SUCCESSFUL') : (isTraining ? '// SIMULATION FAILED' : '// FIREWALL BREACHED')}
                </h3>
                <p className="text-muted-foreground">
                    {gameState === 'won' ? (isTraining ? 'Practice complete.' : 'You repelled the rival agent and secured your assets.') : (isTraining ? 'Practice failed.' : 'The rival agent broke through your defenses.')}
                </p>
                <Button onClick={handleAcknowledge}>Acknowledge</Button>
            </div>
        )
    }

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                 <div>
                    <h3 className="font-bold text-destructive flex items-center gap-2"><ShieldAlert /> {isTraining ? '// TRAINING SIM: COUNTER-HACK' : '// COUNTER-HACK IN-PROGRESS'}</h3>
                    <p className="text-xs text-muted-foreground">Reach a score of {WIN_SCORE} to repel the intruder.</p>
                 </div>
                 <div className='text-right'>
                    <div className="text-sm font-bold flex items-center gap-1 text-destructive"><Timer size={16} /> TIME</div>
                    <div className={cn("text-lg font-mono", timeLeft < 10 ? 'animate-pulse' : '')}>{timeLeft}s</div>
                 </div>
            </div>
            
            <div 
                className="bg-destructive/20 p-2 rounded-md aspect-square grid grid-cols-4 grid-rows-4 gap-2 touch-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {board.flat().map((value, i) => (
                    <TileComponentCounterHack key={i} value={value} />
                ))}
            </div>
             <p className='text-center text-xs text-muted-foreground mt-4'>Use arrow keys or swipe to move tiles.</p>
        </div>
    );
});
CounterHackMinigameComponent.displayName = 'CounterHackMinigame';
export const CounterHackMinigame = CounterHackMinigameComponent;
export default CounterHackMinigame;
