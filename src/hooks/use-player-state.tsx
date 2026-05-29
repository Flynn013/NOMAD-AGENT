'use client';

import { useState, useEffect, useCallback, createContext, useContext, ReactNode, useRef } from 'react';
import { type Prototype, allPrototypes, weaponBuffs, type WeaponBuff, type SilencerUpgrade, silencerBuffs } from '@/lib/prototypes';
import { allSkills } from '@/lib/skills';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';
import { type LoreDocument, generateLore, generateRivalResponse, getQuartermasterMissionIntro, getQuartermasterMissionComplete } from '@/lib/narrative';
import { type RivalDialogueOutput } from '@/ai/flows/generate-rival-dialogue';
import { type ContactMissionOutput } from '@/ai/flows/generate-contact-mission';
import { getRouteSnappedPoint } from '@/lib/route-snap';
import type { MapNode as ApiMapNode } from '@/context/map-provider';
import { allGadgets, type Gadget } from '@/lib/gadgets';
import { playSfx } from '@/lib/audio';


type SafeHouse = {
  latitude: number;
  longitude: number;
};

type ToastNotification = {
    id: string;
    title: string;
    description: string;
}

export type Faction = 'The Network' | 'The Collective' | 'The Runners';
export type Handler = 'ORACLE' | 'ECHO' | 'CR4SH';
export type Quartermaster = 'K' | 'Victor' | 'Unit X1Z';
export type RivalPersona = 'SILHOUETTE' | 'OVERRIDE' | 'Z';

export type MissionRange = 'testing' | 'rapid' | 'short' | 'medium' | 'long';

export type PlayerWeapon = {
    id: string;
    tier: number;
    buffs: WeaponBuff[];
};

export type SavedLoadout = {
    weaponId: string;
    gear1Id: string | null;
    gear2Id: string | null;
    modId: string | null;
    gadget1Id: string | null;
    gadget2Id: string | null;
}

type SecuredPackage = {
    id: string;
    level: 1 | 2 | 3;
    isTutorial?: boolean;
    type?: 'standard' | 'liquidation';
}

type IncomingAttack = {
    deadline: string;
}

type FactionOffer = {
    from: Faction;
    to: Faction;
    handler: Handler;
    bonus: number;
}

export type ContactType = 'Stealth' | 'Hacking' | 'Tech' | 'Scavenger' | 'Assassin';

export type Contact = {
    id: string;
    name: string;
    type: ContactType;
    lastMissionCompleted: string | null;
    relationshipScore: number;
    conversationHistory: { sender: 'player' | 'contact'; text: string }[];
};

export type ActiveMinigame = 'stealth' | 'tech' | 'hacking' | 'sabotage' | 'network-attack' | 'network-breach' | 'counter-hack' | 'infiltration' | 'extraction' | 'liquidation' | 'resource-drop' | 'intel-point' | 'hidden-stash' | 'social-engineering' | 'contact-mission' | 'transport-dropoff' | 'recon-dropoff';

type CraftingProject = {
    item: PlayerWeapon;
    completionTime: string;
};

type EquippedAugments = {
    [key: string]: any;
};

export type RivalState = {
    persona: RivalPersona;
    relationshipScore: number;
    activeChallenge: string | null;
    hasBeenIntroduced: boolean;
}

export type NemesisState = {
  name: string;
  faction: Faction;
  defeats: number;
  isActive: boolean;
  weakness: string | null;
  showdownMissionAvailable: boolean;
};

export type RivalInteraction = {
    conversationHistory: { sender: 'player' | 'rival'; text: string }[];
    isFinalMessage: boolean;
    challenge?: string | null;
    missionOffer?: Omit<ContactMissionOutput, 'conversation'> | null;
}

export type IncomingContactMission = {
    contactId: string;
    contactName: string;
    missionData: ContactMissionOutput;
};

export type CorruptedData = {
  id: string;
  string: string;
};

export type PlayerState = {
  codename: string | null;
  walletId: string | null;
  handler: Handler;
  quartermaster: Quartermaster;
  isQuartermasterRecruited: boolean;
  isDoctorRecruited: boolean;
  missionsCompleted: number;
  quartermasterMissionActive: boolean;
  level: number;
  xp: number;
  xpToNextLevel: number;
  skillPoints: number;
  unlockedSkills: string[];
  credits: number;
  blueprintFragments: number;
  scrap: number;
  electronicComponents: number;
  motherboards: number;
  rejectionDampeners: number;
  loreFiles: LoreDocument[];
  corruptedData: string[];
  redeemedCodes: string[];
  dynamicNodes: ApiMapNode[];
  unlockedPrototypes: string[];
  unlockedAugments: string[];
  equippedAugments: EquippedAugments;
  learnedBuffs: WeaponBuff[];
  craftingProject: CraftingProject | null;
  weapon: PlayerWeapon | null;
  weaponStash: PlayerWeapon[];
  gear1: string | null;
  gear2: string | null;
  mod: string | null;
  gear: Record<string, number>;
  ultimate1: string | null;
  ultimate2: string | null;
  ultimate3: string | null;
  seenTutorials: string[];
  faction: Faction;
  allegiance: number;
  safeHouses: SafeHouse[];
  unlockedContacts: Contact[];
  contactNodes: any[]; 
  socialEngineeringCooldown: string | null;
  cryptoMinerCooldown: string | null;
  ultimateCooldowns: {
    stealth: string | null;
    tech: string | null;
    hacking: string | null;
  };
   ultimateCharges: {
    stealth: number;
    tech: number;
    hacking: number;
  };
  activeGear: {
    cloak: boolean;
  };
  successfulDecryptions: number;
  packages: SecuredPackage[];
  weaponCases: number;
  missionRange: MissionRange;
  reconDrones: number;
  reconDroneCooldown: string | null;
  notifications: ToastNotification[];
  incomingAttack: IncomingAttack | null;
  factionOffer: FactionOffer | null;
  rival: RivalState | null;
  nemesis: NemesisState | null;
  rivalInteraction: RivalInteraction | null;
  handlerMessage: string | null;
  incomingContactMission: IncomingContactMission | null;
  contactOfferCooldown: string | null;
  showCriticalContractIntro: boolean;
  lastAttackTimestamp: number | null;
  sabotageBuffDeadline: string | null;
  narrativeCompletions: number;
  isNarrativeMissionAvailable: boolean;
  vanishProtocolUsed: boolean;
  pulseCooldown: string | null;
  quantumComputerCharges: number;
  quantumComputerCooldown: string | null;
  rivalEngagements: number;
  sidebarPosition: 'left' | 'right';
  uiColor: string;
  lastHeistLevel: number | null;
  gadget1: string | null;
  gadget2: string | null;
  gadgetUses: Record<string, number>;
  savedLoadouts: (SavedLoadout | null)[];
  contactMessages: Record<string, { role: 'user' | 'npc', text: string, timestamp: string }[]>;
};

const calculateXpForNextLevel = (level: number) => {
  return Math.floor(150 * Math.pow(level, 1.8));
}

const generateWalletId = () => {
    const segments = [
        Math.random().toString(36).substring(2, 6),
        Math.random().toString(36).substring(2, 6),
        Math.random().toString(36).substring(2, 6),
        Math.random().toString(36).substring(2, 6)
    ];
    return `NA-${segments.join('-').toUpperCase()}`;
};

const defaultState: PlayerState = { codename: null, walletId: null, handler: 'ORACLE', quartermaster: 'K', isQuartermasterRecruited: false, isDoctorRecruited: false, missionsCompleted: 0, quartermasterMissionActive: false, level: 1, xp: 0, xpToNextLevel: calculateXpForNextLevel(1), skillPoints: 0, unlockedSkills: [], credits: 1000, blueprintFragments: 0, scrap: 0, electronicComponents: 0, motherboards: 0, rejectionDampeners: 0, loreFiles: [], corruptedData: [], redeemedCodes: [], dynamicNodes: [], unlockedPrototypes: [], unlockedAugments: [], equippedAugments: {}, learnedBuffs: [], craftingProject: null, weapon: {id: 'silencer', tier: 1, buffs: []}, weaponStash: [], gear1: null, gear2: null, mod: null, gear: {}, ultimate1: null, ultimate2: null, ultimate3: null, seenTutorials: [], faction: 'The Network', allegiance: 50, safeHouses: [], unlockedContacts: [], contactNodes: [], socialEngineeringCooldown: null, cryptoMinerCooldown: null, ultimateCooldowns: { stealth: null, tech: null, hacking: null }, ultimateCharges: { stealth: 1, tech: 1, hacking: 1 }, activeGear: { cloak: false }, successfulDecryptions: 0, packages: [], weaponCases: 0, missionRange: 'medium', reconDrones: 3, reconDroneCooldown: null, notifications: [], incomingAttack: null, factionOffer: null, rival: null, nemesis: null, rivalInteraction: null, handlerMessage: null, incomingContactMission: null, contactOfferCooldown: null, showCriticalContractIntro: false, lastAttackTimestamp: null, sabotageBuffDeadline: null, narrativeCompletions: 0, isNarrativeMissionAvailable: false, vanishProtocolUsed: false, pulseCooldown: null, quantumComputerCharges: 4, quantumComputerCooldown: null, rivalEngagements: 0, sidebarPosition: 'left', uiColor: '', lastHeistLevel: null, gadget1: null, gadget2: null, gadgetUses: {}, savedLoadouts: [null, null, null], contactMessages: {} };

type TrainingProgram = 'stealth' | 'tech' | 'hacking' | 'sabotage' | 'network-attack' | 'network-breach' | 'counter-hack' | 'infiltration' | 'extraction' | 'liquidation' | 'resource-drop' | 'intel-point' | 'hidden-stash' | 'social-engineering' | 'contact-mission' | 'transport-dropoff' | 'recon-dropoff';

type PlayerStateContextType = {
    playerState: PlayerState;
    isPlayerStateLoading: boolean;
    setInitialIdentity: (codename: string, faction: Faction) => void;
    addSkillPoints: (points: number) => void;
    addCredits: (amount: number) => void;
    spendCredits: (amount: number) => void;
    unlockSkill: (skillId: string, cost: number) => void;
    addBlueprintFragments: (amount: number) => void;
    spendBlueprintFragments: (amount: number) => void;
    addScrap: (amount: number) => void;
    addElectronicComponents: (amount: number) => void;
    addMotherboards: (amount: number) => void;
    craftPrototype: (prototypeId: string, cost: number) => void;
    equipItem: (item: PlayerWeapon | Prototype, slot?: 'gear1' | 'gear2' | 'mod') => void;
    unequipItem: (item: PlayerWeapon | Prototype) => void;
    addUnlockedPrototype: (prototypeId: string) => void;
    purchaseAugment: (augmentId: string, cryptoCost: number, motherboardCost: number, rejectionDampenerCost: number) => void;
    equipAugment: (slot: string, augmentId: string) => void;
    unequipAugment: (slot: string) => void;
    addGearItem: (itemId: string, quantity: number) => void;
    addXp: (amount: number) => void;
    markTutorialAsSeen: (tutorialId: string) => void;
    changeAllegiance: (amount: number, forFaction?: Faction) => void;
    addSafeHouse: (latitude: number, longitude: number) => void;
    removeSafeHouse: (index: number) => void;
    unlockContact: (contactId: string) => void;
    updateContact: (contactId: string, updates: Partial<Omit<Contact, 'id'>>) => void;
    setContactMissionCooldown: (contactId: string) => void;
    setSocialEngineeringCooldown: (isScramblerActive: boolean) => void;
    startTrainingProgram: (program: TrainingProgram, success: boolean) => void;
    incrementSuccessfulDecryptions: () => void;
    pickupPackage: (level?: 1 | 2 | 3, type?: 'standard' | 'liquidation') => void;
    dropPackage: (packageId: string, success: boolean, isInsideSafeHouse: boolean) => void;
    upgradeWeapon: (tier: number, cryptoCost: number, fragmentCost: number) => void;
    addWeaponCase: (amount: number) => void;
    openWeaponCase: () => void;
    setMissionRange: (range: MissionRange) => void;
    addReconDrone: (amount: number) => void;
    useReconDrone: () => void;
    addWeaponToStash: (weapon: PlayerWeapon) => void;
    initiateCounterHack: () => void;
    resolveAttack: () => void;
    applyAttackPenalty: () => void;
    activateUltimate: (tree: 'stealth' | 'tech' | 'hacking') => void;
    sellWeapon: (weapon: PlayerWeapon) => void;
    sellMod: (modId: string) => void;
    recycleItem: (item: PlayerWeapon | { id: string }) => void;
    startCrafting: (baseWeaponId: string, selectedBuffs: WeaponBuff[], costs: { crypto: number; scrap: number; motherboards: number; }) => void;
    claimCraftedItem: () => void;
    collectNodeRewards: (nodeType: string, isDrone?: boolean, isEngage?: boolean) => void;
    respondToFactionOffer: (accept: boolean) => void;
    clearCriticalContractIntro: () => void;
    clearHandlerMessage: () => void;
    setIncomingContactMission: (offer: IncomingContactMission) => void;
    clearIncomingContactMission: (accepted: boolean) => void;
    triggerRivalInteraction: (triggerEvent: string, recentActionsSummary: string) => Promise<void>;
    respondToRival: (responseText: string) => Promise<void>;
    clearRivalInteraction: () => void;
    activateSabotageBuff: () => void;
    incrementNarrativeCompletions: () => void;
    resetPlayerState: () => void;
    setNarrativeMissionAvailability: (isAvailable: boolean) => void;
    useVanishProtocol: () => void;
    triggerPulseScan: () => void;
    useQuantumCharge: () => void;
    completeContactMission: (contactId: string) => void;
    addLoreFile: (file: LoreDocument) => void;
    redeemTransferCode: (code: string) => void;
    setSidebarPosition: (position: 'left' | 'right') => void;
    setUiColor: (colorClass: string) => void;
    setPlayerState: React.Dispatch<React.SetStateAction<PlayerState>>;
    equipGadget: (gadgetId: string, slot: 'gadget1' | 'gadget2') => void;
    unequipGadget: (slot: 'gadget1' | 'gadget2') => void;
    useGadget: (slot: 'gadget1' | 'gadget2') => boolean;
    saveLoadout: (index: number) => void;
    equipLoadout: (index: number) => void;
    addRejectionDampeners: (amount: number) => void;
    incrementMissionsCompleted: () => void;
    forceSaveState: () => void;
    addContactMessage: (contactId: string, message: { role: 'user' | 'npc', text: string }) => void;
};

const PlayerStateContext = createContext<PlayerStateContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'nomad_agent_local_profile';

const generateContactNodes = async (baseLat: number, baseLon: number) => {
    const contacts: Omit<Contact, 'lastMissionCompleted' | 'relationshipScore' | 'conversationHistory'>[] = [
      { id: 'contact_whisper', name: 'Whisper', type: 'Stealth' },
      { id: 'contact_syntax', name: 'Syntax', type: 'Hacking' },
      { id: 'contact_gearz', name: 'Gearz', type: 'Tech' },
      { id: 'contact_rat', name: 'Rat', type: 'Scavenger' },
      { id: 'contact_silas', name: 'Silas', type: 'Assassin' },
    ];
    const newContactNodes = [];

    for (const contact of contacts) {
        let snappedLocation: {latitude: number, longitude: number} | null = null;
        let attempt = 0;
        while (attempt < 10 && !snappedLocation) {
            const distance = 45 + Math.random() * (250 - 45);
            snappedLocation = await getRouteSnappedPoint(baseLat, baseLon, Math.random() * 360, distance);
            attempt++;
        }

        if (snappedLocation) {
            newContactNodes.push({
                id: contact.id,
                name: contact.name,
                type: contact.type,
                location: snappedLocation,
                description: `A ${contact.type} specialist known as ${contact.name}.`,
            });
        }
    }
    return newContactNodes;
};

export const PlayerStateProvider = ({ children }: { children: ReactNode }) => {
  const [playerState, setPlayerState] = useState<PlayerState>(defaultState);
  const [isPlayerStateLoading, setIsPlayerStateLoading] = useState(true);
  const { toast } = useToast();
  const [lastToastMessage, setLastToastMessage] = useState<{title: string, description: string, variant?: 'default' | 'destructive'} | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const forceSaveState = useCallback(() => {
    if (!isPlayerStateLoading && playerState.codename) {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(playerState));
      } catch (error) {
        console.error('Error writing to local storage during force save', error);
      }
    }
  }, [isPlayerStateLoading, playerState]);

  useEffect(() => {
    if (lastToastMessage) {
        toast(lastToastMessage);
        setLastToastMessage(null);
    }
  }, [lastToastMessage, toast]);

  useEffect(() => {
    let initialState: PlayerState;
    try {
      const item = localStorage.getItem(LOCAL_STORAGE_KEY);
      initialState = item ? { ...defaultState, ...JSON.parse(item) } : defaultState;

      if (initialState.codename && !initialState.walletId) {
        initialState.walletId = generateWalletId();
      }

    } catch (error) {
      console.error('Error reading local profile', error);
      initialState = defaultState;
    }
    setPlayerState(initialState);
    setIsPlayerStateLoading(false);
  }, []);


  useEffect(() => {
    if (!isPlayerStateLoading && playerState.codename) {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      debounceTimeoutRef.current = setTimeout(() => {
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(playerState));
        } catch (error) {
          console.error('Error writing to local profile', error);
        }
      }, 30000); // 30-second debounce for auto-save
    }

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [playerState, isPlayerStateLoading]);

  // Migration for local contacts
  useEffect(() => {
    if (playerState && playerState.codename) {
      if (playerState.unlockedContacts.length === 0) {
        let defaultContact: Contact;
        switch (playerState.faction) {
          case 'The Network':
            defaultContact = { id: 'contact_k', name: 'K', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
            break;
          case 'The Collective':
            defaultContact = { id: 'contact_x1z', name: 'Unit X1Z', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
            break;
          case 'The Runners':
            defaultContact = { id: 'contact_wrench', name: 'Victor', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
            break;
          default:
            defaultContact = { id: 'contact_k', name: 'K', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
        }
        setPlayerState(prev => ({...prev, unlockedContacts: [defaultContact]}));
      }
    }
  }, [playerState.codename, playerState.faction, playerState.unlockedContacts.length]);

  useEffect(() => {
    if (playerState?.notifications.length > 0) {
      playerState.notifications.forEach(notification => {
        toast({
          title: notification.title,
          description: notification.description
        });
      });
      setPlayerState(prevState => ({ ...prevState!, notifications: [] }));
    }
  }, [playerState, toast]);

    useEffect(() => {
        const processCryptoMiner = () => {
            setPlayerState(prevState => {
                if (!prevState || prevState.mod !== 'mod_tech_1' || !prevState.cryptoMinerCooldown) {
                    if (prevState && prevState.mod === 'mod_tech_1' && !prevState.cryptoMinerCooldown) {
                        return { ...prevState, cryptoMinerCooldown: new Date().toISOString() };
                    }
                    return prevState;
                }

                const now = new Date().getTime();
                const cooldownEnd = new Date(prevState.cryptoMinerCooldown).getTime();
                const SIX_HOURS_IN_MS = 6 * 60 * 60 * 1000;

                if (now >= cooldownEnd) {
                    const intervalsPassed = Math.floor((now - cooldownEnd) / SIX_HOURS_IN_MS) + 1;
                    const cryptoGained = intervalsPassed * 2500;
                    const newCooldown = new Date(cooldownEnd + intervalsPassed * SIX_HOURS_IN_MS).toISOString();
                    
                    const newNotifications: ToastNotification[] = [...prevState.notifications];
                    if (cryptoGained > 0) {
                         newNotifications.push({
                            id: `crypto-miner-${now}`,
                            title: "Crypto Miner",
                            description: `Passively generated ${cryptoGained.toLocaleString()} Crypto.`,
                        });
                    }

                    return {
                        ...prevState,
                        credits: prevState.credits + cryptoGained,
                        cryptoMinerCooldown: newCooldown,
                        notifications: newNotifications,
                    };
                }
                return prevState;
            });
        };

        processCryptoMiner();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                processCryptoMiner();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, []);

    useEffect(() => {
        const checkDroneCooldown = () => {
            setPlayerState(prevState => {
                if (!prevState || !prevState.reconDroneCooldown) return prevState;
                const now = new Date().getTime();
                const cooldownEnd = new Date(prevState.reconDroneCooldown).getTime();
                if (now >= cooldownEnd) {
                    return {
                        ...prevState,
                        reconDrones: 3,
                        reconDroneCooldown: null,
                        notifications: [
                            ...prevState.notifications,
                            {
                                id: `recon-recharged-${Date.now()}`,
                                title: "Recon Drones Recharged",
                                description: "3 drones are available for deployment."
                            }
                        ]
                    };
                }
                return prevState;
            });
        };
        checkDroneCooldown();
        const intervalId = setInterval(checkDroneCooldown, 60 * 1000);
        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
      const interval = setInterval(() => {
        setPlayerState(prevState => {
          if (!prevState || !prevState.quantumComputerCooldown || new Date() < new Date(prevState.quantumComputerCooldown)) return prevState;
          return {
            ...prevState,
            quantumComputerCharges: 4,
            quantumComputerCooldown: null,
            notifications: [
              ...prevState.notifications,
              {
                id: `quantum-recharged-${Date.now()}`,
                title: "Quantum Computer Recharged",
                description: "All 4 remote access charges are available."
              }
            ]
          }
        })
      }, 60000);
      return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const decayInterval = setInterval(() => {
            setPlayerState(prevState => {
                if (prevState && prevState.rivalEngagements > 0) {
                    return {
                        ...prevState,
                        rivalEngagements: Math.max(0, prevState.rivalEngagements - 1)
                    };
                }
                return prevState;
            });
        }, 30 * 60 * 1000);
        return () => clearInterval(decayInterval);
    }, []);

  
  const setInitialIdentity = useCallback((codename: string, faction: Faction) => {
    let allegiance: number;
    let handler: Handler;
    let quartermaster: Quartermaster;
    let defaultContact: Contact;
    let rivalPersona: RivalPersona;
    
    switch (faction) {
        case 'The Network':
            allegiance = 50; handler = 'ORACLE'; quartermaster = 'K'; rivalPersona = 'SILHOUETTE';
            defaultContact = { id: 'contact_k', name: 'K', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
            break;
        case 'The Collective':
            allegiance = -50; handler = 'ECHO'; quartermaster = 'Unit X1Z'; rivalPersona = 'OVERRIDE';
            defaultContact = { id: 'contact_x1z', name: 'Unit X1Z', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
            break;
        case 'The Runners':
            allegiance = 1; handler = 'CR4SH'; quartermaster = 'Victor'; rivalPersona = 'Z';
            defaultContact = { id: 'contact_wrench', name: 'Victor', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
            break;
        default:
            allegiance = 50; handler = 'ORACLE'; quartermaster = 'K'; rivalPersona = 'SILHOUETTE';
            defaultContact = { id: 'contact_k', name: 'K', type: 'Tech', lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] };
    }
    
    const newState: PlayerState = { 
        ...defaultState, 
        codename, 
        walletId: generateWalletId(),
        faction, 
        allegiance, 
        handler,
        quartermaster,
        unlockedContacts: [defaultContact],
        weaponCases: 1,
        credits: 2500,
        xp: 0,
        rival: {
            persona: rivalPersona,
            relationshipScore: 0,
            activeChallenge: null,
            hasBeenIntroduced: false,
        },
    };
    setPlayerState(newState);
  }, []);

  const addCredits = useCallback((amount: number) => {
    setPlayerState(prevState => ({ ...prevState, credits: prevState.credits + amount }));
  }, []);

  const spendCredits = useCallback((amount: number) => {
    setPlayerState(prevState => {
      if (prevState.credits >= amount) {
        return { ...prevState, credits: prevState.credits - amount };
      }
      return prevState;
    });
  }, []);

  const markTutorialAsSeen = useCallback((tutorialId: string) => {
    setPlayerState((prevState) => {
      if (!prevState || prevState.seenTutorials.includes(tutorialId)) {
        return prevState;
      }
      return {
        ...prevState,
        seenTutorials: [...prevState.seenTutorials, tutorialId],
      };
    });
  }, []);

  const setSocialEngineeringCooldown = useCallback((isScramblerActive: boolean) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      const now = new Date();
      let cooldownDuration = 60;
      if(prevState.mod === 'mod_tech_5') cooldownDuration *= 0.5;
      if(isScramblerActive) cooldownDuration *= 0.75;
      if (prevState.gear1 === 'ghost_gear_3' || prevState.gear2 === 'ghost_gear_3') cooldownDuration *= 0.9;
      now.setMinutes(now.getMinutes() + cooldownDuration);
      return { ...prevState, socialEngineeringCooldown: now.toISOString() };
    });
  }, []);
  
 const startTrainingProgram = useCallback((program: TrainingProgram, success: boolean) => {
    setPlayerState(prevState => ({
        ...prevState,
        notifications: [...prevState.notifications, {
            id: `training-${success ? 'success' : 'fail'}-${Date.now()}`,
            title: `Training Program ${success ? 'Complete' : 'Failed'}`,
            description: `Practice ${success ? 'complete' : 'failed'}.`
        }],
    }));
  }, []);

  const changeAllegiance = useCallback((amount: number) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      let newAllegiance = prevState.allegiance + amount;
      newAllegiance = Math.max(-100, Math.min(100, newAllegiance));
      let newState = { ...prevState, allegiance: newAllegiance };
      if(newAllegiance < -25 && !prevState.factionOffer) {
        const currentFaction = prevState.faction;
        const potentialFactions: Faction[] = (['The Network', 'The Collective', 'The Runners'] as Faction[]).filter(f => f !== currentFaction);
        const toFaction = potentialFactions[Math.floor(Math.random() * potentialFactions.length)];
        let handler: Handler;
        let bonus = 10000 + (prevState.allegiance * 100);
        switch (toFaction) {
          case 'The Network': handler = 'ORACLE'; break;
          case 'The Collective': handler = 'ECHO'; break;
          case 'The Runners': handler = 'CR4SH'; break;
        }
        newState.factionOffer = { from: currentFaction, to: toFaction, handler, bonus: Math.round(bonus) };
      }
      return newState;
    });
  }, []);

  const respondToFactionOffer = useCallback((accept: boolean) => {
    setPlayerState(prevState => {
      if (!prevState || !prevState.factionOffer) return prevState;
      const { to, bonus } = prevState.factionOffer;
      let newState = { ...prevState };
      if (accept) {
        let newHandler: Handler;
        let newAllegiance: number;
        switch(to) {
          case 'The Network': newHandler = 'ORACLE'; newAllegiance = 25; break;
          case 'The Collective': newHandler = 'ECHO'; newAllegiance = -25; break;
          case 'The Runners': newHandler = 'CR4SH'; newAllegiance = 0; break;
        }
        newState.faction = to;
        newState.handler = newHandler;
        newState.allegiance = newAllegiance;
        newState.credits += bonus;
        newState.notifications.push({ id: `faction-switch-${Date.now()}`, title: 'Faction Allegiance Switched', description: `You have joined ${to}. Bonus of ${bonus} Crypto received.` });
      } else {
        newState.allegiance = Math.min(prevState.allegiance + 25, 25);
        newState.notifications.push({ id: `faction-deny-${Date.now()}`, title: 'Offer Denied', description: `Loyalty to ${prevState.faction} reaffirmed.` });
      }
      newState.factionOffer = null;
      return newState;
    });
  }, []);

  const triggerRivalInteraction = useCallback(async (triggerEvent: string, recentActionsSummary: string) => {
    const delay = Math.random() * (240000 - 120000) + 120000;
    setTimeout(() => {
        setPlayerState(prevState => {
            if (!prevState || !prevState.rival || prevState.rivalInteraction) return prevState;
            const response = generateRivalResponse(prevState.rival!.persona, prevState.codename || 'Agent', prevState.rival!.relationshipScore, recentActionsSummary);
            setPlayerState(current => !current ? null : ({
                ...current,
                rivalInteraction: { conversationHistory: [{ sender: 'rival', text: response.response }], isFinalMessage: response.isFinalMessage, challenge: response.challenge, missionOffer: response.missionOffer }
            }));
            return prevState;
        });
    }, delay);
  }, []);

  const addXp = useCallback((amount: number) => {
    setPlayerState(prevState => {
        if (!prevState) return null;
        let currentXp = prevState.xp + amount;
        let currentLevel = prevState.level;
        let currentSkillPoints = prevState.skillPoints;
        let xpForNext = prevState.xpToNextLevel;
        let levelUpOccurred = false;
        let factionOffer: FactionOffer | null = prevState.factionOffer;
        let shouldShowCriticalIntro = prevState.showCriticalContractIntro;
        let newIsNarrativeMissionAvailable = prevState.isNarrativeMissionAvailable;
        let newHandlerMessage = prevState.handlerMessage;

        while (currentXp >= xpForNext) {
            levelUpOccurred = true;
            const oldLevel = currentLevel;
            currentXp -= xpForNext;
            currentLevel++;
            if (oldLevel === 4 && currentLevel === 5) shouldShowCriticalIntro = true;
            if ((currentLevel <= 12 && currentLevel % 2 === 0) || currentLevel > 12) newIsNarrativeMissionAvailable = true;
            let pointsEarned = (currentLevel <= 5) ? 1 : (currentLevel <= 15) ? 2 : 3;
            if (prevState.unlockedSkills.includes('ghost-2-5') && Math.random() < 0.1) pointsEarned *= 2;
            currentSkillPoints += pointsEarned;
            xpForNext = calculateXpForNextLevel(currentLevel);
            if (currentLevel % 5 === 0) triggerRivalInteraction('leveled_up', `Reached level ${currentLevel}.`);
        }

        if (levelUpOccurred) {
            playSfx('level_up');
            prevState.notifications.push({ id: `level-up-${currentLevel}`, title: "Level Up!", description: `You have reached level ${currentLevel}.` });
        }
        if (newIsNarrativeMissionAvailable && !prevState.isNarrativeMissionAvailable) newHandlerMessage = "A mission of critical importance is now available.";
        
        return {
            ...prevState,
            xp: currentXp,
            level: currentLevel,
            skillPoints: currentSkillPoints,
            xpToNextLevel: xpForNext,
            isNarrativeMissionAvailable: newIsNarrativeMissionAvailable,
            factionOffer: factionOffer,
            handlerMessage: newHandlerMessage,
            showCriticalContractIntro: shouldShowCriticalIntro,
        };
    });
}, [triggerRivalInteraction]);

  const incrementNarrativeCompletions = useCallback(() => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      const newCompletions = prevState.narrativeCompletions + 1;
      let newState = { ...prevState, narrativeCompletions: newCompletions };
      if (newCompletions === 2 && prevState.rival && !prevState.rival.hasBeenIntroduced) {
        triggerRivalInteraction('initial_contact', `Completed second narrative mission.`);
        newState.rival = { ...newState.rival, hasBeenIntroduced: true };
      }
      return newState;
    });
  }, [triggerRivalInteraction]);


  const addSkillPoints = useCallback((points: number) => {
    setPlayerState((prevState) => ({ ...prevState, skillPoints: prevState.skillPoints + points }));
  }, []);
  
  const addScrap = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, scrap: prevState.scrap + amount }));
  }, []);

  const addElectronicComponents = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, electronicComponents: prevState.electronicComponents + amount }));
  }, []);

  const addMotherboards = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, motherboards: prevState.motherboards + amount }));
  }, []);

  const addRejectionDampeners = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, rejectionDampeners: prevState.rejectionDampeners + amount }));
  }, []);
  
  const addBlueprintFragments = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, blueprintFragments: prevState.blueprintFragments + amount }));
  }, []);

  const spendBlueprintFragments = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, blueprintFragments: prevState.blueprintFragments - amount }));
  }, []);

  const incrementSuccessfulDecryptions = useCallback(() => {
    setPlayerState(prevState => ({ ...prevState, successfulDecryptions: prevState.successfulDecryptions + 1 }));
  }, []);


 const unlockSkill = useCallback((skillId: string, cost: number) => {
        setPlayerState(prevState => {
          if (!prevState) return null;
            if (prevState.skillPoints >= cost && !prevState.unlockedSkills.includes(skillId)) {
                const skill = allSkills.find(s => s.id === skillId);
                if (skill) {
                    let newState = {
                        ...prevState,
                        skillPoints: prevState.skillPoints - cost,
                        unlockedSkills: [...prevState.unlockedSkills, skillId],
                        notifications: [...prevState.notifications, { id: `skill-unlocked-${skillId}`, title: "Skill Unlocked", description: `You have unlocked: ${skill.name}` }],
                    };
                    if (skill.tier === 'ultimate') {
                       if (skill.tree !== 'Ghost') {
                         if (!newState.ultimate1) newState.ultimate1 = skillId;
                         else if (!newState.ultimate2) newState.ultimate2 = skillId;
                         else if (!newState.ultimate3) newState.ultimate3 = skillId;
                       }
                    }
                    return newState;
                }
            }
            return prevState;
        });
    }, []);
  
  const craftPrototype = useCallback((prototypeId: string, cost: number) => {
    setPlayerState((prevState) => {
      if (!prevState) return null;
        if (prevState.blueprintFragments >= cost && !prevState.unlockedPrototypes.includes(prototypeId)) {
            const craftedItem = allPrototypes.find(p => p.id === prototypeId);
            return {
                ...prevState,
                blueprintFragments: prevState.blueprintFragments - cost,
                unlockedPrototypes: [...prevState.unlockedPrototypes, prototypeId],
                notifications: [...prevState.notifications, { id: `prototype-crafted-${prototypeId}`, title: 'Prototype Assembled', description: `${craftedItem?.name} is ready.` }],
            };
        }
        return prevState;
    });
}, []);
  
  const addUnlockedPrototype = useCallback((prototypeId: string) => {
    setPlayerState((prevState) => {
      if (!prevState) return null;
       if (!prevState.unlockedPrototypes.includes(prototypeId)) {
        return { ...prevState, unlockedPrototypes: [...prevState.unlockedPrototypes, prototypeId] };
      }
      return prevState;
    });
  }, []);

  const purchaseAugment = useCallback((augmentId: string, cryptoCost: number, motherboardCost: number, rejectionDampenerCost: number) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      if (prevState.credits >= cryptoCost && prevState.motherboards >= motherboardCost && prevState.rejectionDampeners >= rejectionDampenerCost && !prevState.unlockedAugments.includes(augmentId)) {
        return {
          ...prevState,
          credits: prevState.credits - cryptoCost,
          motherboards: prevState.motherboards - motherboardCost,
          rejectionDampeners: prevState.rejectionDampeners - rejectionDampenerCost,
          unlockedAugments: [...prevState.unlockedAugments, augmentId],
        };
      }
      return prevState;
    });
  }, []);

  const equipAugment = useCallback((slot: string, augmentId: string) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        const newEquipped = { ...prevState.equippedAugments };
        if (augmentId) newEquipped[slot] = augmentId;
        else delete newEquipped[slot];
        return { ...prevState, equippedAugments: newEquipped };
    });
  }, []);

  const unequipAugment = useCallback((slot: string) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        const newEquipped = { ...prevState.equippedAugments };
        delete newEquipped[slot];
        return { ...prevState, equippedAugments: newEquipped };
    });
  }, []);

  const addGearItem = useCallback((itemId: string, quantity: number) => {
    setPlayerState((prevState) => {
      if (!prevState) return null;
      const newGear = { ...prevState.gear };
      newGear[itemId] = (newGear[itemId] || 0) + quantity;
      return { ...prevState, gear: newGear };
    });
  }, []);

  const pickupPackage = useCallback((level: 1 | 2 | 3 = 1, type: 'standard' | 'liquidation' = 'standard') => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        if (prevState.packages.length >= 10) {
            return {...prevState, notifications: [...prevState.notifications, { id: `pk-full-${Date.now()}`, title: "Inventory Full", description: `10 package limit reached.` }]};
        }
        return {...prevState, packages: [...prevState.packages, { id: `pkg-${Date.now()}-${Math.random()}`, level, type }] };
    });
  }, []);

  const initiateCounterHack = useCallback(() => {
    setPlayerState(prevState => {
      if (!prevState || prevState.narrativeCompletions < 2) return prevState;
      if (prevState.gear1 === 'ghost_gear_6' || prevState.gear2 === 'ghost_gear_6') return prevState;
      if (prevState.incomingAttack) return prevState;
      if (prevState.sabotageBuffDeadline && new Date() < new Date(prevState.sabotageBuffDeadline)) return prevState;
      if (prevState.gear1 === 'ghost_gear_4' || prevState.gear2 === 'ghost_gear_4') return prevState;
      
      const now = new Date();
      const fifteenMinutes = 15 * 60 * 1000;
      if (prevState.lastAttackTimestamp && (now.getTime() - prevState.lastAttackTimestamp) < fifteenMinutes) return prevState;

      const deadline = new Date(now.getTime() + 60 * 1000);
      const delay = Math.random() * (240000 - 120000) + 120000;
      setTimeout(() => {
        setPlayerState(current => (!current ? null : ({
          ...current,
          incomingAttack: { deadline: deadline.toISOString() },
          lastAttackTimestamp: now.getTime()
        })));
      }, delay);
      return prevState;
    });
  }, []);

  const dropPackage = useCallback((packageId: string, success: boolean, isInsideSafeHouse: boolean) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      const pkg = prevState.packages.find(p => p.id === packageId);
      const newPackages = prevState.packages.filter(p => p.id !== packageId);
      if (success) {
        let newState = { ...prevState, packages: newPackages, successfulDecryptions: prevState.successfulDecryptions + 1 };
        if (prevState.gear1 === 'ghost_gear_6' || prevState.gear2 === 'ghost_gear_6') return newState;
        if (!isInsideSafeHouse && !pkg?.isTutorial) {
            const baseDelay = 120000 + Math.random() * 120000;
            setTimeout(() => initiateCounterHack(), baseDelay);
        }
        return newState;
      }
      return { ...prevState, packages: newPackages };
    });
  }, [initiateCounterHack]);

  const resolveAttack = useCallback(() => {
    setPlayerState(prevState => ({ ...prevState, incomingAttack: null }));
  }, []);

  const applyAttackPenalty = useCallback(() => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        let newState = { ...prevState, incomingAttack: null };
        if (newState.packages.length > 0) newState.packages.pop();
        else if (newState.credits > 1000) newState.credits = Math.max(0, newState.credits - 1000);
        else if (newState.blueprintFragments > 0) newState.blueprintFragments -= 1;
        return newState;
    });
  }, []);

  const addWeaponCase = useCallback((amount: number) => {
    setPlayerState((prevState) => ({ ...prevState, weaponCases: (prevState.weaponCases || 0) + 1 }));
  }, []);
  
  const openWeaponCase = useCallback(() => {
    setPlayerState((prevState) => prevState && prevState.weaponCases > 0 ? ({ ...prevState, weaponCases: prevState.weaponCases - 1 }) : prevState);
  }, []);

  const addReconDrone = useCallback((amount: number) => {
    setPlayerState(prevState => ({ ...prevState, reconDrones: (prevState.reconDrones || 0) + amount }));
  }, []);

  const useReconDrone = useCallback(() => {
    setPlayerState(prevState => {
        if (!prevState || prevState.reconDrones <= 0) return prevState;
        const newDroneCount = prevState.reconDrones - 1;
        let newCooldown: string | null = prevState.reconDroneCooldown;
        if (newDroneCount === 0) newCooldown = new Date(new Date().getTime() + 24 * 60 * 60 * 1000).toISOString();
        return { ...prevState, reconDrones: newDroneCount, reconDroneCooldown: newCooldown };
    });
  }, []);

  const addWeaponToStash = useCallback((weapon: PlayerWeapon) => {
    setPlayerState(prevState => ({ ...prevState, weaponStash: [...(prevState.weaponStash || []), weapon] }));
  }, []);


 const equipItem = useCallback((item: PlayerWeapon | Prototype, slot?: 'gear1' | 'gear2' | 'mod') => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        const newState = { ...prevState };
        const currentEquipped = newState.weapon;
        if ('tier' in item) {
            const stashedWeapon = item as PlayerWeapon;
            const stashIndex = newState.weaponStash.findIndex(w => w.id === stashedWeapon.id && JSON.stringify(w.buffs.sort()) === JSON.stringify(stashedWeapon.buffs.sort()) && w.tier === stashedWeapon.tier);
            if (stashIndex > -1) {
                if(currentEquipped) newState.weaponStash.push(currentEquipped);
                newState.weapon = stashedWeapon;
                newState.weaponStash.splice(stashIndex, 1);
            }
            return newState;
        }
        const prototype = item as Prototype;
        if (prototype.type === 'Weapon') {
            if(currentEquipped) newState.weaponStash.push(currentEquipped);
            newState.weapon = { id: prototype.id, tier: 1, buffs: [] };
            return newState;
        }
        if (newState.gear1 === prototype.id) newState.gear1 = null;
        if (newState.gear2 === prototype.id) newState.gear2 = null;
        if (newState.mod === prototype.id) newState.mod = null;
        if (prototype.type === 'Mod') newState.mod = prototype.id;
        else if (prototype.type === 'Gear') {
            if (slot === 'gear1') { if (newState.gear2 === prototype.id) newState.gear2 = null; newState.gear1 = prototype.id; }
            else if (slot === 'gear2') { if (newState.gear1 === prototype.id) newState.gear1 = null; newState.gear2 = prototype.id; }
        }
        return newState;
    });
}, []);

 const unequipItem = useCallback((itemToUnequip: PlayerWeapon | Prototype) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        const newState = { ...prevState };
        if ('tier' in itemToUnequip) {
            const weapon = itemToUnequip as PlayerWeapon;
            if (newState.weapon && newState.weapon.id === weapon.id) {
                if (weapon.id !== 'silencer') newState.weaponStash.push(weapon);
                const silencerInStashIndex = newState.weaponStash.findIndex(w => w.id === 'silencer');
                if (silencerInStashIndex > -1) {
                    newState.weapon = newState.weaponStash[silencerInStashIndex];
                    newState.weaponStash.splice(silencerInStashIndex, 1);
                } else newState.weapon = { id: 'silencer', tier: 1, buffs: [] };
            }
        } else {
            const prototype = itemToUnequip as Prototype;
            if (newState.gear1 === prototype.id) newState.gear1 = null;
            if (newState.gear2 === prototype.id) newState.gear2 = null;
            if (newState.mod === prototype.id) newState.mod = null;
        }
        return newState;
    });
}, []);

  const addSafeHouse = useCallback((latitude: number, longitude: number) => {
    setPlayerState(prevState => {
      if (!prevState || prevState.safeHouses.length >= 3) return prevState;
      const cost = prevState.safeHouses.length === 0 ? 0 : 5000;
      if (prevState.credits < cost) return prevState;
      const newState = { ...prevState, credits: prevState.credits - cost, safeHouses: [...prevState.safeHouses, { latitude, longitude }] };
      if (prevState.safeHouses.length === 0) {
        generateContactNodes(latitude, longitude).then(newContactNodes => {
           setPlayerState(current => current ? ({ ...current, contactNodes: newContactNodes }) : null);
        });
      }
      return newState;
    });
  }, []);

  const removeSafeHouse = useCallback((index: number) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      const newSafeHouses = [...prevState.safeHouses];
      newSafeHouses.splice(index, 1);
      return { ...prevState, safeHouses: newSafeHouses };
    })
  }, []);

  const unlockContact = useCallback((contactId: string) => {
    setPlayerState(prevState => {
      if (!prevState || prevState.unlockedContacts.some(c => c.id === contactId)) return prevState;
        const contactNode = prevState.contactNodes.find(cn => cn.id === contactId);
        if (!contactNode) return prevState;
        return { ...prevState, unlockedContacts: [...prevState.unlockedContacts, { id: contactNode.id, name: contactNode.name, type: contactNode.type, lastMissionCompleted: null, relationshipScore: 0, conversationHistory: [] }] };
    });
  }, []);

  const updateContact = useCallback((contactId: string, updates: Partial<Omit<Contact, 'id'>>) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        const newContacts = prevState.unlockedContacts.map(c => {
            if (c.id === contactId) {
                const currentHistory = c.conversationHistory || [];
                const newHistory = updates.conversationHistory ? [...currentHistory, ...updates.conversationHistory].slice(-10) : currentHistory;
                const newScore = updates.relationshipScore ? Math.max(-100, Math.min(100, c.relationshipScore + updates.relationshipScore)) : c.relationshipScore;
                return { ...c, ...updates, relationshipScore: newScore, conversationHistory: newHistory };
            }
            return c;
        });
        return { ...prevState, unlockedContacts: newContacts };
    });
  }, []);
  
  const setContactMissionCooldown = useCallback((contactId: string) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        const newContacts = prevState.unlockedContacts.map(c => c.id === contactId ? ({ ...c, lastMissionCompleted: new Date().toISOString() }) : c);
        return { ...prevState, unlockedContacts: newContacts };
    });
  }, []);

  const completeContactMission = useCallback((contactId: string) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        let newContacts = prevState.unlockedContacts.map(c => c.id === contactId ? ({ ...c, lastMissionCompleted: new Date().toISOString() }) : c);
        if (!prevState.unlockedContacts.some(c => c.id === contactId)) {
            const node = prevState.contactNodes.find((n: any) => n.id === contactId);
            if (node) newContacts.push({ id: node.id, name: node.name, type: node.type, lastMissionCompleted: new Date().toISOString(), relationshipScore: 0, conversationHistory: [] });
        }
        return { ...prevState, unlockedContacts: newContacts };
    });
  }, []);

   const upgradeWeapon = useCallback((tier: number, cryptoCost: number, fragmentCost: number) => {
    setPlayerState(prevState => {
      if (!prevState || prevState.weapon?.id !== 'silencer' || prevState.weapon.tier >= tier || prevState.credits < cryptoCost || prevState.blueprintFragments < fragmentCost) return prevState;
        const upgradeInfo = silencerBuffs.find(u => u.tier === tier);
        return {
            ...prevState,
            credits: prevState.credits - cryptoCost,
            blueprintFragments: prevState.blueprintFragments - fragmentCost,
            weapon: { ...prevState.weapon, tier, buffs: (upgradeInfo?.buffs || []) as WeaponBuff[] },
            notifications: [...prevState.notifications, { id: `up-${tier}`, title: 'Weapon Upgraded!', description: `"The Silencer" Tier ${tier}.` }],
        };
    });
}, []);


  const setMissionRange = useCallback((range: MissionRange) => {
    setPlayerState(prevState => ({ ...prevState, missionRange: range }));
  }, []);

  const useVanishProtocol = useCallback(() => {
    setPlayerState(prevState => ({ ...prevState, vanishProtocolUsed: true }));
  }, []);

  const activateUltimate = useCallback((tree: 'stealth' | 'tech' | 'hacking') => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        let newState = { ...prevState };
        const now = new Date();
        const cooldownEnd = newState.ultimateCooldowns[tree] ? new Date(newState.ultimateCooldowns[tree]) : null;
        let charges = newState.ultimateCharges[tree] ?? 1;
        if (cooldownEnd && now < cooldownEnd && charges <= 0) return newState;
        newState.ultimateCharges[tree] = charges - 1;
        if (tree === 'stealth') {
            const cloakEnd = new Date(now.getTime() + 60 * 60000);
            newState.ultimateCooldowns[tree] = cloakEnd.toISOString();
            newState.activeGear.cloak = true;
        } else if (tree === 'hacking') {
            const cooldown = new Date(); cooldown.setHours(cooldown.getHours() + 2);
            newState.ultimateCooldowns[tree] = cooldown.toISOString();
        } else if (tree === 'tech') {
            const overclockEnd = new Date(now.getTime() + 30 * 60000);
            newState.ultimateCooldowns[tree] = overclockEnd.toISOString();
        }
        return newState;
    });
}, []);

  const sellWeapon = useCallback((weaponToSell: PlayerWeapon) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      const stashIndex = prevState.weaponStash.findIndex(w => w.id === weaponToSell.id && JSON.stringify(w.buffs.sort()) === JSON.stringify(weaponToSell.buffs.sort()));
      if (stashIndex === -1) return prevState;
      const newStash = [...prevState.weaponStash]; newStash.splice(stashIndex, 1);
      return { ...prevState, credits: prevState.credits + 2500, weaponStash: newStash };
    });
  }, []);

  const sellMod = useCallback((modId: string) => {
    setPlayerState(prevState => {
      if (!prevState || !prevState.unlockedPrototypes.includes(modId)) return prevState;
      const newUnlockedPrototypes = prevState.unlockedPrototypes.filter(id => id !== modId);
      return { ...prevState, credits: prevState.credits + 5000, unlockedPrototypes: newUnlockedPrototypes, mod: prevState.mod === modId ? null : prevState.mod };
    });
  }, []);
  
  const recycleItem = useCallback((itemToRecycle: PlayerWeapon | { id: string }) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
        let newState = { ...prevState };
        if ('tier' in itemToRecycle) {
            const idx = newState.weaponStash.findIndex(w => w.id === (itemToRecycle as PlayerWeapon).id);
            if (idx > -1) newState.weaponStash.splice(idx, 1); else return prevState;
        } else {
            const idx = newState.unlockedPrototypes.indexOf(itemToRecycle.id);
            if (idx > -1) { newState.unlockedPrototypes.splice(idx, 1); if (newState.mod === itemToRecycle.id) newState.mod = null; } else return prevState;
        }
        newState.scrap += 10; newState.electronicComponents += 5;
        return newState;
    });
}, []);

const startCrafting = useCallback((baseWeaponId: string, selectedBuffs: WeaponBuff[], costs: { crypto: number; scrap: number; motherboards: number; }) => {
    setPlayerState(prevState => {
      if (!prevState || prevState.craftingProject || prevState.credits < costs.crypto) return prevState;
        const now = new Date(); const completionTime = new Date(now.getTime() + 3 * 60 * 60 * 1000); 
        return { ...prevState, credits: prevState.credits - costs.crypto, scrap: prevState.scrap - costs.scrap, motherboards: prevState.motherboards - costs.motherboards, craftingProject: { item: { id: baseWeaponId, tier: 1, buffs: selectedBuffs }, completionTime: completionTime.toISOString() } };
    });
}, []);

const claimCraftedItem = useCallback(() => {
    setPlayerState(prevState => {
      if (!prevState || !prevState.craftingProject || new Date() < new Date(prevState.craftingProject.completionTime)) return prevState;
        return { ...prevState, craftingProject: null, weaponStash: [...prevState.weaponStash, prevState.craftingProject.item] };
    });
}, []);

  const addLoreFile = useCallback((file: LoreDocument) => {
    setPlayerState(prevState => prevState && !prevState.loreFiles.some(f => f.title === file.title) ? ({ ...prevState, loreFiles: [...prevState.loreFiles, file] }) : prevState);
  }, []);

  const collectNodeRewards = useCallback((nodeType: string, isDrone: boolean = false, isEngage: boolean = false) => {
     setPlayerState(prevState => {
      if (!prevState) return null;
        let newCredits = prevState.credits; let newXp = prevState.xp;
        if (nodeType === 'Resource Drop') newCredits += 1500; else if (nodeType === 'Intel Point') newXp += 50;
        return { ...prevState, credits: newCredits, xp: newXp };
    });
  }, []);

  const clearCriticalContractIntro = useCallback(() => { setPlayerState(prevState => ({...prevState, showCriticalContractIntro: false})); }, []);
  const clearHandlerMessage = useCallback(() => { setPlayerState(prevState => ({...prevState, handlerMessage: null})); }, []);
  const setIncomingContactMission = useCallback((offer: IncomingContactMission) => { setPlayerState(prevState => ({ ...prevState, incomingContactMission: offer })); }, []);
  const clearIncomingContactMission = useCallback((accepted: boolean) => {
    setPlayerState(prevState => {
      if (!prevState) return null;
      return { ...prevState, incomingContactMission: null, contactOfferCooldown: accepted ? null : new Date(new Date().getTime() + 30 * 60000).toISOString() };
    });
  }, []);

  const respondToRival = useCallback(async (responseText: string) => {
    setPlayerState(prevState => {
      if (!prevState || !prevState.rivalInteraction) return prevState;
      return { ...prevState, rivalInteraction: { ...prevState.rivalInteraction, isFinalMessage: true } };
    });
  }, []);

  const clearRivalInteraction = useCallback(() => { setPlayerState(prevState => ({ ...prevState, rivalInteraction: null })); }, []);
  const activateSabotageBuff = useCallback(() => { setPlayerState(prevState => prevState ? ({ ...prevState, sabotageBuffDeadline: new Date(new Date().getTime() + 30 * 60000).toISOString() }) : null); }, []);
  const resetPlayerState = useCallback(() => { localStorage.removeItem(LOCAL_STORAGE_KEY); setPlayerState({ ...defaultState, codename: null }); window.location.reload(); }, []);
  const setNarrativeMissionAvailability = useCallback((isAvailable: boolean) => { setPlayerState(prevState => prevState ? ({ ...prevState, isNarrativeMissionAvailable: isAvailable }) : null); }, []);
  const triggerPulseScan = useCallback(() => { setPlayerState(prevState => prevState ? ({ ...prevState, pulseCooldown: new Date(new Date().getTime() + 5 * 60000).toISOString() }) : null); }, []);
  const useQuantumCharge = useCallback(() => {
    setPlayerState(prevState => {
      if (!prevState || prevState.quantumComputerCharges <= 0) return prevState;
      return { ...prevState, quantumComputerCharges: prevState.quantumComputerCharges - 1 };
    });
  }, []);
  
  const setSidebarPosition = useCallback((position: 'left' | 'right') => { setPlayerState(prevState => ({ ...prevState, sidebarPosition: position })); }, []);
  const setUiColor = useCallback((colorClass: string) => { setPlayerState(prevState => ({ ...prevState, uiColor: colorClass })); }, []);
  const incrementMissionsCompleted = useCallback(() => { setPlayerState(prevState => ({ ...prevState, missionsCompleted: prevState.missionsCompleted + 1 })); }, []);
  const redeemTransferCode = useCallback((code: string) => { /* Mock redemption */ }, []);
  const equipGadget = useCallback((gadgetId: string, slot: 'gadget1' | 'gadget2') => { setPlayerState(prevState => ({ ...prevState, [slot]: gadgetId })); }, []);
  const unequipGadget = useCallback((slot: 'gadget1' | 'gadget2') => { setPlayerState(prevState => ({ ...prevState, [slot]: null })); }, []);
  const useGadget = useCallback((slot: 'gadget1' | 'gadget2') => { return true; }, []);
  const saveLoadout = useCallback((index: number) => { /* Mock save */ }, []);
  const equipLoadout = useCallback((index: number) => { /* Mock equip */ }, []);
  const addContactMessage = useCallback((contactId: string, message: { role: 'user' | 'npc', text: string }) => {
    setPlayerState(prev => {
        if (!prev) return prev;
        const currentMessages = prev.contactMessages?.[contactId] || [];
        return {
            ...prev,
            contactMessages: {
                ...prev.contactMessages,
                [contactId]: [...currentMessages, { ...message, timestamp: new Date().toISOString() }]
            }
        };
    });
  }, []);

  const contextValue: PlayerStateContextType = {
    playerState, isPlayerStateLoading, setInitialIdentity, addSkillPoints, addCredits, spendCredits, unlockSkill, addBlueprintFragments, spendBlueprintFragments, addScrap, addElectronicComponents, addMotherboards, craftPrototype, equipItem, unequipItem, addUnlockedPrototype, purchaseAugment, equipAugment, unequipAugment, addGearItem, addXp, markTutorialAsSeen, changeAllegiance, addSafeHouse, removeSafeHouse, unlockContact, updateContact, setContactMissionCooldown, setSocialEngineeringCooldown, startTrainingProgram, incrementSuccessfulDecryptions, pickupPackage, dropPackage, upgradeWeapon, addWeaponCase, openWeaponCase, setMissionRange, addReconDrone, useReconDrone, addWeaponToStash, initiateCounterHack, resolveAttack, applyAttackPenalty, activateUltimate, sellWeapon, sellMod, recycleItem, startCrafting, claimCraftedItem, collectNodeRewards, respondToFactionOffer, clearCriticalContractIntro, clearHandlerMessage, setIncomingContactMission, clearIncomingContactMission, triggerRivalInteraction, respondToRival, clearRivalInteraction, activateSabotageBuff, incrementNarrativeCompletions, resetPlayerState, setNarrativeMissionAvailability, useVanishProtocol, triggerPulseScan, useQuantumCharge, completeContactMission, addLoreFile, redeemTransferCode, setSidebarPosition, setUiColor, setPlayerState, equipGadget, unequipGadget, useGadget, saveLoadout, equipLoadout, addRejectionDampeners, incrementMissionsCompleted, forceSaveState, addContactMessage
  };

  return (
    <PlayerStateContext.Provider value={contextValue}>
      {children}
    </PlayerStateContext.Provider>
  );
};

export const usePlayerState = (): PlayerStateContextType => {
  const context = useContext(PlayerStateContext);
  if (context === undefined) throw new Error('usePlayerState must be used within a PlayerStateProvider');
  return context;
};
