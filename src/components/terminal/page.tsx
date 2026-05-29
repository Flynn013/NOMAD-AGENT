'use client';

import { Suspense, useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { usePlayerState } from '@/hooks/use-player-state';
import { useMissionState } from '@/hooks/use-mission-state';
import { Button } from '@/components/ui/button';
import { type SabotageMissionOutput, type AcquisitionMissionOutput, type InfiltrationMissionOutput, type NetworkAttackMissionOutput, type NetworkBreachMissionOutput, type EliminationOutput, type ExtractionMissionOutput, type HousecleaningMissionOutput, type ExtortionMissionOutput, type LiquidationMissionOutput, type ReconMissionOutput, type HeistMissionOutput } from '@/hooks/use-mission-state.tsx';
import { useMap } from '@/context/map-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { BrainCircuit, KeyRound, Network, Package, ShieldAlert, Zap, Bomb, CheckCircle, XCircle, FileText, Home, DollarSign, Waypoints } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { generateInfiltrationMission } from '@/ai/flows/generate-infiltration-mission';
import { generateNetworkAttackMission } from '@/ai/flows/generate-network-attack-mission';
import { generateNetworkBreachMission } from '@/ai/flows/generate-network-breach-mission';
import { generateExtractionMission } from '@/ai/flows/generate-extraction-mission';
import React from 'react';
import { cn } from '@/lib/utils';
import { getRouteSnappedPoint } from '@/lib/route-snap';

const ReactionGame = dynamic(() => import('@/components/reaction-minigame').then(mod => mod.default));
const SabotageMinigame = dynamic(() => import('@/components/sabotage-minigame').then(mod => mod.default));
const AcquisitionMinigame = dynamic(() => import('@/components/acquisition-minigame').then(mod => mod.default));
const NetworkAttackMinigame = dynamic(() => import('@/components/network-attack-minigame').then(mod => mod.default));
const CounterHackMinigame = dynamic(() => import('@/components/counter-hack-minigame').then(mod => mod.default));
const NetworkBreachMinigame = dynamic(() => import('@/components/network-breach-minigame').then(mod => mod.default));
const InfiltrationTerminal = dynamic(() => import('@/components/infiltration-terminal').then(mod => mod.default));
const ResourceDropMinigame = dynamic(() => import('@/components/resource-drop-minigame').then(mod => mod.default));
const IntelPointMinigame = dynamic(() => import('@/components/intel-point-minigame').then(mod => mod.default));
const HiddenStashMinigame = dynamic(() => import('@/components/hidden-stash-minigame').then(mod => mod.default));
const DecryptionMinigame = dynamic(() => import('@/components/decryption-minigame').then(mod => mod.default), { ssr: false });
const MasterDecryptionTerminal = dynamic(() => import('@/components/master-decryption-terminal').then(mod => mod.default), { ssr: false });
const SocialEngineeringMinigame = dynamic(() => import('@/components/social-engineering-minigame').then(mod => mod.default));
const ContactMissionMinigame = dynamic(() => import('@/components/contact-mission-minigame').then(mod => mod.default), { ssr: false });
const ExtractionMinigame = dynamic(() => import('@/components/extraction-minigame').then(mod => mod.default));
const MainframeBlackoutMinigame = dynamic(() => import('@/components/mainframe-blackout-minigame').then(mod => mod.default));
const HousecleaningMinigame = dynamic(() => import('@/components/housecleaning-minigame').then(mod => mod.default));
const TransportDropoffMinigame = dynamic(() => import('@/components/transport-dropoff-minigame').then(mod => mod.default));
const ExtortionMinigame = dynamic(() => import('@/components/extortion-minigame').then(mod => mod.default));
const LiquidationMinigame = dynamic(() => import('@/components/liquidation-minigame').then(mod => mod.default));
const ReconMinigame = dynamic(() => import('@/components/recon-minigame').then(mod => mod.default));
const ReconDropoffMinigame = dynamic(() => import('@/components/recon-dropoff-minigame').then(mod => mod.default));
const DoctorRecruitmentMinigame = dynamic(() => import('@/components/doctor-recruitment-minigame').then(mod => mod.default));


type InteractionState = 'connecting' | 'briefing' | 'minigame' | 'complete';
export type ActiveMinigame = 'elimination' | 'sabotage' | 'acquisition' | 'network-attack' | 'network-breach' | 'infiltration' | 'resource-drop' | 'intel-point' | 'hidden-stash' | 'intel-cache' | 'high-value-target' | 'compound' | 'priority-contract' | 'counter-hack' | 'stealth' | 'tech' | 'hacking' | 'social-engineering' | 'contact-mission' | 'extraction' | 'mainframe-blackout' | 'housecleaning' | 'transport' | 'transport-dropoff' | 'extortion' | 'liquidation' | 'recon' | 'recon-dropoff' | 'heist' | 'doctor-recruitment';

const generateEmergentSabotage = (): SabotageMissionOutput => ({
  missionBriefing: 'An unencrypted network node has been detected nearby. Deploy an EMP to disrupt it.',
  finalObjective: { hint: 'Rival network node' },
  empCode: String(Math.floor(1000 + Math.random() * 9000)),
});

const generateEmergentAcquisition = (): AcquisitionMissionOutput => ({
  missionBriefing: 'A high-value package has been dropped in your vicinity. Secure it.',
  itemName: 'Secured Datapackage',
  finalObjective: { hint: 'Package location' },
  decryptionLevel: 1,
});

const generateEmergentNetworkAttack = (): NetworkAttackMissionOutput => ({
    missionBriefing: 'An exposed network access point is nearby. Plant a virus to gather intel.',
    finalObjective: { hint: 'Exposed network terminal' },
    networkDifficulty: 1,
    targetName: 'EMERGENT_HOST',
});

const generateEmergentNetworkBreach = (): NetworkBreachMissionOutput => ({
    missionBriefing: 'A secure network terminal has an unpatched vulnerability. Deploy a backdoor.',
    finalObjective: { hint: 'Vulnerable network terminal' },
    networkSecurityLevel: 1,
    targetName: 'EMERGENT_HOST',
});

const MinigameDisplay = React.memo(({ activeMinigame, missionData, onComplete, isTraining, contactNode }: { activeMinigame: ActiveMinigame | null, missionData: any, onComplete: (success: boolean, bonus?: any) => void, isTraining: boolean, contactNode: any }) => {
    if (!activeMinigame) return null;

    let GameComponent: React.ElementType | null = null;
    let gameSpecificProps: any = { onComplete, isTraining };

    switch (activeMinigame) {
        case 'elimination':
        case 'high-value-target':
        case 'stealth':
            GameComponent = ReactionGame;
            gameSpecificProps.difficulty = useMissionState().isInterceptMission || activeMinigame === 'high-value-target' ? 'hard' : 'normal';
            break;
        case 'sabotage':
            GameComponent = SabotageMinigame;
            gameSpecificProps.empCode = missionData?.empCode || String(Math.floor(1000 + Math.random() * 9000));
            break;
        case 'acquisition':
        case 'tech':
            GameComponent = AcquisitionMinigame;
            gameSpecificProps.difficulty = missionData?.decryptionLevel || 1;
            break;
        case 'infiltration':
            GameComponent = InfiltrationTerminal;
            gameSpecificProps.targetName = missionData?.targetName;
            break;
        case 'extraction':
            GameComponent = ExtractionMinigame;
            gameSpecificProps.targetFileName = missionData?.targetFileName;
            break;
        case 'hacking':
            GameComponent = DecryptionMinigame;
            gameSpecificProps = { ...gameSpecificProps, level: 1, isTutorialPackage: false, isTraining: true };
            break;
        case 'network-attack':
            GameComponent = NetworkAttackMinigame;
            gameSpecificProps.targetName = missionData?.targetName;
            break;
        case 'network-breach':
            GameComponent = NetworkBreachMinigame;
            gameSpecificProps.targetName = missionData?.targetName;
            break;
        case 'mainframe-blackout':
            GameComponent = MainframeBlackoutMinigame;
            gameSpecificProps.codestring = missionData?.codestring || '';
            break;
        case 'housecleaning':
        case 'compound':
            GameComponent = HousecleaningMinigame;
            gameSpecificProps.rounds = missionData?.hostileCount || (activeMinigame === 'compound' ? 5 : 3);
            break;
        case 'transport-dropoff':
            GameComponent = TransportDropoffMinigame;
            break;
        case 'extortion':
            GameComponent = ExtortionMinigame;
            gameSpecificProps.targetName = missionData?.targetName;
            gameSpecificProps.fileName = missionData?.targetFileName;
            gameSpecificProps.objective = missionData?.missionBriefingPart2;
            break;
        case 'liquidation':
            GameComponent = LiquidationMinigame;
            gameSpecificProps.walletName = missionData?.targetWalletName;
            gameSpecificProps.initialValue = missionData?.initialValue;
            break;
        case 'recon':
            GameComponent = ReconMinigame;
            break;
        case 'recon-dropoff':
            GameComponent = ReconDropoffMinigame;
            break;
        case 'resource-drop':
            GameComponent = ResourceDropMinigame;
            break;
        case 'intel-point':
        case 'intel-cache':
            GameComponent = IntelPointMinigame;
            break;
        case 'hidden-stash':
            GameComponent = HiddenStashMinigame;
            break;
        case 'counter-hack':
            GameComponent = CounterHackMinigame;
            break;
        case 'social-engineering':
            GameComponent = SocialEngineeringMinigame;
            break;
        case 'doctor-recruitment':
            GameComponent = DoctorRecruitmentMinigame;
            break;
        case 'contact-mission':
            if (contactNode) {
                GameComponent = ContactMissionMinigame;
                gameSpecificProps.contact = contactNode;
                gameSpecificProps.isInitialContact = true;
            }
            break;
        default:
            return <p>Error: Unknown Minigame</p>;
    }

    if (!GameComponent) return <p className="animate-pulse text-muted-foreground">// Loading environment...</p>;

    return (
        <Card className="max-w-md w-full mx-auto">
            <CardContent className="p-0">
                <GameComponent {...gameSpecificProps} />
            </CardContent>
        </Card>
    );
});
MinigameDisplay.displayName = 'MinigameDisplay';

function TerminalContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { playerState, collectNodeRewards, applyAttackPenalty, addCredits, addXp, startTrainingProgram, completeContactMission, setPlayerState } = usePlayerState();
    const { mainMission, mainMissionType, mainMissionStage, contactMission, contactMissionType, handleCompleteMission } = useMissionState();
    const { handleInteractionComplete, setIsInteractionLocked, getContactNodeById } = useMap();
    const { toast } = useToast();


    const [interactionState, setInteractionState] = useState<InteractionState>('connecting');
    const [activeMinigame, setActiveMinigame] = useState<ActiveMinigame | null>(null);
    const [minigameResult, setMinigameResult] = useState<{ success: boolean, bonus?: any } | null>(null);
    const [quantumMissionData, setQuantumMissionData] = useState<any>(null);


    const nodeId = searchParams.get('nodeId');
    const nodeType = searchParams.get('nodeType');
    const urlMissionType = searchParams.get('missionType') as ActiveMinigame | null;
    const trainingType = searchParams.get('training') as ActiveMinigame;
    const isQuantum = searchParams.get('quantum') === 'true';
    const missionSlot = searchParams.get('missionSlot') as 'main' | 'contact' | null;

    const isTraining = !!trainingType;

    const contactNode = useMemo(() => {
        if (nodeId && nodeType === 'Faction Contact') {
            return getContactNodeById(nodeId);
        }
        return null;
    }, [nodeId, nodeType, getContactNodeById]);

    const isDoctorIntelNode = useMemo(() => {
        if (nodeId?.startsWith('dynamic-doctor-intel')) {
            const node = playerState.dynamicNodes.find(n => n.id === nodeId);
            return node && node.content === 'Doctor Recruitment Quest Stage 2';
        }
        return false;
    }, [nodeId, playerState.dynamicNodes]);

    const missionData = useMemo(() => {
        if (isTraining) return { targetName: 'TRAINING_SIM_HOST', targetFileName: 'TRAINING_DATA.sim', missionBriefing: 'Practice your skills.' };
        if (isQuantum && quantumMissionData) return quantumMissionData;
        if (nodeType?.startsWith('Emergent')) {
            if (nodeType === 'Emergent Sabotage') return generateEmergentSabotage();
            if (nodeType === 'Emergent Acquisition') return generateEmergentAcquisition();
            if (nodeType === 'Emergent Network Attack') return generateEmergentNetworkAttack();
            if (nodeType === 'Emergent Network Breach') return generateEmergentNetworkBreach();
        }
        if (missionSlot === 'main') return mainMission;
        if (missionSlot === 'contact') return contactMission;
        return mainMission; // Fallback to main mission if slot not specified
    }, [nodeType, mainMission, contactMission, isQuantum, quantumMissionData, isTraining, missionSlot]);
    
    const onMinigameComplete = useCallback(async (success: boolean, bonus?: any) => {
        setMinigameResult({ success, bonus });

        const missionTypeForCompletion = urlMissionType || (missionSlot === 'main' ? mainMissionType : contactMissionType);
        
        if (activeMinigame === 'doctor-recruitment') {
            if (success) {
                setPlayerState(prev => ({...prev, isDoctorRecruited: true}));
                toast({title: "Doctor Recruited!", description: "The CyberLab is now available in your Safe House."});
            }
        } else if (isDoctorIntelNode) {
            if (success) {
                // Generate final lab location
                const lastKnownLocationStr = sessionStorage.getItem('lastKnownLocation');
                if (lastKnownLocationStr) {
                    const lastKnownLocation = JSON.parse(lastKnownLocationStr);
                    const snappedPoint = await getRouteSnappedPoint(lastKnownLocation.lat, lastKnownLocation.lon, Math.random() * 360, 500 + Math.random() * 500);
                    if (snappedPoint) {
                        const finalNode = {
                            id: `dynamic-doctor-lab-${Date.now()}`,
                            type: 'DOCTOR_LAB',
                            location: snappedPoint,
                            description: "The specialist's hidden laboratory.",
                            content: 'Doctor Recruitment Quest Stage 3'
                        };
                         setPlayerState(prev => {
                            const newDynamicNodes = (prev.dynamicNodes || []).filter(n => n.id !== nodeId);
                            return {...prev, dynamicNodes: [...newDynamicNodes, finalNode]};
                        });
                        toast({title: "Intel Decrypted", description: "Final lab location acquired and marked on your map."});
                    }
                }
            }
        } else if (isTraining && activeMinigame) {
            startTrainingProgram(activeMinigame, success);
        } else if (activeMinigame === 'counter-hack') {
            if (success) {
                addCredits(1000);
                addXp(250);
                toast({
                    title: 'Counter-Hack Successful!',
                    description: 'You repelled the rival agent and secured your assets. +1000 Crypto, +250 XP.'
                });
            } else {
                applyAttackPenalty();
            }
        } else if (activeMinigame === 'contact-mission') {
            if (success && nodeId) {
                completeContactMission(nodeId);
            }
            // onComplete callback in ContactMissionMinigame handles navigation
        } else if (nodeId && nodeType) {
            if (nodeType === 'Mission Point' && missionSlot) {
                handleCompleteMission(success, missionTypeForCompletion, missionSlot, bonus);
            } else if (success) {
                const isEngage = activeMinigame === 'elimination' || activeMinigame === 'high-value-target';
                collectNodeRewards(nodeType, false, isEngage);
            }
            handleInteractionComplete(nodeId, success);
        } else if (isQuantum && (urlMissionType || mainMissionType)) {
            handleCompleteMission(success, (urlMissionType || mainMissionType) as ActiveMinigame, 'main', bonus);
        }
        setInteractionState('complete');
    }, [isTraining, activeMinigame, addCredits, addXp, toast, applyAttackPenalty, nodeId, nodeType, handleCompleteMission, collectNodeRewards, handleInteractionComplete, isQuantum, urlMissionType, startTrainingProgram, completeContactMission, missionSlot, mainMissionType, contactMissionType, isDoctorIntelNode, setPlayerState]);

    const handleConnectionEstablished = useCallback(async () => {
        let minigameToLaunch: ActiveMinigame | null = null;
        
        if (trainingType) {
            minigameToLaunch = trainingType;
        } else if (isDoctorIntelNode) {
            minigameToLaunch = 'infiltration';
        } else if (nodeId?.startsWith('dynamic-doctor-lab')) {
            minigameToLaunch = 'doctor-recruitment';
        } else if (isQuantum) {
            const mission = missionSlot === 'main' ? mainMission : contactMission;
            const missionType = missionSlot === 'main' ? mainMissionType : contactMissionType;
            if (urlMissionType && !mission) { // This is for LAUNCHING a new quantum mission
                const missionInput = { 
                    playerSpecialization: 'None' as const, 
                    handlerName: playerState.handler, 
                    faction: playerState.faction 
                };
                try {
                    let missionResult;
                    if (urlMissionType === 'infiltration') missionResult = await generateInfiltrationMission(missionInput);
                    else if (urlMissionType === 'network-attack') missionResult = await generateNetworkAttackMission(missionInput);
                    else if (urlMissionType === 'network-breach') missionResult = await generateNetworkBreachMission(missionInput);
                    else if (urlMissionType === 'extraction') missionResult = await generateExtractionMission(missionInput);
                    
                    setQuantumMissionData(missionResult);
                    minigameToLaunch = urlMissionType as ActiveMinigame;
                } catch (e) {
                    toast({title: "Quantum Link Failed", description: "Could not generate remote mission.", variant: "destructive"});
                    setIsInteractionLocked(false);
                    router.replace('/safe-house');
                    return;
                }
            } else { // This is for COMPLETING an active mission
                minigameToLaunch = missionType as ActiveMinigame;
            }
        } else if (nodeType === 'Mission Point') {
            const mission = missionSlot === 'main' ? mainMission : contactMission;
            const missionType = missionSlot === 'main' ? mainMissionType : contactMissionType;
            const finalMissionType = urlMissionType || missionType;

            const missionStage = missionSlot === 'main' ? mainMissionStage : 1;

            if (finalMissionType === 'heist') {
                if (missionStage === 1) minigameToLaunch = 'sabotage';
                else if (missionStage === 2) minigameToLaunch = 'mainframe-blackout';
                else if (missionStage === 3) minigameToLaunch = 'housecleaning';
            } else if (finalMissionType === 'transport' && missionStage === 2) {
                minigameToLaunch = 'transport-dropoff';
            } else if (finalMissionType === 'extortion' && missionStage === 2) {
                minigameToLaunch = 'extortion';
            } else if (finalMissionType === 'recon' && missionStage === 2) {
                minigameToLaunch = 'recon-dropoff';
            } else {
                minigameToLaunch = finalMissionType as ActiveMinigame;
            }
        } else if (nodeType === 'Emergent Kill') {
            minigameToLaunch = 'elimination';
        } else if (nodeType === 'Emergent Sabotage') {
            minigameToLaunch = 'sabotage';
        } else if (nodeType === 'Emergent Acquisition') {
            minigameToLaunch = 'acquisition';
        } else if (nodeType === 'Emergent Network Attack') {
            minigameToLaunch = 'network-attack';
        } else if (nodeType === 'Emergent Network Breach') {
            minigameToLaunch = 'network-breach';
        } else if (nodeType === 'Resource Drop') {
            minigameToLaunch = 'resource-drop';
        } else if (nodeType === 'Intel Point') {
            minigameToLaunch = 'intel-point';
        } else if (nodeType === 'Hidden Stash') {
            minigameToLaunch = 'hidden-stash';
        } else if (nodeType === 'Faction Contact') {
            minigameToLaunch = 'contact-mission';
        } else if (nodeType === 'Rival Agent') {
            minigameToLaunch = urlMissionType as 'elimination' | 'acquisition';
        } else if (nodeType === 'Intel Cache') {
             minigameToLaunch = 'intel-point';
        } else if (nodeType === 'High-Value Target') {
            minigameToLaunch = 'high-value-target';
        } else if (nodeType === 'Compound') {
            minigameToLaunch = 'compound';
        } else if (nodeType === 'Priority Contract') {
            const emergentTypes: ActiveMinigame[] = ['elimination', 'sabotage', 'acquisition', 'network-attack', 'network-breach', 'extraction'];
            minigameToLaunch = emergentTypes[Math.floor(Math.random() * emergentTypes.length)];
        } else if (urlMissionType === 'counter-hack') {
            minigameToLaunch = 'counter-hack';
        }

        if (minigameToLaunch) {
            setActiveMinigame(minigameToLaunch);
            const noBriefingGames: ActiveMinigame[] = [
              'resource-drop', 'intel-point', 'hidden-stash', 'intel-cache', 'stealth', 'tech', 'hacking', 'sabotage',
              'acquisition', 'elimination', 'counter-hack', 'contact-mission', 'housecleaning', 'compound', 'transport-dropoff', 'recon', 'recon-dropoff', 'doctor-recruitment'
            ];
            
            if (isTraining || noBriefingGames.includes(minigameToLaunch) || isDoctorIntelNode) {
                setInteractionState('minigame');
            } else {
                setInteractionState('briefing');
            }
        } else {
            setIsInteractionLocked(false);
            router.replace('/map');
        }
    }, [nodeType, urlMissionType, router, setIsInteractionLocked, trainingType, isQuantum, playerState.handler, playerState.faction, toast, mainMission, mainMissionType, mainMissionStage, contactMission, contactMissionType, missionSlot, isDoctorIntelNode, nodeId]);
    
    // Moved from renderContent to the top level of the component.
    useEffect(() => {
        if (interactionState === 'connecting') {
            const timer = setTimeout(() => {
                handleConnectionEstablished();
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [interactionState, handleConnectionEstablished]);

    const handleAcknowledgeCompletion = () => {
        setIsInteractionLocked(false);
        if (isTraining || isQuantum || isDoctorIntelNode || nodeId?.startsWith('dynamic-doctor-lab')) {
            router.replace('/safe-house');
        } else {
            router.replace('/map');
        }
    }

    const renderBriefing = () => {
        if (!activeMinigame || !missionData) {
            return null;
        }
        
        if (['resource-drop', 'intel-point', 'hidden-stash', 'intel-cache', 'social-engineering', 'contact-mission', 'doctor-recruitment'].includes(activeMinigame)) {
            setInteractionState('minigame');
            return null;
        }

        let title, icon, briefing, details;
        
        switch(activeMinigame) {
            case 'elimination':
            case 'high-value-target':
                title = `ELIMINATE: ${(missionData as EliminationOutput).targetName}`;
                icon = <ShieldAlert />;
                briefing = (missionData as EliminationOutput).missionBriefing;
                details = "Engage the target and complete the Reaction Sequence to secure the kill.";
                break;
            case 'sabotage':
                title = "DEPLOY EMP";
                icon = <Zap />;
                briefing = (missionData as SabotageMissionOutput).missionBriefing;
                details = (
                    <div className='text-center space-y-1'>
                        <p>Memorize the activation code below.</p>
                        <p className="text-2xl font-mono text-primary flex items-center justify-center gap-2">
                          <KeyRound /> {(missionData as SabotageMissionOutput).empCode}
                        </p>
                    </div>
                )
                break;
            case 'acquisition':
                title = `RETRIEVE: ${(missionData as AcquisitionMissionOutput).itemName}`;
                icon = <Package />;
                briefing = (missionData as AcquisitionMissionOutput).missionBriefing;
                details = `Package is secured with a Level ${(missionData as AcquisitionMissionOutput).decryptionLevel} lock.`;
                break;
            case 'infiltration':
                title = 'EXTRACT INTEL';
                icon = <BrainCircuit />;
                briefing = (missionData as InfiltrationMissionOutput).missionBriefing;
                details = `Target network node is: ${(missionData as InfiltrationMissionOutput).targetName || 'target'}. You will need this for the 'scanport' command.`;
                break;
            case 'network-attack':
                title = 'INJECT VIRUS';
                icon = <Network />;
                briefing = (missionData as NetworkAttackMissionOutput).missionBriefing;
                details = `Target network node is: ${(missionData as NetworkAttackMissionOutput).targetName || 'target'}. You will need this for the 'scanport' command.`;
                break;
            case 'network-breach':
                title = 'DEPLOY BACKDOOR';
                icon = <Bomb />;
                briefing = (missionData as NetworkBreachMissionOutput).missionBriefing;
                details = `Target network node is: ${(missionData as NetworkBreachMissionOutput).targetName || 'target'}. You will need this for the 'scanport' command.`;
                break;
            case 'extraction':
                title = 'EXTRACT FILE';
                icon = <FileText />;
                briefing = (missionData as ExtractionMissionOutput).missionBriefing;
                details = `Target file is: "${(missionData as ExtractionMissionOutput).targetFileName || 'target'}". You will need this for the 'scanport' command.`;
                break;
            case 'mainframe-blackout':
                title = 'MAINFRAME TAKEDOWN';
                icon = <Zap />;
                briefing = (missionData as any).missionBriefingPart2;
                details = `Use the acquired codestring to infiltrate the mainframe: "${(missionData as any).codestring}"`;
                break;
            case 'housecleaning':
            case 'compound':
                title = 'ASSAULT LOCATION';
                icon = <Home />;
                briefing = (missionData as any).missionBriefingPart2 || 'Intel confirms hostile presence. Clear the area.';
                details = `Eliminate all hostiles to secure the location.`;
                break;
            case 'extortion':
                title = 'EXTORTION';
                icon = <FileText />;
                briefing = (missionData as ExtortionMissionOutput).missionBriefingPart2;
                details = `Use the acquired file to blackmail the target.`;
                break;
            case 'liquidation':
                title = 'LIQUIDATE ASSETS';
                icon = <DollarSign />;
                briefing = (missionData as LiquidationMissionOutput).missionBriefingPart2;
                details = `Access the wallet and liquidate all assets. Wallet ID: ${(missionData as LiquidationMissionOutput).targetWalletName}`;
                break;
            case 'recon':
                 title = 'OFFLOAD INTEL';
                 icon = <Waypoints />;
                 briefing = (missionData as ReconMissionOutput).missionBriefingPart2;
                 details = `Upload the acquired IP address at the dead drop.`;
                 break;
            case 'counter-hack':
                title = 'COUNTER-HACK';
                icon = <ShieldAlert />;
                briefing = "A rival agent is attempting to steal one of your secured packages. You must defend your assets by initiating a counter-hack.";
                details = `You have 90 seconds to complete the counter-hack. Failure will result in the loss of a secured package or other assets.`;
                break;
            default:
                setInteractionState('minigame');
                return null;
        }

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full"
            >
                <Card className="max-w-md w-full mx-auto">
                    <CardHeader>
                        <CardTitle className='font-headline text-primary flex items-center gap-2'>
                            {icon} {title}
                        </CardTitle>
                        <CardDescription>// {isQuantum ? 'REMOTE ' : ''}{isTraining ? 'SIMULATION ' : ''}OBJECTIVE BRIEFING</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className='text-sm italic text-muted-foreground'>"{briefing}"</p>
                        {details && <div className='p-4 text-center bg-black/50 border rounded-md'>{details}</div>}
                        <Button onClick={() => setInteractionState('minigame')} className="w-full">
                            Proceed
                        </Button>
                    </CardContent>
                </Card>
            </motion.div>
        )
    }

    const isCliMinigame = useMemo(() => {
        const cliGames: ActiveMinigame[] = [
            'infiltration', 'network-attack', 'network-breach', 'extraction', 
            'mainframe-blackout', 'liquidation'
        ];
        // Only treat it as a CLI game if we are in the minigame state.
        return interactionState === 'minigame' && activeMinigame ? cliGames.includes(activeMinigame) : false;
    }, [activeMinigame, interactionState]);

    const renderContent = () => {
        switch (interactionState) {
            case 'connecting':
                return (
                    <div className='w-full max-w-lg'>
                       <p className='text-muted-foreground animate-pulse text-center'>{isTraining ? "// LOADING SIMULATION..." : (isQuantum ? "// ESTABLISHING QUANTUM LINK..." : "// SECURING CONNECTION...")}</p>
                    </div>
                );
            case 'briefing':
                return renderBriefing();
            case 'minigame':
                return (
                    <MinigameDisplay
                        activeMinigame={activeMinigame}
                        missionData={missionData}
                        onComplete={onMinigameComplete}
                        isTraining={isTraining}
                        contactNode={contactNode}
                    />
                );
            case 'complete':
                if (!minigameResult) return null;
                const { success } = minigameResult;
                const successTitle = isTraining ? 'SIMULATION COMPLETE' : (activeMinigame === 'doctor-recruitment' ? 'DOCTOR RECRUITED' : (isDoctorIntelNode ? 'DEVICE CRACKED' : 'OBJECTIVE COMPLETE'));
                const failTitle = isTraining ? 'SIMULATION FAILED' : (activeMinigame === 'doctor-recruitment' ? 'RECRUITMENT FAILED' : (isDoctorIntelNode ? 'BREACH FAILED' : 'OBJECTIVE FAILED'));
                
                let successDesc = isTraining ? 'Practice complete.' : (activeMinigame === 'doctor-recruitment' ? 'The CyberLab is now available at your Safe House.' : 'Awaiting debrief. Check notifications for reward details.');
                if (isDoctorIntelNode && success) {
                    successDesc = "You've acquired a damaged keycard. Check your handler messages for the decoded coordinates and security phrase.";
                }

                const failDesc = isTraining ? 'Training parameters not met.' : (activeMinigame === 'doctor-recruitment' ? 'The Doctor refused to join you.' : (isDoctorIntelNode ? 'The device\'s security held. The lead is lost.' : 'Your failure has been noted.'));

                return (
                    <motion.div
                        className="text-center"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        {success ? (
                            <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                        ) : (
                            <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
                        )}
                        <h3 className={`font-headline text-2xl ${success ? 'text-primary' : 'text-destructive'}`}>
                            {success ? successTitle : failTitle}
                        </h3>
                        <p className="text-muted-foreground mt-2">
                           {success ? successDesc : failDesc}
                        </p>
                        <Button onClick={handleAcknowledgeCompletion} className="mt-6 w-full max-w-xs">
                            Acknowledge
                        </Button>
                    </motion.div>
                 );
        }
    }
    
    return (
        <div className={cn("w-full h-full flex flex-col items-center p-4", 
            isCliMinigame ? "justify-end pb-2" : "justify-center"
        )}>
            {renderContent()}
        </div>
    );
}


export default function TerminalPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-full"><p className='text-muted-foreground animate-pulse'>// Initializing Terminal...</p></div>}>
            <TerminalContent />
        </Suspense>
    )
}
