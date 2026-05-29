'use client';

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';
import { Terminal, CheckCircle, XCircle, FileText, Folder } from 'lucide-react';
import { Progress } from './ui/progress';
import { motion, PanInfo } from 'framer-motion';
import { usePlayerState } from '@/hooks/use-player-state';

type Line = {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
};

type GameState = 'playing' | 'extracting' | 'downloading' | 'won' | 'lost';
const COMMAND_SEQUENCE = ['scanport', 'isolate', 'extract', 'wipe'];

const FileTransferSubroutine = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [isDropped, setIsDropped] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { playerState } = usePlayerState();
  const hasAutoSplicer = playerState.gear1 === 'tech_gear_4' || playerState.gear2 === 'tech_gear_4';
  const hasFieldMastery = playerState.mod === 'mod_tech_4';

  const handleDownloadComplete = useCallback(() => {
    onComplete(true);
  }, [onComplete]);

  useEffect(() => {
    if (hasAutoSplicer || hasFieldMastery) {
      setIsDropped(true);
      setTimeout(() => handleDownloadComplete(), 500);
    }
  }, [hasAutoSplicer, hasFieldMastery, handleDownloadComplete]);

  const handleDrop = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (hasAutoSplicer || hasFieldMastery) return;

    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const dropX = info.point.x - containerRect.left;

      if (dropX > containerRect.width * 0.75) {
        setIsDropped(true);
        setTimeout(() => handleDownloadComplete(), 500);
      }
    }
  };

  if (hasAutoSplicer || hasFieldMastery) {
    return (
      <div className="text-center p-4">
        <h3 className="font-headline text-primary text-xl">{hasFieldMastery ? 'FIELD MASTERY' : 'AUTO-SPLICER'} ACTIVE</h3>
        <p className="text-muted-foreground mt-2">Bypassing lock...</p>
      </div>
    );
  }

  if (isDropped) {
    return (
      <div className="text-center p-4">
        <h3 className="font-headline text-primary text-xl animate-pulse">TRANSFERRING...</h3>
      </div>
    );
  }

  return (
    <div className="p-4 w-full max-w-md mx-auto">
       <div
        ref={containerRef}
        className="relative my-6 h-48 flex items-center justify-between bg-black/50 border rounded-md p-4"
      >
        <motion.div
          drag
          dragConstraints={containerRef}
          dragElastic={0.2}
          onDragEnd={handleDrop}
          className="absolute left-10 cursor-pointer z-10 p-2 bg-background rounded-md shadow-lg flex flex-col items-center"
        >
          <FileText className="w-10 h-10 text-primary" />
          <span className="text-xs font-mono">TARGET_FILE</span>
        </motion.div>

        <div
          className="absolute right-10 flex flex-col items-center"
        >
          <Folder className={`w-20 h-20 transition-colors text-muted-foreground`} />
          <span className="text-xs font-mono">EXPORT</span>
        </div>
      </div>
       <p className='text-center text-xs text-muted-foreground'>Drag the file to the export folder.</p>
       <div className="mt-4">
         <Button onClick={() => handleDownloadComplete()} className="w-full">
            Bypass Transfer
         </Button>
      </div>
    </div>
  );
};


const ExtractionMinigameComponent = ({ onComplete, targetFileName, isTraining = false }: { onComplete: (success: boolean) => void, targetFileName?: string, isTraining?: boolean }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>('playing');
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);
  const [suspicion, setSuspicion] = useState(0);
  const [isDaemonActive, setIsDaemonActive] = useState(false);
  const [isSecurityPaused, setIsSecurityPaused] = useState(false);
  const [daemonTimer, setDaemonTimer] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);


  const finalTargetFileName = targetFileName || 'CLASSIFIED_DOCUMENT.dat';

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const daemonTimerRef = useRef<NodeJS.Timeout | null>(null);

  const addLine = useCallback((text: string, type: Line['type']) => {
    setLines(prev => [...prev, { text, type }]);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    addLine('// EXTRACTION TERMINAL v1.0', 'system');
    addLine(`// TARGET FILE: "${finalTargetFileName}"`, 'system');
    addLine('// Enter commands at prompt.', 'system');
  }, [addLine, finalTargetFileName]);

  const failMission = useCallback(() => {
    if (daemonTimerRef.current) {
        clearInterval(daemonTimerRef.current);
        daemonTimerRef.current = null;
    }
    setGameState('lost');
    addLine('*** SYSTEM LOCKOUT ***', 'error');
  }, [addLine]);

  const handleDownloadComplete = useCallback(() => {
    setGameState('won');
  }, []);
  
  useEffect(() => {
    if (gameState === 'downloading') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            handleDownloadComplete();
            return 100;
          }
          return prev + 5;
        });
      }, 150);
      return () => clearInterval(interval);
    }
  }, [gameState, handleDownloadComplete]);
  
  const handleDaemonEvent = useCallback(() => {
    if (isSecurityPaused || isDaemonActive) return;

    if (Math.random() < suspicion / 100) {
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
  }, [suspicion, addLine, isSecurityPaused, isDaemonActive, failMission]);


  const handleCommand = (command: string) => {
    const commandLower = command.toLowerCase().trim();
    addLine(`> ${command}`, 'input');

    if (isDaemonActive) {
      if (commandLower === 'kill' || commandLower === 'deflect') {
        addLine('// Daemon neutralized. System unlocked.', 'success');
        setIsDaemonActive(false);
        setDaemonTimer(null);
        if(daemonTimerRef.current) clearInterval(daemonTimerRef.current);
        setSuspicion(prev => Math.max(0, prev - 20));
      } else {
        addLine('// Invalid command for active daemon. System lockout imminent.', 'error');
        setSuspicion(prev => prev + 30);
      }
      return;
    }

    if (commandLower === 'deployvirus' || commandLower === 'spoofip') {
      addLine(`// ${commandLower} successful. Suspicion reset. Security timers paused for 15s.`, 'success');
      setSuspicion(0);
      setIsSecurityPaused(true);
      setTimeout(() => {
        setIsSecurityPaused(false);
        if (gameState !== 'won' && gameState !== 'lost') {
            addLine('// Security pause expired.', 'system');
        }
      }, 15000);
      return;
    }

    const expectedCommand = COMMAND_SEQUENCE[currentCommandIndex];
    if (commandLower.startsWith(expectedCommand)) {
      const targetArg = commandLower.split(' ')[1];
      if (expectedCommand === 'scanport') {
        const isValidTarget = targetArg === `"${finalTargetFileName.toLowerCase()}"` || targetArg === 'target';
        if (!isValidTarget) {
          addLine(`// Error: Invalid target file name. Expected: "${finalTargetFileName.toLowerCase()}" or "target"`, 'error');
          setSuspicion(prev => prev + 20);
          handleDaemonEvent();
          return;
        }
      }
      
      addLine(`// Command '${expectedCommand}' successful.`, 'success');

      if (expectedCommand === 'extract') {
        setGameState('extracting');
        return;
      }
      
      const newIndex = currentCommandIndex + 1;
      setCurrentCommandIndex(newIndex);
      
      if (newIndex === COMMAND_SEQUENCE.length) {
        setGameState('downloading');
      } else {
        setSuspicion(prev => prev + 15);
        handleDaemonEvent();
      }
    } else {
      addLine(`// Error: Invalid command. Expected prefix: '${expectedCommand}'`, 'error');
      setSuspicion(prev => prev + 10);
      handleDaemonEvent();
    }
  };
  
  const handleFileTransferComplete = useCallback((success: boolean) => {
    if (success) {
      addLine('// File transfer successful. Beginning download...', 'success');
      setCurrentCommandIndex(prev => prev + 1);
      setGameState('downloading');
    } else {
      addLine('// File transfer failed. System lockout.', 'error');
      setGameState('lost');
    }
  }, [addLine]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim() !== '') {
      handleCommand(input.trim());
      setInput('');
    }
  };
  
  if (gameState === 'extracting') {
    return (
      <div className="w-full flex items-center justify-center">
          <FileTransferSubroutine onComplete={handleFileTransferComplete} />
      </div>
    );
  }

  if (gameState === 'downloading') {
    return (
      <div className="p-6 space-y-6 w-full max-w-md">
        <div>
          <h3 className="font-bold text-primary">// EXPORTING FILE...</h3>
          <p className="text-sm text-muted-foreground">Finalizing transfer...</p>
        </div>
        <Progress value={progress} className="w-full" />
        <p className='text-center font-mono text-primary'>{Math.round(progress)}%</p>
      </div>
    );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className='p-4 text-center'>
        {gameState === 'won' ? <CheckCircle className='w-16 h-16 text-primary mx-auto mb-4' /> : <XCircle className='w-16 h-16 text-destructive mx-auto mb-4' />}
        <h3 className={cn('font-headline text-2xl', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
          {gameState === 'won' ? '// EXTRACTION COMPLETE' : '// CONNECTION TERMINATED'}
        </h3>
        <p className="text-muted-foreground my-2">
            {gameState === 'won' ? 'You successfully extracted the file.' : 'Your intrusion was detected and blocked.'}
        </p>
        <Button onClick={() => onComplete(gameState === 'won')} className='w-full max-w-xs mx-auto'>
          Disconnect
        </Button>
      </div>
    )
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

ExtractionMinigameComponent.displayName = 'ExtractionMinigame';
export const ExtractionMinigame = memo(ExtractionMinigameComponent);
export default ExtractionMinigame;
