'use client';

import { useState, useEffect, useRef } from 'react';
import { usePlayerState, type Contact } from '@/hooks/use-player-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Send, Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMissionState, type Mission } from '@/hooks/use-mission-state';
import type { FinalObjective } from '@/lib/routing';
import { useMap } from '@/context/map-provider';
import { useToast } from '@/hooks/use-toast';
import React from 'react';
import { getRouteSnappedPoint } from '@/lib/route-snap';
import { useNarrative } from '@/hooks/use-narrative';

type ChatMessage = {
  sender: 'player' | 'contact';
  text: string;
};

const ContactMissionMinigameComponent = ({
  contact,
  onComplete,
  isInitialContact,
  initialMessage,
}: {
  contact: Contact;
  onComplete: (success: boolean) => void;
  isInitialContact: boolean;
  initialMessage?: string;
}) => {
  const { playerState, unlockContact, setContactMissionCooldown, updateContact } = usePlayerState();
  const { acceptMission } = useMissionState();
  const { getDirectionalBearing } = useMap();
  const { toast } = useToast();
  const { callLocalEngine, isGenerating } = useNarrative();

  const [missionData, setMissionData] = useState<any | null>(null);
  const [conversation, setConversation] = useState<ChatMessage[]>(contact.conversationHistory || []);
  const [playerInput, setPlayerInput] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [wasMissionAccepted, setWasMissionAccepted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);
  
  useEffect(() => {
    if (initialMessage && conversation.length === 0) {
        const contactMessage: ChatMessage = { sender: 'contact', text: initialMessage };
        setConversation([contactMessage]);
        setMissionData(playerState.incomingContactMission!.missionData);
        updateContact(contact.id, { conversationHistory: [contactMessage] });
    }
  }, [initialMessage, contact.id, updateContact, playerState.incomingContactMission, conversation.length]);


  const handlePlayerSend = async () => {
    if (!playerInput.trim() || isGenerating) return;

    const newPlayerMessage: ChatMessage = { sender: 'player', text: playerInput };
    const newConversationHistory = [...conversation, newPlayerMessage];
    setConversation(newConversationHistory);
    setPlayerInput('');

    try {
      if (!missionData || !missionData.missionType) {
        const data = await callLocalEngine('generateMission', {
          type: 'contact',
          character: contact.type,
          playerState: playerState,
          relationshipScore: contact.relationshipScore,
          conversationHistory: newConversationHistory
        });
        setMissionData(data);
        const contactResponse: ChatMessage = { sender: 'contact', text: data.conversation };
        setConversation(prev => [...prev, contactResponse]);
        updateContact(contact.id, { conversationHistory: [...newConversationHistory, contactResponse] });
      } else {
        const result = await callLocalEngine('evaluateContact', {
          contactType: contact.type,
          playerResponse: playerInput,
          relationshipScore: contact.relationshipScore,
          conversationHistory: newConversationHistory,
          playerState: playerState
        });

        const contactResponse: ChatMessage = { sender: 'contact', text: result.contactResponse };
        setConversation(prev => [...prev, contactResponse]);
        
        updateContact(contact.id, {
          relationshipScore: result.relationshipScoreChange,
          conversationHistory: [...newConversationHistory, contactResponse]
        });

        if (result.didAccept) {
            setWasMissionAccepted(true);
        } else if (result.isFinished) {
            setIsFinished(true);
        }
      }
    } catch (error) {
      console.error("Failed to process contact interaction:", error);
      toast({ title: "Communication Error", description: "Message could not be delivered.", variant: 'destructive' });
      setIsFinished(true); 
    }
  };

  const handleAcceptMission = () => {
    const finalMissionData = missionData || playerState.incomingContactMission?.missionData;
    if (!finalMissionData?.missionType) return;
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const startLoc = { lat: position.coords.latitude, lon: position.coords.longitude };
          
          const distance = 100 + Math.random() * 150; 
          const bearing = getDirectionalBearing() || Math.random() * 360;

          const snappedPoint = await getRouteSnappedPoint(startLoc.lat, startLoc.lon, bearing, distance);
          
          if (!snappedPoint) {
            throw new Error("Could not calculate a valid mission route. The area may be inaccessible.");
          }

          const finalObjective: FinalObjective = {
            hint: finalMissionData.missionBriefing || `Complete task for ${contact.name}`,
            latitude: snappedPoint.latitude,
            longitude: snappedPoint.longitude,
          };

          acceptMission({ ...finalMissionData, finalObjective } as Mission, finalMissionData.missionType, false, false, null, 'contact');

          if (isInitialContact) {
            unlockContact(contact.id);
          } else {
            setContactMissionCooldown(contact.id);
          }
          toast({ title: "New Contact Mission Accepted", description: `Check your map for the objective.` });
          setIsFinished(true); 
          setTimeout(() => onComplete(true), 500);

        } catch (e: any) {
          toast({ title: "Mission Generation Failed", description: e.message || `Could not plot a course. Try again.`, variant: 'destructive' });
        }
      },
      () => {
        toast({ title: "Location Error", description: "Could not get your location to generate mission.", variant: 'destructive' });
      },
      { enableHighAccuracy: true }
    );
  };
  
  const handleDeclineMission = () => {
    setWasMissionAccepted(false);
    setIsFinished(true);
    setTimeout(() => onComplete(false), 500);
  }

  const renderMissionBriefing = () => {
    const finalMissionData = missionData || playerState.incomingContactMission?.missionData;
    if (!wasMissionAccepted || !finalMissionData?.missionType) return null;

    return (
        <Card className="mt-4 border-primary animate-in fade-in">
            <CardHeader>
                <CardTitle>Incoming Contract: {finalMissionData.missionType.replace('-', ' ').toUpperCase()}</CardTitle>
                <CardDescription>
                    {finalMissionData.missionBriefing || "Your contact has provided the mission parameters."}
                </CardDescription>
            </CardHeader>
            <CardFooter className="flex gap-2">
                <Button variant="outline" className="w-full" onClick={handleDeclineMission}>Decline</Button>
                <Button className="w-full" onClick={handleAcceptMission} disabled={isGenerating}>
                    {isGenerating ? 'Accepting...' : 'Accept'}
                </Button>
            </CardFooter>
        </Card>
    )
  }

  return (
    <Card className="max-w-2xl w-full mx-auto flex flex-col h-[80vh]">
      <CardHeader>
        <CardTitle className="font-headline text-primary flex items-center gap-2">
            <Bot /> Secure Channel: {contact.name}
        </CardTitle>
        <CardDescription>// Specialist: {contact.type} // Relationship: {contact.relationshipScore}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-4 overflow-y-auto p-4">
        {conversation.length === 0 && !isGenerating && !initialMessage &&(
            <p className="text-muted-foreground text-center animate-pulse">// Secure channel open. Send a message to initiate contact.</p>
        )}
        {conversation.map((msg, index) => (
          <div key={index} className={cn("flex items-end gap-2", msg.sender === 'player' ? 'justify-end' : 'justify-start')}>
            {msg.sender === 'contact' && <Bot className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
            <div className={cn("max-w-[80%] rounded-lg p-3 text-sm", msg.sender === 'player' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
              {msg.text}
            </div>
            {msg.sender === 'player' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
          </div>
        ))}
        {isGenerating && <p className="animate-pulse text-sm text-muted-foreground text-center py-2">// Transmitting...</p>}
        {renderMissionBriefing()}
        <div ref={messagesEndRef} />
      </CardContent>
      <CardFooter className="border-t p-4">
        {isFinished || wasMissionAccepted ? (
            <Button onClick={() => onComplete(wasMissionAccepted)} className='w-full'>Disconnect</Button>
        ) : (
            <div className="flex w-full items-center space-x-2">
                <Textarea
                    placeholder="Type your message..."
                    value={playerInput}
                    onChange={(e) => setPlayerInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePlayerSend(); }
                    }}
                    disabled={isGenerating}
                />
                <Button onClick={handlePlayerSend} disabled={isGenerating || !playerInput.trim()} size="icon">
                    <Send />
                </Button>
            </div>
        )}
      </CardFooter>
    </Card>
  );
};

export const ContactMissionMinigame = React.memo(ContactMissionMinigameComponent);
export default ContactMissionMinigame;