
'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import dynamic from 'next/dynamic';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePlayerState, type PlayerWeapon } from '@/hooks/use-player-state';
import { CreditCard, Home, MapPin, X, AlertTriangle, Network, Package, Gem, ShieldCheck, ShieldAlert, ArrowRight, Activity, Server, Waypoints, Dices, BrainCircuit, Ghost, Laptop, Radio, BellRing, Bomb, Zap, FlaskConical, FileText, Folder, HardDrive, CircleDotDashed, Shield, Box, User, Code, HardHat, HelpCircle, Cpu, Recycle, Settings2, Construction, Wrench } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { allPrototypes, type Prototype, weaponBuffs, type WeaponBuff, silencerBuffs, type SilencerUpgrade } from '@/lib/prototypes';
import { DecryptionPlatform } from '@/components/decryption-platform';
import { useMap } from '@/context/map-provider';
import type { MapNode } from '@/context/map-provider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { allSkills } from '@/lib/skills';
import { useRouter } from 'next/navigation';
import type { ActiveMinigame } from '@/hooks/use-player-state';
import { Label } from '@/components/ui/label';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMissionState } from '@/hooks/use-mission-state';
import { generateContactMission } from '@/ai/flows/generate-contact-mission';
import { ContactMissionMinigame } from '@/components/contact-mission-minigame';
import { motion, AnimatePresence } from 'framer-motion';
import { allGadgets, type Gadget } from '@/lib/gadgets';
import { CyberLab } from '@/components/CyberLab';
import { WeaponCaseOpener } from '@/components/weapon-case';
import { Input } from '@/components/ui/input';
import { useSidebar } from '@/components/ui/sidebar';

const DroneDeployment = memo(({ enabled }: { enabled: boolean }) => {
    const { playerState, useReconDrone, collectNodeRewards } = usePlayerState();
    const { nodes, handleInteractionComplete } = useMap();
    const { toast } = useToast();

    const isQuantumEntanglerEquipped = playerState.gear1 === 'ghost_gear_2' || playerState.gear2 === 'ghost_gear_2';
    const droneRange = playerState.gear1 === 'tech_gear_3' || playerState.gear2 === 'tech_gear_3' ? 400 : 250;
    const canTargetStashes = playerState.mod === 'mod_tech_3';


    const droneTargetableNodes = nodes.filter(node =>
        node.description && // Ensure node has a description
        (['Resource Drop', 'Intel Point', 'Hidden Stash'].includes(node.type)) &&
        (isQuantumEntanglerEquipped || node.distance <= droneRange) &&
        !node.isVisited
    );


    const handleDeploy = (node: MapNode) => {
        if (playerState.reconDrones > 0) {
            
            const juryRiggingActive = playerState.faction === 'The Runners' && playerState.allegiance > 50;
            const droneDominanceActive = playerState.mod === 'mod_tech_3';
            let doesNotConsumeDrone = (juryRiggingActive && Math.random() < 0.15) || (droneDominanceActive && Math.random() < 0.10);

            if (!doesNotConsumeDrone) {
              useReconDrone();
            }
            
            collectNodeRewards(node.type, true); // Centralize reward logic

            toast({
                title: 'Drone Deployed: Objective Complete',
                description: `Drone successfully completed objective: ${node.type}. Rewards have been credited.`,
            });
            
            if (doesNotConsumeDrone) {
              toast({ title: droneDominanceActive ? 'Drone Dominance!' : 'Jury-Rigging!', description: 'Your drone was not consumed on this deployment.' });
            }

            handleInteractionComplete(node.id, true); // Mark as completed
        } else {
            toast({
                title: 'No Drones Available',
                description: 'Purchase recon drones from the Black Market.',
                variant: 'destructive',
            });
        }
    };

    if (!enabled) {
        return (
            <div className='text-center p-8 bg-black/50 border rounded-md'>
                <h3 className='text-muted-foreground font-headline text-xl'>CONNECTION REQUIRED</h3>
                <p className='text-muted-foreground'>// You must be inside a Safe House to use the drone bay.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-black/50 border rounded-md">
                <span className="font-bold">Recon Drones Available:</span>
                <span className="font-mono text-xl text-primary">{playerState.reconDrones}</span>
            </div>
            
            <div className="space-y-2">
                {droneTargetableNodes.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center p-4">
                        // No valid targets within {isQuantumEntanglerEquipped ? 'infinite' : droneRange + 'm'} drone range.
                    </p>
                ) : (
                    droneTargetableNodes.map(node => (
                        <div key={node.id} className="flex items-center justify-between p-3 bg-card/50 rounded-md border">
                            <div>
                                <p className="font-bold text-sm text-primary">{node.type}</p>
                                <p className="text-xs text-muted-foreground">{node.description}</p>
                                <p className="text-xs font-mono">Dist: {Math.round(node.distance)}m</p>
                            </div>
                            <Button size="sm" onClick={() => handleDeploy(node)} disabled={playerState.reconDrones <= 0}>
                                <Radio className="mr-2" /> Deploy
                            </Button>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
});
DroneDeployment.displayName = 'DroneDeployment';

const TrainingProgramButton = ({ program, title, icon, onStart, disabled }: { program: ActiveMinigame | null, title: string, icon: React.ReactNode, onStart: (program: ActiveMinigame | null) => void, disabled: boolean }) => {
    return (
        <Button
            variant="outline"
            className='h-24 flex flex-col items-center justify-center text-center gap-1'
            onClick={() => onStart(program)}
            disabled={disabled}
        >
            {icon}
            <span className='text-xs'>{title}</span>
        </Button>
    );
};


const SimulatorContent = memo(({ enabled }: { enabled: boolean }) => {
    const router = useRouter();
    
    const handleStartProgram = (program: ActiveMinigame | null) => {
        if (!enabled || !program) return;
        router.push(`/terminal?training=${program}`);
    }
    
    if (!enabled) {
      return (
        <div className='text-center p-8 bg-black/50 border rounded-md'>
          <h3 className='text-muted-foreground font-headline text-xl'>CONNECTION REQUIRED</h3>
          <p className='text-muted-foreground'>// You must be inside a Safe House to access training programs.</p>
        </div>
      );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-primary flex items-center gap-2">
                    <Activity /> Training Programs
                </CardTitle>
                <CardDescription>
                // Practice mission minigames.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <h4 className='font-bold text-accent mb-2'>// Mission Sims</h4>
                <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                    <TrainingProgramButton
                        program="stealth"
                        title="Field Protocol"
                        icon={<Ghost className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="tech"
                        title="Resource Mgmt"
                        icon={<Laptop className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="hacking"
                        title="Cipher Logic"
                        icon={<BrainCircuit className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="sabotage"
                        title="Sabotage Sim"
                        icon={<Zap className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="network-attack"
                        title="Network Atk Sim"
                        icon={<Network className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="network-breach"
                        title="Network Breach Sim"
                        icon={<Bomb className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="counter-hack"
                        title="Counter Hack Sim"
                        icon={<ShieldAlert className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="infiltration"
                        title="Infiltration Sim"
                        icon={<BrainCircuit className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                     <TrainingProgramButton
                        program="extraction"
                        title="Extraction Sim"
                        icon={<FileText className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                     <TrainingProgramButton
                        program="recon"
                        title="Signal Scan Sim"
                        icon={<Waypoints className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                </div>
                <h4 className='font-bold text-accent mt-6 mb-2'>// Utility Sims</h4>
                <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
                    <TrainingProgramButton
                        program="resource-drop"
                        title="Resource Cache"
                        icon={<Package className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="intel-point"
                        title="Intel Fragment"
                        icon={<FileText className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                    <TrainingProgramButton
                        program="hidden-stash"
                        title="Secure Locker"
                        icon={<Folder className='w-8 h-8 text-primary' />}
                        onStart={handleStartProgram}
                        disabled={!enabled}
                    />
                </div>
            </CardContent>
        </Card>
    )
});
SimulatorContent.displayName = 'SimulatorContent';

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // in metres
};

const ManagementContent = memo(() => {
    const { playerState, addSafeHouse, removeSafeHouse } = usePlayerState();
    const { toast } = useToast();
    const [error, setError] = useState<string | null>(null);

    const handleEstablish = () => {
        setError(null);
        if (!navigator.geolocation) {
          setError("Geolocation is not supported by your browser.");
          toast({
            variant: "destructive",
            title: "Geolocation Not Supported",
            description: "Your browser does not support this feature.",
          });
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const cost = playerState.safeHouses.length === 0 ? 0 : 5000;
            if (playerState.credits < cost) {
               toast({
                variant: "destructive",
                title: "Insufficient Crypto",
                description: `You need ${cost} Crypto to establish a new safe house.`,
               });
               return;
            }
            if (playerState.safeHouses.length >= 3) {
                toast({
                  variant: "destructive",
                  title: "Safe House Limit Reached",
                  description: "You cannot establish more than 3 safe houses. Dissolve one first.",
                });
                return;
            }
            
            addSafeHouse(latitude, longitude);
            toast({
            title: "Safe House Established",
            description: `A new safe zone with a 45m radius has been secured.`,
            });
          },
          (err) => {
            setError(err.message);
            toast({
              variant: "destructive",
              title: "Could Not Get Location",
              description: "Please ensure location services are enabled.",
            });
          }
        );
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className='md:col-span-1'>
            <CardHeader>
                <CardTitle className="font-headline text-primary">
                Establish a New Safe House
                </CardTitle>
                <CardDescription>
                // Secure your current location as a private, immune tactical hub with a 45m radius.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="p-4 bg-black/50 rounded-md border border-input text-center">
                    <p className="text-muted-foreground mb-4">
                        The first Safe House is free. Subsequent establishments cost 5,000 Crypto. Maximum of 3 Safe Houses.
                    </p>
                    <Button onClick={handleEstablish} disabled={playerState.safeHouses.length >= 3} className="w-full">
                        Establish at Current Location
                    </Button>
                    {error && <p className="text-destructive text-sm mt-2">{error}</p>}
                </div>
            </CardContent>
          </Card>

          <Card className='md:col-span-2'>
            <CardHeader>
                <CardTitle className="font-headline text-primary">
                Your Safe Houses ({playerState.safeHouses.length}/3)
                </CardTitle>
                <CardDescription>
                // Manage your network of secure locations.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {playerState.safeHouses.length === 0 ? (
                        <p className='text-muted-foreground'>// No safe houses established.</p>
                ) : (
                    playerState.safeHouses.map((sh, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-md bg-card/50">
                            <div>
                            <h4 className="font-bold text-primary flex items-center gap-2"><Home />Safe House #{index + 1}</h4>
                            <p className="text-sm text-muted-foreground font-mono">
                                LAT: {sh.latitude.toFixed(5)}, LON: {sh.longitude.toFixed(5)}
                            </p>
                            </div>
                            
                                <AlertDialog>
                                <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon">
                                    <X className="h-4 w-4" />
                                </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Dissolve Safe House #{index + 1}?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                    This action is permanent and cannot be undone. You will lose immunity in this zone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => removeSafeHouse(index)}>
                                    <AlertTriangle className='mr-2' />
                                    Dissolve
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    ))
                )}
            </CardContent>
          </Card>
        </div>
    )
});
ManagementContent.displayName = 'ManagementContent';

const QuantumComputer = memo(({ enabled }: { enabled: boolean }) => {
    const { playerState, useQuantumCharge } = usePlayerState();
    const { mainMission, mainMissionType, contactMission, contactMissionType } = useMissionState();
    const { toast } = useToast();
    const router = useRouter();
    const [cooldownTimeLeft, setCooldownTimeLeft] = useState('');
    
    // Terminal State
    const [terminalHistory, setTerminalHistory] = useState<{text: string, type: 'system' | 'input' | 'output' | 'error' | 'success'}[]>([
        { text: 'QUANTUM OS v9.2.1 initialized.', type: 'system' },
        { text: 'Establishing secure handshake... DONE.', type: 'system' },
        { text: 'Type "help" for a list of available commands.', type: 'system' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const bottomRef = useRef<HTMLDivElement>(null);

    const hackableMissionTypes = ['infiltration', 'network-attack', 'network-breach', 'extraction'];

    const getCompletableMission = (): {missionType: string, missionSlot: 'main' | 'contact'} | null => {
        if (mainMission && hackableMissionTypes.includes(mainMissionType || '')) {
            return { missionType: mainMissionType!, missionSlot: 'main' };
        }
        if (contactMission && hackableMissionTypes.includes(contactMissionType || '')) {
            return { missionType: contactMissionType!, missionSlot: 'contact' };
        }
        return null;
    }
    
    const completableMission = getCompletableMission();
    const canCompleteActiveMission = enabled && !!completableMission;

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [terminalHistory]);

    useEffect(() => {
      const interval = setInterval(() => {
        if (playerState.quantumComputerCooldown) {
          const now = new Date().getTime();
          const cooldownEnd = new Date(playerState.quantumComputerCooldown).getTime();
          const diff = cooldownEnd - now;
          if (diff > 0) {
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            setCooldownTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
          } else {
            setCooldownTimeLeft('');
          }
        }
      }, 1000);
      return () => clearInterval(interval);
    }, [playerState.quantumComputerCooldown]);

    const printToTerminal = (text: string, type: 'system' | 'input' | 'output' | 'error' | 'success' = 'output') => {
        setTerminalHistory(prev => [...prev, { text, type }]);
    };

    const handleCommand = (e: React.FormEvent) => {
        e.preventDefault();
        const cmd = inputValue.trim().toLowerCase();
        if (!cmd) return;
        
        printToTerminal(`> ${cmd}`, 'input');
        setInputValue('');

        if (playerState.quantumComputerCharges <= 0 && cmd !== 'status' && cmd !== 'help' && cmd !== 'clear') {
            printToTerminal(`ERR: System overheating. Cooldown active.`, 'error');
            return;
        }

        switch (cmd) {
            case 'help':
                printToTerminal('Available commands:');
                printToTerminal('  status      - Display system diagnostics');
                printToTerminal('  scan        - Scan for remote network vulnerabilities');
                printToTerminal('  launch <t>  - Launch module (infiltration, network-attack, network-breach, extraction)');
                if (canCompleteActiveMission) {
                    printToTerminal('  override    - Remotely execute active objective');
                }
                printToTerminal('  clear       - Clear terminal window');
                break;
            case 'clear':
                setTerminalHistory([]);
                break;
            case 'status':
                printToTerminal(`Remote Access Charges: ${playerState.quantumComputerCharges}/4`, playerState.quantumComputerCharges > 0 ? 'success' : 'error');
                if (playerState.quantumComputerCharges <= 0) {
                    printToTerminal(`Cooldown remaining: ${cooldownTimeLeft}`, 'error');
                }
                break;
            case 'scan':
                printToTerminal('Scanning local network... 0 vulnerabilities found.');
                printToTerminal('Scanning wide area... several secure networks located.');
                printToTerminal('Use "launch <type>" to initiate dedicated intrusion protocols.', 'system');
                break;
            case 'override':
                if (canCompleteActiveMission && completableMission) {
                    printToTerminal('Initiating remote objective override...', 'system');
                    setTimeout(() => {
                        useQuantumCharge();
                        router.push(`/terminal?nodeId=${completableMission.missionType}-${Date.now()}&nodeType=Mission Point&missionSlot=${completableMission.missionSlot}&missionType=${completableMission.missionType}&quantum=true`);
                    }, 800);
                } else {
                    printToTerminal('ERR: No active compatible objective detected in the field.', 'error');
                }
                break;
            case 'launch infiltration':
            case 'launch network-attack':
            case 'launch network-breach':
            case 'launch extraction':
                const type = cmd.split(' ')[1] as any;
                printToTerminal(`Loading ${type} module...`, 'system');
                setTimeout(() => {
                    useQuantumCharge();
                    router.push(`/terminal?missionType=${type}&quantum=true`);
                }, 800);
                break;
            default:
                if (cmd.startsWith('launch')) {
                    printToTerminal(`ERR: Invalid launch parameter. Available modules: infiltration, network-attack, network-breach, extraction`, 'error');
                } else {
                    printToTerminal(`ERR: Command not found: ${cmd}`, 'error');
                }
        }
    };
  
    if (!enabled) {
      return (
        <div className='text-center p-8 bg-black/50 border rounded-md'>
          <h3 className='text-muted-foreground font-headline text-xl'>CONNECTION REQUIRED</h3>
          <p className='text-muted-foreground'>// You must be inside a Safe House to use the Quantum Computer.</p>
        </div>
      );
    }
  
    return (
      <Card className="border-primary/50 overflow-hidden shadow-[0_0_15px_rgba(34,197,94,0.1)]">
        <CardHeader className="bg-black border-b border-primary/20 pb-4">
          <CardTitle className="font-headline text-primary flex items-center justify-between">
            <span className="flex items-center gap-2"><Cpu /> Quantum OS v9.2</span>
            <span className={cn("text-sm font-mono", playerState.quantumComputerCharges > 0 ? "text-primary" : "text-destructive animate-pulse")}>
                PWR: {playerState.quantumComputerCharges}/4
            </span>
          </CardTitle>
          <CardDescription className="text-primary/70">
            // Command-line interface for remote tactical intrusion.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 bg-[#0a0a0a] min-h-[300px] flex flex-col font-mono text-sm relative">
            <div className="flex-1 overflow-y-auto p-4 space-y-1 h-[300px]" onClick={() => document.getElementById('quantum-terminal-input')?.focus()}>
                {terminalHistory.map((line, i) => (
                    <div key={i} className={cn(
                        "break-all",
                        line.type === 'system' ? 'text-blue-400' :
                        line.type === 'input' ? 'text-white' :
                        line.type === 'error' ? 'text-red-500' :
                        line.type === 'success' ? 'text-green-500' :
                        'text-primary'
                    )}>
                        {line.text}
                    </div>
                ))}
                <div ref={bottomRef} className="h-1 pb-4" />
            </div>

            <div className="border-t border-primary/20 bg-black p-2 flex items-center shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
                <span className="text-primary pr-2">{'>'}</span>
                <form onSubmit={handleCommand} className="flex-1">
                    <input
                        id="quantum-terminal-input"
                        autoComplete="off"
                        autoCorrect="off"
                        className="w-full bg-transparent outline-none text-primary placeholder-primary/30"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={playerState.quantumComputerCharges > 0 ? "Enter command..." : "SYSTEM OVERHEATING..."}
                        disabled={cooldownTimeLeft !== ''}
                    />
                </form>
            </div>
            
            {cooldownTimeLeft && (
                <div className="absolute top-4 right-4 bg-black/80 border border-destructive text-destructive px-3 py-1 text-xs animate-pulse font-bold pointer-events-none">
                    OVERHEATING - {cooldownTimeLeft}
                </div>
            )}
        </CardContent>
      </Card>
    )
});
QuantumComputer.displayName = 'QuantumComputer';

const TransferRedemption = () => {
    const { redeemTransferCode } = usePlayerState();
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRedeem = () => {
        if (!code.trim()) return;
        setIsLoading(true);
        redeemTransferCode(code.trim());
        // Clear the code input after attempting to redeem
        setCode('');
        setIsLoading(false);
    }

    return (
        <Card className="max-w-xl mx-auto">
            <CardHeader>
                <CardTitle className="font-headline text-primary">Incoming Transfer</CardTitle>
                <CardDescription>// Redeem a one-time transfer code for crypto or decrypted intel.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <Input
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Paste transfer string or decrypted key..."
                        disabled={isLoading}
                    />
                    <Button onClick={handleRedeem} disabled={isLoading || !code.trim()} className="w-full">
                        {isLoading ? 'Processing...' : 'Redeem Transfer'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

const TerminalsContent = memo(({ enabled }: { enabled: boolean }) => {
    const { playerState } = usePlayerState();
    const router = useRouter();
    const socialCooldown = playerState.socialEngineeringCooldown;
    const isSocialOnCooldown = socialCooldown && new Date() < new Date(socialCooldown);

    const handleStartSocialEngineering = () => {
        if (!isSocialOnCooldown) {
            router.push('/terminal?training=social-engineering');
        }
    };
    
    return (
      <Tabs defaultValue="decrypt" className="w-full flex flex-col h-full">
        <TabsList className="grid w-full grid-cols-4 shrink-0">
            <TabsTrigger value="decrypt">Decrypt</TabsTrigger>
            <TabsTrigger value="drones">Drones</TabsTrigger>
            <TabsTrigger value="computer">Computer</TabsTrigger>
            <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
        </TabsList>
        <TabsContent value="decrypt" className="mt-4 flex-1">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="font-headline text-primary flex items-center gap-2">
                        <Laptop /> Decryption Platform
                    </CardTitle>
                    <CardDescription>
                    // Decrypt mission-critical intel or secured packages.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <DecryptionPlatform />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="drones" className="mt-4 flex-1">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="font-headline text-primary flex items-center gap-2">
                        <Radio /> Drone Deployment
                    </CardTitle>
                    <CardDescription>
                    // Remotely complete emergent missions and collect resources within {usePlayerState().playerState.gear1 === 'tech_gear_3' || usePlayerState().playerState.gear2 === 'tech_gear_3' ? '400' : '250'}m.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <DroneDeployment enabled={enabled} />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="computer" className="mt-4 space-y-6 flex-1">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary flex items-center gap-2">
                        <Network /> Social Engineering
                    </CardTitle>
                    <CardDescription>
                    // Infiltrate corporate networks for high-tier rewards by manipulating employees.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="w-full" onClick={handleStartSocialEngineering} disabled={!enabled || isSocialOnCooldown}>
                        {isSocialOnCooldown ? 'On Cooldown' : 'Launch Social Engineering Sim'}
                    </Button>
                     {!enabled && <p className="text-xs text-center mt-2 text-muted-foreground">// Must be inside a Safe House to use this terminal.</p>}
                </CardContent>
            </Card>
            <QuantumComputer enabled={enabled} />
        </TabsContent>
        <TabsContent value="deliveries" className="mt-4 space-y-6 flex-1">
            <WeaponCaseOpener />
            <TransferRedemption />
        </TabsContent>
      </Tabs>
    );
});
TerminalsContent.displayName = 'TerminalsContent';

const SilencerUpgradeSection = memo(() => {
    const { playerState, upgradeWeapon } = usePlayerState();
    const { toast } = useToast();

    const currentTier = playerState.weapon?.id === 'silencer' ? playerState.weapon.tier : 0;
    const nextUpgrade = silencerBuffs.find(u => u.tier === currentTier + 1);

    const handleUpgrade = () => {
        if (nextUpgrade && playerState.credits >= nextUpgrade.cryptoCost && playerState.blueprintFragments >= nextUpgrade.fragmentCost) {
            upgradeWeapon(nextUpgrade.tier, nextUpgrade.cryptoCost, nextUpgrade.fragmentCost);
        } else {
            toast({ title: "Upgrade Failed", description: "Insufficient resources.", variant: "destructive" });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-primary flex items-center gap-2"><Settings2 />"The Silencer" Upgrades</CardTitle>
                <CardDescription>// Enhance your standard issue sidearm.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-4 bg-black/50 border rounded-md">
                    <h4 className="font-bold">Current Tier: {currentTier}</h4>
                    <ul className="list-disc pl-5 mt-2 text-sm text-muted-foreground">
                        {silencerBuffs.filter(b => b.tier <= currentTier && b.tier > 1).map(buff => (
                            <li key={buff.tier}>{buff.description.split('. ')[0]}</li>
                        ))}
                        {currentTier === 0 && <li>No active buffs.</li>}
                    </ul>
                </div>

                {nextUpgrade ? (
                     <div className="p-4 bg-card/80 border rounded-md">
                        <h4 className="font-bold text-accent">Next Upgrade: Tier {nextUpgrade.tier}</h4>
                        <p className="text-sm text-muted-foreground mt-1 italic">"{nextUpgrade.description}"</p>
                        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                             <div className="font-mono text-lg text-primary flex flex-col sm:flex-row gap-x-4">
                                <span>{nextUpgrade.cryptoCost.toLocaleString()} Crypto</span>
                                <span>{nextUpgrade.fragmentCost} Fragments</span>
                            </div>
                            <Button onClick={handleUpgrade} className="w-full sm:w-auto" disabled={playerState.credits < nextUpgrade.cryptoCost || playerState.blueprintFragments < nextUpgrade.fragmentCost}>
                                Upgrade
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="text-center text-primary font-bold p-4 bg-black/50 border rounded-md">
                        // "The Silencer" has reached its maximum potential.
                    </p>
                )}
            </CardContent>
        </Card>
    );
});
SilencerUpgradeSection.displayName = 'SilencerUpgradeSection';

const RNDContent = memo(() => {
  const { playerState, recycleItem, startCrafting, claimCraftedItem } = usePlayerState();
  const { toast } = useToast();

  // Recycler State
  const [itemToRecycle, setItemToRecycle] = useState<PlayerWeapon | { id: string } | null>(null);
  const [itemTypeToRecycle, setItemTypeToRecycle] = useState<'weapon' | 'mod' | null>(null);

  // Fabricator State
  const [baseWeapon, setBaseWeapon] = useState<string | null>(null);
  const [selectedBuffs, setSelectedBuffs] = useState<WeaponBuff[]>([]);

  // Calculate costs for Fabricator
  const craftingCosts = useMemo(() => {
    if (!baseWeapon) return { crypto: 0, scrap: 0, motherboards: 0 };
    let crypto = 10000;
    let scrap = 50;
    let motherboards = 1;
    selectedBuffs.forEach(buff => {
      crypto += 5000;
      scrap += 25;
      if (['timer', 'bypass'].includes(buff)) motherboards += 1;
    });
     // Cranial Augment: Workshop Overdrive
    if (playerState.equippedAugments.Cranial === 'aug_cranial_tech') {
        crypto = Math.round(crypto * 0.75);
        scrap = Math.round(scrap * 0.75);
        motherboards = Math.max(1, Math.round(motherboards * 0.75));
    }
    return { crypto, scrap, motherboards };
  }, [baseWeapon, selectedBuffs, playerState.equippedAugments.Cranial]);

  const canAffordCrafting = playerState.credits >= craftingCosts.crypto && playerState.scrap >= craftingCosts.scrap && playerState.motherboards >= craftingCosts.motherboards;

  const handleRecycle = () => {
    if (itemToRecycle) {
      recycleItem(itemToRecycle);
      setItemToRecycle(null);
      setItemTypeToRecycle(null);
    }
  };

  const handleStartCrafting = () => {
    if (baseWeapon && canAffordCrafting) {
      startCrafting(baseWeapon, selectedBuffs, craftingCosts);
    }
  };
  
  const handleClaimCrafting = () => {
    claimCraftedItem();
  };
  
  const [craftingTimeLeft, setCraftingTimeLeft] = useState<string>('');
  
  useEffect(() => {
    if (!playerState.craftingProject) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const completion = new Date(playerState.craftingProject!.completionTime).getTime();
      const diff = completion - now;

      if (diff <= 0) {
        setCraftingTimeLeft('Ready to Claim');
        clearInterval(interval);
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setCraftingTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [playerState.craftingProject]);


  const weaponChassisOptions = allPrototypes.filter(p => p.baseWeapon);
  const learnedBuffDetails = playerState.learnedBuffs.map(b => ({ id: b, ...weaponBuffs[b] }));
  const maxBuffs = playerState.equippedAugments.Cranial === 'aug_cranial_tech' ? 3 : 2;

  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className='font-headline text-primary'>Resources</CardTitle>
                <CardDescription>// Your inventory of crafting and upgrade materials.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className='flex flex-col items-center justify-center p-4 bg-black/50 border rounded-md'>
                    <Wrench className='w-8 h-8 mb-2 text-primary' />
                    <span className='font-bold'>Scrap</span>
                    <span className='font-mono text-xl'>{playerState.scrap}</span>
                </div>
                <div className='flex flex-col items-center justify-center p-4 bg-black/50 border rounded-md'>
                    <Cpu className='w-8 h-8 mb-2 text-primary' />
                    <span className='font-bold'>Components</span>
                    <span className='font-mono text-xl'>{playerState.electronicComponents}</span>
                </div>
                <div className='flex flex-col items-center justify-center p-4 bg-black/50 border rounded-md'>
                    <Server className='w-8 h-8 mb-2 text-primary' />
                    <span className='font-bold'>Motherboards</span>
                    <span className='font-mono text-xl'>{playerState.motherboards}</span>
                </div>
                <div className='flex flex-col items-center justify-center p-4 bg-black/50 border rounded-md'>
                    <Package className='w-8 h-8 mb-2 text-primary' />
                    <span className='font-bold'>Fragments</span>
                    <span className='font-mono text-xl'>{playerState.blueprintFragments}</span>
                </div>
            </CardContent>
        </Card>
      <SilencerUpgradeSection />
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-primary flex items-center gap-2"><Recycle />Recycler</CardTitle>
          <CardDescription>// Salvage components and learn schematics from your gear.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Select Weapon from Stash</Label>
              <Select onValueChange={(val) => { setItemToRecycle(JSON.parse(val)); setItemTypeToRecycle('weapon'); }}>
                <SelectTrigger><SelectValue placeholder="Select a weapon..." /></SelectTrigger>
                <SelectContent>
                  {playerState.weaponStash.map((w, i) => (
                    <SelectItem key={`${w.id}-${i}`} value={JSON.stringify(w)}>
                      {allPrototypes.find(p => p.id === w.id)?.name} {w.buffs.length > 0 && `(+${w.buffs.length})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Select Mod from Inventory</Label>
               <Select onValueChange={(val) => { setItemToRecycle({ id: val }); setItemTypeToRecycle('mod'); }}>
                <SelectTrigger><SelectValue placeholder="Select a mod..." /></SelectTrigger>
                <SelectContent>
                    {playerState.unlockedPrototypes
                        .map(id => allPrototypes.find(p => p.id === id && p.type === 'Mod'))
                        .filter(Boolean)
                        .map(mod => (
                            <SelectItem key={mod!.id} value={mod!.id}>{mod!.name}</SelectItem>
                        ))
                    }
                </SelectContent>
              </Select>
            </div>
          </div>
          {itemToRecycle && (
            <div className="mt-4 p-4 border rounded-md bg-black/50 text-center">
              <p className="mb-4">Recycle {itemTypeToRecycle === 'weapon' ? allPrototypes.find(p => p.id === (itemToRecycle as PlayerWeapon).id)?.name : allPrototypes.find(p => p.id === itemToRecycle.id)?.name}? You will gain +10 Scrap, +5 Electronic Components, and learn any buff schematics on the item.</p>
              <Button variant="destructive" onClick={handleRecycle}>Confirm Recycle</Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-primary flex items-center gap-2"><Construction />Fabricator</CardTitle>
          <CardDescription>// Build custom weapons using learned schematics.</CardDescription>
        </CardHeader>
        <CardContent>
           {playerState.craftingProject ? (
              <div className="text-center p-4 border rounded-md bg-black/50">
                <h4 className="font-bold">Crafting in Progress</h4>
                <p className="text-muted-foreground text-sm">
                    {allPrototypes.find(p => p.id === playerState.craftingProject?.item.id)?.name}
                </p>
                 <p className="font-mono text-2xl text-primary my-2">{craftingTimeLeft}</p>
                 <Button onClick={handleClaimCrafting} disabled={craftingTimeLeft !== 'Ready to Claim'}>
                    Claim Item
                 </Button>
              </div>
           ) : (
                <div className="space-y-4">
                  <div>
                    <Label>1. Select Base Chassis</Label>
                    <Select onValueChange={setBaseWeapon} disabled={!!playerState.craftingProject}>
                      <SelectTrigger><SelectValue placeholder="Select a weapon chassis..." /></SelectTrigger>
                      <SelectContent>
                        {weaponChassisOptions.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>2. Select Buff Schematics (up to {maxBuffs})</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {learnedBuffDetails.map(buff => (
                        <Button
                          key={buff.id}
                          variant={selectedBuffs.includes(buff.id as WeaponBuff) ? 'default' : 'outline'}
                          onClick={() => {
                            setSelectedBuffs(prev => {
                              if (prev.includes(buff.id as WeaponBuff)) {
                                return prev.filter(b => b !== buff.id);
                              }
                              if (prev.length < maxBuffs) {
                                return [...prev, buff.id as WeaponBuff];
                              }
                              return prev;
                            });
                          }}
                           disabled={!baseWeapon || !!playerState.craftingProject}
                        >
                          {buff.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                   <div>
                    <Label>3. Review Costs & Build</Label>
                     <div className="p-4 border rounded-md bg-black/50 space-y-2">
                        <div className="flex justify-between font-mono"><span>Crypto:</span><span>{craftingCosts.crypto.toLocaleString()}</span></div>
                        <div className="flex justify-between font-mono"><span>Scrap:</span><span>{craftingCosts.scrap}</span></div>
                        <div className="flex justify-between font-mono"><span>Motherboards:</span><span>{craftingCosts.motherboards}</span></div>
                        <div className="flex justify-between font-mono"><span>Build Time:</span><span>{playerState.equippedAugments.Cranial === 'aug_cranial_tech' ? '1.5 Hours' : '3 Hours'}</span></div>
                        <Button className="w-full mt-4" onClick={handleStartCrafting} disabled={!baseWeapon || !canAffordCrafting || !!playerState.craftingProject}>
                          {playerState.craftingProject ? 'Queue Full' : canAffordCrafting ? 'Begin Fabrication' : 'Insufficient Resources'}
                        </Button>
                    </div>
                  </div>
                </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
});
RNDContent.displayName = 'RNDContent';

const BlackMarketContent = memo(() => {
  const { playerState } = usePlayerState();
  if (!playerState.isQuartermasterRecruited) {
    return (
      <div className='text-center p-8 bg-black/50 border rounded-md'>
          <h3 className='text-muted-foreground font-headline text-xl'>ACCESS DENIED</h3>
          <p className='text-muted-foreground'>// Recruit the Quartermaster to unlock the Black Market.</p>
      </div>
    );
  }
  const BlackMarketPage = dynamic(() => import('@/app/black-market/page').then(mod => mod.default), { ssr: false });
  return <BlackMarketPage />;
});
BlackMarketContent.displayName = 'BlackMarketContent';

export default function SafeHousePage() {
  const { toast } = useToast();
  const [isInSafeHouse, setIsInSafeHouse] = useState(false);
  const [isCheckingLocation, setIsCheckingLocation] = useState(true);
  const locationCheckRef = useRef(false);
  const { playerState, setIncomingContactMission, clearIncomingContactMission } = usePlayerState();
  const { mainMission, contactMission } = useMissionState();
  const [activeTab, setActiveTab] = useState('manage');
  const [direction, setDirection] = useState(0);
  const { openMobile } = useSidebar();

  const tabs = useMemo(() => {
    const baseTabs = ['manage', 'terminals', 'simulator'];
    if (playerState.isQuartermasterRecruited) {
      baseTabs.push('rd');
    }
    if (playerState.isDoctorRecruited) {
      baseTabs.push('cyberlab');
    }
    return baseTabs;
  }, [playerState.isQuartermasterRecruited, playerState.isDoctorRecruited]);

  const handleDragEnd = (event: any, info: any) => {
    if (openMobile) return;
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

  const incomingMission = playerState.incomingContactMission;
  const contactForMission = useMemo(() => {
    if (!incomingMission) return null;
    return playerState.unlockedContacts.find(c => c.id === incomingMission.contactId) || null;
  }, [incomingMission, playerState.unlockedContacts]);

  const checkLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Geolocation Not Supported',
        description: 'Your browser does not support this feature.',
      });
      setIsCheckingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const currentlyInSafeHouse = playerState.safeHouses.some((sh) =>
          calculateDistance(latitude, longitude, sh.latitude, sh.longitude) <= 45
        );
        setIsInSafeHouse(currentlyInSafeHouse);
        setIsCheckingLocation(false);
      },
      () => {
        toast({
          variant: 'destructive',
          title: 'Location Access Denied',
          description: 'Location access is required to use Safe House features.',
        });
        setIsInSafeHouse(false);
        setIsCheckingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  }, [playerState.safeHouses, toast]);

  useEffect(() => {
    if (!locationCheckRef.current) {
      locationCheckRef.current = true;
      checkLocation();
    }
  }, [checkLocation]);

  useEffect(() => {
    if (!isInSafeHouse || incomingMission || playerState.rivalInteraction) return;

    const interval = setInterval(async () => {
        if (mainMission || contactMission || (playerState.contactOfferCooldown && new Date() < new Date(playerState.contactOfferCooldown))) {
            return;
        }

        if (Math.random() < 0.5) {
            const availableContacts = playerState.unlockedContacts;
            if (availableContacts.length > 0) {
                const randomContact = availableContacts[Math.floor(Math.random() * availableContacts.length)];
                
                try {
                    const missionData = await generateContactMission({
                        contactType: randomContact.type,
                        contactName: randomContact.name,
                        playerInitialMessage: "Hey, just the agent I was looking for. Got a quick job if you're interested.",
                        relationshipScore: randomContact.relationshipScore,
                        conversationHistory: [],
                    });
                    
                    if (missionData.missionType) {
                        setIncomingContactMission({
                            contactId: randomContact.id,
                            contactName: randomContact.name,
                            missionData: missionData,
                        });
                    }
                } catch (error) {
                    console.error("Failed to generate contact mission offer:", error);
                }
            }
        }
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [isInSafeHouse, mainMission, contactMission, playerState.contactOfferCooldown, playerState.unlockedContacts, setIncomingContactMission, incomingMission, playerState.rivalInteraction]);

  if (incomingMission && contactForMission) {
    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen) clearIncomingContactMission(false) }}>
            <DialogContent className="p-0 max-w-2xl" hideCloseButton>
                <ContactMissionMinigame
                    contact={contactForMission}
                    onComplete={(accepted) => clearIncomingContactMission(accepted)}
                    isInitialContact={false}
                    initialMessage={incomingMission.missionData.conversation}
                />
            </DialogContent>
        </Dialog>
    );
  }

  const renderContent = () => {
      switch(activeTab) {
          case 'manage':
              return <ManagementContent />;
          case 'terminals':
              return isCheckingLocation ? <div className="flex items-center justify-center p-8"><p className="text-muted-foreground animate-pulse">// Verifying secure connection...</p></div> : <TerminalsContent enabled={isInSafeHouse} />;
          case 'simulator':
              return isCheckingLocation ? <div className="flex items-center justify-center p-8"><p className="text-muted-foreground animate-pulse">// Verifying secure connection...</p></div> : <SimulatorContent enabled={isInSafeHouse} />;
          case 'rd':
               return playerState.isQuartermasterRecruited ? <RNDContent /> : null;
          case 'cyberlab':
              return playerState.isDoctorRecruited ? <CyberLab /> : null;
          default:
              return null;
      }
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col">
        <TabsList className="grid w-full shrink-0" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
            <TabsTrigger value="manage">Manage</TabsTrigger>
            <TabsTrigger value="terminals">Terminals</TabsTrigger>
            <TabsTrigger value="simulator">Simulator</TabsTrigger>
            {playerState.isQuartermasterRecruited && <TabsTrigger value="rd">R&amp;D</TabsTrigger>}
            {playerState.isDoctorRecruited && <TabsTrigger value="cyberlab">CyberLab</TabsTrigger>}
        </TabsList>
        <div className="relative overflow-hidden pt-6 flex-1">
            <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                    key={activeTab}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    drag={openMobile ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    onDragEnd={handleDragEnd}
                    className="w-full h-full"
                >
                  <div className="h-full overflow-y-auto pb-24">
                    {renderContent()}
                  </div>
                </motion.div>
            </AnimatePresence>
        </div>
    </Tabs>
  );
}
