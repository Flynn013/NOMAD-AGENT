'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Send, User, Bot, Briefcase, Key, Target, Heart, FileText, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from './ui/dialog';
import { useToast } from '@/hooks/use-toast';
import React from 'react';
import { useNarrative } from '@/hooks/use-narrative';

type ChatMessage = {
  sender: 'player' | 'target';
  text: string;
};

const DossierDialog = ({ mission }: { mission: any }) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline" size="sm" className="gap-2">
        <Info /> View Dossier
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="font-headline text-accent flex items-center gap-2"><Briefcase /> Target Dossier</DialogTitle>
        <DialogDescription>// CLASSIFIED INTEL: For agent eyes only.</DialogDescription>
      </DialogHeader>
      <div className="max-h-[60vh] overflow-y-auto pr-4 space-y-4 text-sm py-4">
        <div>
            <h4 className="font-bold text-primary border-b border-primary/20 mb-2">Objective</h4>
            <p>{mission.missionObjective}</p>
        </div>
        <div>
            <h4 className="font-bold text-primary border-b border-primary/20 mb-2">Your Role</h4>
            <p className="italic">{mission.playerRole}</p>
        </div>
        <div>
            <h4 className="font-bold text-primary border-b border-primary/20 mb-2">Target Profile: {mission.targetDossier.name}</h4>
             <div className="space-y-2">
                <p><strong className="text-primary/80">Title:</strong> {mission.targetDossier.jobTitle}</p>
                <p><strong className="text-primary/80 flex items-center gap-1"><User size={14}/> Personality:</strong> {mission.targetDossier.personality}</p>
                <p><strong className="text-primary/80 flex items-center gap-1"><Heart size={14}/> Motivation:</strong> {mission.targetDossier.motivation}</p>
                <p><strong className="text-destructive flex items-center gap-1"><Key size={14}/> Vulnerability:</strong> {mission.targetDossier.vulnerability}</p>
            </div>
        </div>
      </div>
       <DialogFooter>
        <DialogClose asChild>
            <Button>Close Dossier</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);


const SocialEngineeringMinigameComponent = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const { playerState, addCredits, addXp, setSocialEngineeringCooldown } = usePlayerState();
  const { callLocalEngine, isGenerating } = useNarrative();
  const [mission, setMission] = useState<any | null>(null);
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [playerInput, setPlayerInput] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [finalResult, setFinalResult] = useState<'success' | 'failure' | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const isSignalScramblerActive = playerState.gear1 === 'tech_gear_1' || playerState.gear2 === 'tech_gear_1';
  const isGhostMatrixEquipped = playerState.gear1 === 'ghost_gear_6' || playerState.gear2 === 'ghost_gear_6';

  const startNewMission = useCallback(async () => {
    setConversation([]);
    setFinalResult(null);
    setIsFinished(false);
    try {
      const missionData = await callLocalEngine('generateSocialEngineering', {});
      setMission(missionData);
      setConversation([{ sender: 'target', text: missionData.openingLine }]);
    } catch (error) {
      console.error('Failed to generate mission:', error);
      toast({
        title: 'Mission Generation Failed',
        description: 'Could not connect to local host. Please try again.',
        variant: 'destructive',
      });
      onComplete(false); 
    }
  }, [callLocalEngine, toast, onComplete]);

  useEffect(() => {
    startNewMission();
  }, [startNewMission]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);
  
  const handlePlayerSend = async () => {
    if (!playerInput.trim() || isGenerating || !mission) return;

    const newConversation = [...conversation, { sender: 'player' as 'player', text: playerInput }];
    setConversation(newConversation);
    setPlayerInput('');

    try {
        if (isGhostMatrixEquipped) {
            setConversation(prev => [...prev, { sender: 'target', text: "Of course, right away. Here are the credentials." }]);
            setIsFinished(true);
            setFinalResult('success');
            addCredits(5000);
            addXp(250);
            return;
        }

      const result = await callLocalEngine('evaluateSocialEngineering', {
        playerInput: playerInput,
        targetDossier: mission.targetDossier,
        conversationHistory: newConversation
      });

      setConversation(prev => [...prev, { sender: 'target', text: result.targetResponse }]);

      if (result.isFinished) {
        setIsFinished(true);
        setFinalResult(result.success ? 'success' : 'failure');
        if (result.success) {
            addCredits(5000);
            addXp(250);
        } else {
            setSocialEngineeringCooldown(isSignalScramblerActive);
        }
      }
    } catch (error) {
      console.error('Failed to evaluate attempt:', error);
      setConversation(prev => [...prev, { sender: 'target', text: '[Network Error] Connection to target lost.' }]);
      setIsFinished(true);
      setFinalResult('failure');
    }
  };
  
  if (isGenerating && !mission) {
    return (
     <Card className="max-w-2xl w-full mx-auto">
        <CardHeader>
            <CardTitle className="font-headline text-primary">Social Engineering Sim</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="animate-pulse text-center p-4">// Acquiring target intel...</p>
        </CardContent>
    </Card>
    )
  }

  if (!mission) {
    return (
        <div className="text-center p-4">
            <p className="text-muted-foreground">Mission data unavailable. Terminating session.</p>
            <Button onClick={() => onComplete(false)} className="mt-4">Return to Safe House</Button>
        </div>
    );
  }

  if (isFinished) {
    return (
     <Card className="max-w-2xl w-full mx-auto">
        <CardHeader>
            <CardTitle className={cn('font-headline', finalResult === 'success' ? 'text-primary' : 'text-destructive')}>
                {finalResult === 'success' ? 'Manipulation Successful' : 'Manipulation Failed'}
            </CardTitle>
             <CardDescription>
                {finalResult === 'success' ? 'Objective complete. +5,000 Crypto, +250 XP.' : 'The target became suspicious. The opportunity is lost.'}
             </CardDescription>
        </CardHeader>
        <CardContent>
            <Button onClick={() => onComplete(finalResult === 'success')} className='w-full'>
                Return to Safe House
            </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl w-full mx-auto flex flex-col h-[80vh]">
        <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle className="font-headline text-primary">Social Engineering Sim</CardTitle>
                <CardDescription>Target: {mission.targetDossier.name}</CardDescription>
            </div>
            <DossierDialog mission={mission} />
        </CardHeader>
        <CardContent className="flex-1 space-y-4 overflow-y-auto p-4">
            {conversation.map((msg, index) => (
            <div key={index} className={cn("flex items-end gap-2", msg.sender === 'player' ? 'justify-end' : 'justify-start')}>
                {msg.sender === 'target' && <Bot className="w-6 h-6 text-muted-foreground flex-shrink-0"/>}
                <div className={cn("max-w-[80%] rounded-lg p-3 text-sm", msg.sender === 'player' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    {msg.text}
                </div>
                    {msg.sender === 'player' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0"/>}
            </div>
            ))}
            {isGenerating && <p className="animate-pulse text-sm text-muted-foreground">// Target is responding...</p>}
            <div ref={messagesEndRef} />
        </CardContent>
        <CardFooter className="border-t p-4">
            <div className="flex w-full items-center space-x-2">
                <Textarea
                placeholder="Type your response..."
                value={playerInput}
                onChange={(e) => setPlayerInput(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handlePlayerSend();
                    }
                }}
                disabled={isGenerating || isFinished}
                />
                <Button onClick={handlePlayerSend} disabled={isGenerating || isFinished || !playerInput.trim()} size="icon">
                <Send />
                </Button>
            </div>
        </CardFooter>
    </Card>
  );
};

export const SocialEngineeringMinigame = React.memo(SocialEngineeringMinigameComponent);
export default SocialEngineeringMinigame;