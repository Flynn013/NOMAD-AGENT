'use client';

import React, { useState, useEffect, memo } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Paperclip, Send, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from './ui/progress';

const ExtortionMinigameComponent = memo(({ targetName, fileName, objective, onComplete }: { targetName: string, fileName: string, objective: string, onComplete: (success: boolean, bonusAchieved: boolean) => void }) => {
  const [message, setMessage] = useState('');
  const [isAttached, setIsAttached] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bonusAchieved, setBonusAchieved] = useState(false);

  const handleSend = () => {
    if (message && isAttached) {
      // Check for bonus keywords
      const bonusKeywords = ['crypto', 'payment', 'pay', 'funds', 'transfer'];
      const messageLower = message.toLowerCase();
      if (bonusKeywords.some(keyword => messageLower.includes(keyword))) {
        setBonusAchieved(true);
      }
      setIsSent(true);
    }
  };

  useEffect(() => {
    if (isSent) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => onComplete(true, bonusAchieved), 500);
            return 100;
          }
          return prev + 5;
        });
      }, 150);
      return () => clearInterval(interval);
    }
  }, [isSent, onComplete, bonusAchieved]);


  if (isSent) {
      return (
        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-bold text-primary">// TRANSMITTING...</h3>
            <p className="text-sm text-muted-foreground">Awaiting target response...</p>
          </div>
          <Progress value={progress} className="w-full" />
          <p className='text-center font-mono text-primary'>{Math.round(progress)}%</p>
        </div>
      )
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="font-bold text-primary">OBJECTIVE: EXTORTION</h3>
        <p className="text-sm text-muted-foreground">{objective}</p>
      </div>
      <div className='p-4 bg-black/50 border rounded-md'>
        <p className='text-xs text-muted-foreground'>// COMPOSE MESSAGE TO: {targetName}</p>
        <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g., I have the file. Do as you're told, or this goes public."
            className="mt-2"
        />
      </div>
       <div className='flex flex-col sm:flex-row gap-2'>
         <Button
            variant="outline"
            className="w-full"
            onClick={() => setIsAttached(true)}
            disabled={isAttached}
        >
            <Paperclip className={cn("mr-2", isAttached && "text-primary")} />
            {isAttached ? `ATTACHED: ${fileName}` : 'Attach Blackmail File'}
        </Button>
        <Button
            className="w-full"
            onClick={handleSend}
            disabled={!message || !isAttached}
        >
            <Send className="mr-2" />
            Send Message
        </Button>
       </div>
    </div>
  );
});
ExtortionMinigameComponent.displayName = 'ExtortionMinigame';
export const ExtortionMinigame = ExtortionMinigameComponent;
export default ExtortionMinigame;
