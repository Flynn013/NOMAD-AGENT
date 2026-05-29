
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { usePlayerState } from '@/hooks/use-player-state';
import { useTutorialState } from '@/hooks/use-tutorial-state';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Bot, Laptop } from 'lucide-react';
import { motion } from 'framer-motion';

export function TutorialIntroDialog() {
    const { tutorialState, setTutorialStage } = useTutorialState();
    const { playerState, isPlayerStateLoading } = usePlayerState();
    const [messages, setMessages] = useState<string[]>([]);
    const [canProceed, setCanProceed] = useState(false);
    const animationStartedRef = useRef(false);
    
    const tutorialScript = useMemo(() => {
        if (!playerState?.codename || !playerState.handler || !playerState.faction) {
            return [];
        }
        return [
            `[${playerState.handler}] Welcome, Agent ${playerState.codename}. You are now operational within '${playerState.faction}'.`,
            `[${playerState.handler}] I've deposited your initial gear and weapon case into your account. Before you head into the field, let's get you acquainted with the interface.`,
        ];
    }, [playerState]);

    useEffect(() => {
        if (tutorialState.stage !== 'intro' || isPlayerStateLoading || tutorialScript.length === 0 || animationStartedRef.current) {
            return;
        }

        animationStartedRef.current = true;
        let currentStep = 0;
        const intervalId = setInterval(() => {
            if (currentStep < tutorialScript.length) {
                setMessages(prev => [...prev, tutorialScript[currentStep]]);
                currentStep++;
            } else {
                clearInterval(intervalId);
                setCanProceed(true);
            }
        }, 1500);

        return () => clearInterval(intervalId);
    }, [isPlayerStateLoading, tutorialScript, tutorialState.stage]);

    const handleProceed = () => {
        setTutorialStage('tour_dashboard');
    }
    
    if (tutorialState.stage !== 'intro') {
        return null;
    }

    if (isPlayerStateLoading || !playerState) {
        return (
             <Dialog open={true}>
                <DialogContent onInteractOutside={(e) => e.preventDefault()} hideCloseButton>
                     <p className='text-muted-foreground animate-pulse'>// Establishing secure channel...</p>
                </DialogContent>
            </Dialog>
        );
    }
    
    return (
        <Dialog open={true}>
            <DialogContent onInteractOutside={(e) => e.preventDefault()} hideCloseButton>
                <DialogHeader>
                    <DialogTitle className="font-headline text-primary flex items-center gap-2">
                        <Bot /> Secure Channel: {playerState.handler}
                    </DialogTitle>
                    <DialogDescription>// Operation: Agent Activation</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 h-48 overflow-y-auto p-4">
                    {messages.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: i * 0.2 }}
                        >
                            <p className="text-sm text-primary">
                                <span className="text-primary/70">{msg.split(']')[0]}]</span>{msg.split(']')[1]}
                            </p>
                        </motion.div>
                    ))}
                    {messages.length === 0 && (
                        <p className='text-muted-foreground animate-pulse'>// Handler is connecting...</p>
                    )}
                </div>
                <DialogFooter>
                    {canProceed && (
                        <Button onClick={handleProceed} className="w-full animate-in fade-in">
                            <Laptop className='mr-2' /> Begin Tour
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
