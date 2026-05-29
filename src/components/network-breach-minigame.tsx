'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';
import { Terminal, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { usePlayerState } from '@/hooks/use-player-state';
import { ActionProgressBar } from './ui/action-progress-bar';

// Inlined InfiltrationMinigame logic
const WORDS = [
    'NETWORK', 'SYSTEMS', 'ROUTERS', 'FIREWALL', 'GATEWAY', 'PROTOCOL',
    'ENCRYPT', 'DECRYPT', 'PAYLOAD', 'BACKDOOR', 'TROJAN', 'EXPLOIT',
    'ROOTKIT', 'KEYLOGS', 'PHISHING', 'SPOOFING', 'HIJACK', 'SESSION',
    'MALWARE', 'SPYWARE', 'ADWARE', 'BOTNET', 'ZOMBIE', 'SERVER',
    'CLIENT', 'PACKET', 'SNIFFER', 'CRACKER', 'HACKER', 'AGENT',
];
const GARBAGE_CHARS = "!@#$%^&*()_+-=[]{}|;':,./<>?`~";
type CodeChunk = { type: 'word' | 'bracket' | 'char'; value: string };

const generateInfiltrationGame = (difficulty: 1 | 2 | 3): { codeStream: CodeChunk[], password: string, words: string[] } => {
    const wordLength = 7;
    const numWords = 10 + difficulty * 2;
    const streamLength = 400 + difficulty * 50;
    const possibleWords = WORDS.filter(w => w.length <= wordLength);
    const selectedWords: string[] = [];
    while (selectedWords.length < numWords) {
        const word = possibleWords[Math.floor(Math.random() * possibleWords.length)];
        if (!selectedWords.includes(word)) selectedWords.push(word);
    }
    const password = selectedWords[Math.floor(Math.random() * selectedWords.length)];
    const itemsToInsert: CodeChunk[] = selectedWords.map(w => ({ type: 'word', value: w }));
    for(let i=0; i < 10; i++) {
        const bracketPairs = ['()', '[]', '{}', '<>'];
        const pair = bracketPairs[i % bracketPairs.length];
        const innerWords = selectedWords.filter(w => w !== password);
        const inner = innerWords[Math.floor(Math.random() * innerWords.length)];
        itemsToInsert.push({ type: 'bracket', value: pair[0] + inner + pair[1] });
    }
    const shuffledItems = itemsToInsert.sort(() => 0.5 - Math.random());
    const codeStream: CodeChunk[] = [];
    for (const item of shuffledItems) {
        const garbageCount = Math.floor(Math.random() * 10) + 5;
        for (let j = 0; j < garbageCount; j++) codeStream.push({ type: 'char', value: GARBAGE_CHARS[Math.floor(Math.random() * GARBAGE_CHARS.length)] });
        codeStream.push(item);
    }
    while(codeStream.map(c => c.value).join('').length < streamLength) codeStream.push({ type: 'char', value: GARBAGE_CHARS[Math.floor(Math.random() * GARBAGE_CHARS.length)] });
    return { codeStream, password, words: selectedWords };
};

const InfiltrationSubroutine = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
    const { playerState } = usePlayerState();
    const hasIceBreaker = playerState.gear1 === 'hacking_gear_2' || playerState.gear2 === 'hacking_gear_2';
    const hasOverlordCyDeck = playerState.mod === 'mod_hacking_3';
    const hasICEBreakerOptics = playerState.equippedAugments.Ocular === 'aug_ocular_hacking';
    const getInitialDudsRemoved = useCallback(() => {
        const gameData = generateInfiltrationGame(2);
        if (hasICEBreakerOptics) {
            const duds = gameData.words.filter(w => w !== gameData.password);
            const shuffledDuds = duds.sort(() => 0.5 - Math.random());
            return { gameData, initialDuds: shuffledDuds.slice(0, 3) };
        }
        return { gameData, initialDuds: [] };
    }, [hasICEBreakerOptics]);
    const [{ gameData, initialDuds }] = useState(getInitialDudsRemoved);
    const { codeStream, password, words } = gameData;
    const [guesses, setGuesses] = useState<string[]>([]);
    const [dudsRemoved, setDudsRemoved] = useState<string[]>(initialDuds);
    let initialAttempts = 6;
    if (hasIceBreaker) initialAttempts += 1;
    if (hasOverlordCyDeck) initialAttempts += 2;
    const [attempts, setAttempts] = useState(initialAttempts);
    const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');

    const handleWordClick = (word: string) => {
        if (gameStatus !== 'playing' || dudsRemoved.includes(word)) return;
        setGuesses(prev => [...prev, word]);
        setAttempts(prev => prev - 1);
        if (word === password) setGameStatus('won');
        else if (attempts - 1 <= 0) setGameStatus('lost');
    };
    
    const handleBracketClick = (bracketString: string) => {
        if (gameStatus !== 'playing' || dudsRemoved.includes(bracketString)) return;
        const availableDuds = words.filter(w => w !== password && !dudsRemoved.includes(w));
        if (availableDuds.length > 0) {
            const dudToRemove = availableDuds[Math.floor(Math.random() * availableDuds.length)];
            setDudsRemoved(prev => [...prev, dudToRemove, bracketString]);
        } else {
            setAttempts(initialAttempts);
            setDudsRemoved(prev => [...prev, bracketString]);
        }
    };
    const calculateLikeness = (guess: string) => {
        let likeness = 0;
        const len = Math.min(guess.length, password.length);
        for (let i = 0; i < len; i++) if (guess[i] === password[i]) likeness++;
        return likeness;
    };
    useEffect(() => {
        if (gameStatus === 'won') setTimeout(() => onComplete(true), 500);
        if (gameStatus === 'lost') setTimeout(() => onComplete(false), 500);
    }, [gameStatus, onComplete]);

    return (
        <div className="font-mono bg-background text-sm flex flex-col h-[75vh] w-full p-4 max-w-lg mx-auto">
            <div className="text-center mb-2 flex-shrink-0"><p>Attempts Remaining: {attempts}</p></div>
            <div className="flex flex-col gap-4 flex-1 min-h-0 w-full">
                <div className="p-2 overflow-auto bg-black/50 rounded flex-1 break-all">
                    <p>{codeStream.map((chunk, index) => {
                        const isDud = dudsRemoved.includes(chunk.value);
                        const isBracket = chunk.type === 'bracket';
                        const clickHandler = isBracket ? () => handleBracketClick(chunk.value) : () => handleWordClick(chunk.value);
                        return (<span key={index} onClick={clickHandler} className={cn("transition-colors duration-150", chunk.type !== 'char' && "cursor-pointer hover:bg-primary hover:text-background", isDud ? "text-muted-foreground/30 cursor-not-allowed" : isBracket ? "text-yellow-400" : "text-primary", chunk.type === 'char' && "text-muted-foreground")}>{chunk.value}</span>);
                    })}</p>
                </div>
                <div className="border-t border-primary/20 space-y-1 max-h-1/3 overflow-y-auto bg-black/50 rounded p-2 text-sm flex-shrink-0">
                    <h4 className='font-bold whitespace-nowrap text-primary'>LOG:</h4>
                    {guesses.map((guess, index) => <p key={index} className="break-words">&gt;{guess}<br/>&gt;Likeness={calculateLikeness(guess)}</p>)}
                </div>
            </div>
        </div>
    );
};
// ---

type Line = {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
};

type GameState = 'playing' | 'daemon' | 'infiltrating' | 'paused' | 'won' | 'lost';
const COMMAND_SEQUENCE = ['scanport', 'deploybackdoor', 'bypass', 'wipe'];

const NetworkBreachMinigameComponent = ({ onComplete, targetName, isTraining = false }: { onComplete: (success: boolean) => void, targetName?: string, isTraining?: boolean }) => {
  const { pickupPackage } = usePlayerState();
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>('playing');
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);
  const [suspicion, setSuspicion] = useState(0);
  const [isDaemonActive, setIsDaemonActive] = useState(false);
  const [isInfiltrationActive, setIsInfiltrationActive] = useState(false);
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
    addLine('// SECURE NETWORK TERMINAL v3.1', 'system');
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

  const handleCommand = async (command: string) => {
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

    if (commandLower === 'deployvirus') {
      addLine('// Virus deployed. Suspicion reset. Security timers paused for 15s.', 'success');
      setSuspicion(0);
      setGameState('paused');
      setTimeout(() => {
        if(gameState !== 'won' && gameState !== 'lost') {
            addLine('// Security pause expired.', 'system');
            setGameState('playing');
        }
      }, 15000);
      return;
    }

    if (commandLower === 'deployrootaccess') {
      addLine('// Root access requested. Diverting to subsystem breach...', 'system');
      setIsInfiltrationActive(true);
      return;
    }

    const expectedCommand = COMMAND_SEQUENCE[currentCommandIndex];
    if (commandLower.startsWith(expectedCommand)) {
      const targetArg = commandLower.split(' ')[1];
      if (expectedCommand === 'scanport') {
        const isValidTarget = targetArg === finalTargetName.toLowerCase() || targetArg === 'target';
        if (!isValidTarget) {
          addLine(`// Error: Invalid target. Expected '${finalTargetName.toLowerCase()}' or 'target'`, 'error');
          setSuspicion(prev => prev + 10);
          return;
        }
      }

      addLine(`// Command '${expectedCommand}' successful.`, 'success');
      setCurrentCommandIndex(prev => prev + 1);

      if (currentCommandIndex + 1 === COMMAND_SEQUENCE.length) {
        setGameState('won');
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
  
  const handleInfiltrationComplete = (success: boolean) => {
    setIsInfiltrationActive(false);
    if(success) {
      addLine('// Subsystem breach successful. Root access granted.', 'success');
      addLine('// +1 Encrypted Package acquired.', 'success');
      pickupPackage(1);
    } else {
      addLine('// Subsystem breach failed. Root access denied.', 'error');
      setSuspicion(prev => prev + 25);
    }
    setGameState('playing');
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim() !== '') {
      handleCommand(input.trim());
      setInput('');
    }
  };
  
  if (isInfiltrationActive) {
      return (
        <div className="w-full flex items-center justify-center">
            <InfiltrationSubroutine onComplete={handleInfiltrationComplete} />
        </div>
      );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className='p-4 text-center'>
        {gameState === 'won' ? <CheckCircle className='w-16 h-16 text-primary mx-auto mb-4' /> : <XCircle className='w-16 h-16 text-destructive mx-auto mb-4' />}
        <h3 className={cn('font-headline text-2xl', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
          {gameState === 'won' ? '// BACKDOOR DEPLOYED' : '// CONNECTION TERMINATED'}
        </h3>
        <p className="text-muted-foreground my-2">
            {gameState === 'won' ? 'You successfully breached the network.' : 'Your intrusion was detected and blocked.'}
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

export const NetworkBreachMinigame = React.memo(NetworkBreachMinigameComponent);
export default NetworkBreachMinigame;
