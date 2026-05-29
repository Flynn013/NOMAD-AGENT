'use client';

import { useState, useEffect, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePlayerState, type PlayerWeapon } from '@/hooks/use-player-state';
import { allPrototypes, weaponBuffs, type Prototype } from '@/lib/prototypes';
import { Button } from '@/components/ui/button';
import { Gem } from 'lucide-react';
import React from 'react';

export default function WeaponsPage() {
  const { playerState, equipItem } = usePlayerState();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isEquipped = (item: PlayerWeapon) => {
    if (item.id === 'silencer') {
         return playerState.weapon?.id === 'silencer' && playerState.weapon?.tier === item.tier;
    }
    return playerState.weapon?.id === item.id && JSON.stringify(playerState.weapon?.buffs.sort()) === JSON.stringify(item.buffs.sort());
  }

  return (
    <Card>
        <CardHeader>
        <CardTitle className='font-headline text-primary'>Weapon Stash</CardTitle>
        <CardDescription>// Select your primary weapon platform.</CardDescription>
        </CardHeader>
        <CardContent>
        {!hasMounted ? (
            <p className='text-muted-foreground'>// Accessing inventory...</p>
        ) : (
            <div className='space-y-6'>
                {playerState.weaponStash.length === 0 ? (
                    <p className='text-muted-foreground text-sm'>// No other weapons in stash.</p>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        {playerState.weaponStash.map((weapon, index) => {
                            const proto = weapon.id === 'silencer' ? { name: `The Silencer (Tier ${weapon.tier})` } : allPrototypes.find(p => p.id === weapon.id);
                            const currentlyEquipped = isEquipped(weapon);
                            return (
                                <Card key={index} className='flex flex-col justify-between'>
                                    <CardHeader>
                                        <CardTitle>{proto?.name}</CardTitle>
                                        <CardDescription>
                                            {weapon.buffs && weapon.buffs.length > 0 && (
                                                <div className='flex flex-col gap-1 mt-1'>
                                                    {weapon.buffs.map(buffId => (
                                                        <span key={buffId} className='text-xs text-chart-2 flex items-center gap-1'>
                                                            <Gem size={12}/> {weaponBuffs[buffId].name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className='flex items-center justify-end'>
                                            <Button variant={currentlyEquipped ? "secondary" : "outline"} size="sm" onClick={() => equipItem(weapon)} className="w-24" disabled={currentlyEquipped}>
                                                {currentlyEquipped ? 'Equipped' : 'Equip'}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                )}
            </div>
        )}
        </CardContent>
    </Card>
  );
}