'use client';

import { useState, useEffect, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePlayerState } from '@/hooks/use-player-state';
import { allPrototypes, type Prototype } from '@/lib/prototypes';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronDown } from 'lucide-react';
import React from 'react';

const EquipPopover = memo(({ onSelect, disabled }: { onSelect: (slot: 'gear1' | 'gear2') => void, disabled: boolean }) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="w-24" disabled={disabled}>
          Equip <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-40 p-2">
        <div className="flex flex-col gap-1">
          <Button variant="ghost" size="sm" onClick={() => onSelect('gear1')}>Gear Slot 1</Button>
          <Button variant="ghost" size="sm" onClick={() => onSelect('gear2')}>Gear Slot 2</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
});
EquipPopover.displayName = 'EquipPopover';

const GearPageContent = memo(() => {
    const { playerState, equipItem, unequipItem } = usePlayerState();
    
    const availableGear = allPrototypes.filter(p => 
        p.type === 'Gear' && playerState.unlockedPrototypes.includes(p.id)
    );

    const isEquipped = (proto: Prototype) => {
        return playerState.gear1 === proto.id || playerState.gear2 === proto.id;
    }

    return (
         <Card>
            <CardHeader>
            <CardTitle className='font-headline text-primary'>Available Gear</CardTitle>
            <CardDescription>// Equip gear from your inventory.</CardDescription>
            </CardHeader>
            <CardContent>
                {availableGear.length === 0 ? (
                    <p className='text-muted-foreground text-sm'>// No gear available. Visit the Workshop or Black Market.</p>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        {availableGear.map((proto) => {
                            const equipped = isEquipped(proto);
                            const canBeEquipped = playerState.unlockedPrototypes.includes(proto.id);

                            return (
                                <Card key={proto.id} className='flex flex-col justify-between'>
                                    <CardHeader>
                                        <CardTitle>{proto.name}</CardTitle>
                                        <CardDescription>{proto.mechanicalEffect}</CardDescription>
                                    </CardHeader>
                                    <CardContent className='flex flex-col flex-grow justify-end'>
                                        <div className='flex items-center justify-end'>
                                        {equipped ? (
                                            <Button variant="destructive" size="sm" onClick={() => unequipItem(proto)} className="w-24">Unequip</Button>
                                        ) : (
                                            <EquipPopover onSelect={(slot) => equipItem(proto, slot)} disabled={!canBeEquipped}/>
                                        )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    )
});
GearPageContent.displayName = 'GearPageContent';

export default function GearPage() {
    return <GearPageContent />;
}
