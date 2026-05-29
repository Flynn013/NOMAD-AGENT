'use client';

import { useState, useEffect, useRef } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, User, Bot, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useMissionState, type Mission } from '@/hooks/use-mission-state';
import type { FinalObjective } from '@/lib/routing';
import { useMap } from '@/context/map-provider';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from './ui/card';
import { getRouteSnappedPoint } from '@/lib/route-snap';
import { useNarrative } from '@/hooks/use-narrative';

export function RivalCommsDialog() {
  const { rivalInteraction, rival, playerState, setPlayerState, clearRivalInteraction } = usePlayerState();
  const { acceptMission } = useMissionState();
  const { getDirectionalBearing } = useMap();
  const { toast } = useToast();
  const { callLocalEngine, isGenerating } = useNarrative();
  
  const [playerInput, setPlayerInput] = useState('');
  const [missionAccepted, setMissionAccepted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [rivalInteraction?.conversationHistory]);

  const handleSend = async () => {
    if (!playerInput.trim() || isGenerating || !rivalInteraction || !rival || !playerState.codename) return;

    const updatedHistory = [...rivalInteraction.conversationHistory, { sender: 'player' as 'player', text: playerInput }];
    
    const response = await callLocalEngine('generateRivalDialogue', {
        persona: rival.persona,
        codename: playerState.codename,
        relationshipScore: rival.relationshipScore,
        playerResponse: playerInput,
        conversationHistory: updatedHistory
    });
       
    const newScore = Math.max(-100, Math.min(100, rival.relationshipScore + response.relationshipScoreChange));

    setPlayerState(prev => ({
        ...prev,
        rival: {
            ...prev.rival!,
            relationshipScore: newScore,
        },
        rivalInteraction: {
            conversationHistory: [...updatedHistory, { sender: 'rival', text: response.response }],
            isFinalMessage: response.isFinalMessage,
            challenge: response.challenge,
            missionOffer: response.missionOffer,
        }
    }));

    setPlayerInput('');
  };

  const handleClose = () => {
    clearRivalInteraction();
  };

  const handleAcceptMission = () => {
    if (!rivalInteraction?.missionOffer) return;
    
    const missionData = rivalInteraction.missionOffer;
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const startLoc = { lat: position.coords.latitude, lon: position.coords.longitude };
          
          const distance = 150 + Math.random() * 200; 
          const bearing = getDirectionalBearing() || Math.random() * 360;

          const snappedPoint = await getRouteSnappedPoint(startLoc.lat, startLoc.lon, bearing, distance);
          if (!snappedPoint) {
             throw new Error("Could not find a valid mission route.");
          }
          
          const finalObjective: FinalObjective = {
            hint: missionData.missionBriefing || `Complete task for ${rival?.persona}`,
            latitude: snappedPoint.latitude,
            longitude: snappedPoint.longitude,
          };

          acceptMission({ ...missionData, finalObjective } as Mission, missionData.missionType as any, false, false, null, 'contact');
          setMissionAccepted(true);
          toast({ title: "Rival Contract Accepted", description: `You're playing a dangerous game. Check your map.` });
        } catch (e: any) {
          toast({ title: "Mission Generation Failed", description: e.message || `Could not plot a course.`, variant: 'destructive' });
        }
      },
      () => {
        toast({ title: "Location Error", description: "Could not get your location.", variant: 'destructive' });
      },
      { enableHighAccuracy: true }
    );
  };
  
  if (!rivalInteraction || !rival) {
    return null;
  }

  const lastMessage = rivalInteraction.conversationHistory[rivalInteraction.conversationHistory.length - 1];
  const isMissionOffered = !!rivalInteraction.missionOffer && lastMessage.sender === 'rival';
  const isConversationOver = rivalInteraction.isFinalMessage || missionAccepted;

  return (
    <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen) handleClose(); }}>
      <DialogContent className="flex flex-col h-[80vh] max-h-[700px] p-0" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-headline text-destructive flex items-center gap-2">
            <ShieldAlert /> SECURE CHANNEL INTERCEPTED
          </DialogTitle>
          <DialogDescription>
            Incoming transmission from rival agent: {rival.persona}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 space-y-4 overflow-y-auto p-6 pt-0">
          {rivalInteraction.conversationHistory.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn("flex items-end gap-2", msg.sender === 'player' ? 'justify-end' : 'justify-start')}
            >
              {msg.sender === 'rival' && <Bot className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
              <div className={cn("max-w-[80%] rounded-lg p-3 text-sm", msg.sender === 'player' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
              {msg.sender === 'player' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
            </motion.div>
          ))}
           {isMissionOffered && !missionAccepted && (
            <Card className="mt-4 border-destructive">
                <CardHeader>
                    <CardTitle className="text-destructive">Rival Contract: {rivalInteraction.missionOffer!.missionType?.replace('-', ' ').toUpperCase()}</CardTitle>
                    <CardDescription>
                        {rivalInteraction.missionOffer!.missionBriefing}
                    </CardDescription>
                </CardHeader>
                <CardFooter className="flex gap-2">
                    <Button variant="outline" className="w-full" onClick={() => clearRivalInteraction()}>Decline</Button>
                    <Button variant="destructive" className="w-full" onClick={handleAcceptMission} disabled={isGenerating}>
                        {isGenerating ? 'Accepting...' : 'Accept'}
                    </Button>
                </CardFooter>
            </Card>
          )}
          <div ref={messagesEndRef} />
        </div>

        <DialogFooter className="border-t p-4">
          {isConversationOver ? (
            <div className="w-full text-center space-y-2">
              <p className='text-xs text-muted-foreground'>// TRANSMISSION ENDED //</p>
              <Button onClick={handleClose} className="w-full">Disconnect</Button>
            </div>
          ) : (
            <div className="flex w-full items-center space-x-2">
              <Textarea
                placeholder="Type your response..."
                value={playerInput}
                onChange={(e) => setPlayerInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={isGenerating || isMissionOffered}
                className="flex-1"
              />
              <Button onClick={handleSend} disabled={isGenerating || !playerInput.trim() || isMissionOffered} size="icon">
                <Send />
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}