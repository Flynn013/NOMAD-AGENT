'use client';

import { useState, useEffect, memo } from 'react';
import { Button } from '@/components/ui/button';
import { usePlayerState } from '@/hooks/use-player-state';
import React from 'react';

const KeypadButton = ({ number, onClick, disabled }: { number: string; onClick: (num: string) => void, disabled: boolean }) => (
  <Button
    variant="outline"
    size="lg"
    className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10"
    onClick={() => onClick(number)}
    disabled={disabled}
  >
    {number}
  </Button>
);

const ResourceDropMinigameComponent = memo(({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [userInput, setUserInput] = useState('');
  const codeLength = 4;
  const { playerState } = usePlayerState();
  const hasAutoSplicer = playerState.gear1 === 'tech_gear_4' || playerState.gear2 === 'tech_gear_4';
  const hasFieldMastery = playerState.mod === 'mod_tech_4';
  const isDecryptionMaster = false; // Augment removed
  const hasInterfaceHand = false; // Augment removed

  useEffect(() => {
    if (hasAutoSplicer || hasFieldMastery || isDecryptionMaster || hasInterfaceHand) {
      setTimeout(() => onComplete(true), 500);
    }
  }, [hasAutoSplicer, hasFieldMastery, isDecryptionMaster, hasInterfaceHand, onComplete]);


  const handleKeyPress = (digit: string) => {
    if (userInput.length >= codeLength || hasAutoSplicer || hasFieldMastery || isDecryptionMaster || hasInterfaceHand) return;
    const newInput = userInput + digit;
    setUserInput(newInput);

    if (newInput.length === codeLength) {
        setTimeout(() => onComplete(true), 300); // slight delay for user feedback
    }
  };

  if (hasAutoSplicer || hasFieldMastery || isDecryptionMaster || hasInterfaceHand) {
    let bypassDevice = 'DEVICE';
    if(hasFieldMastery) bypassDevice = 'FIELD MASTERY';
    if(hasAutoSplicer) bypassDevice = 'AUTO-SPLICER';
    if(isDecryptionMaster) bypassDevice = 'MASTER CIPHER';
    if(hasInterfaceHand) bypassDevice = 'INTERFACE HAND';
    
    return (
     <div className="text-center p-4">
       <h3 className="font-headline text-primary text-xl">{bypassDevice} ACTIVE</h3>
       <p className="text-muted-foreground mt-2">Bypassing lock...</p>
     </div>
    )
 }

  return (
    <div>
        <div className='my-4'>
            <div className='flex justify-center items-center gap-2 p-4 bg-black/80 rounded-md border border-input h-24'>
                <div className='text-primary font-mono text-4xl tracking-widest'>
                    {userInput.padEnd(codeLength, '_')}
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 max-w-xs mx-auto">
                <KeypadButton number="1" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="2" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="3" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="4" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="5" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="6" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="7" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="8" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <KeypadButton number="9" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
                <div/>
                <KeypadButton number="0" onClick={handleKeyPress} disabled={userInput.length >= codeLength} />
            </div>
        </div>
        <div className="mt-4">
             <Button onClick={() => onComplete(true)} className="w-full">
                {userInput.length === codeLength ? 'Cache Unlocked!' : 'Bypass Lock'}
            </Button>
        </div>
    </div>
  );
});
ResourceDropMinigameComponent.displayName = 'ResourceDropMinigame';
export const ResourceDropMinigame = ResourceDropMinigameComponent;
export default ResourceDropMinigame;
