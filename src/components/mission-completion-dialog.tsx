'use client';

import { useState, useEffect } from 'react';
import { useMissionState } from '@/hooks/use-mission-state.tsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Gem } from 'lucide-react';
import { usePlayerState } from '@/hooks/use-player-state';
import { useNarrative } from '@/hooks/use-narrative';

export function MissionCompletionDialog() {
  const { missionRewards, showCompletionDialog, clearMissionState, isNarrative, mainMissionType, completionDialogSlot } = useMissionState();
  const { playerState } = usePlayerState();
  const { callLocalEngine, isGenerating } = useNarrative();
  const [dialogStage, setDialogStage] = useState<'rewards' | 'debrief'>('rewards');
  const [debrief, setDebrief] = useState<string | null>(null);

  useEffect(() => {
    if (showCompletionDialog) {
      setDialogStage('rewards');
      setDebrief(null);
    }
  }, [showCompletionDialog]);

  if (!showCompletionDialog || !missionRewards) {
    return null;
  }
  
  const wasSuccess = missionRewards.wasSuccess;

  const handleAcknowledgeRewards = async () => {
    if (isNarrative && completionDialogSlot === 'main') {
      setDialogStage('debrief');
      
      try {
        const response = await callLocalEngine('generateDebrief', {
          handler: playerState.handler,
          missionType: mainMissionType || 'Unknown',
          wasSuccess: wasSuccess,
          playerState: playerState,
        });
        setDebrief(response);
      } catch (error) {
        console.error("Failed to generate narrative debrief:", error);
        setDebrief("Connection to handler lost... Debrief unavailable.");
      }
    } else {
      clearMissionState(completionDialogSlot);
    }
  };
  
  const handleCloseDebrief = () => {
    clearMissionState(completionDialogSlot);
  }

  const renderRewards = () => {
    if (!wasSuccess) {
      return (
         <div className="mt-2 w-full rounded-md bg-destructive/20 p-4 text-center">
          <p className="text-destructive font-bold">MISSION FAILED</p>
        </div>
      );
    }
    
    const rewardString = [
      `+ ${missionRewards.credits.toLocaleString()} Credits`,
      `+ ${missionRewards.xp} XP`,
      missionRewards.sp > 0 && `+ ${missionRewards.sp} Skill Point(s)`,
      missionRewards.bp > 0 && `+ ${missionRewards.bp} Blueprint Fragment(s)`,
      missionRewards.scrap > 0 && `+ ${missionRewards.scrap} Scrap`,
      missionRewards.electronicComponents > 0 && `+ ${missionRewards.electronicComponents} Electronic Components`,
      missionRewards.motherboards > 0 && `+ ${missionRewards.motherboards} Motherboard(s)`,
      missionRewards.weaponCase && `+ 1 Weapon Case`,
      missionRewards.mod && `+ MOD ACQUIRED: ${missionRewards.mod}`,
      missionRewards.uniqueItem && `+ PROTOTYPE ACQUIRED: ${missionRewards.uniqueItem}`,
      `Allegiance Shift: ${missionRewards.allegianceChange > 0 ? `+${missionRewards.allegianceChange}` : missionRewards.allegianceChange}`
    ].filter(Boolean);

    return (
        <div className="mt-2 w-full rounded-md bg-slate-950 p-4">
          <div className="text-white text-sm space-y-1">
            {rewardString.map((reward, index) => (
              <p key={index} className={reward.includes('ACQUIRED:') ? 'text-chart-5 font-bold flex items-center gap-2' : ''}>
                 {(reward.includes('MOD ACQUIRED:') || reward.includes('PROTOTYPE ACQUIRED:')) && <Gem size={16}/>}
                 {reward.replace('+ MOD ACQUIRED: ', '').replace('+ PROTOTYPE ACQUIRED: ', '')}
              </p>
            ))}
          </div>
        </div>
    )
  }

  const renderContent = () => {
    if (dialogStage === 'rewards') {
      return (
        <>
          <DialogHeader>
            <DialogTitle className="font-headline text-primary">
              // MISSION {wasSuccess ? 'COMPLETE' : 'FAILED'}: {missionRewards.missionName}
            </DialogTitle>
            <DialogDescription>
              {wasSuccess ? 'Debriefing from your handler. Review your performance rewards.' : 'Objective failed. Your performance has been noted.'}
            </DialogDescription>
          </DialogHeader>
          {renderRewards()}
          <DialogFooter>
            <Button onClick={handleAcknowledgeRewards} className="w-full">
              {isNarrative ? 'Acknowledge & Get Debrief' : 'Acknowledge & Close'}
            </Button>
          </DialogFooter>
        </>
      );
    }
    
     if (dialogStage === 'debrief') {
       return (
        <>
            <DialogHeader>
                <DialogTitle className="font-headline text-primary">// NARRATIVE DEBRIEF</DialogTitle>
                <DialogDescription>A final transmission from {playerState.handler}.</DialogDescription>
            </DialogHeader>
            <div className="mt-2 w-full rounded-md bg-slate-950 p-4 min-h-[100px] flex items-center justify-center">
              {isGenerating ? (
                <p className="text-muted-foreground animate-pulse">// Establishing secure comms...</p>
              ) : (
                <p className="text-sm italic">"{debrief}"</p>
              )}
            </div>
            <DialogFooter>
                <Button onClick={handleCloseDebrief} className="w-full">
                Close Transmission
                </Button>
            </DialogFooter>
        </>
       );
    }
    
    return null;
  }

  return (
    <Dialog open={true} onOpenChange={(isOpen) => !isOpen && clearMissionState(completionDialogSlot)}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}