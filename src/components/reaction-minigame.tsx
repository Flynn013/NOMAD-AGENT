
'use client';

import { useState, useEffect, useRef, memo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hand, ZapIcon, Ghost, Clock, Puzzle } from 'lucide-react';
import { usePlayerState } from '@/hooks/use-player-state.tsx';
import { Button } from './ui/button';
import { useMissionState } from '@/hooks/use-mission-state';

const ReactionGameComponent = memo(({ onComplete, difficulty = 'normal', isTraining = false }: { onComplete: (success: boolean) => void; difficulty?: 'normal' | 'hard', isTraining?: boolean }) => {
    const { playerState, useGadget } = usePlayerState();
    const touchStartRef = useRef<{ x: number, y: number } | null>(null);
    const actions = [
        { Icon: ArrowUp, name: 'up' },
        { Icon: ArrowDown, name: 'down' },
        { Icon: ArrowLeft, name: 'left' },
        { Icon: ArrowRight, name: 'right' },
        { Icon: Hand, name: 'tap' }
    ];

    const difficultySettings = {
        normal: { sequenceLength: 5, baseTime: 50 }, // 5.0 seconds
        hard: { sequenceLength: 7, baseTime: 40 },   // 4.0 seconds
    };
    const settings = difficultySettings[difficulty];
    
    const [sequence, setSequence] = useState<{ Icon: any, name: string }[]>([]);
    const [userInput, setUserInput] = useState<string[]>([]);
    const [gameState, setGameState] = useState<'active' | 'success' | 'failure'>('active');
    const [incorrectIndex, setIncorrectIndex] = useState<number | null>(null);
    const [isGadgetUsed, setIsGadgetUsed] = useState(false);

    const hasOverdrive = playerState.gear1 === 'proto_gear_2' || playerState.gear2 === 'proto_gear_2';
    const hasCloak = playerState.activeGear.cloak;
    const hasNeuralLink = playerState.gear1 === 'hacking_gear_5' || playerState.gear2 === 'hacking_gear_5';
    const hasChronosDevice = playerState.gear1 === 'ghost_gear_3' || playerState.gear2 === 'ghost_gear_3';
    const hasNightshadeKit = playerState.mod === 'mod_stealth_3';
    const hasPrioritySystem = playerState.equippedAugments.Ocular === 'aug_ocular_stealth';
    const hasPrecognitionSystem = playerState.equippedAugments.Ocular === 'aug_ocular_ghost';

    const canUseFlashbang = playerState.gadget1 === 'gadget_flash_bang' || playerState.gadget2 === 'gadget_flash_bang';
    const flashbangSlot = playerState.gadget1 === 'gadget_flash_bang' ? 'gadget1' : 'gadget2';

    const getInitialTime = useCallback(() => {
        if (hasPrecognitionSystem || isGadgetUsed) return Infinity;

        let time = settings.baseTime; // Base time in tenths of a second
        if (hasOverdrive) time += 5; // +0.5s from Overdrive Injector
        if (hasCloak) time += 10; // +1.0s from Chameleon Cloak
        if (hasNeuralLink) time += 2.5; // +0.25s from Neural Link
        if (hasPrioritySystem) time += 20; // +2s from Target Priority System
        if (playerState.weapon?.buffs.includes('timer')) time += 5; // +0.5s from Deadeye buff

        if (playerState.unlockedSkills.includes('ghost-3-1')) {
            time += 5; // +0.5s for Preemptive Strike
        }
        
        const hasNeurolinkSniper = playerState.weapon?.id === 'proto_weapon_2';
        if (hasNeurolinkSniper) {
            time += 15; // +1.5s
        }

        if (hasNightshadeKit) {
            time += 15; // +1.5s
        }

        if (hasChronosDevice) {
            time *= 1.1; // 10% bonus
        }

        return time;
    }, [settings.baseTime, hasOverdrive, hasCloak, hasNeuralLink, hasChronosDevice, hasPrioritySystem, hasPrecognitionSystem, playerState.weapon?.buffs, playerState.unlockedSkills, playerState.weapon?.id, hasNightshadeKit, isGadgetUsed]);
    
    const [timeLeft, setTimeLeft] = useState(getInitialTime);
    
    const handleUseGadget = () => {
        if (canUseFlashbang && useGadget(flashbangSlot)) {
            setIsGadgetUsed(true);
            setTimeLeft(Infinity);
        }
    };

    useEffect(() => {
        let generatedSequence = Array.from({length: settings.sequenceLength}, () => actions[Math.floor(Math.random() * actions.length)]);
        if (hasPrioritySystem) {
           generatedSequence.shift(); // Remove the first action
        }
        setSequence(generatedSequence);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.sequenceLength, hasPrioritySystem]);

    useEffect(() => {
        if (gameState !== 'active' || hasPrecognitionSystem || isGadgetUsed) return;

        if (timeLeft <= 0) {
            setGameState('failure');
            return;
        }

        const timerId = setTimeout(() => {
            setTimeLeft(timeLeft - 1);
        }, 100);

        return () => clearTimeout(timerId);
    }, [gameState, timeLeft, hasPrecognitionSystem, isGadgetUsed]);
    
    const handleAction = useCallback((actionName: string) => {
        if (gameState !== 'active') return;

        const newUserInput = [...userInput, actionName];
        setUserInput(newUserInput);

        if (sequence[newUserInput.length - 1].name !== actionName) {
            if (hasPrecognitionSystem && incorrectIndex === null) {
                setIncorrectIndex(newUserInput.length - 1);
            } else {
                setGameState('failure');
            }
            return;
        }

        if (newUserInput.length === sequence.length) {
            if (playerState.weapon?.buffs.includes('bypass') && Math.random() < 0.05) {
                 onComplete(true); // Auto-success from Executioner buff
                 return;
            }
            setGameState('success');
        }
    }, [gameState, userInput, sequence, playerState.weapon?.buffs, onComplete, hasPrecognitionSystem, incorrectIndex]);
    
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
      if (!touchStartRef.current) return;

      const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
      const dx = touchEnd.x - touchStartRef.current.x;
      const dy = touchEnd.y - touchStartRef.current.y;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (Math.max(absDx, absDy) > 30) { // Swipe threshold
        if (absDx > absDy) {
          if (dx > 0) {
            handleAction('right');
          } else {
            handleAction('left');
          }
        } else {
          if (dy > 0) {
            handleAction('down');
          } else {
            handleAction('up');
          }
        }
      } else { // Tap
        handleAction('tap');
      }

      touchStartRef.current = null;
    };
    
    const handleAcknowledge = () => {
        onComplete(gameState === 'success');
    };

    if (gameState !== 'active') {
        return (
            <div className="text-center p-4">
                <h3 className={cn('font-headline text-2xl', gameState === 'success' ? 'text-primary' : 'text-destructive')}>
                   {gameState === 'success' ? `// ${isTraining ? 'SIMULATION COMPLETE' : 'TARGET ELIMINATED'}` : `// ${isTraining ? 'SIMULATION FAILED' : 'TARGET ESCAPED'}`}
                </h3>
                <p className="text-muted-foreground my-2">
                    {gameState === 'success' ? `${isTraining ? 'Training parameters met.' : 'Mission objective completed.'}` : `You failed to neutralize the ${isTraining ? 'simulation' : 'target'}.`}
                </p>
                <Button onClick={handleAcknowledge} className="w-full max-w-xs mx-auto">
                    Acknowledge
                </Button>
            </div>
        )
    }

    return (
        <div
            className="p-4 flex flex-col items-center justify-center gap-4 h-full w-full touch-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div className='flex justify-center items-center gap-2 p-4 bg-black/80 rounded-md border border-input'>
                {sequence.map(({Icon}, i) => (
                    <div key={i} className={cn('p-2 rounded-md', {
                        'bg-destructive/20': userInput.length <= i,
                        'bg-green-500/20': userInput.length > i && incorrectIndex !== i,
                        'bg-yellow-500/30': incorrectIndex === i
                    })}>
                        <Icon className={cn("h-8 w-8", {
                            'text-destructive': userInput.length <= i,
                            'text-green-400': userInput.length > i && incorrectIndex !== i,
                            'text-yellow-400': incorrectIndex === i
                        })} />
                    </div>
                ))}
            </div>

            {(!hasPrecognitionSystem && !isGadgetUsed) && (
              <div className='text-center text-destructive text-2xl font-mono font-bold flex justify-center items-center gap-2'>
                  {(timeLeft / 10).toFixed(1)}s
                  <div className='flex gap-2'>
                      {hasOverdrive && <ZapIcon className="h-5 w-5 text-chart-2 animate-pulse" title="Overdrive Injector Active"/>}
                      {hasCloak && <Ghost className="h-5 w-5 text-blue-400 animate-pulse" title="Chameleon Cloak Active"/>}
                      {hasChronosDevice && <Clock className="h-5 w-5 text-purple-400 animate-pulse" title="Chronos Device Active" />}
                  </div>
              </div>
            )}
            
            {canUseFlashbang && (
                <Button variant="outline" size="sm" onClick={handleUseGadget} disabled={isGadgetUsed}>
                    <Puzzle size={16}/> {isGadgetUsed ? 'Flashbang Used' : 'Use Flashbang'}
                </Button>
            )}


            <p className="text-center text-xs text-muted-foreground mt-2">// Swipe or Tap anywhere on screen</p>
        </div>
    )
});
ReactionGameComponent.displayName = 'ReactionGame';
export const ReactionGame = ReactionGameComponent;
export default ReactionGame;
