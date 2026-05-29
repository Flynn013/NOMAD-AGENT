'use client';

import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Target } from 'lucide-react';
import { Progress } from './ui/progress';

const ReconMinigameComponent = memo(({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [sliderValue, setSliderValue] = useState([50]);
  const [gameState, setGameState] = useState<'scanning' | 'downloading' | 'complete'>('scanning');
  const [progress, setProgress] = useState(0);
  
  const targetFrequency = useMemo(() => Math.random() * 80 + 10, []); // Random target between 10 and 90

  const proximity = Math.abs(sliderValue[0] - targetFrequency);
  const isLockedOn = proximity < 1.5;

  const handleStartDownload = () => {
    if (isLockedOn) {
      setGameState('downloading');
    }
  };

  const handleDownloadComplete = useCallback(() => {
     setGameState('complete');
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
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [gameState, handleDownloadComplete]);


  const getPulseColor = () => {
    if (isLockedOn) return 'bg-primary';
    if (proximity < 5) return 'bg-yellow-500';
    if (proximity < 15) return 'bg-yellow-700';
    return 'bg-destructive';
  };
  
  if (gameState === 'complete') {
    return (
       <div className="p-4 text-center">
        <h3 className="font-headline text-primary text-xl">IP ADDRESS SECURED</h3>
        <p className="text-muted-foreground mt-2">Proceed to dead drop location.</p>
        <Button onClick={() => onComplete(true)} className="w-full mt-4">
            Acknowledge
        </Button>
      </div>
    )
  }
  
  if (gameState === 'downloading') {
    return (
        <div className="p-6 space-y-6">
            <div>
                <h3 className="font-bold text-primary">// DOWNLOADING IP ADDRESS...</h3>
                <p className="text-sm text-muted-foreground">Maintaining signal lock...</p>
            </div>
             <Progress value={progress} className="w-full" />
             <p className='text-center font-mono text-primary'>{Math.round(progress)}%</p>
        </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="font-bold text-primary">// RECONNAISSANCE SCAN</h3>
        <p className="text-sm text-muted-foreground">Adjust frequency to isolate the unsecured access point signal.</p>
      </div>

      <div className="relative w-full h-48 flex items-center justify-center overflow-hidden">
        <motion.div
          className={cn("absolute w-full h-full rounded-full", getPulseColor())}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.1, 0.5],
          }}
          transition={{
            duration: 2 - (proximity < 10 ? proximity / 5 : 2), // Faster pulse when closer
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <div className="relative w-32 h-32 rounded-full bg-black/50 border-2 border-primary/20 flex items-center justify-center">
            {isLockedOn && (
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                >
                    <Target className="w-16 h-16 text-primary animate-pulse cursor-pointer" onClick={handleStartDownload} />
                </motion.div>
            )}
        </div>
      </div>

      <div className="space-y-2">
        <Slider
          value={sliderValue}
          onValueChange={setSliderValue}
          max={100}
          step={0.1}
          disabled={gameState !== 'scanning'}
        />
        <div className="flex justify-between text-xs text-muted-foreground font-mono">
            <span>0 MHz</span>
            <span>100 MHz</span>
        </div>
      </div>

       <Button onClick={handleStartDownload} disabled={!isLockedOn || gameState !== 'scanning'} className="w-full">
            {isLockedOn ? 'Lock Signal & Download IP' : 'Signal Unstable'}
        </Button>
    </div>
  );
});
ReconMinigameComponent.displayName = 'ReconMinigame';
export const ReconMinigame = ReconMinigameComponent;
export default ReconMinigame;
