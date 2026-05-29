

'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Activity, User, Shield, Star, Award, Bot, Zap, Box, Ghost, AlertTriangle, Timer, Radio, Waypoints, Copy } from 'lucide-react';
import Link from 'next/link';
import { usePlayerState } from '@/hooks/use-player-state';
import { Progress } from '@/components/ui/progress';
import { useTutorialState } from '@/hooks/use-tutorial-state.tsx';
import { useRouter } from 'next/navigation';
import { useEffect, useState, memo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useMissionState } from '@/hooks/use-mission-state';
import { allSkills } from '@/lib/skills';
import { allPrototypes }from '@/lib/prototypes';
import { useAuth } from '@/hooks/use-auth';
import { useMap } from '@/context/map-provider';
import { motion } from 'framer-motion';
import { GlobalLoader } from '@/components/global-loader';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useSidebar } from '@/components/ui/sidebar';
import { FactionTicker } from '@/components/FactionTicker';

const getAlignmentText = (allegiance: number) => {
    if (allegiance > 75) return { text: "DEVOTED", className: "text-primary" };
    if (allegiance > 25) return { text: "LOYAL", className: "text-primary" };
    if (allegiance >= 0) return { text: "WAVERING", className: "text-chart-2" };
    if (allegiance > -25) return { text: "DEFYING", className: "text-chart-5" };
    if (allegiance > -75) return { text: "TRAITOROUS", className: "text-destructive" };
    if (allegiance === 0) return { text: "UNALIGNED", className: "text-muted-foreground" };
    return { text: "ROGUE", className: "text-destructive font-bold" };
}

const AgentStatus = memo(function AgentStatus() {
  const { playerState } = usePlayerState();
  if (!playerState) return null;
  const xpProgress = (playerState.xp / playerState.xpToNextLevel) * 100;
  const alignment = getAlignmentText(playerState.allegiance);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-primary">Agent Status</CardTitle>
        <CardDescription>// Codename: {playerState.codename || 'UNKNOWN'}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
         <div className="flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-2">
              <Star size={16} /> Level
            </span>
            <span>{playerState.level}</span>
        </div>
        <div>
           <div className="flex items-center justify-between mb-1">
             <span className="text-muted-foreground flex items-center gap-2">
              <Award size={16} /> XP
            </span>
            <span className='font-mono text-xs'>{playerState.xp} / {playerState.xpToNextLevel}</span>
          </div>
          <Progress value={xpProgress} className="h-2" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground flex items-center gap-2">
            <User size={16} /> Faction
          </span>
          <span>{playerState.faction}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground flex items-center gap-2">
            <Shield size={16} /> Alignment
          </span>
          <span className={cn(alignment.className)}>{alignment.text}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground flex items-center gap-2">
            <Activity size={16} /> Status
          </span>
          <span className="text-primary">OPERATIONAL</span>
        </div>
      </CardContent>
    </Card>
  )
});

const CooldownTimer = memo(function CooldownTimer({ cooldownEnd, notificationTitle, notificationBody }: { cooldownEnd: string | null, notificationTitle: string, notificationBody: string }) {
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  useEffect(() => {
    if (!cooldownEnd) {
      setTimeLeft(null);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date();
      const end = new Date(cooldownEnd);
      const diff = end.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft(null);
        clearInterval(interval);
        
        try {
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              new Notification(notificationTitle, {
                body: notificationBody,
                icon: '/icons/icon-192x192.png'
              });
            }
        } catch (e) {
            console.error('Notification API error:', e);
        }
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownEnd, notificationTitle, notificationBody]);

  if (timeLeft === null) return null;

  return (
    <div className='text-center'>
      <p className='text-sm text-muted-foreground'>On Cooldown</p>
      <p className='font-mono text-primary'>{timeLeft}</p>
    </div>
  );
});

const PulseScanner = memo(function PulseScanner() {
    const { playerState, triggerPulseScan } = usePlayerState();
    const { regenerateNodes, isGeneratingNodes, snappingProgress } = useMap();
    const { toast } = useToast();

    const handlePulse = useCallback(() => {
        if (!playerState?.pulseCooldown || new Date() > new Date(playerState.pulseCooldown)) {
            regenerateNodes();
            triggerPulseScan();
        } else {
            toast({
                title: 'Pulse Scan Not Ready',
                description: 'The scanner is still recalibrating from its last use.',
                variant: 'destructive',
            });
        }
    }, [playerState?.pulseCooldown, triggerPulseScan, regenerateNodes, toast]);

    if (!playerState) return null;

    const isOnCooldown = playerState.pulseCooldown && new Date() < new Date(playerState.pulseCooldown);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-primary flex items-center gap-2">
                    <Radio /> Pulse Scanner
                </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                {isOnCooldown ? (
                    <CooldownTimer
                        cooldownEnd={playerState.pulseCooldown}
                        notificationTitle="Pulse Scanner Ready"
                        notificationBody="The pulse scanner is available for use again."
                    />
                ) : (
                    <Button className="w-full" onClick={handlePulse} disabled={isGeneratingNodes}>
                        Initiate Pulse Scan
                    </Button>
                )}
            </CardContent>
            <Dialog open={isGeneratingNodes}>
              <DialogContent onInteractOutside={(e) => e.preventDefault()} hideCloseButton>
                <DialogHeader>
                  <DialogTitle className="font-headline text-primary">Pulse Scan in Progress</DialogTitle>
                  <DialogDescription>Recalibrating node positions based on network activity. Please wait.</DialogDescription>
                </DialogHeader>
                <div className="pt-4 space-y-2">
                   <p className="text-sm text-muted-foreground font-mono text-center animate-pulse">// SNAPPING TO ROAD NETWORK... {Math.round(snappingProgress)}%</p>
                  <Progress value={snappingProgress} className="h-2" />
                </div>
              </DialogContent>
            </Dialog>
        </Card>
    );
});
PulseScanner.displayName = 'PulseScanner';


const CriticalMissionTimer = memo(function CriticalMissionTimer() {
    const { isCritical, mainMissionDeadline } = useMissionState();
    const [timeLeft, setTimeLeft] = useState<string | null>(null);

    useEffect(() => {
        if (!isCritical || !mainMissionDeadline) {
            setTimeLeft(null);
            return;
        }

        const interval = setInterval(() => {
            const now = new Date();
            const end = new Date(mainMissionDeadline);
            const diff = end.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeLeft('00:00');
                clearInterval(interval);
                return;
            }
            
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }, 1000);

        return () => clearInterval(interval);
    }, [isCritical, mainMissionDeadline]);

    if (!isCritical || timeLeft === null) return null;

    const isLowTime = parseInt(timeLeft.split(':')[0], 10) < 1;

    return (
        <Card className={cn("border-destructive/50", isLowTime && "animate-pulse")}>
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <Timer /> Critical Contract
                </CardTitle>
                <CardDescription>// Time remaining to complete objective.</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <p className="font-mono text-4xl font-bold text-destructive">
                    {timeLeft}
                </p>
            </CardContent>
        </Card>
    );
});

const UltimateAbilities = memo(function UltimateAbilities() {
  const { playerState, activateUltimate } = usePlayerState();
  if (!playerState) return null;
  const ultimateSkills = allSkills.filter(s => s.tier === 'ultimate' && playerState.unlockedSkills.includes(s.id));
  
  const ultimateIcons = {
    'Stealth': <Ghost />,
    'Tech': <Box />,
    'Hacking': <Zap />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-primary flex items-center gap-2">
          Ultimate Abilities
        </CardTitle>
        <CardDescription>// High-impact, long-cooldown protocols.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {ultimateSkills.length > 0 ? ultimateSkills.map(skill => {
            const tree = skill.tree.toLowerCase() as 'stealth' | 'tech' | 'hacking';
            const cooldown = playerState.ultimateCooldowns[tree];
            const isOnCooldown = cooldown && new Date() < new Date(cooldown);

            return (
                <div key={skill.id} className="flex items-center justify-between p-3 bg-black/50 border rounded-md">
                <div className='flex items-center gap-3'>
                    <div className='text-primary'>
                    {ultimateIcons[skill.tree as keyof typeof ultimateIcons] || <Zap />}
                    </div>
                    <div>
                    <h4 className="font-bold">{skill.name}</h4>
                    <p className="text-xs text-muted-foreground">{skill.mechanicalEffect}</p>
                    </div>
                </div>
                {isOnCooldown ? (
                    <CooldownTimer 
                        cooldownEnd={cooldown} 
                        notificationTitle="Ultimate Ability Ready"
                        notificationBody={`Your "${skill.name}" ultimate is now available.`}
                    />
                ) : (
                    <Button onClick={() => activateUltimate(tree)}>Activate</Button>
                )}
                </div>
            )
        }) : (
          <p className="text-sm text-muted-foreground text-center">// No ultimate abilities unlocked. Complete a skill tree.</p>
        )}
      </CardContent>
    </Card>
  );
});

const DeployableGear = memo(function DeployableGear() {
    const { playerState } = usePlayerState();
    if (!playerState) return null;
    const gear1 = playerState.gear1 ? allPrototypes.find(p => p.id === playerState.gear1) : null;
    const gear2 = playerState.gear2 ? allPrototypes.find(p => p.id === playerState.gear2) : null;
    
    const renderGearItem = (gear: (typeof allPrototypes)[0] | null, slot: 1 | 2) => {
        if (!gear) return null;

        return (
            <div className="flex items-start justify-between gap-3 p-3 bg-black/50 border rounded-md">
                <div>
                    <h4 className="font-bold">Slot {slot}: {gear.name}</h4>
                    <p className="text-xs text-muted-foreground">{gear.mechanicalEffect}</p>
                </div>
                <span className='text-sm font-bold text-muted-foreground'>PASSIVE</span>
            </div>
        )
    }

    return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-primary flex items-center gap-2">
          Equipped Gear
        </CardTitle>
        <CardDescription>// Passive buffs from your loadout.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {gear1 || gear2 ? (
          <>
            {renderGearItem(gear1, 1)}
            {renderGearItem(gear2, 2)}
          </>
        ) : (
          <p className="text-sm text-muted-foreground text-center">// No gear equipped. Visit your inventory.</p>
        )}
      </CardContent>
    </Card>
    )
});

export default function Home() {
  const router = useRouter();
  const { openMobile } = useSidebar();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  const handleDragEnd = (event: any, info: any) => {
    if (openMobile) return;
    const swipeThreshold = 100;
    if (info.offset.x < -swipeThreshold) {
      router.push('/map');
    } else if (info.offset.x > swipeThreshold) {
      router.push('/missions');
    }
  };

  return (
    <>
      <motion.div
        className="grid grid-cols-1"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        drag={openMobile ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={handleDragEnd}
      >
        <div className='max-w-xl mx-auto w-full'>
            <motion.div className="flex flex-col" variants={itemVariants}>
            <AgentStatus />
            <FactionTicker />
            <PulseScanner />
            <UltimateAbilities />
            <DeployableGear />
            <div>
                <CriticalMissionTimer />
            </div>
            </motion.div>
        </div>
      </motion.div>
    </>
  );
}
