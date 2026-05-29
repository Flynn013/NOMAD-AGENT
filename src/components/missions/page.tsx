

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePlayerState, type MissionRange } from '@/hooks/use-player-state.tsx';
import { useMissionState, type Mission, type MissionType, type SabotageMissionOutput, type EliminationOutput, type InfiltrationMissionOutput, type AcquisitionMissionOutput, type NetworkAttackMissionOutput, type NetworkBreachMissionOutput, type NarrativeMissionOutput, type ExtractionMissionOutput, type MainframeBlackoutMissionOutput, type TransportMissionOutput, type HousecleaningMissionOutput, type ExtortionMissionOutput, type LiquidationMissionOutput, type ReconMissionOutput } from '@/hooks/use-mission-state.tsx';
import { Target, AlertTriangle, Check, BrainCircuit, Bot, Zap, ShieldAlert, Package, KeyRound, Network, Bomb, RefreshCw, Timer, FileText, Home, DollarSign, Waypoints } from 'lucide-react';
import { cn } from '@/lib/utils';
import { allSkills } from '@/lib/skills';
import { useToast } from '@/hooks/use-toast';
import { allPrototypes } from '@/lib/prototypes';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { FinalObjective } from '@/lib/routing';
import {
  generateEliminationMission,
} from '@/ai/flows/generate-elimination-mission';
import {
  generateSabotageMission,
} from '@/ai/flows/generate-sabotage-mission';
import {
  generateAcquisitionMission,
} from '@/ai/flows/generate-acquisition-mission';
import {
  generateInfiltrationMission,
} from '@/ai/flows/generate-infiltration-mission';
import {
  generateNetworkAttackMission,
} from '@/ai/flows/generate-network-attack-mission';
import {
  generateNetworkBreachMission,
} from '@/ai/flows/generate-network-breach-mission';
import {
  generateNarrativeMission
} from '@/ai/flows/generate-narrative-mission';
import {
  generateExtractionMission
} from '@/ai/flows/generate-extraction-mission';
import {
  generateMainframeBlackoutMission
} from '@/ai/flows/generate-mainframe-blackout-mission';
import {
  generateTransportMission
} from '@/ai/flows/generate-transport-mission';
import {
    generateHousecleaningMission
} from '@/ai/flows/generate-housecleaning-mission';
import {
  generateExtortionMission
} from '@/ai/flows/generate-extortion-mission';
import {
    generateLiquidationMission
} from '@/ai/flows/generate-liquidation-mission';
import {
    generateReconMission
} from '@/ai/flows/generate-recon-mission';
import { useMap } from '@/context/map-provider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion, AnimatePresence } from 'framer-motion';
import { getRouteSnappedPoint } from '@/lib/route-snap';

const MissionBoard = ({ onMissionGenerated, onLoadingChange }: { onMissionGenerated: (mission: { mission: Omit<Mission, 'finalObjective'>, type: MissionType }) => void; onLoadingChange: (loading: boolean) => void; }) => {
  const { playerState, setMissionRange } = usePlayerState();
  const [currentMissionRequest, setCurrentMissionRequest] = useState<MissionType | 'narrative' | 'critical' | 'hunt-nemesis' | null>(null);
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('standard');
  const [direction, setDirection] = useState(0);
  const { mainMission, contactMission } = useMissionState();

  const tabs = ['standard', 'advanced', 'critical'];
  if (playerState.nemesis?.isActive && playerState.nemesis.defeats >= 2) {
    tabs.push('nemesis');
  }

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    if (Math.abs(info.offset.x) > swipeThreshold) {
        const swipeDirection = info.offset.x > 0 ? -1 : 1;
        setDirection(swipeDirection);
        const currentIndex = tabs.indexOf(activeTab);
        const nextIndex = (currentIndex + swipeDirection + tabs.length) % tabs.length;
        setActiveTab(tabs[nextIndex]);
    }
  };

  const variants = {
    enter: (direction: number) => ({
        x: direction > 0 ? '100%' : '-100%',
        opacity: 0,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        x: direction < 0 ? '100%' : '-100%',
        opacity: 0,
    }),
  };

  const isNarrativeMissionAvailable = 
    playerState.isNarrativeMissionAvailable ||
    (playerState.level > 0 && playerState.level <= 12 && playerState.level % 2 === 0) ||
    (playerState.level > 12);

  const handleRequestMission = async (type: MissionType | 'narrative' | 'critical' | 'hunt-nemesis') => {
    onLoadingChange(true);
    setCurrentMissionRequest(type);

    try {
      const specialization = 'None';
      const missionInput = { playerSpecialization: specialization, handlerName: playerState.handler, faction: playerState.faction };

      let aiResult: Omit<Mission, 'finalObjective'>;
      let missionResultType: MissionType;
      
      const allMissionTypes: MissionType[] = ['elimination', 'sabotage', 'acquisition', 'infiltration', 'network-attack', 'network-breach', 'extraction', 'mainframe-blackout', 'transport', 'housecleaning', 'extortion', 'liquidation', 'recon'];

      if (type === 'narrative') {
          const narrativeInput = {
              ...missionInput,
              faction: playerState.faction,
              level: playerState.level,
              recentActions: `Level ${playerState.level}, ${playerState.credits} Crypto, ${playerState.successfulDecryptions} decryptions.`
          };
          const narrativeResult = await generateNarrativeMission(narrativeInput);
          aiResult = narrativeResult;
          missionResultType = narrativeResult.missionType;
      } else if (type === 'hunt-nemesis') {
          const nemesisName = playerState.nemesis?.name || 'your Nemesis';
          aiResult = await generateEliminationMission({ ...missionInput, handlerName: 'HUNT' as any, faction: nemesisName as any });
          missionResultType = 'hunt-nemesis';
      } else {
        missionResultType = type === 'critical' ? allMissionTypes[Math.floor(Math.random() * allMissionTypes.length)] : type as MissionType;
        
        switch (missionResultType) {
          case 'elimination':
            aiResult = await generateEliminationMission(missionInput);
            break;
          case 'sabotage':
            aiResult = await generateSabotageMission(missionInput);
            break;
          case 'acquisition':
            aiResult = await generateAcquisitionMission(missionInput);
            break;
          case 'infiltration':
            aiResult = await generateInfiltrationMission(missionInput);
            break;
          case 'network-attack':
            aiResult = await generateNetworkAttackMission(missionInput);
            break;
          case 'network-breach':
            aiResult = await generateNetworkBreachMission(missionInput);
            break;
          case 'extraction':
            aiResult = await generateExtractionMission(missionInput);
            break;
          case 'mainframe-blackout':
            aiResult = await generateMainframeBlackoutMission(missionInput);
            break;
          case 'transport':
            aiResult = await generateTransportMission(missionInput);
            break;
          case 'housecleaning':
            aiResult = await generateHousecleaningMission(missionInput);
            break;
          case 'extortion':
            aiResult = await generateExtortionMission(missionInput);
            break;
          case 'liquidation':
            aiResult = await generateLiquidationMission(missionInput);
            break;
          case 'recon':
            aiResult = await generateReconMission(missionInput);
            break;
          default:
            throw new Error(`Unknown mission type: ${type}`);
        }
      }

      onMissionGenerated({ mission: aiResult, type: missionResultType });

    } catch (error: any) {
      console.error('Failed to generate mission:', error);
      toast({
        title: 'Error Generating Mission',
        description: `${playerState.handler} is currently unavailable. Please try again later.`,
        variant: 'destructive',
      });
    } finally {
      onLoadingChange(false);
    }
  };

  if (mainMission) {
    return (
        <CardContent>
            <p className='text-muted-foreground text-center p-8'>
                // Main mission slot is occupied. Complete or abort your active contract to request a new one from your handler.
            </p>
        </CardContent>
    )
  }

  return (
    <>
      <CardHeader>
        <CardTitle className='font-headline text-primary'>Mission Board</CardTitle>
        <CardDescription>// Request a contract from ${playerState.handler}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="standard">Standard</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
                <TabsTrigger value="critical">Critical</TabsTrigger>
                {tabs.includes('nemesis') && <TabsTrigger value="nemesis" className="text-destructive">Nemesis</TabsTrigger>}
            </TabsList>
            <div className="relative overflow-hidden pt-6">
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={activeTab}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        onDragEnd={handleDragEnd}
                        className="w-full"
                    >
                        <TabsContent value="standard" forceMount={activeTab === 'standard'}>
                            <div>
                                <Label>Mission Range</Label>
                                <CardDescription className='mb-2 text-xs'>// Walkable distance to objective.</CardDescription>
                                <RadioGroup value={playerState.missionRange} onValueChange={(val) => setMissionRange(val as MissionRange)} className="grid grid-cols-3 gap-4">
                                    <div className="col-span-3">
                                        <RadioGroupItem value="rapid" id="r4" className="peer sr-only" />
                                        <Label htmlFor="r4" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Rapid Response
                                        <span className='text-xs text-muted-foreground'>(50-150m)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="short" id="r1" className="peer sr-only" />
                                        <Label htmlFor="r1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Short
                                        <span className='text-xs text-muted-foreground'>(300-600m)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="medium" id="r2" className="peer sr-only" />
                                        <Label htmlFor="r2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Medium
                                        <span className='text-xs text-muted-foreground'>(600-1.5km)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="long" id="r3" className="peer sr-only" />
                                        <Label htmlFor="r3" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Long
                                        <span className='text-xs text-muted-foreground'>(1.5-3km)</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('elimination')}>
                                    <ShieldAlert />
                                    <span>Elimination</span>
                                </Button>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('sabotage')}>
                                    <Zap />
                                    <span>Sabotage</span>
                                </Button>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('acquisition')}>
                                    <Package />
                                    <span>Acquisition</span>
                                </Button>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('infiltration')}>
                                    <BrainCircuit />
                                    <span>Infiltration</span>
                                </Button>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('network-attack')}>
                                    <Network />
                                    <span>Network Attack</span>
                                </Button>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('network-breach')}>
                                    <Bomb />
                                    <span>Network Breach</span>
                                </Button>
                                <Button variant="outline" className='h-24 flex-col gap-2' onClick={() => handleRequestMission('extraction')}>
                                    <FileText />
                                    <span>Extraction</span>
                                </Button>
                            </div>
                        </TabsContent>
                        <TabsContent value="advanced" forceMount={activeTab === 'advanced'} className="space-y-4">
                            <div>
                                <Label>Mission Range</Label>
                                <CardDescription className='mb-2 text-xs'>// Physical distance to objective.</CardDescription>
                                <RadioGroup value={playerState.missionRange} onValueChange={(val) => setMissionRange(val as MissionRange)} className="grid grid-cols-3 gap-4">
                                    <div>
                                        <RadioGroupItem value="short" id="ar1" className="peer sr-only" />
                                        <Label htmlFor="ar1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Short
                                        <span className='text-xs text-muted-foreground'>(150-400m)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="medium" id="ar2" className="peer sr-only" />
                                        <Label htmlFor="ar2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Medium
                                        <span className='text-xs text-muted-foreground'>(400-1km)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="long" id="ar3" className="peer sr-only" />
                                        <Label htmlFor="ar3" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Long
                                        <span className='text-xs text-muted-foreground'>(1-2.5km)</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                                <Button variant="outline" className='w-full h-24 flex-col gap-2' onClick={() => handleRequestMission('mainframe-blackout')}>
                                    <Zap />
                                    <span>Mainframe Blackout</span>
                                </Button>
                                <Button variant="outline" className='w-full h-24 flex-col gap-2' onClick={() => handleRequestMission('transport')}>
                                    <Package />
                                    <span>Transport</span>
                                </Button>
                                <Button variant="outline" className='w-full h-24 flex-col gap-2' onClick={() => handleRequestMission('housecleaning')}>
                                    <Home />
                                    <span>Housecleaning</span>
                                </Button>
                                <Button variant="outline" className='w-full h-24 flex-col gap-2' onClick={() => handleRequestMission('extortion')}>
                                    <DollarSign />
                                    <span>Extortion</span>
                                </Button>
                                <Button variant="outline" className='w-full h-24 flex-col gap-2' onClick={() => handleRequestMission('liquidation')}>
                                    <DollarSign />
                                    <span>Liquidation</span>
                                </Button>
                                <Button variant="outline" className='w-full h-24 flex-col gap-2' onClick={() => handleRequestMission('recon')}>
                                    <Waypoints />
                                    <span>Reconnaissance</span>
                                </Button>
                            </div>
                        </TabsContent>
                        <TabsContent value="critical" forceMount={activeTab === 'critical'} className="space-y-4">
                            <div>
                                <Label>Mission Range</Label>
                                <CardDescription className='mb-2 text-xs'>// Physical distance to objective.</CardDescription>
                                <RadioGroup value={playerState.missionRange} onValueChange={(val) => setMissionRange(val as MissionRange)} className="grid grid-cols-3 gap-4">
                                    <div>
                                        <RadioGroupItem value="short" id="cr1" className="peer sr-only" />
                                        <Label htmlFor="cr1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Short
                                        <span className='text-xs text-muted-foreground'>(150-400m)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="medium" id="cr2" className="peer sr-only" />
                                        <Label htmlFor="cr2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Medium
                                        <span className='text-xs text-muted-foreground'>(400-1km)</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="long" id="cr3" className="peer sr-only" />
                                        <Label htmlFor="cr3" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Long
                                        <span className='text-xs text-muted-foreground'>(1-2.5km)</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            {isNarrativeMissionAvailable && (
                                <Button variant="destructive" className='h-24 flex-col gap-2 w-full' onClick={() => handleRequestMission('narrative')}>
                                    <AlertTriangle />
                                    <span>Mission Critical</span>
                                </Button>
                            )}
                            {playerState.level >= 5 && (
                                <Button variant="outline" className='w-full h-20 flex-col border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive' onClick={() => handleRequestMission('critical')} disabled={playerState.missionRange === 'rapid'}>
                                    <Timer />
                                    <span>Request Critical Contract</span>
                                    <span className='text-xs text-muted-foreground'>(Time-sensitive, High Reward)</span>
                                </Button>
                            )}
                            {!isNarrativeMissionAvailable && playerState.level < 5 && (
                                <p className="text-muted-foreground text-center p-8">
                                    // No critical contracts available at your current clearance level.
                                </p>
                            )}
                        </TabsContent>
                        {tabs.includes('nemesis') && (
                        <TabsContent value="nemesis" forceMount={activeTab === 'nemesis'} className="space-y-4">
                             <div>
                                <Label>Mission Range</Label>
                                <CardDescription className='mb-2 text-xs'>// Physical distance to objective.</CardDescription>
                                <RadioGroup value={playerState.missionRange} onValueChange={(val) => setMissionRange(val as MissionRange)} className="grid grid-cols-3 gap-4">
                                    <div className="col-span-3">
                                        <RadioGroupItem value="medium" id="nr2" className="peer sr-only" />
                                        <Label htmlFor="nr2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Medium
                                        <span className='text-xs text-muted-foreground'>(600-1.5km)</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                             <Button variant="destructive" className='h-24 flex-col gap-2 w-full' onClick={() => handleRequestMission('hunt-nemesis')}>
                                <Target />
                                <span>Hunt Nemesis: {playerState.nemesis?.name}</span>
                            </Button>
                        </TabsContent>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </Tabs>
      </CardContent>
    </>
  );
}

const ActiveMissionDisplay = ({ mission, missionType, missionSlot }: { mission: Mission; missionType: MissionType; missionSlot: 'main' | 'contact' }) => {
    const { playerState, changeAllegiance } = usePlayerState();
    const { clearMissionState, isInterceptMission } = useMissionState();
    const { toast } = useToast();

    const abortMission = useCallback(() => {
        if (missionSlot === 'contact') {
            clearMissionState('contact');
            toast({
                title: 'Contact Mission Aborted',
                description: 'The contract has been cancelled.',
            });
            return;
        }

        const penalty = (missionSlot === 'main' && playerState.mod === 'mod_stealth_2') ? 0 : -5;
        if (penalty !== 0) {
            changeAllegiance(penalty);
            toast({
                title: 'Mission Aborted',
                description: `Your reliability has been noted. Allegiance has shifted. (${penalty})`,
                variant: 'destructive',
            });
        } else {
            toast({
                title: 'Mission Aborted',
                description: 'Vanish Protocol active. No allegiance penalty.',
            });
        }
        clearMissionState(missionSlot);
    }, [playerState.mod, changeAllegiance, toast, clearMissionState, missionSlot]);

    const renderObjectiveProgress = () => {
        if (!mission || !('finalObjective' in mission)) return null;

        const finalObjectiveText = mission.finalObjective?.hint || "Final Objective";

        return (
            <div className="mt-4 p-4 border rounded-lg bg-black/50 text-center">
                 {isInterceptMission && (
                    <div className="text-destructive mb-2 font-bold animate-pulse">// INTERCEPT MISSION //</div>
                )}
                <h3 className="font-bold text-primary mb-2">Objective</h3>
                <p className="text-sm text-muted-foreground">{finalObjectiveText}</p>
                <p className='text-xs text-muted-foreground mt-2'>
                    Proceed to the objective on your map. Interaction will trigger automatically when in range.
                </p>
            </div>
        )
    }

    const renderMissionContent = () => {
        const missionData = mission as any;
        const typeDisplay = (missionType).replace('-', ' ').toUpperCase();

        return (
            <div className="space-y-4">
                <div>
                    <CardDescription className="font-bold text-primary">// ACTIVE {missionSlot.toUpperCase()} CONTRACT</CardDescription>
                    <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        {typeDisplay}
                    </h3>
                </div>
                <div>
                    <CardDescription>// ${playerState.handler} BRIEFING</CardDescription>
                    <p className="text-sm">{missionData.missionBriefingPart1 ? `${missionData.missionBriefingPart1} ${missionData.missionBriefingPart2}` : missionData.missionBriefing}</p>
                </div>
                {renderObjectiveProgress()}
            </div>
        );
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <div className='flex justify-between items-center'>
                    <CardTitle className="font-headline text-primary flex items-center gap-2">
                        <Bot /> {playerState.handler} Mission Terminal
                    </CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                {renderMissionContent()}
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 border-t pt-4">
                <Button variant="destructive" className="w-full" onClick={abortMission}>
                    <AlertTriangle className="mr-2" /> Abort Mission
                </Button>
            </CardFooter>
        </Card>
    );
}

export default function MissionsPage() {
    const {
        mainMission,
        mainMissionType,
        mainMissionComplete,
        contactMission,
        contactMissionType,
        contactMissionComplete,
        acceptMission,
    } = useMissionState();

    const [isLoading, setIsLoading] = useState(false);
    const [unacceptedMission, setUnacceptedMission] = useState<{ mission: Omit<Mission, 'finalObjective'>, type: MissionType } | null>(null);

    const { playerState } = usePlayerState();
    const { getDirectionalBearing } = useMap();
    const { toast } = useToast();

    const handleAcceptMission = useCallback(async () => {
        if (!unacceptedMission) return;
        
        setIsLoading(true);
        try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
            });
            
            const startLoc = { lat: position.coords.latitude, lon: position.coords.longitude };
            const rangeConfig = {
                rapid: { min: 50, max: 150 },
                short: { min: 300, max: 600 },
                medium: { min: 600, max: 1500 },
                long: { min: 1500, max: 3000 },
            };
            const currentRange = rangeConfig[playerState.missionRange] || rangeConfig.medium;
            
            const distance = currentRange.min + Math.random() * (currentRange.max - currentRange.min);
            const bearing = getDirectionalBearing() || Math.random() * 360;

            const snappedPoint = await getRouteSnappedPoint(startLoc.lat, startLoc.lon, bearing, distance);

            if (!snappedPoint) {
                throw new Error("Could not calculate a valid mission route. The area may be inaccessible.");
            }

            const finalObjective: FinalObjective = {
                hint: (unacceptedMission.mission as any).finalObjective?.hint || 'Target location acquired.',
                latitude: snappedPoint.latitude,
                longitude: snappedPoint.longitude,
            };
            
            const fullMission: Mission = { ...unacceptedMission.mission, finalObjective };
            const isNarrative = (unacceptedMission.mission as any).isNarrative || unacceptedMission.type.startsWith('narrative');
            const isCritical = unacceptedMission.type === 'critical' || unacceptedMission.mission.isCritical;

            acceptMission(fullMission, unacceptedMission.type, false, isNarrative, isCritical, null, 'main');
            setUnacceptedMission(null);

        } catch (error: any) {
            toast({ title: 'Error Accepting Mission', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }, [unacceptedMission, playerState.missionRange, getDirectionalBearing, acceptMission, toast]);
    
    if (isLoading) {
        return (
            <Card className="w-full max-w-xl mx-auto">
                <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground animate-pulse">{`// Accessing ${playerState.handler}... Stand by...`}</p>
                </CardContent>
            </Card>
        );
    }

    if (unacceptedMission) {
        const missionData = unacceptedMission.mission as any;
        const type = (missionData.missionType || unacceptedMission.type).replace('-', ' ').toUpperCase();
        return (
            <Card className="w-full max-w-xl mx-auto">
                <CardContent className="p-6 space-y-4">
                    <div>
                        <CardDescription className="font-bold text-primary">// INCOMING CONTRACT</CardDescription>
                        <h3 className="text-2xl font-bold text-foreground">{type}</h3>
                    </div>
                    <div>
                        <CardDescription>// ${playerState.handler} BRIEFING</CardDescription>
                        <p className="text-sm">{missionData.missionBriefing}</p>
                        {missionData.missionBriefingPart1 && (<p className="text-sm mt-2">{missionData.missionBriefingPart1} {missionData.missionBriefingPart2}</p>)}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <Button className="w-full" onClick={handleAcceptMission}>Accept Mission</Button>
                        <Button variant="ghost" className="w-full" onClick={() => setUnacceptedMission(null)}>Decline</Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const hasActiveMission = (mainMission && !mainMissionComplete) || (contactMission && !contactMissionComplete);

    return (
        <Tabs defaultValue="active-contracts" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="active-contracts">Active Contracts</TabsTrigger>
                <TabsTrigger value="mission-board">Mission Board</TabsTrigger>
            </TabsList>
            <TabsContent value="active-contracts">
                <div className="space-y-6 pt-4">
                    {mainMission && mainMissionType && !mainMissionComplete && (
                        <ActiveMissionDisplay mission={mainMission} missionType={mainMissionType} missionSlot="main" />
                    )}
                    {contactMission && contactMissionType && !contactMissionComplete && (
                         <ActiveMissionDisplay mission={contactMission} missionType={contactMissionType} missionSlot="contact" />
                    )}
                    {!hasActiveMission && (
                        <Card>
                            <CardContent className="p-6 text-center text-muted-foreground">
                                // No active contracts.
                            </CardContent>
                        </Card>
                    )}
                </div>
            </TabsContent>
            <TabsContent value="mission-board">
                 <Card className="w-full mt-4">
                    <MissionBoard onMissionGenerated={setUnacceptedMission} onLoadingChange={setIsLoading} />
                </Card>
            </TabsContent>
        </Tabs>
    );
}

```