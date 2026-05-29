'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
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

const MasterDecryptionTerminalComponent = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [userInput, setUserInput] = useState('');
  const codeLength = 4;

  const handleKeyPress = (digit: string) => {
    if (userInput.length >= codeLength) return;
    const newInput = userInput + digit;
    setUserInput(newInput);

    if (newInput.length === codeLength) {
        setTimeout(() => onComplete(true), 300); // slight delay for user feedback
    }
  };

  return (
    <div>
      <div className="text-center mb-4">
        <h3 className="font-headline text-primary text-xl">// DECRYPTION MASTER OVERRIDE</h3>
        <p className="text-muted-foreground text-sm">Bypassing standard encryption protocols. Enter any 4-digit sequence.</p>
      </div>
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
    </div>
  );
};

export const MasterDecryptionTerminal = React.memo(MasterDecryptionTerminalComponent);
export default MasterDecryptionTerminal;
