
'use client';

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
import { Shield, Zap, CircleDotDashed, Target, Radio, Gem, Ghost, HardDrive, Puzzle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { allPrototypes, weaponBuffs, type Prototype } from '@/lib/prototypes';
import { allGadgets, type Gadget } from '@/lib/gadgets';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import React, { useCallback, useMemo, memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type PurchasableItem = {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: 'Basic Utility' | 'Tech' | 'Stealth' | 'Hacking' | 'Ghost' | 'Prototype Weapons' | 'Mods' | 'Gadgets';
  icon: React.ReactNode;
  isPrototype?: boolean;
  isDrone?: boolean;
  isMod?: boolean;
  isGear?: boolean;
  isGadget?: boolean;
  rarity: Prototype['rarity'] | 'Common' | 'Uncommon' | 'Rare';
};

const marketItems: PurchasableItem[] = [
  ...allGadgets
    .filter(g => g.tier === 'Common')
    .map(g => ({
      id: g.id,
      name: g.name,
      description: g.description,
      cost: 65000,
      category: 'Gadgets' as 'Gadgets',
      icon: <Puzzle />,
      isGadget: true,
      rarity: g.tier,
    })),
  ...allPrototypes
    .filter(p => p.type === 'Gear' && !p.craftable)
     .map(p => {
        let category: PurchasableItem['category'] = 'Basic Utility';
        if (p.id.startsWith('tech_gear')) category = 'Tech';
        if (p.id.startsWith('stealth_gear')) category = 'Stealth';
        if (p.id.startsWith('hacking_gear')) category = 'Hacking';
        if (p.id.startsWith('ghost_gear')) category = 'Ghost';
        
        return {
            id: p.id,
            name: p.name,
            description: p.description,
            cost: Math.max(65000, p.fragmentCost), 
            category: category,
            icon: <Zap />,
            isGear: true,
            rarity: p.rarity,
        }
    }),
  ...allPrototypes
    .filter(p => p.type === 'Weapon' && p.rarity && ['Prototype', 'Legendary'].includes(p.rarity))
    .map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        cost: Math.max(65000, p.id === 'proto_weapon_1' ? 75000 : 65000), // Make Ghostfire more expensive
        category: 'Prototype Weapons' as 'Prototype Weapons',
        icon: <Target />,
        isPrototype: true,
        rarity: p.rarity,
    })),
  ...allPrototypes
    .filter(p => p.type === 'Mod' && !p.craftable)
    .map(p => {
      let category: PurchasableItem['category'] = 'Mods';
       if (p.id.startsWith('mod_ghost')) category = 'Ghost';

      return {
        id: p.id,
        name: p.name,
        description: p.mechanicalEffect,
        cost: Math.max(65000, p.fragmentCost),
        category: category,
        icon: <HardDrive />,
        isMod: true,
        isPrototype: true, // Treat mods as prototypes for ownership checks
        rarity: p.rarity,
      };
    })
];

const PurchasableItemCard = memo(({ item }: { item: PurchasableItem }) => {
    const { playerState, spendCredits, addUnlockedPrototype, addGearItem } = usePlayerState();
    const { toast } = useToast();

    const getFinalCost = useCallback((item: PurchasableItem) => {
        let baseCost = item.cost;
        if (item.isMod && playerState.unlockedSkills.includes('ghost-1-4')) {
            baseCost *= 0.85;
        }
        if (playerState.faction === 'The Network' && playerState.allegiance > 75) {
            baseCost *= 0.90; // Market Manipulation
        }
        return Math.round(baseCost);
    }, [playerState.unlockedSkills, playerState.faction, playerState.allegiance, item]);

    const finalCost = getFinalCost(item);
    const canAfford = playerState.credits >= finalCost;
    let isOwned = playerState.unlockedPrototypes.includes(item.id);
    if(item.isGadget) {
        isOwned = playerState.gear[item.id] > 0;
    }


    const handlePurchase = () => {
        if (canAfford && !isOwned) {
            spendCredits(finalCost);
            if (item.isGadget) {
                addGearItem(item.id, 1);
            }
            else {
                addUnlockedPrototype(item.id);
            }
            toast({
                title: 'Purchase Successful',
                description: `You acquired 1x ${item.name}.`,
            });
        }
    };

    const itemDetails = item.isGadget 
        ? allGadgets.find(g => g.id === item.id) 
        : allPrototypes.find(p => p.id === item.id);

    return (
        <Card className="flex flex-col bg-card/50 border border-input">
            <CardHeader>
                <div className='flex items-center gap-2'>
                    {item.rarity === 'Ghost' ? <Ghost /> : item.icon}
                    <CardTitle className="font-headline text-primary text-xl">{item.name}</CardTitle>
                </div>
                <CardDescription>// TYPE: {item.category.toUpperCase()} // RARITY: {item.rarity?.toUpperCase()}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                <p className="text-xs text-chart-3 border-l-2 border-chart-3/50 pl-2">EFFECT: {itemDetails?.mechanicalEffect || allPrototypes.find(p => p.id === item.id)?.mechanicalEffect}</p>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-input/50 gap-4">
                <div className="font-mono text-lg text-primary">{finalCost.toLocaleString()} Crypto</div>
                <Button onClick={handlePurchase} disabled={!canAfford || (isOwned && !item.isGadget)} variant={isOwned && !item.isGadget ? 'secondary' : 'default'} className="w-full sm:w-auto">
                    {isOwned && !item.isGadget ? 'Acquired' : 'Purchase'}
                </Button>
            </CardFooter>
        </Card>
    );
});
PurchasableItemCard.displayName = 'PurchasableItemCard';

const SellableItemCard = memo(({ item, type }: { item: PlayerWeapon | Prototype | Gadget, type: 'weapon' | 'mod' | 'gear' | 'gadget' }) => {
    const { playerState, sellWeapon, sellMod } = usePlayerState(); // Assuming sellMod can handle gear too
    const { toast } = useToast();

    const getSellPrice = useCallback(() => {
        let originalCost = 0;
        
        if (type === 'weapon') {
            const protoDetails = allPrototypes.find(p => p.id === item.id);
            if (protoDetails?.rarity === 'Legendary') originalCost = 75000;
            else if (protoDetails?.rarity === 'Prototype') originalCost = 65000;
            else if (protoDetails?.rarity === 'Rare') originalCost = 25000;
            else originalCost = 10000;
        } else {
             const marketItem = marketItems.find(mi => mi.id === item.id);
             originalCost = marketItem ? marketItem.cost : 65000; // Default to 65k if not in market list
        }
        
        let sellPrice = originalCost * 0.25;
        if (playerState.unlockedSkills.includes('ghost-1-4')) sellPrice *= 1.15;
        if (playerState.faction === 'The Runners' && playerState.allegiance > 75) sellPrice *= 1.20;
        if (playerState.mod === 'mod_tech_2') sellPrice *= 1.10;
        return Math.floor(sellPrice);
    }, [playerState, item.id, type]);

    const sellPrice = getSellPrice();

    const handleSell = () => {
        // TODO: Implement sellGadget if its logic differs from sellMod/sellGear
        if (type === 'weapon') {
            sellWeapon(item as PlayerWeapon);
            toast({ title: 'Weapon Sold', description: 'The weapon has been removed from your stash.' });
        } else if (type === 'mod' || type === 'gear' || type === 'gadget') {
            sellMod(item.id); 
            toast({ title: `${type.charAt(0).toUpperCase() + type.slice(1)} Sold`, description: `You sold ${item.name}.` });
        }
    };

    const weaponBuffsInfo = (type === 'weapon' && (item as PlayerWeapon).buffs) || [];

    return (
        <Card className="flex flex-col bg-card/50 border border-input">
            <CardHeader>
                <div className='flex items-center gap-2'>
                    <CardTitle className="font-headline text-primary text-xl">{item.name}</CardTitle>
                </div>
                {(item as Prototype).mechanicalEffect && <CardDescription>{(item as Prototype).mechanicalEffect}</CardDescription>}
            </CardHeader>
            <CardContent className="flex-1">
                {weaponBuffsInfo.length > 0 && (
                    <div className="space-y-1">
                        {weaponBuffsInfo.map(buffId => (
                            <div key={buffId} className="text-xs text-chart-2 flex items-center gap-1">
                                <Gem size={12}/> {weaponBuffs[buffId].name}: {weaponBuffs[buffId].description}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-input/50 gap-4">
                <div className="font-mono text-lg text-primary">{sellPrice.toLocaleString()} Crypto</div>
                <Button onClick={handleSell} variant="destructive" className="w-full sm:w-auto">Sell</Button>
            </CardFooter>
        </Card>
    );
});
SellableItemCard.displayName = 'SellableItemCard';


export default function BlackMarketPage() {
    const { playerState } = usePlayerState();
    
    const buyableGear = useMemo(() => marketItems.filter(item => item.isGear), []);
    const buyableGadgets = useMemo(() => marketItems.filter(item => item.isGadget), []);
    const buyableWeapons = useMemo(() => marketItems.filter(item => item.isPrototype && item.category === 'Prototype Weapons'), []);
    const buyableMods = useMemo(() => marketItems.filter(item => item.isMod), []);
    
    const sellableWeapons = useMemo(() => playerState.weaponStash, [playerState.weaponStash]);
    const sellableMods = useMemo(() => allPrototypes.filter(proto => proto.type === 'Mod' && playerState.unlockedPrototypes.includes(proto.id)), [playerState.unlockedPrototypes]);
    const sellableGear = useMemo(() => allPrototypes.filter(proto => proto.type === 'Gear' && playerState.unlockedPrototypes.includes(proto.id) && !proto.craftable), [playerState.unlockedPrototypes]);
    const sellableGadgets = useMemo(() => Object.keys(playerState.gear).map(id => allGadgets.find(g => g.id === id)).filter(Boolean) as Gadget[], [playerState.gear]);

    return (
        <Card>
            <CardContent className="pt-6">
                <Tabs defaultValue="buy" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="buy">Buy</TabsTrigger>
                        <TabsTrigger value="sell">Sell</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="buy" className="pt-6">
                        <Tabs defaultValue="weapons" className="w-full">
                             <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="weapons">Weapons</TabsTrigger>
                                <TabsTrigger value="gear">Gear</TabsTrigger>
                                <TabsTrigger value="gadgets">Gadgets</TabsTrigger>
                                <TabsTrigger value="mods">Mods</TabsTrigger>
                            </TabsList>
                             <TabsContent value="weapons" className="pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {buyableWeapons.map(item => <PurchasableItemCard key={item.id} item={item} />)}
                                </div>
                            </TabsContent>
                             <TabsContent value="gear" className="pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {buyableGear.map(item => <PurchasableItemCard key={item.id} item={item} />)}
                                </div>
                            </TabsContent>
                             <TabsContent value="gadgets" className="pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {buyableGadgets.map(item => <PurchasableItemCard key={item.id} item={item} />)}
                                </div>
                            </TabsContent>
                             <TabsContent value="mods" className="pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {buyableMods.map(item => <PurchasableItemCard key={item.id} item={item} />)}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </TabsContent>
                    
                    <TabsContent value="sell" className="pt-6">
                        <Tabs defaultValue="weapons" className="w-full">
                             <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="weapons">Weapons</TabsTrigger>
                                <TabsTrigger value="gear">Gear</TabsTrigger>
                                <TabsTrigger value="gadgets">Gadgets</TabsTrigger>
                                <TabsTrigger value="mods">Mods</TabsTrigger>
                            </TabsList>
                             <TabsContent value="weapons" className="pt-6">
                                {sellableWeapons.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {sellableWeapons.map((weapon, index) => (
                                            <SellableItemCard key={`${weapon.id}-${index}`} item={weapon} type="weapon" />
                                        ))}
                                    </div>
                                ) : (
                                    <p className='text-muted-foreground text-sm text-center py-8'>// No weapons in stash to sell.</p>
                                )}
                            </TabsContent>
                             <TabsContent value="gear" className="pt-6">
                                {sellableGear.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {sellableGear.map((item) => (
                                            <SellableItemCard key={item.id} item={item} type="gear" />
                                        ))}
                                    </div>
                                ) : (
                                    <p className='text-muted-foreground text-sm text-center py-8'>// No gear in inventory to sell.</p>
                                )}
                            </TabsContent>
                            <TabsContent value="gadgets" className="pt-6">
                                {sellableGadgets.length > 0 ? (
                                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {sellableGadgets.map((item) => (
                                            <SellableItemCard key={item.id} item={item} type="gadget" />
                                        ))}
                                    </div>
                                ) : (
                                    <p className='text-muted-foreground text-sm text-center py-8'>// No gadgets in inventory to sell.</p>
                                )}
                            </TabsContent>
                             <TabsContent value="mods" className="pt-6">
                                {sellableMods.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {sellableMods.map((mod) => <SellableItemCard key={mod.id} item={mod} type="mod" />)}
                                    </div>
                                ) : (
                                    <p className='text-muted-foreground text-sm text-center py-8'>// No mods in inventory to sell.</p>
                                )}
                            </TabsContent>
                        </Tabs>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}

    
