
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { usePlayerState } from '@/hooks/use-player-state';
import { allGadgets, type Gadget } from '@/lib/gadgets';
import { Button } from '@/components/ui/button';
import React, { memo } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronDown, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const EquipPopover = memo(({ onSelect, disabled }: { onSelect: (slot: 'gadget1' | 'gadget2') => void, disabled: boolean }) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="w-24" disabled={disabled}>
          Equip <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-40 p-2">
        <div className="flex flex-col gap-1">
          <Button variant="ghost" size="sm" onClick={() => onSelect('gadget1')}>Gadget Slot 1</Button>
          <Button variant="ghost" size="sm" onClick={() => onSelect('gadget2')}>Gadget Slot 2</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
});
EquipPopover.displayName = 'EquipPopover';

const GadgetCard = ({ gadget }: { gadget: Gadget }) => {
    const { playerState, equipGadget, unequipGadget } = usePlayerState();

    const equippedSlot = playerState.gadget1 === gadget.id ? 'gadget1' : playerState.gadget2 === gadget.id ? 'gadget2' : null;
    const isEquipped = !!equippedSlot;

    const tierColor = {
        Common: 'text-primary',
        Uncommon: 'text-green-400',
        Rare: 'text-sky-400',
        Prototype: 'text-purple-400',
    };

    return (
        <Card className='flex flex-col justify-between bg-card/50 border-input'>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>{gadget.name}</span>
                    <span className={cn("text-xs font-bold", tierColor[gadget.tier])}>{gadget.tier}</span>
                </CardTitle>
                <CardDescription className='flex items-center gap-2'>
                    <Star size={14}/> {gadget.uses} Uses / {gadget.cooldownMinutes} min Cooldown
                </CardDescription>
            </CardHeader>
            <CardContent className='flex-grow'>
                <p className='text-sm text-muted-foreground italic'>"{gadget.description}"</p>
                <p className='text-xs text-primary/80 mt-2'>EFFECT: {gadget.mechanicalEffect}</p>
            </CardContent>
            <CardFooter>
                <div className='flex items-center justify-end w-full'>
                {isEquipped ? (
                    <Button variant="destructive" size="sm" onClick={() => unequipGadget(equippedSlot!)} className="w-24">Unequip</Button>
                ) : (
                    <EquipPopover onSelect={(slot) => equipGadget(gadget.id, slot)} disabled={playerState.gear[gadget.id] <= 0}/>
                )}
                </div>
            </CardFooter>
        </Card>
    );
};

const GadgetsPageContent = memo(() => {
    const { playerState } = usePlayerState();
    
    // Gadgets are now items in the gear inventory
    const ownedGadgets = allGadgets.filter(g => playerState.gear[g.id] > 0);

    return (
         <Card>
            <CardHeader>
            <CardTitle className='font-headline text-primary'>Available Gadgets</CardTitle>
            <CardDescription>// Equip tactical gadgets from your inventory.</CardDescription>
            </CardHeader>
            <CardContent>
                {ownedGadgets.length === 0 ? (
                    <p className='text-muted-foreground text-sm'>// No gadgets available. Visit the Workshop or Black Market.</p>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        {ownedGadgets.map((gadget) => (
                           <GadgetCard key={gadget.id} gadget={gadget} />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
});
GadgetsPageContent.displayName = 'GadgetsPageContent';

export default function GadgetsPage() {
    return <GadgetsPageContent />;
}

    