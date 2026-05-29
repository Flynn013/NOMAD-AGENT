'use client';

import { useState, useEffect, memo } from 'react';
import { ReactionGame } from './reaction-minigame';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';

const HousecleaningMinigameComponent = memo(({
  rounds,
  onComplete,
}: {
  rounds: number;
  onComplete: (success: boolean) => void;
}) => {
  const [currentRound, setCurrentRound] = useState(1);
  const [minigameKey, setMinigameKey] = useState(Date.now());
  const [isRoundActive, setIsRoundActive] = useState(true);
  const [roundResult, setRoundResult] = useState<'success' | 'failure' | null>(null);

  const handleRoundComplete = (success: boolean) => {
    if (success) {
      if (currentRound < rounds) {
        setRoundResult('success');
        setTimeout(() => {
            setCurrentRound(prev => prev + 1);
            setMinigameKey(Date.now());
            setRoundResult(null);
            setIsRoundActive(true);
        }, 1500);
      } else {
        // All rounds complete
        onComplete(true);
      }
    } else {
      // Failure
      setRoundResult('failure');
      setTimeout(() => onComplete(false), 1500);
    }
    setIsRoundActive(false);
  };

  const renderOverlay = () => {
    if (!roundResult) return null;
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-4 z-10'
        >
            <h3 className={cn("font-headline text-3xl", roundResult === 'success' ? 'text-primary' : 'text-destructive')}>
                {roundResult === 'success' ? `TARGET ${currentRound}/${rounds} NEUTRALIZED` : 'TARGET ESCAPED'}
            </h3>
            <p className='text-muted-foreground'>
                {roundResult === 'success' ? 'Preparing for next target...' : 'Mission failed.'}
            </p>
        </motion.div>
    )
  }

  return (
    <div className="relative w-full aspect-square flex flex-col items-center justify-center p-4 bg-background">
      <AnimatePresence>
        {renderOverlay()}
      </AnimatePresence>
      <div className='absolute top-2 left-2 text-sm font-mono'>
        HOSTILES: {currentRound} / {rounds}
      </div>
      {isRoundActive && (
          <ReactionGame
            key={minigameKey}
            onComplete={handleRoundComplete}
            difficulty={currentRound > 2 ? 'hard' : 'normal'}
            isTraining={false}
          />
      )}
    </div>
  );
});
HousecleaningMinigameComponent.displayName = 'HousecleaningMinigame';
export const HousecleaningMinigame = HousecleaningMinigameComponent;
export default HousecleaningMinigame;
