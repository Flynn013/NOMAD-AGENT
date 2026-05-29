'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePlayerState, type PlayerWeapon } from '@/hooks/use-player-state';
import { allPrototypes, weaponBuffs, type WeaponBuff } from '@/lib/prototypes';
import { Gem, Gift } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export function WeaponCaseOpener() {
    const { playerState, openWeaponCase, addWeaponToStash } = usePlayerState();
    const [revealedWeapon, setRevealedWeapon] = useState<PlayerWeapon | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleOpenCase = () => {
        if (playerState.weaponCases > 0) {
            const possibleWeapons = allPrototypes.filter(p => p.baseWeapon);
            const chosenWeapon = possibleWeapons[Math.floor(Math.random() * possibleWeapons.length)];
            
            let buffCount = 1;
            if (chosenWeapon.rarity === 'Prototype') buffCount = 2;
            else if (chosenWeapon.rarity === 'Legendary') buffCount = 3;

            const allBuffs: WeaponBuff[] = ['crypto', 'xp', 'fragments', 'timer', 'bypass'];
            const shuffledBuffs = allBuffs.sort(() => 0.5 - Math.random());
            const chosenBuffs = shuffledBuffs.slice(0, buffCount);


            const newWeapon: PlayerWeapon = {
                id: chosenWeapon.id,
                tier: 1,
                buffs: chosenBuffs,
            };
            
            addWeaponToStash(newWeapon);
            setRevealedWeapon(newWeapon);
            setIsDialogOpen(true);
        }
    };

    const handleAcknowledge = () => {
        if (revealedWeapon) {
            openWeaponCase();
        }
        setRevealedWeapon(null);
        setIsDialogOpen(false);
    }

    const weaponDetails = revealedWeapon ? allPrototypes.find(p => p.id === revealedWeapon.id) : null;

    return (
        <>
            <Card className="max-w-xl mx-auto">
                <CardHeader>
                    <CardTitle className="font-headline text-primary flex items-center gap-2"><Gift /> Weapon Case Storage</CardTitle>
                    <CardDescription>// Open acquired weapon cases to reveal their contents.</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-muted-foreground mb-4">
                        You have {playerState.weaponCases} weapon case(s) pending.
                    </p>
                    <Button onClick={handleOpenCase} disabled={playerState.weaponCases <= 0}>
                        Open Weapon Case
                    </Button>
                </CardContent>
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
                if (!isOpen) {
                    handleAcknowledge();
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="font-headline text-primary">Weapon Acquired</DialogTitle>
                        <DialogDescription>// Case opened. New hardware available.</DialogDescription>
                    </DialogHeader>
                    {weaponDetails && revealedWeapon && (
                        <div className='text-center space-y-4'>
                            <h3 className='text-2xl font-bold'>{weaponDetails.name}</h3>
                            <p className='text-muted-foreground'>{weaponDetails.description}</p>
                            <div className='p-4 bg-black/50 border rounded-md space-y-2'>
                                {revealedWeapon.buffs.map(buff => {
                                    const buffDetails = weaponBuffs[buff];
                                    return (
                                        <div key={buff}>
                                            <h4 className='font-bold text-chart-2 flex items-center justify-center gap-2'><Gem /> {buffDetails.name}</h4>
                                            <p className='text-sm text-muted-foreground'>{buffDetails.description}</p>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button className='w-full' onClick={handleAcknowledge}>Acknowledge</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
