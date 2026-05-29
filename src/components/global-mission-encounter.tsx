

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useMap } from '@/context/map-provider';
import { useMissionState } from '@/hooks/use-mission-state.tsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { usePlayerState } from '@/hooks/use-player-state';

export const GlobalMissionEncounter = () => {
    const { mainMissionType, contactMissionType } = useMissionState();
    const { playerState } = usePlayerState();
    const router = useRouter();
    const { encounterNode, clearEncounterNode, setIsInteractionLocked, isStrongholdLocked } = useMap();

    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    const handleProceed = useCallback((minigameType?: 'elimination' | 'acquisition') => {
        if (!encounterNode) return;

        setIsInteractionLocked(true);
        clearEncounterNode();

        const params = new URLSearchParams();
        params.set('nodeId', encounterNode.id);
        params.set('nodeType', encounterNode.type);
        
        let missionSlot: 'main' | 'contact' | null = null;
        if (encounterNode.id.startsWith('mission-main')) {
            missionSlot = 'main';
        } else if (encounterNode.id.startsWith('mission-contact')) {
            missionSlot = 'contact';
        }

        if (missionSlot) {
            params.set('missionSlot', missionSlot);
            const missionType = missionSlot === 'main' ? mainMissionType : contactMissionType;
            if (missionType) {
                params.set('missionType', missionType);
            }
        } else if (['Stronghold', 'Housecleaning', 'Intel Cache', 'High-Value Target', 'Compound', 'Priority Contract', 'DOCTOR_LAB'].includes(encounterNode.type)) {
            params.set('missionType', encounterNode.type.toLowerCase());
        }


        if (minigameType) {
            params.set('missionType', minigameType);
        }
        
        router.push(`/terminal?${params.toString()}`);
    }, [encounterNode, mainMissionType, contactMissionType, router, clearEncounterNode, setIsInteractionLocked]);
    
    const handleIgnore = () => {
        if (encounterNode) {
            clearEncounterNode(true);
        }
    };

    if (!isMounted || !encounterNode) {
        return null;
    }

    let title = 'Objective In Range';
    let description = 'You have reached a mission objective. Do you want to proceed?';
    let content = (
        <DialogFooter>
            <Button variant="outline" onClick={handleIgnore}>Ignore</Button>
            <Button onClick={() => handleProceed()}>Proceed</Button>
        </DialogFooter>
    );

    switch (encounterNode.type) {
        case 'DOCTOR_LAB':
            title = 'Hidden Laboratory';
            description = 'You\'ve located the hidden lab. The security systems are active. Do you wish to breach the secure channel?';
            content = (
                <DialogFooter>
                    <Button variant="outline" onClick={handleIgnore}>Disengage</Button>
                    <Button onClick={() => handleProceed()}>Breach Channel</Button>
                </DialogFooter>
            );
            break;
        case 'Stronghold':
            const strongholdLocked = isStrongholdLocked(encounterNode.id);
            title = 'Rival Stronghold';
            description = strongholdLocked
                ? `The central node is shielded. Disable the remaining regional sub-nodes to drop the firewall.`
                : 'The Stronghold\'s defenses are down. Proceed with the final assault?';
            content = (
                 <DialogFooter>
                    <Button variant="outline" onClick={handleIgnore}>Disengage</Button>
                    <Button onClick={() => handleProceed()} disabled={strongholdLocked}>Assault</Button>
                </DialogFooter>
            );
            break;
        case 'Compound':
            title = 'Unprotected Compound';
            description = 'Your intel was good. The compound\'s main defenses are down. Proceed with the assault?';
            content = (
                 <DialogFooter>
                    <Button variant="outline" onClick={handleIgnore}>Disengage</Button>
                    <Button onClick={() => handleProceed()}>Assault</Button>
                </DialogFooter>
            );
            break;
        case 'Mission Point':
            const missionType = encounterNode.id.startsWith('mission-main') ? mainMissionType : contactMissionType;
            switch (missionType) {
                case 'elimination':
                    title = 'Target In Range';
                    description = 'You are in position to engage the target. Proceed with elimination protocol?';
                    if (playerState.weapon?.id === 'proto_weapon_1') {
                      description += ' GHOSTFIRE PROTOCOL DETECTED: Automatic silent elimination available.';
                    }
                    break;
                case 'sabotage':
                    title = 'Sabotage Target In Range';
                    description = `You have reached the rival network node. Proceed with EMP deployment?`;
                    break;
                case 'acquisition':
                   title = 'Package Pickup Location';
                   description = 'You have reached the package pickup location. Initiate hack to acquire the asset?';
                   break;
                case 'network-attack':
                    title = 'Network Access Point';
                    description = 'You have reached the network access point. Initiate virus injection sequence?';
                    break;
                case 'network-breach':
                    title = 'Network Breach Point';
                    description = 'You have reached the secure terminal. Initiate breach to deploy the backdoor?';
                    break;
                case 'infiltration':
                    title = 'Server Location Reached';
                    description = 'You have reached the physical server location. Initiate terminal breach to extract data.';
                    break;
                case 'housecleaning':
                    title = 'Rival Safehouse';
                    description = 'You have reached the rival safehouse. Proceed with the assault?';
                    break;
            }
            break;
        case 'Emergent Kill':
        case 'High-Value Target':
            title = 'Target of Opportunity';
            description = 'A high-value target is nearby. Do you want to engage?';
            break;
        case 'Emergent Sabotage':
            title = 'Rival Network Node';
            description = `An unencrypted network node is vulnerable. Deploy EMP?`;
            break;
        case 'Emergent Acquisition':
            title = 'High-Value Package';
            description = 'A data package is available for the taking. Acquire it?';
            break;
        case 'Emergent Network Attack':
            title = 'Exposed Network Access Point';
            description = 'An exposed terminal is nearby. Initiate virus injection?';
            break;
        case 'Rival Agent':
            title = 'Rival Agent Detected';
            description = 'An agent from a rival faction is operating in this area. You can engage them directly or attempt to hack their gear for resources.';
            content = (
                <DialogFooter className="grid grid-cols-2 gap-2">
                    <Button variant="destructive" onClick={() => handleProceed('elimination')}>Engage</Button>
                    <Button variant="outline" onClick={() => handleProceed('acquisition')}>Hack</Button>
                </DialogFooter>
            );
            break;
        case 'Resource Drop':
        case 'Intel Point':
        case 'Hidden Stash':
        case 'Intel Cache':
        case 'Priority Contract':
            title = `Node In Range: ${encounterNode.type}`;
            description = 'Proceed with interaction?';
            break;
        case 'Faction Contact':
            title = `Contact In Range: ${encounterNode.description}`;
            description = `You've found a local contact. Do you want to initiate a conversation?`;
            break;
    }
    
    return (
       <Dialog open={!!encounterNode} onOpenChange={(isOpen) => !isOpen && handleIgnore()}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className='font-headline text-primary'>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    );
};
