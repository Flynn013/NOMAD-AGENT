'use client';

import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { usePlayerState } from '@/hooks/use-player-state';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Clock, Gem, Gift } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { allPrototypes } from '@/lib/prototypes';
import { useTutorialState } from '@/hooks/use-tutorial-state';
import { Progress } from './ui/progress';
import React from 'react';
import MasterDecryptionTerminal from './master-decryption-terminal';
import { useMissionState } from '@/hooks/use-mission-state';

const Keypad = ({ onKeyPress, disabled }: { onKeyPress: (num: string) => void, disabled: boolean }) => (
    <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <Button
                key={num}
                variant="outline"
                size="lg"
                className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10"
                onClick={() => onKeyPress(num)}
                disabled={disabled}
            >
                {num}
            </Button>
        ))}
        <div/>
        <Button
            variant="outline"
            size="lg"
            className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10"
            onClick={() => onKeyPress('0')}
            disabled={disabled}
        >
            0
        </Button>
    </div>
);


export type Rewards = {
  credits: number;
  sp: number;
  xp: number;
  blueprint: boolean;
  fragments?: number;
  mod: string | null;
  isTutorial?: boolean;
}

type DecryptionMinigameProps = {
    packageId?: string;
    level: 1 | 2 | 3;
    onComplete: (success: boolean, rewards?: Rewards) => void;
    isTutorialPackage?: boolean;
    isTraining?: boolean;
    isMissionPackage?: boolean;
};

const DecryptionMinigameComponent = ({packageId, level, onComplete, isTutorialPackage = false, isTraining = false, isMissionPackage = false}: DecryptionMinigameProps) => {
  const [gameState, setGameState] = useState<'decrypting' | 'showing' | 'input' | 'downloading' | 'success' | 'failure'>('decrypting');
  const [accessCode, setAccessCode] = useState<string[]>([]);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [forgivenessUsed, setForgivenessUsed] = useState(false);
  const [rewards, setRewards] = useState<Rewards | null>(null);
  const [progress, setProgress] = useState(0);

  const { playerState, addCredits, addXp, addSkillPoints, addBlueprintFragments, addUnlockedPrototype } = usePlayerState();
  const { isInterceptMission } = useMissionState();
  const { advanceTutorial } = useTutorialState();
  const { toast } = useToast();

  const isDecryptionMaster = playerState.mod === 'mod_ghost_4';
  
  const levelConfig = useMemo(() => {
    if (isTutorialPackage) {
        return { codeLength: 4, showDuration: 10000, baseTime: 30 };
    }
    const standardConfig = {
        1: { codeLength: 6, repeats: 2, showDuration: 7000, baseTime: 5.5 },
        2: { codeLength: 6, repeats: 1, showDuration: 6800, baseTime: 5.3 },
        3: { codeLength: 7, repeats: 1, showDuration: 6700, baseTime: 5.1 },
    };
    const difficulty = Math.max(1, isDecryptionMaster ? level - 1 : level) as 1 | 2 | 3;
    let config = standardConfig[difficulty];

    if (isInterceptMission) {
      config = { ...config, baseTime: 4.5 }; // Reduce time to 4.5s for intercept
    }
    
    return config;
  }, [isTutorialPackage, level, isDecryptionMaster, isInterceptMission]);


  const hasIcepick = playerState.mod === 'proto_mod_1' || playerState.mod === 'mod_stealth_3' || playerState.mod === 'mod_hacking_3';
  const hasChronoStabilizer = false;
  const hasChronosDevice = playerState.gear1 === 'ghost_gear_3' || playerState.gear2 === 'ghost_gear_3';

  const getInitialTime = useCallback(() => {
    if (isDecryptionMaster) return Infinity;
    let time = isTraining ? 30 : levelConfig.baseTime;
    if (hasChronoStabilizer) time += 1.0;
    if (hasChronosDevice) time *= 1.1; // 10% bonus
    
    // Hacking skill tree buffs
    if (playerState.unlockedSkills.includes('hacking-1')) time += 1;
    if (playerState.unlockedSkills.includes('hacking-4')) time += 2;

    return time;
  }, [levelConfig.baseTime, isTraining, hasChronoStabilizer, hasChronosDevice, playerState.unlockedSkills, isDecryptionMaster]);


  const [timeLeft, setTimeLeft] = useState(getInitialTime);
  
  useEffect(() => {
    const initialTime = getInitialTime();
    setTimeLeft(initialTime);
  }, [getInitialTime])

  const generateCode = useCallback(() => {
    const code = Array.from({ length: levelConfig.codeLength }, () => Math.floor(Math.random() * 10).toString());
    return code;
  }, [levelConfig.codeLength]);

  const beginShowPhase = useCallback(() => {
    const newCode = generateCode();
    setAccessCode(newCode);
    setUserInput([]);
    setRewards(null);
    setForgivenessUsed(false);
    setGameState('showing');
    
    const showDuration = levelConfig.showDuration;
    
    // Clear display and start input phase
    setTimeout(() => {
      setGameState('input');
    }, showDuration);
  }, [generateCode, levelConfig.showDuration]);
  
  // Start the game after the "decrypting..." message
  useEffect(() => {
    if (gameState === 'decrypting') {
      const timer = setTimeout(() => {
        beginShowPhase();
      }, 1000); // Shorter delay for a better feel
      return () => clearTimeout(timer);
    }
  }, [gameState, beginShowPhase]);

  // Timer effect for input phase
  useEffect(() => {
    if (gameState !== 'input' || isDecryptionMaster) {
      if(timeLeft !== getInitialTime()) {
        const initialTime = getInitialTime();
        setTimeLeft(initialTime);
      }
      return;
    };

    if (timeLeft <= 0) {
      handleFailure();
      return;
    }

    const timerId = setTimeout(() => {
      setTimeLeft(timeLeft - 0.1);
    }, 100);

    return () => clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, timeLeft, isDecryptionMaster]);


  // Effect for calculating rewards on success
  useEffect(() => {
    if (gameState === 'success') {
      if (isTutorialPackage) {
        setRewards({ credits: 2500, xp: 150, sp: 0, blueprint: false, mod: null, isTutorial: true });
        return;
      }
      if (isTraining) {
        setRewards({ credits: 0, xp: 0, sp: 0, blueprint: false, mod: null });
        return;
      }
      
      const isEmergent = !isMissionPackage;
      if (isEmergent) {
          const emergentRewardsMap = {
              1: { credits: 500, xp: 75, spChance: 0.05, bpChance: 0.01, fragments: 5 },
              2: { credits: 1500, xp: 150, spChance: 0.10, bpChance: 0.02, fragments: 5 },
              3: { credits: 2500, xp: 300, spChance: 0.15, bpChance: 0.03, fragments: 5 },
          };
          const currentTierRewards = emergentRewardsMap[level];

          let credits = currentTierRewards.credits;
          let xp = currentTierRewards.xp;
          let sp = 0;
          
          if (playerState.unlockedSkills.includes('hacking-3')) credits += 50;
          if (playerState.unlockedSkills.includes('hacking-6')) credits += 100;
          
          const hackingUltimateActive = playerState.ultimateCooldowns.hacking && new Date() < new Date(playerState.ultimateCooldowns.hacking);
          let multiplier = hackingUltimateActive ? (playerState.unlockedSkills.includes('hacking-7') ? 1.30 : 1.25) : 1.0;
          
          credits *= multiplier;
          xp *= multiplier;

          if (Math.random() < currentTierRewards.spChance) {
            sp += 1;
          }

          let fragmentCount = 0;
          if (Math.random() < currentTierRewards.bpChance) {
              fragmentCount = currentTierRewards.fragments;
          }
          
          const finalRewards: Rewards = { 
              credits: Math.round(credits), 
              xp: Math.round(xp), 
              sp: sp, 
              blueprint: fragmentCount > 0, 
              fragments: fragmentCount,
              mod: null 
          };
          setRewards(finalRewards);
          return;
      }

      // This is mission package reward logic
      const missionRewardsMap = {
        1: { credits: 2500, sp: 1, bpChance: 0.15, modChance: 0.05, xp: 50 },
        2: { credits: 5000, sp: 2, bpChance: 0.30, modChance: 0.10, xp: 100 },
        3: { credits: 10000, sp: 3, bpChance: 0.50, modChance: 0.20, xp: 200 },
      }
      
      let finalCredits = missionRewardsMap[level].credits;
      if (playerState.unlockedSkills.includes('hacking-3')) finalCredits += 50;
      if (playerState.unlockedSkills.includes('hacking-6')) finalCredits += 100;
      
      const hackingUltimateActive = playerState.ultimateCooldowns.hacking && new Date() < new Date(playerState.ultimateCooldowns.hacking);
      let multiplier = hackingUltimateActive ? (playerState.unlockedSkills.includes('hacking-7') ? 1.30 : 1.25) : 1.0;
      finalCredits *= multiplier;

      let finalXp = missionRewardsMap[level].xp * multiplier;

      let blueprintRoll = Math.random();
      if (playerState.unlockedSkills.includes('hacking-8')) blueprintRoll -= 0.15; // 15% higher chance
      
      let hasBlueprint = false;
      if (blueprintRoll < missionRewardsMap[level].bpChance) {
        hasBlueprint = true;
      }

      let droppedModName = null;
      const modRoll = Math.random();
      if (modRoll < missionRewardsMap[level].modChance) {
          const availableMods = allPrototypes.filter(p => !p.craftable && !playerState.unlockedPrototypes.includes(p.id));
          if (availableMods.length > 0) {
              const droppedMod = availableMods[Math.floor(Math.random() * availableMods.length)];
              droppedModName = droppedMod.name;
          }
      }
      let finalRewards: Rewards = { credits: Math.round(finalCredits), sp: missionRewardsMap[level].sp, xp: Math.round(finalXp), blueprint: hasBlueprint, mod: droppedModName };

      // Faction perk: Decryption Exploit
      if (playerState.faction === 'The Collective' && playerState.allegiance > 75 && Math.random() < 0.05) {
        finalRewards.credits *= 2;
        finalRewards.xp *= 2;
        finalRewards.sp *= 2;
        toast({
          title: "Decryption Exploit Triggered!",
          description: "Your Collective allegiance has doubled your decryption rewards.",
        });
      }

      setRewards(finalRewards);
    }
  }, [
    gameState, isTutorialPackage, isTraining, level, playerState, 
    toast, addXp, isMissionPackage
  ]);
  
  const handleFailure = useCallback(() => {
    setGameState('failure');
  }, []);

  const handleKeyPress = (digit: string) => {
    if (gameState !== 'input') return;

    if (isDecryptionMaster) {
        const newUserInput = [...userInput, digit];
        setUserInput(newUserInput);
        if (newUserInput.length === levelConfig.codeLength) {
            setGameState('downloading');
        }
        return;
    }

    const newUserInput = [...userInput, digit];

    if (accessCode[newUserInput.length - 1] !== digit) {
      if(hasIcepick && !forgivenessUsed) {
        setForgivenessUsed(true);
        toast({
          title: "ICEpick Cy-Deck Protected",
          description: "Your mod blocked the incorrect input. Your sequence has been reset.",
        })
        setUserInput([]);
        return;
      }
      handleFailure();
      return;
    }

    setUserInput(newUserInput);

    if (newUserInput.length === accessCode.length) {
      setGameState('downloading');
    }
  };

  const handleDownloadComplete = useCallback(() => {
      setGameState('success');
  }, []);

  useEffect(() => {
    if (gameState === 'downloading') {
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    handleDownloadComplete();
                    return 100;
                }
                return prev + 5;
            });
        }, 100);
        return () => clearInterval(interval);
    }
  }, [gameState, handleDownloadComplete]);


  const handleSuccessClose = useCallback(() => {
    if (isTutorialPackage) {
      advanceTutorial();
    }
    onComplete(true, rewards || undefined);
  }, [onComplete, rewards, isTutorialPackage, advanceTutorial]);
  
  const handleFailureClose = useCallback(() => {
    onComplete(false);
  }, [onComplete]);

  if (isDecryptionMaster) {
    return <MasterDecryptionTerminal onComplete={onComplete} />
  }

  const renderContent = () => {
    switch (gameState) {
      case 'decrypting':
        return (
          <div className='p-4 text-center'>
            <p className='text-muted-foreground animate-pulse'>{isTraining ? "// INITIALIZING SIMULATION..." : "// ESTABLISHING SECURE CONNECTION..."}</p>
          </div>
        );
      case 'showing':
      case 'input':
        return (
          <>
            <div className="font-mono text-center text-sm text-primary mb-2 tracking-widest flex items-center justify-center gap-2">
              {gameState === 'showing' ? '// ACCESS CODE FEED' : (isDecryptionMaster ? '// MASTER CIPHER OVERRIDE' : '// INPUT REQUIRED')}
              {hasIcepick && <ShieldCheck className={cn('h-4 w-4 text-muted-foreground', { 'text-chart-3 animate-pulse': !forgivenessUsed })} title="ICEpick Cy-Deck active"/>}
              {(hasChronoStabilizer || hasChronosDevice) && <Clock className="h-4 w-4 text-purple-400 animate-pulse" title="Time Dilation Active" />}
            </div>
            <div className="w-full h-24 bg-black/80 border border-input rounded-md flex items-center justify-center mb-4">
              <span className={cn("text-5xl font-mono text-primary animate-pulse tracking-widest", {
                  'opacity-0': gameState === 'input' && !isDecryptionMaster
              })}>
                {gameState === 'showing' ? accessCode.join('') : (isDecryptionMaster ? userInput.join('').padEnd(levelConfig.codeLength, '_') : '')}
              </span>
              {gameState === 'input' && !isDecryptionMaster && (
                  <div className='flex flex-col items-center'>
                     <div className='flex gap-2'>
                        {Array.from({length: levelConfig.codeLength}).map((_, i) => (
                            <div key={i} className='w-4 h-6 border-b-2 border-primary/50 text-primary font-mono text-center'>
                                {userInput[i]}
                            </div>
                        ))}
                     </div>
                     <div className='text-primary mt-2 text-sm'>
                         {timeLeft.toFixed(1)}s
                     </div>
                  </div>
              )}
            </div>
            <Keypad onKeyPress={handleKeyPress} disabled={gameState !== 'input'} />
          </>
        );
      case 'downloading':
        return (
          <div className="p-6 space-y-6">
            <div>
                <h3 className="font-bold text-primary">// DOWNLOADING PACKAGE...</h3>
                <p className="text-sm text-muted-foreground">Finalizing transfer...</p>
            </div>
             <Progress value={progress} className="w-full" />
             <p className='text-center font-mono text-primary'>{Math.round(progress)}%</p>
          </div>
        );
      case 'success':
        return (
          <div className="text-center p-4">
              <h3 className="font-headline text-primary text-2xl">
                    {isTraining ? '// SIMULATION COMPLETE' : '// DECRYPTION SUCCESSFUL'}
              </h3>
              <div className="my-4">
                    { isTutorialPackage ? '// Initial gear package secured.' 
                    : isTraining ? 'Practice complete.'
                    : '// Package contents secured.'}
              </div>
              {!isTraining && rewards &&
              <div className='text-left bg-black/50 p-4 rounded-md border border-input space-y-2'>
                {isTutorialPackage ? (
                  <>
                    <p className='text-primary font-bold flex items-center gap-2'><Gift size={16}/> +1 Weapon Case</p>
                    <p className='text-primary'>+ 2500 Credits</p>
                    <p className='text-primary'>+ 150 XP</p>
                  </>
                ) : (
                  <>
                    <p className='text-primary'>+ {rewards.credits.toLocaleString()} Credits</p>
                    <p className='text-primary'>+ {rewards.xp} XP</p>
                    {rewards.sp > 0 && <p className='text-primary'>+ {rewards.sp} Skill Point(s)</p>}
                    {rewards.blueprint && rewards.fragments && (
                      <p className='text-chart-2 font-bold'>+ {rewards.fragments} PROTOTYPE FRAGMENTS</p>
                    )}
                    {rewards.mod && (
                      <p className='text-chart-5 font-bold flex items-center gap-2'><Gem size={16}/> MOD ACQUIRED: {rewards.mod}</p>
                    )}
                  </>
                )}
              </div>
              }
              <Button onClick={handleSuccessClose} className="w-full mt-4">
                  Accept Rewards
              </Button>
          </div>
        );
      case 'failure':
        return (
          <div className="text-center p-4">
              <h3 className="font-headline text-destructive text-2xl">{isTraining ? '// SIMULATION FAILED' : '// ACCESS DENIED'}</h3>
              <div className="my-4">
                    {isTutorialPackage ? '// Decryption failed. The package is corrupted. Try again.' 
                    : isTraining ? 'Practice failed.'
                    : '// Package contents were corrupted and lost.'}
              </div>
              <Button onClick={handleFailureClose} className="w-full mt-4">
                  Acknowledge
              </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div className="p-4">
        <h3 className="font-headline text-primary">{isTraining ? '// TRAINING SIM: CIPHER LOGIC' : '// SECURED_PKG DECRYPTION'}</h3>
        <p className="text-sm text-muted-foreground mb-4">Decryption Interface v1.3</p>
        {renderContent()}
      </div>
    </>
  );
};
DecryptionMinigameComponent.displayName = 'DecryptionMinigame';
const DecryptionMinigame = memo(DecryptionMinigameComponent);
export default DecryptionMinigame;
