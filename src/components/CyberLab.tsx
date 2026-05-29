
'use client';

import React, { useState } from 'react';
import { usePlayerState } from '@/hooks/use-player-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { allAugments, type Augment } from '@/lib/augments';
import { Bot, CreditCard, Server, HardHat, BrainCircuit, Eye, Bone, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const DOCTOR_PERSONAS = {
  'The Network': {
    name: 'Dr. Jackie Rayes',
    intro: "You must be the new asset. I'm Dr. Rayes. I don't do pleasantries. I do results. If you need an upgrade, state your purpose. Otherwise, don't waste my time.",
  },
  'The Collective': {
    name: 'Asset Z513',
    intro: "[ANALYZING] You are the designated field operative. I am Asset Z513, your assigned cybernetic specialist. State your request for hardware modification.",
  },
  'The Runners': {
    name: 'Arlo "Stitches" Welles',
    intro: "Hey choom! Heard you were the one who got me out of that hotbox. Name's Arlo, but you can call me Stitches. If you're lookin' for some chrome, you came to the right place. What can I get for ya?",
  }
};

const slotIcons: Record<Augment['slot'], React.ReactNode> = {
  Cranial: <BrainCircuit />,
  Ocular: <Eye />,
  Skeletal: <Bone />,
  Subdermal: <Shield />,
};

const AugmentCard = ({ augment }: { augment: Augment }) => {
    const { playerState, purchaseAugment } = usePlayerState();
    const { toast } = useToast();

    const isOwned = playerState.unlockedAugments.includes(augment.id);
    const canAfford = playerState.credits >= augment.cryptoCost && 
                      playerState.motherboards >= augment.motherboardCost &&
                      playerState.rejectionDampeners >= 1; // Assuming all augs cost 1 for now

    const handlePurchase = () => {
        if (canAfford && !isOwned) {
            purchaseAugment(augment.id, augment.cryptoCost, augment.motherboardCost, 1);
            toast({
                title: 'Augment Acquired',
                description: `${augment.name} has been added to your inventory.`,
            });
        } else if (!canAfford) {
            toast({
                title: 'Purchase Failed',
                description: 'Insufficient resources.',
                variant: 'destructive',
            });
        }
    };
    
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
        <Card className="flex flex-col bg-card/50 border-input">
            <CardHeader>
                <CardTitle className={cn("font-headline flex items-center gap-2", getTreeColor(augment.tree))}>
                    {slotIcons[augment.slot]}
                    {augment.name}
                </CardTitle>
                <CardDescription>// SLOT: {augment.slot.toUpperCase()} // TREE: {augment.tree.toUpperCase()}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-2">
                <p className="text-sm text-muted-foreground italic">"{augment.description}"</p>
                <p className={cn("text-xs border-l-2 pl-2", getTreeColor(augment.tree))}>
                    EFFECT: {augment.mechanicalEffect}
                </p>
                 {augment.mechanicalEffect2 && (
                    <p className={cn("text-xs border-l-2 pl-2", getTreeColor(augment.tree))}>
                        EFFECT 2: {augment.mechanicalEffect2}
                    </p>
                 )}
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-input/50">
                <div className="flex flex-col sm:flex-row gap-x-4 gap-y-1 font-mono text-lg text-primary">
                    <div className='flex items-center gap-2'><CreditCard size={18}/>{augment.cryptoCost.toLocaleString()}</div>
                    <div className='flex items-center gap-2'><Server size={18}/>{augment.motherboardCost}</div>
                    <div className='flex items-center gap-2'><HardHat size={18}/>1</div>
                </div>
                <Button onClick={handlePurchase} disabled={!canAfford || isOwned} variant={isOwned ? 'secondary' : 'default'} className="w-full sm:w-auto">
                    {isOwned ? 'Acquired' : 'Purchase'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export const CyberLab = () => {
    const { playerState } = usePlayerState();
    const [shopOpen, setShopOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const doctor = DOCTOR_PERSONAS[playerState.faction];

    const handleCommand = () => {
        const command = inputValue.toLowerCase().trim();
        if (command.includes('upgrade') || command.includes('wares') || command.includes('shop') || command.includes('show') || command.includes('buy')) {
            setShopOpen(true);
        }
    }

    if (shopOpen) {
        return (
            <div className="space-y-8">
                 <div>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-sky-400">// TECH AUGMENTS</h3>
                        <div className="flex items-center gap-4 font-mono text-sm">
                            <span><HardHat size={16} className="inline mr-1"/>{playerState.rejectionDampeners}</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {allAugments.filter(a => a.tree === 'Tech').map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-chart-2">// HACKING AUGMENTS</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {allAugments.filter(a => a.tree === 'Hacking').map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-purple-400">// STEALTH AUGMENTS</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {allAugments.filter(a => a.tree === 'Stealth').map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-destructive flex items-center gap-2">// GHOST AUGMENTS</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {allAugments.filter(a => a.tree === 'Ghost').map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                    </div>
                </div>
                 <Button onClick={() => setShopOpen(false)} variant="outline" className="w-full mt-8">
                    Back to Doctor
                </Button>
            </div>
        )
    }

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle className="font-headline text-primary flex items-center gap-2">
                    <Bot /> {doctor.name}
                </CardTitle>
                <CardDescription>
                    // Private Cybernetics Clinic
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="p-4 bg-black/50 border rounded-md min-h-[100px] flex items-center justify-center">
                    <p className="text-muted-foreground italic text-center">"{doctor.intro}"</p>
                </div>
                <div className="mt-4 flex gap-2">
                    <Input 
                        placeholder='Type "show me your wares", "I need an upgrade", etc.'
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleCommand(); }}
                    />
                    <Button onClick={handleCommand}>Send</Button>
                </div>
            </CardContent>
        </Card>
    )
}
