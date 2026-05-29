'use client';

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';
import { Terminal, CheckCircle, XCircle } from 'lucide-react';
import { InfiltrationMinigame } from './infiltration-minigame';
import { usePlayerState } from '@/hooks/use-player-state';

type Line = {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system' | 'bonus';
};

type GameState = 'playing' | 'infiltrating' | 'won' | 'lost';
const COMMAND_SEQUENCE = ['locatekeyphrase', 'deployrootaccess', 'infiltrate', 'liquidate'];

const LiquidationMinigameComponent = memo(({ onComplete, walletName, initialValue }: { onComplete: (success: boolean, bonus: any) => void; walletName: string; initialValue: number }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [gameState, setGameState] = useState<GameState>('playing');
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0);
  const [currentValue, setCurrentValue] = useState(initialValue);
  const [bonusCommandsUsed, setBonusCommandsUsed] = useState<string[]>([]);
  
  const { playerState } = usePlayerState();
  const hasQuantumChip = playerState.mod === 'mod_hacking_5';


  const terminalEndRef = useRef<HTMLDivElement>(null);

  const addLine = useCallback((text: string, type: Line['type']) => {
    setLines(prev => [...prev, { text, type }]);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    addLine('// CRYPTO WALLET INTERFACE v2.1', 'system');
    addLine(`// TARGET WALLET: ${walletName}`, 'system');
    addLine(`// INITIAL VALUE: ${initialValue.toLocaleString()} Crypto`, 'system');
  }, [addLine, walletName, initialValue]);

  const handleCommand = (command: string) => {
    const commandLower = command.toLowerCase().trim();
    addLine(`> ${command}`, 'input');

    // Handle secret bonus commands
    const secretCommands = ['injectfrag', 'injectsyphon', 'cleanup'];
    if (secretCommands.includes(commandLower) && !bonusCommandsUsed.includes(commandLower)) {
      const increase = Math.floor(initialValue * 0.33);
      setCurrentValue(prev => prev + increase);
      setBonusCommandsUsed(prev => [...prev, commandLower]);
      addLine(`// Command '${commandLower}' successful. Wallet value increased by ${increase.toLocaleString()} Crypto.`, 'bonus');
      return;
    }

    const expectedCommand = COMMAND_SEQUENCE[currentCommandIndex];
    if (commandLower.startsWith(expectedCommand)) {
      if (expectedCommand === 'locatekeyphrase') {
        const targetArg = commandLower.split(' ')[1];
        if (targetArg && targetArg !== 'target') {
            addLine(`// Error: Invalid argument for locatekeyphrase. Use 'locatekeyphrase target' or just 'locatekeyphrase'.`, 'error');
            return;
        }
      }

      addLine(`// Command '${expectedCommand}' successful.`, 'success');

      if (expectedCommand === 'infiltrate') {
        setGameState('infiltrating');
        return;
      }
       if (expectedCommand === 'liquidate') {
        setGameState('won');
        return;
      }
      
      const newIndex = currentCommandIndex + 1;
      setCurrentCommandIndex(newIndex);
    } else {
      addLine(`// Error: Invalid command. Expected: '${expectedCommand}'`, 'error');
    }
  };

  const handleInfiltrationComplete = useCallback((success: boolean) => {
    if (success) {
      addLine('// Encryption bypassed. Liquidation protocol available.', 'success');
      setCurrentCommandIndex(prev => prev + 1);
      setGameState('playing');
    } else {
      addLine('// Infiltration failed. System lockout.', 'error');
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
  
  if (gameState === 'won' || gameState === 'lost') {
    let finalBonus = currentValue - initialValue;
    if (hasQuantumChip) finalBonus *= 2;
    return (
      <div className='p-4 text-center'>
        {gameState === 'won' ? <CheckCircle className='w-16 h-16 text-primary mx-auto mb-4' /> : <XCircle className='w-16 h-16 text-destructive mx-auto mb-4' />}
        <h3 className={cn('font-headline text-2xl', gameState === 'won' ? 'text-primary' : 'text-destructive')}>
          {gameState === 'won' ? '// ASSETS LIQUIDATED' : '// CONNECTION TERMINATED'}
        </h3>
        <p className="text-muted-foreground my-2">
            {gameState === 'won' ? `You successfully liquidated the wallet. Bonus acquired: ${finalBonus.toLocaleString()} Crypto.` : 'Your intrusion was detected and blocked.'}
        </p>
        <Button onClick={() => onComplete(gameState === 'won', { bonus: finalBonus })} className='w-full max-w-xs mx-auto'>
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
              'text-yellow-400': line.type === 'bonus',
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
LiquidationMinigameComponent.displayName = 'LiquidationMinigame';
export const LiquidationMinigame = LiquidationMinigameComponent;
export default LiquidationMinigame;
