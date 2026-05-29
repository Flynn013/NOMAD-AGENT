

'use client';

import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import {
  type EliminationOutput,
} from '@/ai/flows/generate-elimination-mission';
import {
  type SabotageMissionOutput,
} from '@/ai/flows/generate-sabotage-mission';
import {
  type AcquisitionMissionOutput,
} from '@/ai/flows/generate-acquisition-mission';
import {
  type InfiltrationMissionOutput,
} from '@/ai/flows/generate-infiltration-mission';
import { type NetworkAttackMissionOutput } from '@/ai/flows/generate-network-attack-mission';
import { usePlayerState } from './use-player-state';
import { useToast } from './use-toast';
import { Button } from '@/components/ui/button';
import React from 'react';
import { allPrototypes } from '@/lib/prototypes';
import { allGadgets, type Gadget } from '@/lib/gadgets';
import { type NetworkBreachMissionOutput } from '@/ai/flows/generate-network-breach-mission';
import { type NarrativeMissionOutput } from '@/ai/flows/generate-narrative-mission';
import { type ExtractionMissionOutput } from '@/ai/flows/generate-extraction-mission';
import { type MainframeBlackoutMissionOutput } from '@/ai/flows/generate-mainframe-blackout-mission';
import { type TransportMissionOutput } from '@/ai/flows/generate-transport-mission';
import { type HousecleaningMissionOutput } from '@/ai/flows/generate-housecleaning-mission';
import { type ExtortionMissionOutput } from '@/ai/flows/generate-extortion-mission';
import { type LiquidationMissionOutput } from '@/ai/flows/generate-liquidation-mission';
import { type ReconMissionOutput } from '@/ai/flows/generate-recon-mission';
import { type HeistMissionOutput } from '@/ai/flows/generate-heist-mission';
import { useAuth } from './use-auth';
import { generateLore } from '@/lib/narrative';
import { getRouteSnappedPoint } from '@/lib/route-snap';
import type { FinalObjective } from '@/lib/routing';
import { playSfx } from '@/lib/audio';


export type Mission = EliminationOutput | SabotageMissionOutput | AcquisitionMissionOutput | InfiltrationMissionOutput | NetworkAttackMissionOutput | NetworkBreachMissionOutput | NarrativeMissionOutput | ExtractionMissionOutput | MainframeBlackoutMissionOutput | TransportMissionOutput | HousecleaningMissionOutput | ExtortionMissionOutput | LiquidationMissionOutput | ReconMissionOutput | HeistMissionOutput;
export type MissionType = 'elimination' | 'sabotage' | 'acquisition' | 'infiltration' | 'network-attack' | 'network-breach' | 'extraction' | 'mainframe-blackout' | 'transport' | 'housecleaning' | 'extortion' | 'liquidation' | 'contact' | 'recon' | 'resource-drop' | 'intel-point' | 'hidden-stash' | 'hunt-nemesis' | 'heist' | 'recruit-quartermaster';
export type { SabotageMissionOutput, EliminationOutput, AcquisitionMissionOutput, InfiltrationMissionOutput, NetworkAttackMissionOutput, NetworkBreachMissionOutput, NarrativeMissionOutput, ExtractionMissionOutput, MainframeBlackoutMissionOutput, TransportMissionOutput, HousecleaningMissionOutput, ExtortionMissionOutput, LiquidationMissionOutput, ReconMissionOutput, HeistMissionOutput };

export type MissionRewards = {
    sp: number;
    credits: number;
    bp: number;
    xp: number;
    scrap: number;
    electronicComponents: number;
    motherboards: number;
    rejectionDampeners: number;
    allegianceChange: number;
    missionName: string;
    weaponCase?: boolean;
    mod?: string;
    wasSuccess?: boolean;
    uniqueItem?: string;
    gadget?: Gadget | null;
    bonus?: any;
};

export type MissionSlot = 'main' | 'contact';

interface MissionState {
    mainMission: Mission | null;
    mainMissionType: MissionType | null;
    mainMissionStage: number;
    mainMissionComplete: boolean;
    isNarrative: boolean;
    isCritical: boolean;
    mainMissionDeadline: string | null;

    contactMission: Mission | null;
    contactMissionType: MissionType | null;
    contactMissionComplete: boolean;

    missionRewards: MissionRewards | null;
    showCompletionDialog: boolean;
    isInterceptMission: boolean;
    completionDialogSlot: MissionSlot | null;
}

interface MissionStateContext extends MissionState {
  clearMissionState: (slot: MissionSlot | null) => void;
  acceptMission: (mission: Mission, newMissionType: MissionType, isIntercept?: boolean, isNarrative?: boolean, isCritical?: boolean, newMissionDeadline?: string | null, missionSlot?: MissionSlot) => void;
  handleCompleteMission: (success: boolean, type: MissionType | null, slot: MissionSlot, bonusData?: any) => void;
  triggerNemesisIntercept: () => void;
}


const getInitialState = (uid: string | null): MissionState => {
    const defaultState: MissionState = {
        mainMission: null,
        mainMissionType: null,
        mainMissionStage: 1,
        mainMissionComplete: false,
        isNarrative: false,
        isCritical: false,
        mainMissionDeadline: null,
        contactMission: null,
        contactMissionType: null,
        contactMissionComplete: false,
        missionRewards: null,
        showCompletionDialog: false,
        isInterceptMission: false,
        completionDialogSlot: null,
    };
    
    if (typeof window === 'undefined' || !uid) {
        return defaultState;
    }

    try {
        const item = localStorage.getItem(`missionState_${uid}`);
        if (!item) return defaultState;
        
        const storedState = JSON.parse(item);

        return {
            ...defaultState,
            ...storedState
        };
    } catch (error) {
        console.error("Failed to parse mission state from localStorage", error);
        return defaultState;
    }
}

const MissionStateContext = createContext<MissionStateContext | undefined>(undefined);

export const MissionStateProvider = ({ children }: { children: ReactNode }) => {
    const { user } = useAuth();
    const [state, setState] = useState<MissionState>(() => getInitialState(user?.uid || null));

    const { playerState, addSkillPoints, addCredits, addBlueprintFragments, addXp, changeAllegiance, pickupPackage, addWeaponCase, addUnlockedPrototype, activateSabotageBuff, incrementNarrativeCompletions, useVanishProtocol, setNarrativeMissionAvailability, triggerRivalInteraction, setHandlerMessage, addScrap, addElectronicComponents, addMotherboards, addLoreFile, setPlayerState, addGearItem, incrementMissionsCompleted, addRejectionDampeners } = usePlayerState();
    const { toast } = useToast();
    
    useEffect(() => {
        if (user) {
            setState(getInitialState(user.uid));
        } else {
            // When user logs out, clear the state
            setState(getInitialState(null));
        }
    }, [user]);

    useEffect(() => {
        if (typeof window !== 'undefined' && user) {
            try {
                localStorage.setItem(`missionState_${user.uid}`, JSON.stringify(state));
            } catch (error) {
               console.error("Failed to save mission state to localStorage", error);
            }
        }
    }, [state, user]);
    
    const clearMissionState = useCallback((slot: MissionSlot | null) => {
        setState(prevState => {
            let newState = { ...prevState };

            if (slot === 'main' || slot === null) {
                newState.mainMission = null;
                newState.mainMissionType = null;
                newState.mainMissionStage = 1;
                newState.mainMissionComplete = false;
                newState.isNarrative = false;
                newState.isCritical = false;
                newState.mainMissionDeadline = null;
                newState.isInterceptMission = false;
            } 
            if (slot === 'contact' || slot === null) {
                newState.contactMission = null;
                newState.contactMissionType = null;
                newState.contactMissionComplete = false;
            }

            // Only clear dialog state if it matches the slot being cleared, or if slot is null
            if (prevState.completionDialogSlot === slot || slot === null) {
              newState.missionRewards = null;
              newState.showCompletionDialog = false;
              newState.completionDialogSlot = null;
            }

            return newState;
        });
    }, []);

    const acceptMission = useCallback((newMission: Mission, newMissionType: MissionType, isIntercept = false, isNarrative = false, isCritical = false, newMissionDeadline: string | null = null, missionSlot: MissionSlot = 'main') => {
      playSfx('mission_accepted');
      setState(prevState => {
        if (missionSlot === 'contact') {
            return {
                ...prevState,
                contactMission: newMission,
                contactMissionType: newMissionType,
                contactMissionComplete: false,
            };
        } else {
            let lastHeistLevel = prevState.mainMissionType === 'heist' ? playerState.level : playerState.lastHeistLevel;
            if (newMissionType === 'heist') {
                lastHeistLevel = playerState.level;
                setPlayerState(prev => ({...prev, lastHeistLevel: playerState.level}));
            }

            return {
                ...prevState,
                mainMission: newMission,
                mainMissionType: newMissionType,
                mainMissionStage: 1,
                mainMissionComplete: false,
                isNarrative: isNarrative,
                isCritical: isCritical,
                mainMissionDeadline: newMissionDeadline,
                isInterceptMission: isIntercept,
            };
        }
      });
      if (isNarrative && newMissionType !== 'recruit-quartermaster') {
          setNarrativeMissionAvailability(false);
      }
    }, [setNarrativeMissionAvailability, playerState.level, setPlayerState]);

    const handleCompleteMission = useCallback(async (success: boolean, type: MissionType | null, slot: MissionSlot, bonusData?: any) => {
        const { mainMission, mainMissionType, mainMissionStage, isNarrative, isCritical, mainMissionDeadline, contactMission, contactMissionType } = state;
        const missionTypeForCompletion = type || (slot === 'main' ? mainMissionType : contactMissionType);
        const missionForCompletion = slot === 'main' ? mainMission : contactMission;

        if (slot === 'main' && isCritical && mainMissionDeadline && new Date() > new Date(mainMissionDeadline)) {
            success = false;
        }

        if (playerState.mod === 'mod_ghost_5' && !success) {
            // God-Hand logic needs to be checked and implemented
        }
        
        if (success && slot === 'main' && isNarrative) {
            if (missionTypeForCompletion === 'recruit-quartermaster') {
                setPlayerState(prev => ({...prev, isQuartermasterRecruited: true, quartermasterMissionActive: false }));
            } else {
                incrementNarrativeCompletions();
            }
        }
        
        if (success && missionTypeForCompletion !== 'recruit-quartermaster') {
            incrementMissionsCompleted();
        }

        if (success && playerState.level >= 20 && Math.random() < 0.15) {
            setNarrativeMissionAvailability(true);
        }

        if (success && playerState.level >= 15 && isNarrative && !playerState.isDoctorRecruited) {
            const dataId = `ENCRYPTED_DOCTOR_INTEL-${Date.now()}`;
            const payload = { type: 'ENCRYPTED_DOCTOR_INTEL', id: dataId };
            const corruptedDataString = btoa(JSON.stringify(payload));

            // Store the corrupted data in player state
            setPlayerState(prev => ({ ...prev, corruptedData: [...prev.corruptedData, corruptedDataString] }));

            // Update handler message with instructions
            setHandlerMessage(`The rescue mission was a bust; the Doctor was already gone. They left behind this corrupted data string: ${corruptedDataString}. It's heavily encrypted. You'll need to use an external tool like CyberStrike to recompile it before our systems can analyze it. Get on it.`);

        }

        // Handle multi-stage missions
        const multiStageMissions = ['mainframe-blackout', 'transport', 'housecleaning', 'extortion', 'liquidation', 'recon', 'heist'];
        if (slot === 'main' && multiStageMissions.includes(missionTypeForCompletion || '') && mainMissionStage < (missionTypeForCompletion === 'heist' ? 3 : 2) && success) {
            
             try {
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true });
                });
                const startLoc = { lat: position.coords.latitude, lon: position.coords.longitude };
                const distance = 100 + Math.random() * 200; // 100-300m
                const bearing = Math.random() * 360;

                const snappedPoint = await getRouteSnappedPoint(startLoc.lat, startLoc.lon, bearing, distance);
                if (!snappedPoint) {
                    throw new Error("Could not calculate route for stage 2.");
                }

                const newObjective: FinalObjective = {
                    hint: 'Proceed to final objective',
                    latitude: snappedPoint.latitude,
                    longitude: snappedPoint.longitude,
                };

                setState(prevState => ({
                    ...prevState,
                    mainMissionStage: prevState.mainMissionStage + 1,
                    mainMission: { ...prevState.mainMission!, finalObjective: newObjective }
                }));

                let description = '';
                if (missionTypeForCompletion === 'mainframe-blackout') {
                    description = "Codestring acquired. Proceed to the mainframe location now appearing on your map.";
                } else if (missionTypeForCompletion === 'transport') {
                    description = "File extracted. Proceed to the drop-off point now appearing on your map.";
                } else if (missionTypeForCompletion === 'housecleaning') {
                    description = "Intel acquired. Proceed to the rival safehouse now appearing on your map."
                } else if (missionTypeForCompletion === 'extortion') {
                    description = "Blackmail material acquired. Proceed to the extortion phase.";
                } else if (missionTypeForCompletion === 'liquidation') {
                    description = "Encrypted wallet acquired. Proceed to your Decryption Platform.";
                } else if (missionTypeForCompletion === 'recon') {
                    description = "IP Address acquired. Proceed to the dead drop location now appearing on your map.";
                } else if (missionTypeForCompletion === 'heist') {
                    if(mainMissionStage === 1) {
                        description = "Perimeter alarms disabled. Proceed to the network mainframe.";
                    } else if (mainMissionStage === 2) {
                        description = "Mainframe down. Security forces are converging on your position. Clear them out to secure the asset."
                    }
                }
                setHandlerMessage(description);

            } catch (error: any) {
                toast({ title: "Stage Progression Failed", description: error.message, variant: 'destructive' });
                clearMissionState('main');
            }
            return;
        }

        if (!success) {
            playSfx('mission_fail');
            let penaltyApplied = false;
            if (slot === 'main' && playerState.mod === 'mod_stealth_2' && !isNarrative && !playerState.vanishProtocolUsed) {
                 useVanishProtocol();
                 toast({
                    title: 'Vanish Protocol',
                    description: `Mission failure did not affect your allegiance.`,
                });
            } else if (missionTypeForCompletion && (slot === 'main' && !isCritical) && missionTypeForCompletion !== 'recruit-quartermaster') {
                changeAllegiance(-5);
                penaltyApplied = true;
            }

            if(penaltyApplied){
                 toast({
                    title: 'Mission Failed',
                    description: `Objective failed. Your performance has been noted. Allegiance shifted. (-5)`,
                    variant: 'destructive',
                });
            } else if (slot === 'main' && isCritical) {
                 toast({
                    title: 'Critical Contract Failed',
                    description: `Objective failed. The contract has been voided.`,
                    variant: 'destructive',
                });
            }
             if (slot === 'main' && (isNarrative || missionTypeForCompletion === 'recruit-quartermaster')) {
                setState(prevState => ({...prevState, mainMissionComplete: true, missionRewards: { wasSuccess: false } as MissionRewards, showCompletionDialog: true, completionDialogSlot: 'main'}));
                
                if (isNarrative) {
                    const delay = Math.random() * (240000 - 120000) + 120000; // 2-4 minutes
                    setTimeout(() => {
                      triggerRivalInteraction('failed_narrative_mission', `Failed a critical narrative mission.`);
                    }, delay);
                }
            } else {
                clearMissionState(slot);
                if(slot === 'main' && isCritical) {
                    const delay = Math.random() * (240000 - 120000) + 120000;
                    setTimeout(() => {
                        triggerRivalInteraction('failed_critical_contract', `Failed a time-sensitive contract.`);
                    }, delay);
                }
            }
            return;
        }
        
        playSfx('mission_success');

        let reward: Omit<MissionRewards, 'wasSuccess' | 'missionName'> | null = null;
        let missionName = (isNarrative && slot === 'main') ? 'Critical Mission' : missionTypeForCompletion?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Mission';

        const getActiveBuffs = () => {
          const buffs = new Set<string>();
          if (playerState.weapon?.buffs) {
            playerState.weapon.buffs.forEach(b => buffs.add(b));
          }
          if (playerState.mod) {
            const modProto = allPrototypes.find(p => p.id === playerState.mod);
            if (modProto?.buffs) {
              modProto.buffs.forEach(b => buffs.add(b.toString())); // Ensure string conversion
            }
          }
          return Array.from(buffs);
        }

        const activeBuffs = getActiveBuffs();
        const { allegiance, faction } = playerState;
        
        const getAllegianceMultiplier = () => {
            if (allegiance > 75) return 1.25; // Devoted: +25%
            if (allegiance > 25) return 1.10; // Loyal: +10%
            if (allegiance < -25) return 0.90; // Traitorous: -10%
            if (allegiance < -75) return 0.75; // Rogue: -25%
            return 1.0; // Wavering/Unaligned/Defying: No change
        }

        const allegianceMultiplier = getAllegianceMultiplier();
        const hackingUltimateActive = playerState.ultimateCooldowns.hacking && new Date() < new Date(playerState.ultimateCooldowns.hacking);
        
        // --- Base Rewards ---
        let baseCredits = 4000;
        let baseXP = 225;
        let baseSP = 0;
        let baseBP = 1; // All missions grant at least one fragment
        let baseScrap = 25;
        let baseComponents = 10;
        let baseMotherboards = 0;
        let baseRejectionDampeners = 0;
        let baseAllegiance = 10;
        let weaponCaseChance = 0;
        let uniqueItem: string | undefined = undefined;
        let droppedGadget: Gadget | null = null;
        let bonusReward = bonusData?.bonus || 0;
        
        const advancedMissionTypes = ['mainframe-blackout', 'transport', 'housecleaning', 'extortion', 'liquidation', 'recon'];
        const isAdvancedType = advancedMissionTypes.includes(missionTypeForCompletion || '');

        if (missionTypeForCompletion === 'heist') {
            baseCredits = 0; // Payout is handled via redemption
            baseXP = 7500;
            baseSP = 5;
            baseBP = 10;
            baseScrap = 100;
            baseComponents = 50;
            baseMotherboards = 3;
            baseAllegiance = 20;
            weaponCaseChance = 1.0;
            const payout = (missionForCompletion as HeistMissionOutput).payout;
            const walletPayload = { type: 'ENCRYPTED_WALLET', id: `HEIST-${Date.now()}`, payout };
            const encryptedString = btoa(JSON.stringify(walletPayload));
            setHandlerMessage(`Heist successful. Your encrypted payout has been transferred to your inventory. Redeem it on the Delivery screen. CODE: ${encryptedString}`);
        } else if (slot === 'main' && isNarrative) {
            baseCredits = 15000 + Math.floor(Math.random() * 5001);
            baseXP = 1000 + Math.floor(Math.random() * 501);
            baseSP += 2;
            baseBP += 2;
            baseScrap += 75;
            baseComponents += 40;
            baseMotherboards += 1;
            baseAllegiance = 15;
            if (Math.random() < 0.75) baseSP += 2;
            if (Math.random() < 0.50) baseBP += 3;
            if (Math.random() < 0.25) baseMotherboards += 1;
        } else if (isAdvancedType) {
            baseCredits = 7500 + Math.floor(Math.random() * 2501);
            baseXP = 500 + Math.floor(Math.random() * 251);
            baseSP += 2;
            baseBP += 1;
            baseScrap += 40;
            baseComponents += 25;
            weaponCaseChance = 0.4;
        } else {
            if (Math.random() < 0.25) baseSP += 1;
            if (Math.random() < 0.10) baseBP += 2;
            if (Math.random() < 0.05) baseMotherboards += 1;
        }
        
        if (isNarrative && isAdvancedType) {
            baseCredits = Math.ceil(baseCredits * 1.5);
            baseXP = Math.ceil(baseXP * 1.5);
            baseSP = Math.ceil(baseSP * 1.5);
            baseBP = Math.ceil(baseBP * 1.5);
            baseScrap = Math.ceil(baseScrap * 1.5);
            baseComponents = Math.ceil(baseComponents * 1.5);
            baseMotherboards = Math.ceil(baseMotherboards * 1.5);
        }

        // --- Mission Specific Adjustments ---
        if (missionTypeForCompletion === 'elimination') {
            const isInterceptMission = state.isInterceptMission;

            weaponCaseChance = isInterceptMission ? 0.75 : 0.25;
            if(isInterceptMission) {
                baseCredits = 25000;
                baseXP = 2000;
                baseSP += 5;
                baseAllegiance = 25;
                baseScrap += 100;
                baseComponents += 50;
                baseMotherboards += 2;
            } else {
                baseXP = 225;
                baseSP += 1;
                baseAllegiance = 15;
            }
        } else if (missionTypeForCompletion === 'sabotage') {
            activateSabotageBuff();
            baseXP = 200;
            baseComponents += 15;
        } else if (missionTypeForCompletion === 'acquisition') {
            pickupPackage(1);
            if (playerState.mod === 'mod_hacking_5') {
                pickupPackage(1);
            }
            baseXP = 210;
            baseSP += 1;
            baseAllegiance = 5;
            baseComponents += 5;
        } else if (missionTypeForCompletion === 'infiltration') {
            const infilMission = missionForCompletion as InfiltrationMissionOutput;
            const level = infilMission?.decryptionLevel || 1;
            pickupPackage(level);
            
            const xpByLevel = { 1: 225, 2: 350, 3: 650 };
            baseXP = xpByLevel[level];
            baseSP += level;
            baseComponents += level * 5;
        } else if (missionTypeForCompletion === 'liquidation') {
            pickupPackage(1, 'liquidation');
            baseXP = 225;
            baseAllegiance = 7;
            baseCredits += bonusReward;
        } else if (missionTypeForCompletion === 'network-attack') {
            baseXP = 225;
            baseAllegiance = 8;
            baseComponents += 20;
        } else if (missionTypeForCompletion === 'network-breach') {
            baseXP = 225;
            baseAllegiance = 9;
            baseComponents += 25;
        } else if (missionTypeForCompletion === 'extraction') {
            pickupPackage(1);
            baseXP = 225;
            baseAllegiance = 7;
            const lore = generateLore(faction);
            addLoreFile(lore);
        } else if (missionTypeForCompletion === 'extortion' && bonusData?.bonusAchieved) {
            baseCredits += 5000;
        }

        // --- Handle Gadget Drops ---
        const roll = Math.random() * 100;
        let droppedTier: Gadget['tier'] | null = null;
        if (roll < 0.25) droppedTier = 'Prototype';
        else if (roll < 1.25) droppedTier = 'Rare';
        else if (roll < 3.25) droppedTier = 'Uncommon';
        else if (roll < 6.25) droppedTier = 'Common';

        if (droppedTier) {
            const availableGadgets = allGadgets.filter(g => g.tier === droppedTier);
            if (availableGadgets.length > 0) {
                droppedGadget = availableGadgets[Math.floor(Math.random() * availableGadgets.length)];
            }
        }


        // --- Handle 20% unique item reward ---
        if (Math.random() < 0.20) {
            const uniqueRewards = allPrototypes.filter(p => p.craftable && !playerState.unlockedPrototypes.includes(p.id));
            if (uniqueRewards.length > 0) {
                const chosenItem = uniqueRewards[Math.floor(Math.random() * uniqueRewards.length)];
                addUnlockedPrototype(chosenItem.id);
                uniqueItem = chosenItem.name;
            }
        }


        // --- Apply Global Modifiers ---
        let finalCredits = baseCredits;
        if(activeBuffs.includes('crypto')) finalCredits *= 1.1;
        if (playerState.unlockedSkills.includes('hacking-3')) finalCredits += 50;
        if (playerState.unlockedSkills.includes('hacking-6')) finalCredits += 100;
        finalCredits *= allegianceMultiplier;
        if (hackingUltimateActive) finalCredits *= (playerState.unlockedSkills.includes('hacking-7') ? 1.30 : 1.25);
        if (isCritical) finalCredits *= 2;
        if (faction === 'The Network' && allegiance > 25) finalCredits *= 1.10; // Corporate Funding
        if (faction === 'The Network' && allegiance > 75 && missionTypeForCompletion === 'elimination') finalCredits *= 1.20; // High-Value Targets


        let finalXp = baseXP;
        if (activeBuffs.includes('xp')) finalXp *= 1.15;
        if (hackingUltimateActive) finalXp *= (playerState.unlockedSkills.includes('hacking-7') ? 1.30 : 1.25);
        if (isCritical) finalXp *= 2;

        let finalSp = baseSP;
        if (isCritical) finalSp *= 2;
        
        let finalBp = baseBP;
        if(activeBuffs.includes('fragments') && Math.random() < 0.05) finalBp += 1;

        const getsWeaponCase = Math.random() < weaponCaseChance;

        reward = { 
            sp: finalSp, 
            credits: Math.round(finalCredits), 
            bp: finalBp, 
            xp: Math.round(finalXp), 
            allegianceChange: baseAllegiance, 
            weaponCase: getsWeaponCase,
            scrap: baseScrap,
            electronicComponents: baseComponents,
            motherboards: baseMotherboards,
            rejectionDampeners: baseRejectionDampeners,
            mod: null,
            uniqueItem,
            gadget: droppedGadget,
            bonus: bonusReward,
        };
        
        // --- Process Rewards ---
        if (reward) {
            let sp = reward.sp;
            if (playerState.unlockedSkills.includes('ghost-2-5') && Math.random() < 0.1) {
                sp *= 2;
            }

            let finalRewardCredits = reward.credits;
            let finalRewardXp = reward.xp;
            let finalRewardSp = sp;

            if (playerState.mod === 'mod_ghost_4') { // System Omniscience
                finalRewardCredits *= 1.25;
                finalRewardXp *= 1.25;
                finalRewardSp *= 1.25;
            }
            if (playerState.mod === 'mod_ghost_3') { // Singularity Core
                finalRewardXp *= 2;
                finalRewardSp *= 2;
            }
            
            // Faction perk: Decryption Exploit
            if (playerState.faction === 'The Collective' && playerState.allegiance > 75 && Math.random() < 0.05) {
              finalRewardCredits *= 2;
              finalRewardXp *= 2;
              finalRewardSp *= 2;
              toast({
                title: "Decryption Exploit Triggered!",
                description: "Your Collective allegiance has doubled your decryption rewards.",
              });
            }

            addSkillPoints(Math.round(finalRewardSp));
            addCredits(Math.round(finalRewardCredits));
            addXp(Math.round(finalRewardXp));
            changeAllegiance(reward.allegianceChange);
            if (reward.weaponCase) addWeaponCase(1);
            if (reward.bp > 0) addBlueprintFragments(reward.bp);
            if (reward.scrap > 0) addScrap(reward.scrap);
            if (reward.electronicComponents > 0) addElectronicComponents(reward.electronicComponents);
            if (reward.motherboards > 0) addMotherboards(reward.motherboards);
            if (reward.rejectionDampeners > 0) addRejectionDampeners(reward.rejectionDampeners);
            if (reward.gadget) addGearItem(reward.gadget.id, 1);
            
            if (playerState.mod === 'mod_ghost_1' && Math.random() < 0.01) {
                addWeaponCase(1);
            }
            
            const modRoll = Math.random();
            let modDropChance = 0.05; // Base 5% chance
            const isInterceptMission = state.isInterceptMission; // Refined logic
            if (isInterceptMission) {
                modDropChance = 0.25; // 25% for intercept missions
            }
            
            if (modRoll < modDropChance) {
              const availableMods = allPrototypes.filter(p => p.type === 'Mod' && !p.craftable && !playerState.unlockedPrototypes.includes(p.id));
              if (availableMods.length > 0) {
                const droppedMod = availableMods[Math.floor(Math.random() * availableMods.length)];
                addUnlockedPrototype(droppedMod.id);
                reward.mod = droppedMod.name;
              }
            }
            
            const finalRewards: MissionRewards = {
                ...reward, 
                wasSuccess: true, 
                missionName,
                credits: Math.round(finalRewardCredits), 
                xp: Math.round(finalRewardXp), 
                sp: Math.round(finalRewardSp),
                bp: reward.bp,
            };
            
            setState(prevState => {
                let newState: MissionState = {...prevState, missionRewards: finalRewards, showCompletionDialog: true, completionDialogSlot: slot };
                if(slot === 'main') {
                    newState.mainMissionComplete = true;
                } else {
                    newState.contactMissionComplete = true;
                }
                return newState;
            });
            
            const rivalInteractionDelay = Math.random() * (240000 - 120000) + 120000;
            if (isNarrative && missionTypeForCompletion !== 'recruit-quartermaster') {
              setTimeout(() => {
                triggerRivalInteraction('completed_narrative_mission', `Completed a critical narrative mission.`);
              }, rivalInteractionDelay);
            } else if (isCritical) {
              setTimeout(() => {
                triggerRivalInteraction('completed_critical_contract', `Completed a high-stakes critical contract.`);
              }, rivalInteractionDelay);
            } else if (Math.random() < 0.2) { // 20% chance for regular missions
               setTimeout(() => {
                triggerRivalInteraction('completed_mission', `Completed a ${missionName} contract.`);
              }, rivalInteractionDelay);
            }
        } else {
             // This case is for non-mission nodes (Resource Drop, etc)
             // which are handled by usePlayerState directly.
             // No mission state to clear here.
        }

    }, [state, playerState, toast, addSkillPoints, addCredits, addXp, changeAllegiance, pickupPackage, addWeaponCase, addBlueprintFragments, addUnlockedPrototype, clearMissionState, activateSabotageBuff, incrementNarrativeCompletions, useVanishProtocol, setNarrativeMissionAvailability, triggerRivalInteraction, setHandlerMessage, addScrap, addElectronicComponents, addMotherboards, addLoreFile, setPlayerState, addGearItem, incrementMissionsCompleted, addRejectionDampeners]);
    
    // Effect to check for mission deadline
    useEffect(() => {
        if (!state.isCritical || !state.mainMissionDeadline || state.mainMissionComplete) {
            return;
        }

        const interval = setInterval(() => {
            if (new Date() > new Date(state.mainMissionDeadline!)) {
                toast({
                    title: 'Critical Contract Failed',
                    description: 'You ran out of time to complete the objective.',
                    variant: 'destructive',
                });
                clearMissionState('main');
            }
        }, 1000);

        return () => clearInterval(interval);

    }, [state.isCritical, state.mainMissionDeadline, state.mainMissionComplete, clearMissionState, toast]);

    const triggerNemesisIntercept = useCallback(() => {
        if (state.mainMission && !state.isNarrative) {
            setState(prevState => ({
                ...prevState,
                isInterceptMission: true,
            }));
            setHandlerMessage(`[INTERCEPT] Nemesis agent detected. They are attempting to interfere with your contract. Expect heavy resistance.`);
        }
    }, [state.mainMission, state.isNarrative, setHandlerMessage]);

    const value: MissionStateContext = {
        ...state,
        clearMissionState,
        acceptMission,
        handleCompleteMission,
        triggerNemesisIntercept,
    };

    return (
        <MissionStateContext.Provider value={value}>
            {children}
        </MissionStateContext.Provider>
    );
};

export const useMissionState = (): MissionStateContext => {
  const context = useContext(MissionStateContext);
  if (context === undefined) {
    throw new Error('useMissionState must be used within a MissionStateProvider');
  }
  return context;
}
