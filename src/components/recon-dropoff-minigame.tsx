'use client';

import React, { useState, memo } from 'react';
import { ResourceDropMinigame } from './resource-drop-minigame';
import { IntelPointMinigame } from './intel-point-minigame'; // Re-using for the file transfer UI
import { Button } from './ui/button';

const ReconDropoffMinigameComponent = memo(({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const [stage, setStage] = useState<'unlock' | 'transfer' | 'done'>('unlock');

  const handleUnlockComplete = (success: boolean) => {
    if (success) {
      setStage('transfer');
    } else {
      onComplete(false); // Failed to unlock the dead drop
    }
  };

  const handleTransferComplete = (success: boolean) => {
    if (success) {
      setStage('done');
      onComplete(true);
    } else {
      onComplete(false); // Failed to transfer the file
    }
  };

  if (stage === 'done') {
    return (
        <div className="p-4 text-center">
          <h3 className="font-headline text-primary text-xl">DATA OFFLOAD COMPLETE</h3>
          <p className="text-muted-foreground mt-2">The IP address has been securely transferred.</p>
           <Button onClick={() => onComplete(true)} className="w-full mt-4">
              Acknowledge
          </Button>
        </div>
    );
  }
  
  if (stage === 'transfer') {
    return <IntelPointMinigame onComplete={handleTransferComplete} />
  }

  // Initial stage is 'unlock'
  return <ResourceDropMinigame onComplete={handleUnlockComplete} />;
});
ReconDropoffMinigameComponent.displayName = 'ReconDropoffMinigame';
export const ReconDropoffMinigame = ReconDropoffMinigameComponent;
export default ReconDropoffMinigame;
