'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePlayerState } from '@/hooks/use-player-state.tsx';
import { Bot, Send } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { useMissionState } from '@/hooks/use-mission-state';
import { useNarrative } from '@/hooks/use-narrative';


type ChatMessage = {
    sender: 'player' | 'handler';
    text: string;
    isProcessing?: boolean;
}

const NarrativeChat = () => {
    const { playerState } = usePlayerState();
    const { mainMissionType, contactMissionType } = useMissionState();
    const { callLocalEngine, isGenerating } = useNarrative();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = useCallback(async () => {
        if (!input.trim() || isGenerating || !playerState) return;

        const userMessage: ChatMessage = { sender: 'player', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');

        const handlerMessageIndex = messages.length + 1;
        setMessages(prev => [...prev, { sender: 'handler', text: '', isProcessing: true }]);
        
        const activeMission = mainMissionType || contactMissionType || 'None';
        const isCriticalAvailable = playerState.isNarrativeMissionAvailable ||
            (playerState.level > 0 && playerState.level <= 12 && playerState.level % 2 === 0) ||
            (playerState.level > 12);

        try {
            const handlerText = await callLocalEngine('generateResponse', {
                handler: playerState.handler,
                isCriticalAvailable: isCriticalAvailable,
                activeMissionType: activeMission,
                playerInput: input,
                conversationHistory: messages
            });

            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[handlerMessageIndex] = { sender: 'handler', text: handlerText, isProcessing: false };
                return newMessages;
            });

        } catch (error) {
            console.error('Narrative response failed:', error);
            const handlerName = playerState.handler || 'Handler';
            const errorText = `Connection to ${handlerName} lost. Try again later.`;
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[handlerMessageIndex] = { sender: 'handler', text: errorText, isProcessing: false };
                return newMessages;
            });
        }
    }, [input, isGenerating, messages.length, mainMissionType, contactMissionType, playerState, callLocalEngine]);


    return (
        <Card className="max-w-xl mx-auto w-full flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline text-primary flex items-center gap-2">
                    <Bot />
                    {playerState?.handler || 'HANDLER'} Secure Chat
                </CardTitle>
                <CardDescription>// Ask about missions, tactics, or objectives.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 h-96 overflow-y-auto p-4 flex-1">
                {messages.length === 0 && <p className='text-muted-foreground text-center'>// Secure channel open. Awaiting your query...</p>}
                {messages.map((msg, i) => (
                    <motion.div
                        key={i}
                        className={`flex flex-col ${msg.sender === 'player' ? 'items-end' : 'items-start'}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className={`rounded-lg px-4 py-2 max-w-[80%] ${msg.sender === 'player' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                             {msg.isProcessing && msg.sender === 'handler' ? (
                                <div className='flex items-center gap-2'>
                                  <div className='w-2 h-2 bg-primary rounded-full animate-pulse'></div>
                                  <div className='w-2 h-2 bg-primary rounded-full animate-pulse delay-75'></div>
                                  <div className='w-2 h-2 bg-primary rounded-full animate-pulse delay-150'></div>
                                </div>
                             ) : (
                                <p className="text-sm">{msg.text}</p>
                             )}
                        </div>
                    </motion.div>
                ))}
                 <div ref={messagesEndRef} />
            </CardContent>
            <CardFooter className='p-4 border-t'>
                 <div className="flex w-full items-center space-x-2">
                    <Textarea
                        placeholder={`Type your message to ${playerState?.handler || 'your handler'}...`}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && !isGenerating) {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                        disabled={isGenerating}
                        className="flex-1"
                    />
                    <Button onClick={handleSend} disabled={isGenerating || !input.trim()} size="icon">
                        <Send />
                    </Button>
                </div>
            </CardFooter>
        </Card>
    )
}


export default function AgentHandlerPage() {
  const { playerState, isPlayerStateLoading } = usePlayerState();
  
  if (isPlayerStateLoading || !playerState?.codename) {
    return (
        <div className="flex flex-col h-full bg-background items-center justify-center">
            <p className='text-muted-foreground animate-pulse'>// Validating credentials... Rerouting...</p>
        </div>
    );
  }
  
  return (
    <motion.div
      className="flex-1 overflow-y-auto p-4 lg:p-6 flex items-center justify-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
        <NarrativeChat />
    </motion.div>
  );
}