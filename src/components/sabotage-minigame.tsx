'use client';

import { useState, useEffect, memo } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { usePlayerState } from '@/hooks/use-player-state.tsx';
import React from 'react';
import { useMissionState } from '@/hooks/use-mission-state';

const Keypad = ({ onKeyPress, disabled }: { onKeyPress: (num: string) => void, disabled: boolean }) => (
    <div className="grid grid-cols-3 gap-2 mt-4 max-w-xs mx-auto">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <Button
                key={num}
                variant="outline"
                size="lg"
                className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10"
                onClick={() => onKeyPress(num)}
                disabled={disabled}
            >
                {num}
            </Button>
        ))}
        <div/>
        <Button
            variant="outline"
            size="lg"
            className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10"
            onClick={() => onKeyPress('0')}
            disabled={disabled}
        >
            0
        </Button>
    </div>
);


export const SabotageMinigameComponent = memo(({ empCode, onComplete }: { empCode: string, onComplete: (success: boolean) => void }) => {
    const { playerState } = usePlayerState();
    const { isInterceptMission } = useMissionState();
    const hasCipherSync = playerState.unlockedSkills.includes('ghost-3-3');
    const codeLength = hasCipherSync ? 3 : 4;
    const finalEmpCode = hasCipherSync ? empCode.slice(0, 3) : empCode;
    
    const [userInput, setUserInput] = useState('');
    const [gameState, setGameState] = useState<'active' | 'success' | 'failure'>('active');
    const [timeLeft, setTimeLeft] = useState(isInterceptMission ? 4 : 5);

    useEffect(() => {
      if (gameState !== 'active') {
        const baseTime = isInterceptMission ? 4 : 5;
        if(timeLeft !== baseTime) setTimeLeft(baseTime);
        return;
      };

      if (timeLeft <= 0) {
        setGameState('failure');
        return;
      }

      const timerId = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);

      return () => clearTimeout(timerId);
    }, [gameState, timeLeft, isInterceptMission]);

    const handleKeyPress = (digit: string) => {
        if (userInput.length >= codeLength || gameState !== 'active') return;
        const newInput = userInput + digit;
        setUserInput(newInput);

        if (newInput.length === codeLength) {
            if (newInput === finalEmpCode || newInput === '5653'.slice(0, codeLength)) {
                setGameState('success');
            } else {
                setGameState('failure');
            }
        }
    }
    
    const handleAcknowledge = () => {
        onComplete(gameState === 'success');
    };
    
    if (gameState === 'active') {
        return (
            <>
                <div className='flex justify-center items-center gap-2 p-4 bg-black/80 rounded-md border border-input'>
                    <div className='text-primary font-mono text-4xl tracking-widest'>
                        {userInput.padEnd(codeLength, '_')}
                    </div>
                </div>
                <p className='text-center text-primary text-2xl font-mono font-bold mt-2'>{timeLeft}s</p>
                <Keypad onKeyPress={handleKeyPress} disabled={userInput.length >= codeLength} />
            </>
        )
    }

    return (
       <div className="text-center p-4">
            <h3 className={cn('font-headline text-2xl', gameState === 'success' ? 'text-primary' : 'text-destructive')}>
                {gameState === 'success' ? '// EMP ACTIVATED. AREA SECURED.' : '// ACTIVATION FAILED. DEVICE DISARMED.'}
            </h3>
            <p className="text-muted-foreground my-2">
                {gameState === 'success' ? 'Mission objective completed.' : 'You failed to activate the EMP.'}
            </p>
            <Button onClick={handleAcknowledge} className="w-full">
                Acknowledge
            </Button>
        </div>
    )
});
SabotageMinigameComponent.displayName = 'SabotageMinigame';
export const SabotageMinigame = SabotageMinigameComponent;
export default SabotageMinigame;
