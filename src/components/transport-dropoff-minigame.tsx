'use client';

import React, { useState, useEffect, memo } from 'react';
import { ResourceDropMinigame } from './resource-drop-minigame';
import { Progress } from './ui/progress';
import { Button } from './ui/button';

const TransportDropoffMinigameComponent = memo(({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [stage, setStage] = useState<'drop' | 'export' | 'done'>('drop');
  const [progress, setProgress] = useState(0);

  const handleDropComplete = (success: boolean) => {
    if (success) {
      setStage('export');
    } else {
      onComplete(false);
    }
  };

  useEffect(() => {
    if (stage === 'export') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setStage('done');
            return 100;
          }
          return prev + 5;
        });
      }, 150);
      return () => clearInterval(interval);
    }
  }, [stage]);
  
  if (stage === 'done') {
      return (
          <div className="p-4 text-center">
            <h3 className="font-headline text-primary text-xl">EXPORT COMPLETE</h3>
            <p className="text-muted-foreground mt-2">Data transfer successful.</p>
             <Button onClick={() => onComplete(true)} className="w-full mt-4">
                Acknowledge
            </Button>
          </div>
      )
  }

  if (stage === 'export') {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h3 className="font-bold text-primary">// EXPORTING FILE...</h3>
          <p className="text-sm text-muted-foreground">Finalizing transfer...</p>
        </div>
        <Progress value={progress} className="w-full" />
        <p className='text-center font-mono text-primary'>{Math.round(progress)}%</p>
      </div>
    );
  }

  return <ResourceDropMinigame onComplete={handleDropComplete} />;
});
TransportDropoffMinigameComponent.displayName = 'TransportDropoffMinigame';
export const TransportDropoffMinigame = TransportDropoffMinigameComponent;
export default TransportDropoffMinigame;
