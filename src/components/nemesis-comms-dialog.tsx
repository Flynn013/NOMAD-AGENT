'use client';

import { useState, useEffect, useRef } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, User, Bot, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function NemesisCommsDialog() {
  const { playerState, respondToNemesis, clearNemesisInteraction } = usePlayerState();
  const [playerInput, setPlayerInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const nemesis = playerState?.nemesis;
  const nemesisInteraction = playerState?.nemesisInteraction;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [nemesisInteraction?.conversationHistory]);

  const handleSend = async () => {
    if (!playerInput.trim() || isLoading) return;

    setIsLoading(true);
    await respondToNemesis(playerInput.trim());
    setPlayerInput('');
    setIsLoading(false);
  };

  const handleClose = () => {
    clearNemesisInteraction();
  };

  if (!nemesisInteraction || !nemesis) {
    return null;
  }

  const isConversationOver = nemesisInteraction.isFinalMessage;

  return (
    <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen) handleClose(); }}>
      <DialogContent className="flex flex-col h-[80vh] max-h-[700px] p-0" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-headline text-destructive flex items-center gap-2">
            <ShieldAlert /> SECURE CHANNEL INTERCEPTED
          </DialogTitle>
          <DialogDescription>
            Incoming transmission from your Nemesis: {nemesis.name}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 space-y-4 overflow-y-auto p-6 pt-0">
          {nemesisInteraction.conversationHistory.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn("flex items-end gap-2", msg.sender === 'player' ? 'justify-end' : 'justify-start')}
            >
              {msg.sender === 'nemesis' && <Bot className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
              <div className={cn("max-w-[80%] rounded-lg p-3 text-sm", msg.sender === 'player' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
              {msg.sender === 'player' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
            </motion.div>
          ))}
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
                disabled={isLoading}
                className="flex-1"
              />
              <Button onClick={handleSend} disabled={isLoading || !playerInput.trim()} size="icon">
                <Send />
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
