'use client';

import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePlayerState } from '@/hooks/use-player-state';
import { allAugments, type Augment, type AugmentSlot } from '@/lib/augments';
import { BrainCircuit, Eye, Bone, Shield, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const slotIcons: Record<Augment['slot'], React.ReactNode> = {
  Cranial: <BrainCircuit />,
  Ocular: <Eye />,
  Skeletal: <Bone />,
  Subdermal: <Shield />,
};

const AugmentSelectionContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const slot = searchParams.get('slot') as AugmentSlot | null;
    
    const { playerState, equipAugment, unequipAugment } = usePlayerState();
    const { toast } = useToast();

    if (!slot || !Object.keys(slotIcons).includes(slot)) {
        router.replace('/augments');
        return <p className="text-muted-foreground text-center">Invalid slot provided. Rerouting...</p>;
    }

    const availableAugments = playerState.unlockedAugments
        .map(id => allAugments.find(a => a.id === id))
        .filter((a): a is Augment => !!a && a.slot === slot);

    const equippedAugmentId = playerState.equippedAugments[slot];

    const handleEquip = (augmentId: string) => {
        equipAugment(slot, augmentId);
        toast({ title: "Augment Installed", description: `${allAugments.find(a=>a.id === augmentId)?.name} has been equipped.`});
        router.back();
    };

    const handleUnequip = () => {
        if (equippedAugmentId) {
            unequipAugment(slot);
            toast({ title: "Augment Removed", description: "The slot is now empty."});
            router.back();
        }
    }

    const getTreeColor = (tree: Augment['tree']) => {
        switch(tree) {
            case 'Tech': return 'text-sky-400';
            case 'Hacking': return 'text-chart-2';
            case 'Stealth': return 'text-purple-400';
            case 'Ghost': return 'text-destructive';
            default: return 'text-primary';
        }
    }

    return (
        <Card>
            <CardHeader>
                <Button variant="ghost" size="sm" className="absolute top-4 left-4" onClick={() => router.back()}>
                    <ChevronLeft /> Back
                </Button>
                <CardTitle className="font-headline text-primary pt-10 flex items-center gap-2 justify-center">
                    {slotIcons[slot]} Select {slot} Augment
                </CardTitle>
                <CardDescription className="text-center">
                    // Choose an augment to install in this slot.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 {availableAugments.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                        // No augments of this type are available. Visit the Augment Lab.
                    </p>
                 ) : (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {availableAugments.map(aug => (
                            <Card key={aug.id} className={cn("flex flex-col bg-card/50 border-input", equippedAugmentId === aug.id && "border-primary ring-2 ring-primary/50")}>
                                <CardHeader>
                                    <CardTitle className={cn("flex items-center gap-2", getTreeColor(aug.tree))}>
                                        {aug.name}
                                    </CardTitle>
                                    <CardDescription>// TREE: {aug.tree.toUpperCase()}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 space-y-2">
                                     <p className="text-sm text-muted-foreground italic">"{aug.description}"</p>
                                     <p className={cn("text-xs border-l-2 pl-2", getTreeColor(aug.tree), `border-${getTreeColor(aug.tree).replace('text-', '')}/50`)}>
                                        EFFECT: {aug.mechanicalEffect}
                                    </p>
                                    {aug.mechanicalEffect2 && (
                                        <p className={cn("text-xs border-l-2 pl-2", getTreeColor(aug.tree), `border-${getTreeColor(aug.tree).replace('text-', '')}/50`)}>
                                            EFFECT 2: {aug.mechanicalEffect2}
                                        </p>
                                    )}
                                </CardContent>
                                <CardFooter>
                                    <Button 
                                        className="w-full"
                                        variant={equippedAugmentId === aug.id ? "secondary" : "default"}
                                        onClick={() => handleEquip(aug.id)}
                                        disabled={equippedAugmentId === aug.id}
                                    >
                                        {equippedAugmentId === aug.id ? 'Equipped' : 'Equip'}
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                     </div>
                 )}
                 {equippedAugmentId && (
                     <Button variant="destructive" className="w-full mt-4" onClick={handleUnequip}>
                         Unequip Current Augment
                     </Button>
                 )}
            </CardContent>
        </Card>
    )
}


export default function AugmentSelectionPage() {
    return (
        <Suspense fallback={<p className="text-muted-foreground text-center">Loading...</p>}>
            <AugmentSelectionContent />
        </Suspense>
    )
}