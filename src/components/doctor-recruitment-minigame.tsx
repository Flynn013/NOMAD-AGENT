'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Send, User, Bot, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type ChatMessage = {
  sender: 'player' | 'doctor';
  text: string;
};

const DOCTOR_PERSONAS = {
  'The Network': {
    name: 'Dr. Jackie Rayes',
    intro: "[STATIC] Who is this? My network is private. You have ten seconds to identify yourself before I wipe this channel and your intrusion signature with it.",
    question: "I see. You got past my initial security. Impressive. But I have failsafes. Answer me this: If you want to know a person's true character...?",
    success: "Hmph. So you're the one they sent. Discretionary, at least. Fine. My current location is compromised. I'll relocate my equipment to your primary safe house. Don't expect any pleasantries.",
    failure: "Wrong answer. I don't know who you are, but you're not who I'm waiting for. Terminating channel. Don't try this again."
  },
  'The Collective': {
    name: 'Asset Z513',
    intro: "[ANALYZING] Unauthorized access detected. State your designation and purpose immediately.",
    question: "Your access code is... irregular. To verify your authorization, you must answer a security calibration query: If you want to know a person's true character...?",
    success: "Query match confirmed. Your authorization is accepted. My operational parameters dictate relocation to a more secure facility. Your primary safe house meets the criteria. I will transfer my lab immediately.",
    failure: "Query mismatch. Security protocols activated. This channel will now be sanitized. Further intrusion attempts will be met with lethal force."
  },
  'The Runners': {
    name: 'Arlo "Stitches" Welles',
    intro: "Whoa, hey! Who the hell are you? This is a private line, choom. Start talking before I decide to get creative with your connection.",
    question: "Okay, okay, you got my attention. But anyone can brute-force their way in. A friend of a friend told me to ask anyone who came knocking a question: If you want to know a person's true character...?",
    success: "Heh. 'Give them power.' Damn right. Alright, you're cool. My current spot is getting hot anyway. I'll pack up my gear and meet you at your crash pad. This should be fun.",
    failure: "Nope. Wrong answer. Buzz off before you bring the corps down on both of us. Scram!"
  }
};

const DoctorRecruitmentMinigame = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
  const { playerState } = usePlayerState();
  const persona = DOCTOR_PERSONAS[playerState.faction];

  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [playerInput, setPlayerInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [stage, setStage] = useState<'intro' | 'question' | 'decision' | 'end'>('intro');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  useEffect(() => {
    // Start the conversation
    setIsLoading(true);
    setTimeout(() => {
      setConversation([{ sender: 'doctor', text: persona.intro }]);
      setIsLoading(false);
      setTimeout(() => {
        setStage('question');
      }, 500);
    }, 1500);
  }, [persona.intro]);
  
  useEffect(() => {
    if (stage === 'question' && conversation.length === 1) {
        setIsLoading(true);
        setTimeout(() => {
            setConversation(prev => [...prev, { sender: 'doctor', text: persona.question }]);
            setIsLoading(false);
        }, 2000);
    }
  }, [stage, persona.question, conversation.length]);

  const handlePlayerSend = () => {
    if (!playerInput.trim() || isLoading || stage !== 'question') return;

    const newPlayerMessage: ChatMessage = { sender: 'player', text: playerInput };
    setConversation(prev => [...prev, newPlayerMessage]);
    setPlayerInput('');
    setIsLoading(true);
    setStage('decision');
    
    setTimeout(() => {
        const isCorrect = playerInput.toLowerCase().includes('give them power');
        const doctorResponse = isCorrect ? persona.success : persona.failure;
        setConversation(prev => [...prev, { sender: 'doctor', text: doctorResponse }]);
        setIsLoading(false);
        setStage('end');
        setTimeout(() => onComplete(isCorrect), 1500);
    }, 2000);
  };

  return (
    <Card className="max-w-2xl w-full mx-auto flex flex-col h-full border-none shadow-none">
      <CardHeader>
        <CardTitle className="font-headline text-destructive flex items-center gap-2">
          <AlertTriangle /> Secure Channel Breach
        </CardTitle>
        <CardDescription>// Target: {persona.name}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-4 overflow-y-auto p-4">
        {conversation.map((msg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn("flex items-end gap-2", msg.sender === 'player' ? 'justify-end' : 'justify-start')}
          >
            {msg.sender === 'doctor' && <Bot className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
            <div className={cn("max-w-[80%] rounded-lg p-3 text-sm", msg.sender === 'player' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
            {msg.sender === 'player' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
          </motion.div>
        ))}
        {isLoading && <p className="animate-pulse text-sm text-muted-foreground text-center py-2">// Transmitting...</p>}
        <div ref={messagesEndRef} />
      </CardContent>
      <CardFooter className="border-t p-4">
        {stage === 'end' ? (
          <p className="text-muted-foreground text-center w-full">// Channel Terminated</p>
        ) : (
          <div className="flex w-full items-center space-x-2">
            <Textarea
              placeholder="Respond..."
              value={playerInput}
              onChange={(e) => setPlayerInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePlayerSend(); }
              }}
              disabled={isLoading || stage !== 'question'}
            />
            <Button onClick={handlePlayerSend} disabled={isLoading || stage !== 'question' || !playerInput.trim()} size="icon">
              <Send />
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default DoctorRecruitmentMinigame;
