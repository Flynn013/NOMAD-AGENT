'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { usePlayerState } from '@/hooks/use-player-state';

const CODES = ['1C', '55', '7A', 'BD', 'E9', 'FF'];

const generateBreachGame = (size: number, sequenceLength: number): { grid: string[][], sequences: string[], requiredSequence: string[] } => {
    const grid: string[][] = Array(size).fill(null).map(() =>
        Array(size).fill(null).map(() => CODES[Math.floor(Math.random() * CODES.length)])
    );

    const requiredSequence = Array(sequenceLength).fill(null).map(() => CODES[Math.floor(Math.random() * CODES.length)]);
    
    const path: {r: number, c: number}[] = [];
    
    // 1. Start path in the top row
    let r = 0;
    let c = Math.floor(Math.random() * size);
    path.push({r, c});
    
    let isVerticalMove = true;

    // 2. Build the rest of the path
    for (let i = 1; i < sequenceLength; i++) {
        let possibleMoves: {r: number, c: number}[] = [];
        if (isVerticalMove) {
            // Find all valid vertical moves in the current column `c`
            for (let newR = 0; newR < size; newR++) {
                if (newR !== r) { // Can move to any other row in the same column
                    possibleMoves.push({r: newR, c});
                }
            }
        } else {
            // Find all valid horizontal moves in the current row `r`
            for (let newC = 0; newC < size; newC++) {
                if (newC !== c) { // Can move to any other column in the same row
                   possibleMoves.push({r, c: newC});
                }
            }
        }
        
        // Filter out moves that revisit a cell
        possibleMoves = possibleMoves.filter(move => !path.some(p => p.r === move.r && p.c === move.c));

        if (possibleMoves.length === 0) {
            // If no valid moves, we have to stop the path short.
            // This should be very rare with this logic.
            break; 
        }

        const nextMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        r = nextMove.r;
        c = nextMove.c;
        path.push({r, c});
        isVerticalMove = !isVerticalMove;
    }

    // 3. Place the sequence on the generated path
    for (let i = 0; i < path.length; i++) {
        if (requiredSequence[i]) {
            grid[path[i].r][path[i].c] = requiredSequence[i];
        }
    }
    
    // 4. Generate decoy sequences
    const sequences: string[][] = [requiredSequence];
    while (sequences.length < 3) {
        const seq = Array(sequenceLength).fill(null).map(() => CODES[Math.floor(Math.random() * CODES.length)]);
        if (!sequences.some(s => s.join('') === seq.join(''))) {
            sequences.push(seq);
        }
    }

    return { grid, sequences: sequences.map(s => s.join(' ')), requiredSequence };
};


const BreachProtocolMinigameComponent = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
    const { playerState } = usePlayerState();
    const GRID_SIZE = 6;
    const SEQUENCE_LENGTH = 3;
    
    const { grid, sequences, requiredSequence } = useMemo(() => generateBreachGame(GRID_SIZE, SEQUENCE_LENGTH), []);

    const [playerSequence, setPlayerSequence] = useState<string[]>([]);
    const [selectedIndices, setSelectedIndices] = useState<{r: number, c: number}[]>([]);
    const [isNextMoveVertical, setIsNextMoveVertical] = useState(false);
    const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
    const lastSelectedRef = useRef<{r: number, c: number} | null>(null);

    const handleCellClick = (r: number, c: number) => {
        if (status !== 'playing' || selectedIndices.some(p => p.r === r && p.c === c)) return;

        const isFirstMove = selectedIndices.length === 0;

        if (isFirstMove) {
            if (r !== 0) return; // First move must be in the top row.
        } else {
            const lastSelected = lastSelectedRef.current;
            if (!lastSelected) return;

            if (isNextMoveVertical) {
                if (c !== lastSelected.c) return; // Move must be in the same column
            } else {
                if (r !== lastSelected.r) return; // Move must be in the same row
            }
        }

        const newSequence = [...playerSequence, grid[r][c]];
        setPlayerSequence(newSequence);
        setSelectedIndices([...selectedIndices, { r, c }]);
        
        lastSelectedRef.current = {r, c};
        setIsNextMoveVertical(prev => !prev);


        if (newSequence.join('') === requiredSequence.slice(0, newSequence.length).join('')) {
            if (newSequence.length === requiredSequence.length) {
                setStatus('won');
            }
        } else {
            setStatus('lost');
        }
    };
    
     const handleAcknowledge = () => {
        onComplete(status === 'won');
    }
    
    if(status !== 'playing') {
        return (
            <div className='p-4 text-center'>
                 <h3 className={cn("font-headline text-2xl", status === 'won' ? 'text-primary' : 'text-destructive')}>
                    {status === 'won' ? '// VIRUS DEPLOYED' : '// BREACH FAILED'}
                </h3>
                <p className="text-muted-foreground my-2">
                    {status === 'won' ? 'The exploit was successful.' : 'The system detected your intrusion.'}
                </p>
                <Button onClick={handleAcknowledge} className='w-full max-w-xs mx-auto'>
                  Acknowledge
                </Button>
            </div>
        )
    }

    return (
        <div className="p-4 bg-black font-mono text-sm">
            <div className='grid grid-cols-2 gap-4 mb-4'>
                <div>
                    <h3 className='font-bold text-primary'>SEQUENCES</h3>
                    {sequences.map((seq, i) => (
                        <p key={i} className={cn(sequences[0] === seq ? 'text-green-400' : 'text-gray-500')}>
                            {seq}
                        </p>
                    ))}
                </div>
                <div>
                     <h3 className='font-bold text-primary'>PLAYER INPUT</h3>
                     <p className='text-green-400 h-10'>{playerSequence.join(' ')}</p>
                </div>
            </div>
            
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}>
                {grid.map((row, r) => (
                    row.map((cell, c) => {
                        const isSelected = selectedIndices.some(sel => sel.r === r && sel.c === c);
                        const isFirstMove = selectedIndices.length === 0;
                        const lastSelected = lastSelectedRef.current;

                        let isSelectable = false;
                        if (status === 'playing' && !isSelected) {
                            if (isFirstMove) {
                                isSelectable = r === 0;
                            } else if (lastSelected) {
                                if (isNextMoveVertical) {
                                    isSelectable = c === lastSelected.c;
                                } else {
                                    isSelectable = r === lastSelected.r;
                                }
                            }
                        }

                        return (
                            <div
                                key={`${r}-${c}`}
                                onClick={() => handleCellClick(r, c)}
                                className={cn(
                                    'p-2 text-center border border-transparent',
                                    isSelectable ? 'cursor-pointer hover:bg-primary hover:text-black' : 'cursor-not-allowed',
                                    isSelected && 'bg-primary/50 text-white',
                                    isSelectable ? 'text-primary' : 'text-gray-600'
                                )}
                            >
                                {cell}
                            </div>
                        )
                    })
                ))}
            </div>
        </div>
    );
};

export const BreachProtocolMinigame = React.memo(BreachProtocolMinigameComponent);
export default BreachProtocolMinigame;
