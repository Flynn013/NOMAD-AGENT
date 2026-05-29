

'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePlayerState } from '@/hooks/use-player-state';
import { allAugments, type Augment } from '@/lib/augments';
import { BrainCircuit, Eye, Bone, Shield, CreditCard, Server, Ghost, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { allSkills } from '@/lib/skills';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from '@/components/ui/sidebar';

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
    const canAfford = playerState.credits >= augment.cryptoCost && playerState.motherboards >= augment.motherboardCost;

    const handlePurchase = () => {
        if (canAfford && !isOwned) {
            purchaseAugment(augment.id, augment.cryptoCost, augment.motherboardCost, 1);
            toast({
                title: 'Augment Acquired',
                description: `${augment.name} has been added to your inventory.`,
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
                <p className={cn("text-xs border-l-2 pl-2", getTreeColor(augment.tree), `border-${getTreeColor(augment.tree).replace('text-', '')}/50`)}>
                    EFFECT: {augment.mechanicalEffect}
                </p>
                 {augment.mechanicalEffect2 && (
                    <p className={cn("text-xs border-l-2 pl-2", getTreeColor(augment.tree), `border-${getTreeColor(augment.tree).replace('text-', '')}/50`)}>
                        EFFECT 2: {augment.mechanicalEffect2}
                    </p>
                 )}
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-input/50">
                <div className="flex flex-col sm:flex-row gap-x-4 gap-y-1 font-mono text-lg text-primary">
                    <div className='flex items-center gap-2'><CreditCard size={18}/>{augment.cryptoCost.toLocaleString()}</div>
                    <div className='flex items-center gap-2'><Server size={18}/>{augment.motherboardCost}</div>
                </div>
                <Button onClick={handlePurchase} disabled={!canAfford || isOwned} variant={isOwned ? 'secondary' : 'default'} className="w-full sm:w-auto">
                    {isOwned ? 'Acquired' : 'Purchase'}
                </Button>
            </CardFooter>
        </Card>
    );
};

const AugmentSlotCard = ({ slot }: { slot: Augment['slot'] }) => {
  const { playerState } = usePlayerState();
  const equippedAugmentId = playerState.equippedAugments[slot];
  const equippedAugment = equippedAugmentId ? allAugments.find(a => a.id === equippedAugmentId) : null;

  return (
    <Link href={`/augments/selection?slot=${slot}`} className="block group">
        <Card className="bg-card/50 hover:bg-card/90 hover:border-primary/50 transition-colors border-2 border-input">
            <CardContent className="p-3 flex items-center justify-between gap-4">
               <div className="flex items-center gap-4">
                    <div className="text-primary group-hover:animate-pulse">
                        {slotIcons[slot]}
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">// {slot.toUpperCase()}</p>
                        <h4 className="font-bold text-lg leading-tight">{equippedAugment?.name || 'EMPTY'}</h4>
                        <p className="text-xs text-muted-foreground truncate">{equippedAugment?.mechanicalEffect || '// No augment installed'}</p>
                    </div>
               </div>
               <ChevronRight className="text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
        </Card>
    </Link>
  );
};

export default function AugmentsPage() {
    const { playerState } = usePlayerState();
    const [activeTab, setActiveTab] = useState('implants');
    const [direction, setDirection] = useState(0);
    const { openMobile } = useSidebar();

    const isGhostTreeUnlocked = useMemo(() => {
        const coreSkills = allSkills.filter(s => s.tree !== 'Ghost' && s.tier !== 'ultimate' && s.tree !== 'Faction');
        const unlockedCoreCount = coreSkills.filter(s => playerState.unlockedSkills.includes(s.id)).length;
        return unlockedCoreCount >= coreSkills.length;
    }, [playerState.unlockedSkills]);

    const getAugmentsByTree = (tree: Augment['tree']) => allAugments.filter(a => a.tree === tree);
    
    const techAugments = useMemo(() => getAugmentsByTree('Tech'), []);
    const hackingAugments = useMemo(() => getAugmentsByTree('Hacking'), []);
    const stealthAugments = useMemo(() => getAugmentsByTree('Stealth'), []);
    const ghostAugments = useMemo(() => getAugmentsByTree('Ghost'), []);
    
    const tabs = ['implants', 'lab'];

    const handleDragEnd = (event: any, info: any) => {
        if (openMobile) return;
        const swipeThreshold = 50;
        if (Math.abs(info.offset.x) > swipeThreshold) {
            const swipeDirection = info.offset.x > 0 ? -1 : 1;
            setDirection(swipeDirection);
            const currentIndex = tabs.indexOf(activeTab);
            const nextIndex = (currentIndex + swipeDirection + tabs.length) % tabs.length;
            setActiveTab(tabs[nextIndex]);
        }
    };
    
    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0,
        }),
    };

    return (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="implants">Implants</TabsTrigger>
                <TabsTrigger value="lab">Augment Lab</TabsTrigger>
            </TabsList>
            <div className="relative overflow-hidden pt-6">
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={activeTab}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        drag={openMobile ? false : "x"}
                        dragConstraints={{ left: 0, right: 0 }}
                        onDragEnd={handleDragEnd}
                        className="w-full"
                    >
                        <TabsContent value="implants" forceMount={activeTab === 'implants'}>
                            <div className="space-y-4">
                                <AugmentSlotCard slot="Cranial" />
                                <AugmentSlotCard slot="Ocular" />
                                <AugmentSlotCard slot="Skeletal" />
                                <AugmentSlotCard slot="Subdermal" />
                            </div>
                        </TabsContent>
                        <TabsContent value="lab" forceMount={activeTab === 'lab'} className="space-y-8">
                            <div>
                                <h3 className="text-lg font-semibold mb-4 text-sky-400">// TECH AUGMENTS</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {techAugments.map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-4 text-chart-2">// HACKING AUGMENTS</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {hackingAugments.map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-4 text-purple-400">// STEALTH AUGMENTS</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {stealthAugments.map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                                </div>
                            </div>
                            {isGhostTreeUnlocked && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-4 text-destructive flex items-center gap-2"><Ghost /> // GHOST AUGMENTS</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {ghostAugments.map(aug => <AugmentCard key={aug.id} augment={aug} />)}
                                    </div>
                                </div>
                            )}
                        </TabsContent>
                    </motion.div>
                </AnimatePresence>
            </div>
        </Tabs>
    );
}
