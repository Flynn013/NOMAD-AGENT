

'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePlayerState, type PlayerWeapon, type SavedLoadout } from '@/hooks/use-player-state';
import { allPrototypes, type Prototype } from '@/lib/prototypes';
import { allSkills } from '@/lib/skills';
import { Ghost, Shield, Zap, HardDrive, CircleDotDashed, Target, Box, Puzzle, Save, Star, BrainCircuit, Eye, Bone } from 'lucide-react';
import { allGadgets } from '@/lib/gadgets';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { allAugments } from '@/lib/augments';

const getEquippedItem = (playerState: any, slot: 'weapon' | 'gear1' | 'gear2' | 'mod' | 'gadget1' | 'gadget2'): (Prototype & { buffs?: PlayerWeapon['buffs'] }) | { id: string, name: string, mechanicalEffect: string, buffs?: PlayerWeapon['buffs'] } | null => {
    let itemId: string | null = null;
    
    if (slot === 'weapon') {
        const weapon = playerState.weapon;
        if (!weapon) return null;
        if (weapon.id === 'silencer') {
            return { id: 'silencer', name: `The Silencer (Tier ${weapon.tier})`, mechanicalEffect: 'Standard issue suppressed sidearm.', buffs: weapon.buffs, fragmentCost: 0, type: 'Weapon', craftable: false };
        }
        const proto = allPrototypes.find(p => p.id === weapon.id);
        if (proto) {
            return { ...proto, buffs: weapon.buffs };
        }
        return null;
    }
    
    itemId = playerState[slot as keyof Omit<typeof playerState, 'unlockedSkills' | 'unlockedPrototypes' | 'seenTutorials' | 'level' | 'xp' | 'xpToNextLevel' | 'skillPoints' | 'credits' | 'blueprintFragments' | 'weapon' | 'weaponStash'>];
    if (!itemId) return null;
    
    if (slot === 'gadget1' || slot === 'gadget2') {
        const gadget = allGadgets.find(g => g.id === itemId);
        return gadget ? { ...gadget, type: 'Gear', craftable: false, fragmentCost: 0, description: gadget.mechanicalEffect } : null;
    }

    const proto = allPrototypes.find(p => p.id === itemId);
    if (proto) {
        return proto;
    }
    return null;
}

const LoadoutSlot = ({
    slot,
    href,
    item,
    icon,
    gadgetUses,
    className
} : {
    slot: string;
    href: string;
    item: { name: string, mechanicalEffect?: string } | null;
    icon: React.ReactNode;
    gadgetUses?: { remaining: number, max: number };
    className?: string;
}) => {
    return (
        <Link href={href} className={cn("block group h-full", className)}>
            <Card className="bg-card/50 hover:bg-card/90 hover:border-primary/50 transition-colors border-2 border-input h-full flex flex-col">
                <CardHeader className="flex-shrink-0 !pb-0 !pt-2 !px-3">
                    <CardTitle className="font-headline text-2xl text-primary flex items-center gap-2">
                        {icon}
                        {slot}
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center flex-grow flex flex-col items-center justify-center p-2">
                    {item ? (
                        <>
                            <h4 className="font-bold text-lg leading-tight">{item.name}</h4>
                            <p className="text-xs text-muted-foreground truncate w-full px-2">{item.mechanicalEffect}</p>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                            <CircleDotDashed />
                        </div>
                    )}
                </CardContent>
                 {gadgetUses && item && (
                    <div className="p-2 flex justify-end items-center flex-shrink-0">
                        <div className="text-xs font-mono text-primary flex items-center gap-1">
                            <Star size={12}/> {gadgetUses.remaining}/{gadgetUses.max}
                        </div>
                    </div>
                )}
            </Card>
        </Link>
    )
}

const UltimateSlot = ({
    item,
    icon
} : {
    item: { name: string, mechanicalEffect: string } | null;
    icon: React.ReactNode;
}) => {
    return (
        <Card className="bg-card/50 border-2 border-input h-full flex flex-col">
            <CardContent className="p-3 flex flex-col items-center justify-center h-full text-center">
                 <div className="text-primary mb-1">
                    {icon}
                </div>
                {item ? (
                    <>
                        <h4 className="font-bold text-base leading-tight">{item.name}</h4>
                        <p className="text-xs text-muted-foreground">{item.mechanicalEffect}</p>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <CircleDotDashed />
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

const LoadoutGrid = () => {
    const { playerState, saveLoadout, equipLoadout } = usePlayerState();
    const { toast } = useToast();

    const getLoadoutName = (loadout: SavedLoadout | null) => {
        if (!loadout) return null;
        const weapon = loadout.weaponId === 'silencer' ? { name: 'Silencer' } : allPrototypes.find(p => p.id === loadout.weaponId);
        return weapon?.name || 'Unknown Loadout';
    };
    
    const handleSave = (index: number) => {
        saveLoadout(index);
        toast({ title: "Loadout Saved", description: `Current configuration saved to Slot ${index + 1}.` });
    }

    const handleEquip = (index: number) => {
        equipLoadout(index);
        toast({ title: "Loadout Equipped", description: `Loadout from Slot ${index + 1} has been equipped.` });
    }

    const equippedWeapon = getEquippedItem(playerState, 'weapon');
    const equippedGear1 = getEquippedItem(playerState, 'gear1');
    const equippedGear2 = getEquippedItem(playerState, 'gear2');
    const equippedGadget1 = getEquippedItem(playerState, 'gadget1');
    const equippedGadget2 = getEquippedItem(playerState, 'gadget2');
    const equippedMod = getEquippedItem(playerState, 'mod');

    const getGadgetUses = (slot: 'gadget1' | 'gadget2') => {
        const gadgetId = playerState[slot];
        if (!gadgetId) return undefined;
        const gadgetInfo = allGadgets.find(g => g.id === gadgetId);
        if (!gadgetInfo) return undefined;

        const remainingUses = playerState.gadgetUses[gadgetId] ?? gadgetInfo.uses;
        return { remaining: remainingUses, max: gadgetInfo.uses };
    };

    const ultimate1 = playerState.ultimate1 ? allSkills.find(s => s.id === playerState.ultimate1) : null;
    const ultimate2 = playerState.ultimate2 ? allSkills.find(s => s.id === playerState.ultimate2) : null;
    const ultimate3 = playerState.ultimate3 ? allSkills.find(s => s.id === playerState.ultimate3) : null;

    const getUltimateIcon = (skill: (typeof allSkills[0]) | null) => {
        if (!skill) return <CircleDotDashed />;
        switch (skill.tree) {
            case 'Stealth': return <Ghost />;
            case 'Tech': return <Box />;
            case 'Hacking': return <Zap />;
            default: return <CircleDotDashed />;
        }
    };
    
    return (
         <div className="grid grid-cols-6 gap-2 h-full max-h-[1000px] w-full max-w-2xl mx-auto grid-rows-[auto_1fr_0.8fr_1.5fr_1.5fr_1fr]">
            {/* Saved Loadouts */}
            {[0, 1, 2].map(i => {
                const savedLoadout = playerState?.savedLoadouts?.[i] || null;
                return (
                     <Card key={i} className="col-span-2 bg-card/70 p-2 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-2">
                        <div>
                            <p className="text-xs text-muted-foreground">// SLOT {i+1}</p>
                            <h4 className="font-bold">{getLoadoutName(savedLoadout)}</h4>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <Button variant="outline" size="sm" onClick={() => handleEquip(i)} disabled={!savedLoadout} className="flex-1">Equip</Button>
                            <Button variant="secondary" size="icon" onClick={() => handleSave(i)}><Save /></Button>
                        </div>
                    </Card>
                );
            })}

            {/* Weapon */}
            <div className="col-span-6 row-start-2">
                <LoadoutSlot slot="Weapon" href="/inventory/weapons" item={equippedWeapon} icon={<Target />} />
            </div>

            {/* Mod */}
            <div className="col-span-6 row-start-3">
                <LoadoutSlot slot="System Mod" href="/inventory/mods" item={equippedMod} icon={<HardDrive />} />
            </div>
            
            {/* Gear & Gadgets */}
            <div className="col-span-3 row-start-4">
                 <LoadoutSlot slot="Gear" href="/inventory/gear" item={equippedGear1} icon={<Shield />} />
            </div>
             <div className="col-span-3 row-start-4">
                 <LoadoutSlot slot="Gear" href="/inventory/gear" item={equippedGear2} icon={<Shield />} />
            </div>
             <div className="col-span-3 row-start-5">
                 <LoadoutSlot slot="Gadget" href="/inventory/gadgets" item={equippedGadget1} icon={<Puzzle />} gadgetUses={getGadgetUses('gadget1')} />
            </div>
             <div className="col-span-3 row-start-5">
                 <LoadoutSlot slot="Gadget" href="/inventory/gadgets" item={equippedGadget2} icon={<Puzzle />} gadgetUses={getGadgetUses('gadget2')} />
            </div>

            {/* Ultimates */}
            <div className="col-span-2 row-start-6">
                 <UltimateSlot item={ultimate1} icon={getUltimateIcon(ultimate1)} />
            </div>
            <div className="col-span-2 row-start-6">
                 <UltimateSlot item={ultimate2} icon={getUltimateIcon(ultimate2)} />
            </div>
            <div className="col-span-2 row-start-6">
                 <UltimateSlot item={ultimate3} icon={getUltimateIcon(ultimate3)} />
            </div>
        </div>
    );
};

const AugmentsGrid = () => {
  const { playerState } = usePlayerState();
  const equippedCranial = playerState.equippedAugments.Cranial ? allAugments.find(a => a.id === playerState.equippedAugments.Cranial) : null;
  const equippedOcular = playerState.equippedAugments.Ocular ? allAugments.find(a => a.id === playerState.equippedAugments.Ocular) : null;
  const equippedSkeletal = playerState.equippedAugments.Skeletal ? allAugments.find(a => a.id === playerState.equippedAugments.Skeletal) : null;
  const equippedSubdermal = playerState.equippedAugments.Subdermal ? allAugments.find(a => a.id === playerState.equippedAugments.Subdermal) : null;
  
  return (
    <div className="space-y-4 max-w-2xl mx-auto">
        <Link href="/augments/selection?slot=Cranial">
            <Card className="bg-card/50 hover:bg-card/90 hover:border-primary/50 transition-colors border-2 border-input">
                <CardContent className="p-4 flex items-center gap-4">
                    <BrainCircuit className="h-10 w-10 text-primary flex-shrink-0" />
                    <div>
                        <p className="text-xs text-muted-foreground">// CRANIAL</p>
                        <h4 className="font-bold text-lg">{equippedCranial?.name || "EMPTY SLOT"}</h4>
                        <p className="text-xs text-muted-foreground">{equippedCranial?.mechanicalEffect || "No augment installed."}</p>
                    </div>
                </CardContent>
            </Card>
        </Link>
         <Link href="/augments/selection?slot=Ocular">
            <Card className="bg-card/50 hover:bg-card/90 hover:border-primary/50 transition-colors border-2 border-input">
                <CardContent className="p-4 flex items-center gap-4">
                    <Eye className="h-10 w-10 text-primary flex-shrink-0" />
                    <div>
                        <p className="text-xs text-muted-foreground">// OCULAR</p>
                        <h4 className="font-bold text-lg">{equippedOcular?.name || "EMPTY SLOT"}</h4>
                        <p className="text-xs text-muted-foreground">{equippedOcular?.mechanicalEffect || "No augment installed."}</p>
                    </div>
                </CardContent>
            </Card>
        </Link>
         <Link href="/augments/selection?slot=Skeletal">
            <Card className="bg-card/50 hover:bg-card/90 hover:border-primary/50 transition-colors border-2 border-input">
                <CardContent className="p-4 flex items-center gap-4">
                    <Bone className="h-10 w-10 text-primary flex-shrink-0" />
                    <div>
                        <p className="text-xs text-muted-foreground">// SKELETAL</p>
                        <h4 className="font-bold text-lg">{equippedSkeletal?.name || "EMPTY SLOT"}</h4>
                        <p className="text-xs text-muted-foreground">{equippedSkeletal?.mechanicalEffect || "No augment installed."}</p>
                    </div>
                </CardContent>
            </Card>
        </Link>
         <Link href="/augments/selection?slot=Subdermal">
            <Card className="bg-card/50 hover:bg-card/90 hover:border-primary/50 transition-colors border-2 border-input">
                <CardContent className="p-4 flex items-center gap-4">
                    <Shield className="h-10 w-10 text-primary flex-shrink-0" />
                    <div>
                        <p className="text-xs text-muted-foreground">// SUBDERMAL</p>
                        <h4 className="font-bold text-lg">{equippedSubdermal?.name || "EMPTY SLOT"}</h4>
                        <p className="text-xs text-muted-foreground">{equippedSubdermal?.mechanicalEffect || "No augment installed."}</p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    </div>
  );
}


export default function LoadoutPage() {
    const { playerState } = usePlayerState();
    
    if (!playerState.isDoctorRecruited) {
        return <LoadoutGrid />;
    }

    return (
        <Tabs defaultValue="loadout" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="loadout">Loadout</TabsTrigger>
                <TabsTrigger value="augments">Augments</TabsTrigger>
            </TabsList>
            <TabsContent value="loadout" className="mt-6">
                <LoadoutGrid />
            </TabsContent>
            <TabsContent value="augments" className="mt-6">
                <AugmentsGrid />
            </TabsContent>
        </Tabs>
    );
}
