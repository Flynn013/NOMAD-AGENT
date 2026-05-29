'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePlayerState } from '@/hooks/use-player-state';

const WORDS = [
    'NETWORK', 'SYSTEMS', 'ROUTERS', 'FIREWALL', 'GATEWAY', 'PROTOCOL',
    'ENCRYPT', 'DECRYPT', 'PAYLOAD', 'BACKDOOR', 'TROJAN', 'EXPLOIT',
    'ROOTKIT', 'KEYLOGS', 'PHISHING', 'SPOOFING', 'HIJACK', 'SESSION',
    'MALWARE', 'SPYWARE', 'ADWARE', 'BOTNET', 'ZOMBIE', 'SERVER',
    'CLIENT', 'PACKET', 'SNIFFER', 'CRACKER', 'HACKER', 'AGENT',
];

const GARBAGE_CHARS = "!@#$%^&*()_+-=[]{}|;':,./<>?`~";

type CodeChunk = { type: 'word' | 'bracket' | 'char'; value: string };

const generateGame = (difficulty: 1 | 2 | 3): { codeStream: CodeChunk[], password: string, words: string[] } => {
    const wordLength = 7;
    const numWords = 10 + difficulty * 2;
    const streamLength = 400 + difficulty * 50;

    const possibleWords = WORDS.filter(w => w.length <= wordLength);
    const selectedWords: string[] = [];
    while (selectedWords.length < numWords) {
        const word = possibleWords[Math.floor(Math.random() * possibleWords.length)];
        if (!selectedWords.includes(word)) {
            selectedWords.push(word);
        }
    }

    const password = selectedWords[Math.floor(Math.random() * selectedWords.length)];
    
    const itemsToInsert: CodeChunk[] = selectedWords.map(w => ({ type: 'word', value: w }));
    
    for(let i=0; i < 10; i++) {
        const bracketPairs = ['()', '[]', '{}', '<>'];
        const pair = bracketPairs[i % bracketPairs.length];
        const innerWords = selectedWords.filter(w => w !== password);
        const inner = innerWords[Math.floor(Math.random() * innerWords.length)];
        itemsToInsert.push({ type: 'bracket', value: pair[0] + inner + pair[1] });
    }

    const shuffledItems = itemsToInsert.sort(() => 0.5 - Math.random());

    const codeStream: CodeChunk[] = [];
    
    for (const item of shuffledItems) {
        const garbageCount = Math.floor(Math.random() * 10) + 5;
        for (let j = 0; j < garbageCount; j++) {
            codeStream.push({
                type: 'char',
                value: GARBAGE_CHARS[Math.floor(Math.random() * GARBAGE_CHARS.length)]
            });
        }
        codeStream.push(item);
    }

    while(codeStream.map(c => c.value).join('').length < streamLength) {
         codeStream.push({
            type: 'char',
            value: GARBAGE_CHARS[Math.floor(Math.random() * GARBAGE_CHARS.length)]
        });
    }

    return { codeStream, password, words: selectedWords };
};

const InfiltrationMinigameComponent = ({ onComplete }: { onComplete: (success: boolean) => void }) => {
    const { playerState } = usePlayerState();
    const hasIceBreaker = playerState.gear1 === 'hacking_gear_2' || playerState.gear2 === 'hacking_gear_2';
    const hasOverlordCyDeck = playerState.mod === 'mod_hacking_3';
    const hasICEBreakerOptics = playerState.equippedAugments.Ocular === 'aug_ocular_hacking';

    const getInitialDudsRemoved = useCallback(() => {
        const gameData = generateGame(2);
        if (hasICEBreakerOptics) {
            const duds = gameData.words.filter(w => w !== gameData.password);
            const shuffledDuds = duds.sort(() => 0.5 - Math.random());
            return {
                gameData,
                initialDuds: shuffledDuds.slice(0, 3)
            };
        }
        return { gameData, initialDuds: [] };
    }, [hasICEBreakerOptics]);

    const [{ gameData, initialDuds }] = useState(getInitialDudsRemoved);
    const { codeStream, password, words } = gameData;
    
    const [guesses, setGuesses] = useState<string[]>([]);
    const [dudsRemoved, setDudsRemoved] = useState<string[]>(initialDuds);
    
    let initialAttempts = 6;
    if (hasIceBreaker) initialAttempts += 1;
    if (hasOverlordCyDeck) initialAttempts += 2;
    
    const [attempts, setAttempts] = useState(initialAttempts);
    const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');

    const handleWordClick = (word: string) => {
        if (gameStatus !== 'playing' || dudsRemoved.includes(word)) return;

        setGuesses(prev => [...prev, word]);
        setAttempts(prev => prev - 1);

        if (word === password) {
            setGameStatus('won');
        } else if (attempts - 1 <= 0) {
            setGameStatus('lost');
        }
    };
    
    const handleBracketClick = (bracketString: string) => {
        if (gameStatus !== 'playing' || dudsRemoved.includes(bracketString)) return;

        const availableDuds = words.filter(w => w !== password && !dudsRemoved.includes(w));
        
        if (availableDuds.length > 0) {
            const dudToRemove = availableDuds[Math.floor(Math.random() * availableDuds.length)];
            setDudsRemoved(prev => [...prev, dudToRemove, bracketString]);
        } else {
            // If no duds are left, reset attempts
            setAttempts(initialAttempts);
            setDudsRemoved(prev => [...prev, bracketString]);
        }
    };

    const calculateLikeness = (guess: string) => {
        let likeness = 0;
        const len = Math.min(guess.length, password.length);
        for (let i = 0; i < len; i++) {
            if (guess[i] === password[i]) {
                likeness++;
            }
        }
        return likeness;
    };

    if (gameStatus !== 'playing') {
        const success = gameStatus === 'won';
        return (
            <div className="text-center p-6">
                <h3 className={cn("font-headline text-2xl", success ? 'text-primary' : 'text-destructive')}>
                    {success ? '// ACCESS GRANTED' : '// LOCKOUT INITIATED'}
                </h3>
                <p className="text-muted-foreground my-2">
                     {success ? 'You have successfully breached the terminal.' : 'Your intrusion attempt was detected and blocked.'}
                </p>
                <Button onClick={() => {
                    if (success) {
                        if (typeof window !== 'undefined') {
                            sessionStorage.setItem('infiltrationResult', 'success');
                        }
                    }
                    onComplete(success);
                }} className='w-full mt-4'>
                    Acknowledge
                </Button>
            </div>
        );
    }

    return (
        <div className="font-mono bg-background text-sm flex flex-col h-[75vh] w-full p-4 max-w-lg mx-auto">
            <div className="text-center mb-2 flex-shrink-0">
                <p>Attempts Remaining: {attempts}</p>
            </div>
            <div className="flex flex-col gap-4 flex-1 min-h-0 w-full">
                <div className="p-2 overflow-auto bg-black/50 rounded flex-1 break-all">
                    <p>
                         {codeStream.map((chunk, index) => {
                            const isDud = dudsRemoved.includes(chunk.value);
                            const isBracket = chunk.type === 'bracket';
                            
                            const clickHandler = isBracket 
                               ? () => handleBracketClick(chunk.value)
                               : () => handleWordClick(chunk.value);

                            return (
                                <span 
                                    key={index} 
                                    onClick={clickHandler} 
                                    className={cn(
                                        "transition-colors duration-150",
                                        chunk.type !== 'char' && "cursor-pointer hover:bg-primary hover:text-background", 
                                        isDud ? "text-muted-foreground/30 cursor-not-allowed" : isBracket ? "text-yellow-400" : "text-primary",
                                        chunk.type === 'char' && "text-muted-foreground"
                                    )}
                                >
                                    {chunk.value}
                                </span>
                            );
                        })}
                    </p>
                </div>
                <div className="border-t border-primary/20 space-y-1 max-h-1/3 overflow-y-auto bg-black/50 rounded p-2 text-sm flex-shrink-0">
                    <h4 className='font-bold whitespace-nowrap text-primary'>LOG:</h4>
                    {guesses.map((guess, index) => (
                        <p key={index} className="break-words">
                            &gt;{guess}
                            <br />
                            &gt;Likeness={calculateLikeness(guess)}
                        </p>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const InfiltrationMinigame = React.memo(InfiltrationMinigameComponent);
export default InfiltrationMinigame;
