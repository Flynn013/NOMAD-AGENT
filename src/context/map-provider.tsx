

'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTutorialState } from '@/hooks/use-tutorial-state.tsx';
import type { MapNode as ApiMapNode } from '@/ai/flows/populate-map-nodes';
import { usePlayerState, type SafeHouse } from '@/hooks/use-player-state.tsx';
import { useMissionState } from '@/hooks/use-mission-state.tsx';
import { useAuth } from '@/hooks/use-auth';
import { snapToRoad } from '@/lib/location-snap';
import { getRouteSnappedPoint } from '@/lib/route-snap';

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export type MapNode = ApiMapNode & {
  distance: number;
  inInteractionRange: boolean;
  isVisited: boolean;
};

type LocationHistoryPoint = {
  lat: number;
  lon: number;
  timestamp: number;
};

type StrongholdState = {
    id: string;
};

type MapContextType = {
  nodes: MapNode[];
  strongholds: MapNode[];
  location: { lat: number; lon: number } | null;
  error: string | null;
  encounterNode: MapNode | null;
  handleInteractionComplete: (nodeId: string, success?: boolean) => void;
  isLoading: boolean;
  isGeneratingNodes: boolean;
  snappingProgress: number;
  isSnapping: boolean;
  isInteractionLocked: boolean;
  setIsInteractionLocked: (locked: boolean) => void;
  clearEncounterNode: (snooze?: boolean) => void;
  recenterMap: () => void;
  setRecenterCallback: (callback: (() => void) | null) => void;
  handleEncounterProceed: (node: MapNode) => void;
  getDirectionalBearing: () => number | null;
  regenerateNodes: () => void;
  getContactNodeById: (id: string) => any;
  isStrongholdLocked: (strongholdId: string) => boolean;
};

const MapContext = createContext<MapContextType | undefined>(undefined);


export const MapProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [allNodes, setAllNodes] = useState<MapNode[]>([]);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [encounterNode, setEncounterNode] = useState<MapNode | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingNodes, setIsGeneratingNodes] = useState(false);
  const [snappingProgress, setSnappingProgress] = useState(0);
  const [isSnapping, setIsSnapping] = useState(false);
  const [isInteractionLocked, setIsInteractionLocked] = useState(false);
  const [snoozedNodeId, setSnoozedNodeId] = useState<string | null>(null);
  const isInitialLoad = useRef(true);
  const recenterMapCallbackRef = useRef<(() => void) | null>(null);
  const locationHistoryRef = useRef<LocationHistoryPoint[]>([]);
  const router = useRouter();
  const { toast } = useToast();
  const notifiedNodesRef = useRef(new Set());
  const { tutorialState } = useTutorialState();
  const { playerState, initiateCounterHack, setPlayerState } = usePlayerState();
  const { mainMission, mainMissionComplete, contactMission, contactMissionComplete, mainMissionType, contactMissionType } = useMissionState();
  
  const INTERACTION_RADIUS = playerState?.unlockedSkills?.includes('stealth-1') ? 25 : 15;

  const NOTIFICATION_RADIUS = useMemo(() => {
    if (!playerState) return 50;
    let radius = 50;
    if (playerState.unlockedSkills.includes('stealth-2')) radius = 75;
    if (playerState.unlockedSkills.includes('stealth-6')) radius = 100;
    return radius;
  }, [playerState]);

 const generateClientSideNodes = useCallback((playerLat: number, playerLon: number, safeHouses: SafeHouse[]): ApiMapNode[] => {
    const generatedLocations: { latitude: number; longitude: number }[] = [];
    const newNodes: ApiMapNode[] = [];
    const safeHouseRadius = 45;

    const nodeGenerationConfigs = [
        { count: 20, type: 'standard' as const },
        { count: 20, type: 'emergent' as const },
        { count: 10, type: 'rival' as const },
        { count: 5, type: 'stronghold' as const }
    ];

    const isTooClose = (lat: number, lon: number) => {
        if (safeHouses.some(sh => calculateDistance(lat, lon, sh.latitude, sh.longitude) <= safeHouseRadius)) {
            return true;
        }
        return generatedLocations.some(loc => calculateDistance(lat, lon, loc.latitude, loc.longitude) < 50);
    };

    const generatePoint = (baseLat: number, baseLon: number, minDist: number, maxDist: number): { latitude: number; longitude: number } | null => {
        for (let i = 0; i < 15; i++) { // Attempt to find a valid spot
            const distance = minDist + Math.random() * (maxDist - minDist);
            const bearing = Math.random() * 2 * Math.PI;
            const R = 6371e3;
            const lat1Rad = baseLat * (Math.PI / 180);
            const toDegrees = (rad: number) => rad * 180 / Math.PI;

            const tempLatRad = Math.asin(Math.sin(lat1Rad) * Math.cos(distance / R) + Math.cos(lat1Rad) * Math.sin(distance / R) * Math.cos(bearing));
            const tempLonRad = (baseLon * Math.PI / 180) + Math.atan2(Math.sin(bearing) * Math.sin(distance / R) * Math.cos(lat1Rad), Math.cos(distance / R) - Math.sin(lat1Rad) * Math.sin(Math.asin(Math.sin(lat1Rad) * Math.cos(distance / R) + Math.cos(lat1Rad) * Math.sin(distance / R) * Math.cos(bearing))));

            const latitude = toDegrees(tempLatRad);
            const longitude = toDegrees(tempLonRad);

            if (!isTooClose(latitude, longitude)) {
                return { latitude, longitude };
            }
        }
        return null;
    };
    
    nodeGenerationConfigs.forEach(config => {
        for (let i = 0; i < config.count; i++) {
            const location = generatePoint(playerLat, playerLon, 50, 1000);
            if (!location) continue;

            generatedLocations.push(location);
            let nodeType: ApiMapNode['type'];
            const descriptions: Record<string, string> = {
                'Resource Drop': 'A standard resource cache.', 'Intel Point': 'A data terminal with fragmented intel.', 'Hidden Stash': 'A well-hidden supply locker.',
                'Emergent Kill': 'A high-value target is reported in this area.', 'Emergent Sabotage': 'A vulnerable network node is nearby.', 'Emergent Network Attack': 'An exposed network access point is nearby.',
                'Emergent Network Breach': 'A secure network terminal has an unpatched vulnerability.', 'Rival Agent': 'An agent from a rival faction is operating in this area.',
                'Stronghold': 'Hostile Stronghold'
            };

            if (config.type === 'stronghold') {
                nodeType = 'Stronghold';
            } else if (config.type === 'standard') {
                const rand = Math.random();
                if (rand < 0.5) nodeType = 'Resource Drop';
                else if (rand < 0.8) nodeType = 'Intel Point';
                else nodeType = 'Hidden Stash';
            } else if (config.type === 'emergent') {
                const emergentTypes: ApiMapNode['type'][] = ['Emergent Kill', 'Emergent Sabotage', 'Emergent Network Attack', 'Emergent Network Breach'];
                nodeType = emergentTypes[Math.floor(Math.random() * emergentTypes.length)];
            } else {
                nodeType = 'Rival Agent';
            }

            newNodes.push({
                id: `client-node-${config.type}-${i}-${Date.now()}`,
                type: nodeType,
                location,
                description: descriptions[nodeType] || '',
                content: `Data fragment ${i}`
            });
        }
    });

    return newNodes;
  }, []);

  const handleEncounterProceed = useCallback((node: MapNode) => {
    if (!node) return;

    setIsInteractionLocked(true);
    setEncounterNode(null);

    const params = new URLSearchParams();
    params.set('nodeId', node.id);
    params.set('nodeType', node.type);
    
    let missionSlot: 'main' | 'contact' | null = null;
    if (node.id.startsWith('mission-main')) {
        missionSlot = 'main';
    } else if (node.id.startsWith('mission-contact')) {
        missionSlot = 'contact';
    }

    if (missionSlot) {
        params.set('missionSlot', missionSlot);
        const missionType = missionSlot === 'main' ? mainMissionType : contactMissionType;
        if (missionType) {
            params.set('missionType', missionType);
        }
    } else if (['Stronghold', 'Housecleaning', 'Intel Cache', 'High-Value Target', 'Compound', 'Priority Contract'].includes(node.type)) {
        params.set('missionType', node.type.toLowerCase());
    }
    
    router.push(`/terminal?${params.toString()}`);
  }, [mainMissionType, contactMissionType, router, setIsInteractionLocked]);

  const regenerateNodes = useCallback(async () => {
    if (tutorialState.stage !== 'complete') {
        toast({
            title: 'System Locked',
            description: 'Cannot perform pulse scan during initial system tutorials.',
            variant: 'destructive',
        });
        return;
    }
    
    if (!location) {
      toast({
        title: 'Location Not Available',
        description: 'Cannot regenerate map nodes without a current GPS lock.',
        variant: 'destructive',
      });
      return;
    }

    setIsGeneratingNodes(true);
    setSnappingProgress(0);

    const generatedNodes = generateClientSideNodes(location.lat, location.lon, playerState?.safeHouses || []);
    const snappedNodes: MapNode[] = [];
    
    for (let i = 0; i < generatedNodes.length; i++) {
        const node = generatedNodes[i];
        const snappedLocation = await snapToRoad(node.location.latitude, node.location.longitude);
        
        if (snappedLocation) {
            snappedNodes.push({
                ...node,
                location: snappedLocation,
                distance: Infinity,
                inInteractionRange: false,
                isVisited: false,
            });
        }
        // If snapping fails, we just discard the node for now.
        
        setSnappingProgress(((i + 1) / generatedNodes.length) * 100);
    }
    
    setAllNodes(snappedNodes);
    localStorage.setItem('mapNodes', JSON.stringify(snappedNodes));
    localStorage.removeItem('strongholdStates');
    localStorage.setItem('nodesTimestamp', String(new Date().getTime()));
    notifiedNodesRef.current.clear();
    setIsGeneratingNodes(false);
  }, [location, playerState?.safeHouses, toast, generateClientSideNodes, tutorialState.stage]);

    const isStrongholdLocked = useCallback((strongholdId: string) => {
        return false;
    }, []);

    const strongholds = useMemo(() => allNodes.filter(node => node.type === 'Stronghold'), [allNodes]);


  const combinedNodes = useMemo(() => {
    let baseNodes = [...allNodes, ...(playerState?.dynamicNodes || [])];
    if (!playerState) return baseNodes;
    
    if (mainMission && !mainMissionComplete && mainMission.finalObjective) {
        const missionNode: Omit<MapNode, 'distance' | 'inInteractionRange'> = {
            id: `mission-main`,
            type: 'Mission Point' as ApiMapNode['type'],
            description: mainMission.finalObjective.hint,
            content: 'Main Objective',
            location: {
                latitude: mainMission.finalObjective.latitude,
                longitude: mainMission.finalObjective.longitude,
            },
            isVisited: false,
        };
        if (!baseNodes.some(n => n.id === missionNode.id)) {
            baseNodes.push(missionNode as MapNode);
        }
    }
    
    if (contactMission && !contactMissionComplete && contactMission.finalObjective) {
        const missionNode: Omit<MapNode, 'distance' | 'inInteractionRange'> = {
            id: `mission-contact`,
            type: 'Mission Point' as ApiMapNode['type'],
            description: contactMission.finalObjective.hint,
            content: 'Contact Objective',
            location: {
                latitude: contactMission.finalObjective.latitude,
                longitude: contactMission.finalObjective.longitude,
            },
            isVisited: false,
        };
        if (!baseNodes.some(n => n.id === missionNode.id)) {
            baseNodes.push(missionNode as MapNode);
        }
    }
    
    if (playerState.contactNodes && playerState.contactNodes.length > 0) {
      playerState.contactNodes.forEach(contactNode => {
        const isUnlocked = playerState.unlockedContacts.some(c => c.id === contactNode.id && c.lastMissionCompleted);
        if (!isUnlocked && !baseNodes.some(n => n.id === contactNode.id)) {
          const node: Omit<MapNode, 'distance' | 'inInteractionRange'> = {
            id: contactNode.id,
            type: 'Faction Contact' as any,
            description: contactNode.description,
            content: '',
            location: contactNode.location,
            isVisited: false,
          };
          baseNodes.push(node as MapNode);
        }
      });
    }

    if (!location) {
        return baseNodes.map(node => ({
            ...node,
            distance: Infinity,
            inInteractionRange: false,
        }));
    }

    return baseNodes.map(node => {
        const distance = calculateDistance(location.lat, location.lon, node.location.latitude, node.location.longitude);
        return {
            ...node,
            distance,
            inInteractionRange: distance <= INTERACTION_RADIUS,
        };
    });
  }, [allNodes, playerState?.dynamicNodes, mainMission, mainMissionComplete, contactMission, contactMissionComplete, location, INTERACTION_RADIUS, playerState]);

  const clearEncounterNode = useCallback((snooze = false) => {
    if (encounterNode) {
      if (snooze) {
        setSnoozedNodeId(encounterNode.id);
      }
      setEncounterNode(null);
    }
  }, [encounterNode]);

  const handleInteractionComplete = useCallback((nodeId: string, success: boolean = true) => {
    const node = combinedNodes.find(n => n.id === nodeId);
    if (!node) return;

    if (nodeId.startsWith('dynamic-')) {
        setPlayerState(prevState => {
            const newDynamicNodes = (prevState.dynamicNodes || []).filter(n => n.id !== nodeId);
            return { ...prevState, dynamicNodes: newDynamicNodes };
        });
    } else if (node.type === 'Stronghold') {
        // Remove the stronghold from the map
        setAllNodes(currentNodes => {
            const newNodes = currentNodes.filter(n => n.id !== nodeId);
            localStorage.setItem('mapNodes', JSON.stringify(newNodes));
            return newNodes;
        });
    } else if (node.type === 'Faction Contact') {
        // handled in usePlayerState
    } else {
        setAllNodes(currentNodes => {
            const newNodes = currentNodes.map(n => 
                n.id === nodeId ? { ...n, isVisited: true } : n
            );
            localStorage.setItem('mapNodes', JSON.stringify(newNodes));
            return newNodes;
        });
    }

    setEncounterNode(null);
    setSnoozedNodeId(nodeId);

  }, [combinedNodes, setPlayerState]);
  
  const initializeLogic = useCallback(async (loc: { lat: number; lon: number }) => {
    if (tutorialState.stage !== 'complete') {
        setIsLoading(false);
        return;
    }
    
    const savedNodes = localStorage.getItem('mapNodes');
    if (savedNodes) {
        try {
            setAllNodes(JSON.parse(savedNodes));
        } catch (e) {
            console.error("Failed to parse saved map nodes, will regenerate.", e);
            localStorage.removeItem('mapNodes'); // Clear corrupted data
        }
    }
    
    setIsLoading(false);
  }, [tutorialState.stage]);

  useEffect(() => {
    if (!user || tutorialState.stage !== 'complete') {
      setIsLoading(false);
      return;
    }

    let watchId: number;

    const handleSuccess = (position: GeolocationPosition) => {
      if (isInteractionLocked) return;
      
      const newLocation = { lat: position.coords.latitude, lon: position.coords.longitude };
      setLocation(newLocation);
      localStorage.setItem('lastKnownLocation', JSON.stringify(newLocation));
      
      const now = Date.now();
      locationHistoryRef.current.push({ ...newLocation, timestamp: now });
      locationHistoryRef.current = locationHistoryRef.current.filter(p => now - p.timestamp < 15000);

      if (isInitialLoad.current) {
        initializeLogic(newLocation);
        isInitialLoad.current = false;
      }
      
      if (isLoading) setIsLoading(false);
      if (error) setError(null);
    };

    const handleError = (err: GeolocationPositionError) => {
      setError(err.message);
      if (!location) {
        const lastKnown = localStorage.getItem('lastKnownLocation');
        if (lastKnown) {
          try {
            const parsedLocation = JSON.parse(lastKnown);
            if(isInitialLoad.current) {
               setLocation(parsedLocation);
               initializeLogic(parsedLocation);
               isInitialLoad.current = false;
            }
          } catch {
             // Failed to parse, do nothing
          }
        }
      }
      if (isLoading) setIsLoading(false);
    };

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setIsLoading(false);
      return;
    }

    watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    });

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [user, tutorialState.stage, isInteractionLocked, initializeLogic]);
  

 useEffect(() => {
    if (!location || isInteractionLocked || tutorialState.stage !== 'complete' || !playerState) {
      return;
    }
    
    const interactableNode = combinedNodes.find(node =>
        !node.isVisited &&
        node.inInteractionRange &&
        node.id !== snoozedNodeId
    );

    if (interactableNode && !encounterNode) {
        setEncounterNode(interactableNode);
        return;
    }
    
    if (snoozedNodeId) {
        const snoozed = combinedNodes.find(n => n.id === snoozedNodeId);
        if (snoozed && !snoozed.inInteractionRange) {
            setSnoozedNodeId(null);
        }
    }
    
    for (const node of combinedNodes) {
        const inNotificationRange = node.distance <= NOTIFICATION_RADIUS;
        if (inNotificationRange && !node.isVisited && !notifiedNodesRef.current.has(node.id)) {
            if ([
                'Resource Drop', 'Intel Point', 'Hidden Stash', 'Faction Contact', 
                'Rival Agent', 'Stronghold', 'StrongholdSubNode', 'Intel Cache',
                'High-Value Target', 'Compound', 'Priority Contract'
            ].includes(node.type) || node.type.startsWith('Emergent')) {
                // Use native notifications if permission is granted
                if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                    try {
                        new Notification(`Proximity Alert: ${node.type}`, {
                            body: `${node.description} (${Math.round(node.distance)}m)`,
                            icon: '/icons/icon-192x192.png',
                            silent: true,
                        });
                    } catch (e) {
                         console.error('Notification API error:', e);
                         // Fallback to toast if native notification fails
                         toast({
                            title: `Proximity Alert: ${node.type}`,
                            description: `${node.description} (${Math.round(node.distance)}m)`,
                         });
                    }
                } else {
                    // Fallback to toast if permissions are not granted or API not available
                    toast({
                        title: `Proximity Alert: ${node.type}`,
                        description: `${node.description} (${Math.round(node.distance)}m)`,
                    });
                }
            }
            notifiedNodesRef.current.add(node.id);
        }
    }
  }, [location, isInteractionLocked, combinedNodes, snoozedNodeId, tutorialState.stage, encounterNode, NOTIFICATION_RADIUS, toast, regenerateNodes]);

    useEffect(() => {
        if (!playerState || tutorialState.stage !== 'complete') return;
      
        const checkAttack = () => {
            if (isInteractionLocked || !location) return;

            const now = new Date().getTime();
            const fifteenMinutes = 15 * 60 * 1000;
            const lastAttack = playerState.lastAttackTimestamp || 0;

            if ((now - lastAttack) < fifteenMinutes) {
                return;
            }

            const inSafeHouse = playerState.safeHouses.some(sh => calculateDistance(location.lat, location.lon, sh.latitude, sh.longitude) <= 45);
            if (inSafeHouse) {
                return;
            }

            const hasPackage = playerState.packages.length > 0;
            let attackChance = hasPackage ? 0.20 : 0.05;
            // Increase chance based on recent rival engagements
            attackChance += playerState.rivalEngagements * 0.15; // +15% per engagement

            if (Math.random() < attackChance) {
                initiateCounterHack();
            }
        };

        const intervalId = setInterval(checkAttack, 15 * 60 * 1000);

        return () => clearInterval(intervalId);
    }, [isInteractionLocked, location, playerState, initiateCounterHack, tutorialState.stage]);

  const recenterMap = useCallback(() => {
    if (recenterMapCallbackRef.current) {
        recenterMapCallbackRef.current();
    }
  }, []);

  const setRecenterCallback = useCallback((callback: (() => void) | null) => {
      recenterMapCallbackRef.current = callback ? callback : null;
  }, []);

  const getDirectionalBearing = () => {
    const history = locationHistoryRef.current;
    if (history.length < 2) return null;

    const startPoint = history[0];
    const endPoint = history[history.length - 1];

    const minDistance = 10;
    if (calculateDistance(startPoint.lat, startPoint.lon, endPoint.lat, endPoint.lon) < minDistance) {
      return null;
    }

    const toRadians = (deg: number) => deg * (Math.PI / 180);
    const y = Math.sin(toRadians(endPoint.lon - startPoint.lon)) * Math.cos(toRadians(endPoint.lat));
    const x = Math.cos(toRadians(startPoint.lat)) * Math.sin(toRadians(endPoint.lat)) -
              Math.sin(toRadians(startPoint.lat)) * Math.cos(toRadians(endPoint.lat)) * Math.cos(toRadians(endPoint.lon - startPoint.lon));
    const bearingRad = Math.atan2(y, x);
    const bearingDeg = (bearingRad * 180 / Math.PI + 360) % 360;

    return bearingDeg;
  };
  
  const getContactNodeById = useCallback((id: string) => {
    if (!playerState) return null;
    return playerState.contactNodes.find(node => node.id === id);
  }, [playerState]);
  
  const value: MapContextType = { nodes: combinedNodes, strongholds, location, error, encounterNode, handleInteractionComplete, isLoading, isGeneratingNodes, snappingProgress, isSnapping, isInteractionLocked, setIsInteractionLocked, clearEncounterNode, recenterMap, setRecenterCallback, handleEncounterProceed, getDirectionalBearing, regenerateNodes, getContactNodeById, isStrongholdLocked };

  return (
    <MapContext.Provider value={value}>
      {children}
    </MapContext.Provider>
  );
};

export const useMap = (): MapContextType => {
  const context = useContext(MapContext);
  if (context === undefined) {
    throw new Error('useMap must be used within a MapProvider');
  }
  return context;
};

