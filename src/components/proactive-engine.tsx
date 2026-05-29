'use client';

import { useEffect, useRef } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { usePathname } from 'next/navigation';
import { callLocalEngine } from '@/hooks/use-narrative';

export function ProactiveEngine() {
    const { 
        playerState, 
        triggerRivalInteraction, 
        setPlayerState,
        setIncomingContactMission // we might want to use this for general comms instead of forcing it to be a mission, or use a new handler
    } = usePlayerState();
    
    const pathname = usePathname();
    const lastCheckRef = useRef(Date.now());

    useEffect(() => {
        if (!playerState || !playerState.codename) return;

        const checkInterval = setInterval(() => {
            const now = Date.now();
            // Check every 5 minutes (300,000 ms) as per user request
            const timeSinceLastCheck = now - lastCheckRef.current;
            
            // To prevent immediate firing on startup, we also ensure enough time has passed.
            if (timeSinceLastCheck < 300000) return;
            
            lastCheckRef.current = now;

            // Don't trigger stuff while they are in onboarding or agent-handler (busy taking to AI)
            if (pathname === '/onboarding' || pathname === '/agent-handler') return;
            
            // 5% chance of a proactive message
            if (Math.random() < 0.05) {
                // Determine what kind of event
                const contacts = playerState.unlockedContacts || [];
                const rolls = [];
                if (playerState.rival) rolls.push('rival');
                if (playerState.handler && !playerState.handlerMessage) rolls.push('handler');
                if (playerState.level >= 2 && !playerState.incomingAttack) rolls.push('attack');
                if (contacts.length > 0) rolls.push('contact');
                
                if (rolls.length === 0) return;
                
                const selectedRoll = rolls[Math.floor(Math.random() * rolls.length)];

                if (selectedRoll === 'rival') {
                    // Rival taunt
                    triggerRivalInteraction();
                } else if (selectedRoll === 'handler') {
                    // Handler check in
                    setPlayerState(prev => {
                        if (!prev) return prev;
                        return {
                            ...prev,
                            handlerMessage: "Just checking your telemetry. Stay sharp out there."
                        };
                    });
                } else if (selectedRoll === 'attack') {
                    // Random incoming network ping/scan
                    setPlayerState(prev => {
                        if (!prev) return prev;
                        const attackLevel = Math.max(1, Math.min(10, Math.floor(prev.level / 2) + Math.floor(Math.random() * 3)));
                        return { ...prev, incomingAttack: { level: attackLevel, timestamp: new Date().toISOString() } };
                    });
                } else if (selectedRoll === 'contact') {
                    // Random contact interaction
                    const contact = contacts[Math.floor(Math.random() * contacts.length)];
                    
                    // We need to trigger the LLM to generate a proactive message.
                    // We can reuse the handlerMessage or add a new state for contact messages.
                    callLocalEngine('generateProactiveMessage', {
                        npcName: contact.name,
                        npcType: contact.type,
                        playerState: playerState,
                        relationshipScore: contact.relationshipScore || 0
                    }).then(result => {
                        if (result?.text) {
                            setPlayerState(prev => {
                                if (!prev) return prev;
                                // We can use handlerMessage system or a new one to display this. Let's reuse handlerMessage for now, 
                                // but prefix it with their name or create a new dedicated dialog if possible.
                                // It might be cleaner to add proactiveContactMessage to playerState
                                return {
                                    ...prev,
                                    handlerMessage: `[${contact.name.toUpperCase()}]: ${result.text}`
                                }
                            });
                        }
                    }).catch(err => {
                        console.error('Failed to generate proactive message:', err);
                    })
                }
            }
        }, 60000); // We still poll every minute to check the 5 min timer

        return () => clearInterval(checkInterval);
    }, [playerState, pathname, triggerRivalInteraction, setPlayerState]);

    return null; // Invisible functional component
}
