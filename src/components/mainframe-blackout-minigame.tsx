'use client';

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';
import { Terminal, CheckCircle, XCircle } from 'lucide-react';
import { InfiltrationMinigame } from './infiltration-minigame';
import { ResourceDropMinigame } from './resource-drop-minigame';

// Inlined ResourceDropMinigame logic
const KeypadButton = ({ number, onClick, disabled }: { number: string; onClick: (num: string) => void, disabled: boolean }) => (
  <Button variant="outline" size="lg" className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10" onClick={() => onClick(number)} disabled={disabled}>
    {number}
  </Button>
);

const KillswitchSubroutine = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [userInput, setUserInput] = useState('');
  const codeLength = 4;
  const handleKeyPress = (digit: string) => {
    if (userInput.length >= codeLength) return;
    const newInput = userInput + digit;
    setUserInput(newInput);
    if (newInput.length === codeLength) {
        setTimeout(() => onComplete(true), 300);
    }
  };
  return (
    <div className='w-full max-w-md mx-auto'>
        <div className='my-4'>
            <div className='flex justify-center items-center gap-2 p-4 bg-black/80 rounded-md border border-input h-24'>
                <div className='text-primary font-mono text-4xl tracking-widest'>{userInput.padEnd(codeLength, '_')}</div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 max-w-xs mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => <KeypadButton key={num} number={num} onClick={handleKeyPress} disabled={userInput.length >= codeLength} />)}
                <div/>
                <KeypadButton number="0" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
            </div>
        </div>
        <div className="mt-4"><Button onClick={() => onComplete(true)} className="w-full">{userInput.length === codeLength ? 'KILLSWITCH ACTIVATED' : 'BYPASS'}</Button></div>
    </div>
  );
};
// ---

type Line = {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
};

type GameState = 'playing' | 'infiltrating' | 'activating' | 'won' | 'lost';
const COMMAND_SEQUENCE = ['scanport', 'deployrootaccess', 'deploykillswitch', 'activate'];

const MainframeBlackoutMinigameComponent = memo(({ onComplete, codestring }: { onComplete: (success: boolean) => void, codestring: string }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>('playing');
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  const addLine = useCallback((text: string, type: Line['type']) => {
    setLines(prev => [...prev, { text, type }]);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    addLine('// MAINFRAME INTERFACE v7.3', 'system');
    addLine(`// CODESTRING DETECTED: "${codestring}"`, 'system');
    addLine('// WARNING: ROOT ACCESS REQUIRED FOR CRITICAL SYSTEM FUNCTIONS.', 'system');
  }, [addLine, codestring]);

  const handleCommand = (command: string) => {
    const commandLower = command.toLowerCase().trim();
    addLine(`> ${command}`, 'input');

    const expectedCommand = COMMAND_SEQUENCE[currentCommandIndex];
    
    if (commandLower.startsWith(expectedCommand)) {
      if (expectedCommand === 'scanport') {
        const targetArg = commandLower.split(' ')[1];
        const isValid = targetArg === `"${codestring.toLowerCase()}"` || targetArg === 'target';

        if (!isValid) {
          addLine(`// Error: Invalid codestring. Expected "${codestring.toLowerCase()}" or "target".`, 'error');
          return;
        }
      }
      
      addLine(`// Command '${expectedCommand}' successful.`, 'success');

      if (expectedCommand === 'deployrootaccess') {
        setGameState('infiltrating');
        return;
      }

      if (expectedCommand === 'activate') {
        setGameState('activating');
        return;
      }
      
      const newIndex = currentCommandIndex + 1;
      setCurrentCommandIndex(newIndex);
      
    } else {
      addLine(`// Error: Invalid command. Expected prefix: '${expectedCommand}'`, 'error');
    }
  };

  const handleInfiltrationComplete = useCallback((success: boolean) => {
    if (success) {
      addLine('// Root access granted.', 'success');
      setCurrentCommandIndex(prev => prev + 1);
      setGameState('playing');
    } else {
      addLine('// Root access denied. System lockout.', 'error');
      setGameState('lost');
    }
  }, [addLine]);

  const handleKillswitchActivation = useCallback((success: boolean) => {
    if (success) {
      addLine('// Killswitch activated.', 'success');
      setCurrentCommandIndex(prev => prev + 1);
      setGameState('won'); // Final step
    } else {
      // This minigame can't fail, so this branch is unlikely
      addLine('// Killswitch activation failed.', 'error');
      setGameState('lost');
    }
  }, [addLine]);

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

  if (gameState === 'activating') {
    return (
      <div className="w-full flex items-center justify-center">
        <KillswitchSubroutine onComplete={handleKillswitchActivation} />
      </div>
    );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className='p-4 text-center'>
        {gameState === 'won' ? <CheckCircle className='w-16 h-16 text-primary mx-auto mb-4' /> : <XCircle className='w-16 h-16 text-destructive mx-auto mb-4' />}
        <h3 className={cn('font-headline text-2xl', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
          {gameState === 'won' ? '// MAINFRAME BLACKOUT COMPLETE' : '// CONNECTION TERMINATED'}
        </h3>
        <p className="text-muted-foreground my-2">
            {gameState === 'won' ? 'You successfully crippled the mainframe.' : 'Your intrusion was detected and blocked.'}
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
          disabled={gameState !== 'playing'}
        />
      </div>
    </div>
  );
});
MainframeBlackoutMinigameComponent.displayName = 'MainframeBlackoutMinigame';
export const MainframeBlackoutMinigame = MainframeBlackoutMinigameComponent;
export default MainframeBlackoutMinigame;
