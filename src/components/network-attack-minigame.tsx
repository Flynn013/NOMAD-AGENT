'use client';

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';
import { Terminal, CheckCircle, XCircle } from 'lucide-react';
import { usePlayerState } from '@/hooks/use-player-state';

// Inlined BreachProtocolMinigame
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

const BreachProtocolSubroutine = memo(({ onComplete }: { onComplete: (success: boolean) => void }) => {
    const GRID_SIZE = 6;
    const SEQUENCE_LENGTH = 3;
    
    const { grid, sequences, requiredSequence } = useMemo(() => generateBreachGame(GRID_SIZE, SEQUENCE_LENGTH), []);

    const [playerSequence, setPlayerSequence] = useState<string[]>([]);
    const [selectedIndices, setSelectedIndices] = useState<{r: number, c: number}[]>([]);
    const [isNextMoveVertical, setIsNextMoveVertical] = useState(false);
    const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
    const lastSelectedRef = useRef<{r: number, c: number} | null>(null);

    const handleCellClick = (r: number, c: number) => {
        if (status !== 'playing' || selectedIndices.some(sel => sel.r === r && sel.c === c)) return;
        const isFirstMove = selectedIndices.length === 0;
        if (isFirstMove) {
            if (r !== 0) return;
        } else {
            const lastSelected = lastSelectedRef.current;
            if (!lastSelected) return;
            if (isNextMoveVertical) {
                if (c !== lastSelected.c) return;
            } else {
                if (r !== lastSelected.r) return;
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
                setTimeout(() => onComplete(true), 500);
            }
        } else {
            setStatus('lost');
            setTimeout(() => onComplete(false), 500);
        }
    };
    
    return (
        <div className="p-4 bg-black font-mono text-sm w-full max-w-md mx-auto">
            <div className='grid grid-cols-2 gap-4 mb-4'>
                <div>
                    <h3 className='font-bold text-primary'>SEQUENCES</h3>
                    {sequences.map((seq, i) => <p key={i} className={cn(sequences[0] === seq ? 'text-green-400' : 'text-gray-500')}>{seq}</p>)}
                </div>
                <div>
                     <h3 className='font-bold text-primary'>PLAYER INPUT</h3>
                     <p className='text-green-400 h-10'>{playerSequence.join(' ')}</p>
                </div>
            </div>
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}>
                {grid.map((row, r) => row.map((cell, c) => {
                    const isSelected = selectedIndices.some(sel => sel.r === r && sel.c === c);
                    const isFirstMove = selectedIndices.length === 0;
                    const lastSelected = lastSelectedRef.current;
                    let isSelectable = false;
                    if (status === 'playing' && !isSelected) {
                        if (isFirstMove) isSelectable = r === 0;
                        else if (lastSelected) {
                            if (isNextMoveVertical) isSelectable = c === lastSelected.c;
                            else isSelectable = r === lastSelected.r;
                        }
                    }
                    return (<div key={`${r}-${c}`} onClick={() => handleCellClick(r, c)} className={cn('p-2 text-center border border-transparent', isSelectable ? 'cursor-pointer hover:bg-primary hover:text-black' : 'cursor-not-allowed', isSelected && 'bg-primary/50 text-white', isSelectable ? 'text-primary' : 'text-gray-600')}>{cell}</div>)
                }))}
            </div>
        </div>
    );
});
BreachProtocolSubroutine.displayName = 'BreachProtocolSubroutine';
// ---

type Line = {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
};

type GameState = 'playing' | 'breach_protocol' | 'won' | 'lost' | 'paused' | 'daemon';

const COMMAND_SEQUENCE = ['scanport', 'deploybackdoor', 'deployvirus', 'wipe'];

const NetworkAttackMinigameComponent = memo(({ onComplete, targetName, isTraining = false }: { onComplete: (success: boolean) => void, targetName?: string, isTraining?: boolean }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>('playing');
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);
  const [suspicion, setSuspicion] = useState(0);
  const [isDaemonActive, setIsDaemonActive] = useState(false);
  const [daemonTimer, setDaemonTimer] = useState<number | null>(null);

  const finalTargetName = targetName || 'target';
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const daemonTimerRef = useRef<NodeJS.Timeout | null>(null);

  const addLine = useCallback((text: string, type: Line['type']) => {
    setLines(prev => [...prev, { text, type }]);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    addLine('// NETWORK ATTACK INTERFACE v2.0', 'system');
    addLine(`// TARGET NETWORK ID: ${finalTargetName}`, 'system');
    addLine('// Enter commands at prompt.', 'system');
  }, [addLine, finalTargetName]);

  const failMission = useCallback(() => {
    if (daemonTimerRef.current) {
        clearInterval(daemonTimerRef.current);
        daemonTimerRef.current = null;
    }
    setGameState('lost');
    addLine('*** SYSTEM LOCKOUT ***', 'error');
  }, [addLine]);

  const handleDaemonEvent = useCallback(() => {
    if (isDaemonActive || gameState === 'paused') return;
    if (Math.random() < suspicion / 100) {
      setGameState('daemon');
      setIsDaemonActive(true);
      setDaemonTimer(10);
      addLine('*** SECURITY DAEMON DETECTED ***', 'error');
      addLine('// System locked. Neutralize daemon to proceed. (kill / deflect)', 'system');
      addLine('// Failure to respond in 10 seconds will result in system lockout.', 'system');
      daemonTimerRef.current = setInterval(() => {
          setDaemonTimer(prev => {
              if (prev !== null && prev <= 1) {
                  if (daemonTimerRef.current) clearInterval(daemonTimerRef.current);
                  failMission();
                  return 0;
              }
              return prev !== null ? prev - 1 : null;
          });
      }, 1000);
    }
  }, [suspicion, addLine, isDaemonActive, gameState, failMission]);

  const handleCommand = (command: string) => {
    const commandLower = command.toLowerCase().trim();
    addLine(`> ${command}`, 'input');

    if (isDaemonActive) {
      if (commandLower === 'kill' || commandLower === 'deflect') {
        addLine('// Daemon neutralized. System unlocked.', 'success');
        setIsDaemonActive(false);
        setDaemonTimer(null);
        if (daemonTimerRef.current) clearInterval(daemonTimerRef.current);
        setGameState('playing');
        setSuspicion(prev => Math.max(0, prev - 20));
      } else {
        addLine('// Invalid command for active daemon. System lockout imminent.', 'error');
        setSuspicion(prev => prev + 30);
      }
      return;
    }

    const expectedCommand = COMMAND_SEQUENCE[currentCommandIndex];
    if (commandLower.startsWith(expectedCommand)) {
      const targetArg = commandLower.split(' ')[1];
      if (expectedCommand === 'scanport') {
        const isValidTarget = targetArg === finalTargetName.toLowerCase() || targetArg === 'target';
        if (!isValidTarget) {
          addLine(`// Error: Invalid target. Expected '${finalTargetName.toLowerCase()}' or 'target'`, 'error');
          setSuspicion(prev => prev + 20);
          handleDaemonEvent();
          return;
        }
      }

      addLine(`// Command '${expectedCommand}' successful.`, 'success');
      setSuspicion(prev => prev + 15);

      if (expectedCommand === 'deployvirus') {
        setGameState('breach_protocol');
        return;
      }
      
      const newIndex = currentCommandIndex + 1;
      setCurrentCommandIndex(newIndex);
      
      if (newIndex === COMMAND_SEQUENCE.length) {
        setGameState('won');
      } else {
        handleDaemonEvent();
      }

    } else {
      addLine(`// Error: Invalid command. Expected: '${expectedCommand}'`, 'error');
      setSuspicion(prev => prev + 10);
      handleDaemonEvent();
    }
  };

  const handleBreachProtocolComplete = (success: boolean) => {
    if (success) {
      addLine('// Virus deployed successfully.', 'success');
      const newIndex = currentCommandIndex + 1;
      setCurrentCommandIndex(newIndex);
       if (newIndex === COMMAND_SEQUENCE.length) {
        setGameState('won');
      } else {
        setGameState('playing');
      }
    } else {
      addLine('// Virus deployment failed. System lockout.', 'error');
      setGameState('lost');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim() !== '') {
      handleCommand(input.trim());
      setInput('');
    }
  };

  if (gameState === 'breach_protocol') {
    return (
        <div className="w-full flex items-center justify-center">
            <BreachProtocolSubroutine onComplete={handleBreachProtocolComplete} />
        </div>
    );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className='p-4 text-center'>
        {gameState === 'won' ? <CheckCircle className='w-16 h-16 text-primary mx-auto mb-4' /> : <XCircle className='w-16 h-16 text-destructive mx-auto mb-4' />}
        <h3 className={cn('font-headline text-2xl', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
          {gameState === 'won' ? '// ATTACK SUCCESSFUL' : '// CONNECTION TERMINATED'}
        </h3>
        <p className="text-muted-foreground my-2">
            {gameState === 'won' ? 'You successfully compromised the network.' : 'Your intrusion was detected and blocked.'}
        </p>
        <Button onClick={() => onComplete(gameState === 'won')} className='w-full max-w-xs mx-auto'>
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 bg-black font-mono text-sm h-full flex flex-col">
      <div className="flex-1 overflow-y-auto pr-2">
        {lines.map((line, index) => (
          <p
            key={index}
            className={cn({
              'text-green-400': line.type === 'success',
              'text-red-500': line.type === 'error',
              'text-gray-400': line.type === 'system',
              'text-blue-400': line.type === 'input',
              'text-gray-200': line.type === 'output',
            })}
          >
            {line.text}
          </p>
        ))}
         {daemonTimer !== null && (
          <p className="text-red-500 animate-pulse font-bold">// LOCKOUT IMMINENT: {daemonTimer}s</p>
        )}
        <div ref={terminalEndRef} />
      </div>
      <div className="flex items-center gap-2 mt-2">
        <Terminal className="text-primary" />
        <Input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Enter command..."
          className="bg-transparent border-none focus-visible:ring-0 text-primary"
          autoFocus
          disabled={gameState !== 'playing' && !isDaemonActive}
        />
      </div>
    </div>
  );
});
NetworkAttackMinigameComponent.displayName = 'NetworkAttackMinigame';
export const NetworkAttackMinigame = NetworkAttackMinigameComponent;
export default NetworkAttackMinigame;
