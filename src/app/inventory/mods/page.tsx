'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePlayerState } from '@/hooks/use-player-state';
import { allPrototypes, type Prototype } from '@/lib/prototypes';
import { Button } from '@/components/ui/button';
import React, { memo } from 'react';

const ModsPageContent = memo(() => {
    const { playerState, equipItem, unequipItem } = usePlayerState();
    const unlockedMods = allPrototypes.filter(p => p.type === 'Mod' && playerState.unlockedPrototypes.includes(p.id));

    const isEquipped = (proto: Prototype) => {
        return playerState.mod === proto.id;
    }

    return (
         <Card>
            <CardHeader>
            <CardTitle className='font-headline text-primary'>Available System Mods</CardTitle>
            <CardDescription>// Equip assembled prototypes.</CardDescription>
            </CardHeader>
            <CardContent>
                {unlockedMods.length === 0 ? (
                    <p className='text-muted-foreground text-sm'>// No mod prototypes assembled. Visit the Workshop.</p>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        {unlockedMods.map((proto) => {
                            const equipped = isEquipped(proto);
                            return (
                                <Card key={proto.id} className='flex flex-col justify-between'>
                                    <CardHeader>
                                        <CardTitle>{proto.name}</CardTitle>
                                        <CardDescription>{proto.mechanicalEffect}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className='flex items-center justify-end'>
                                        {equipped ? (
                                            <Button variant="destructive" size="sm" onClick={() => unequipItem(proto)} className="w-24">Unequip</Button>
                                        ) : (
                                            <Button variant="outline" size="sm" onClick={() => equipItem(proto)} className="w-24" disabled={equipped}>Equip</Button>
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
ModsPageContent.displayName = 'ModsPageContent';

export default function ModsPage() {
    return <ModsPageContent />;
}
