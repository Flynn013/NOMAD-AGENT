'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';
import { Terminal, CheckCircle, XCircle } from 'lucide-react';
import { InfiltrationMinigame } from './infiltration-minigame';

type Line = {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
};

type GameState = 'playing' | 'infiltrating' | 'won' | 'lost' | 'paused' | 'daemon';

const COMMAND_SEQUENCE = ['scanport', 'deploybackdoor', 'infiltrate', 'wipe'];

const InfiltrationTerminalComponent = ({ onComplete, targetName, isTraining = false }: { onComplete: (success: boolean) => void, targetName?: string, isTraining?: boolean }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>('playing');
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);
  const [suspicion, setSuspicion] = useState(0);
  const [isDaemonActive, setIsDaemonActive] = useState(false);
  const [daemonTimer, setDaemonTimer] = useState<number | null>(null);

  const finalTargetName = targetName || 'TRAINING_SIM_HOST';
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const daemonTimerRef = useRef<NodeJS.Timeout | null>(null);

  const addLine = useCallback((text: string, type: Line['type']) => {
    setLines(prev => [...prev, { text, type }]);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    addLine('// INFILTRATION TERMINAL v4.2', 'system');
    addLine(`// TARGET NETWORK: ${finalTargetName}`, 'system');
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
          addLine(`// Error: Invalid target name. Expected '${finalTargetName.toLowerCase()}' or 'target'`, 'error');
          setSuspicion(prev => prev + 10);
          return;
        }
      }

      addLine(`// Command '${expectedCommand}' successful.`, 'success');
      setSuspicion(prev => prev + 15);

      if (expectedCommand === 'infiltrate') {
        setGameState('infiltrating');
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

  const handleInfiltrationComplete = (success: boolean) => {
    if (success) {
      addLine('// Infiltration successful. Data extracted.', 'success');
      const newIndex = currentCommandIndex + 1;
      setCurrentCommandIndex(newIndex);
       if (newIndex === COMMAND_SEQUENCE.length) {
        setGameState('won');
      } else {
        setGameState('playing');
      }
    } else {
      addLine('// Infiltration failed. System lockout.', 'error');
      setGameState('lost');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim() !== '') {
      handleCommand(input.trim());
      setInput('');
    }
  };

  if (gameState === 'infiltrating') {
    return (
        <div className="w-full flex items-center justify-center">
            <InfiltrationMinigame onComplete={handleInfiltrationComplete} />
        </div>
    );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className='p-4 text-center'>
        {gameState === 'won' ? <CheckCircle className='w-16 h-16 text-primary mx-auto mb-4' /> : <XCircle className='w-16 h-16 text-destructive mx-auto mb-4' />}
        <h3 className={cn('font-headline text-2xl', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
          {gameState === 'won' ? '// INFILTRATION COMPLETE' : '// CONNECTION TERMINATED'}
        </h3>
        <p className="text-muted-foreground my-2">
            {gameState === 'won' ? 'You successfully compromised the system.' : 'Your intrusion was detected and blocked.'}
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
};

const InfiltrationTerminal = React.memo(InfiltrationTerminalComponent);
export default InfiltrationTerminal;
