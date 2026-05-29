

'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { allSkills, type Skill } from '@/lib/skills';
import { usePlayerState } from '@/hooks/use-player-state';
import { Button } from '@/components/ui/button';
import { Lock, Unlock, Ghost, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import React, { useMemo, memo, useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from '@/components/ui/sidebar';

const FactionPerks = memo(() => {
    const { playerState } = usePlayerState();
    const { faction, allegiance } = playerState;

    const factionSkills = useMemo(() => allSkills.filter(s => s.tree === 'Faction' && s.faction === faction), [faction]);

    const isSkillActive = (skill: Skill) => {
        if (!skill.allegianceThreshold) return false;
        const thresholds = {
            'Supportive': 10,
            'Loyal': 25,
            'Aligned': 50,
            'Devoted': 75,
            'Zealot': 90
        };
        return allegiance > thresholds[skill.allegianceThreshold];
    }

    return (
        <Card className="bg-background/50">
            <CardHeader>
                <CardTitle className="font-headline text-primary">{faction} Faction Perks</CardTitle>
                <CardDescription>// Passive abilities unlocked through faction loyalty.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {factionSkills.map(skill => (
                    <div key={skill.id} className={cn("flex items-start gap-4 p-4 border rounded-md bg-card/50", { 'opacity-50': !isSkillActive(skill) })}>
                        <div className="flex-1 space-y-1">
                            <h4 className="font-bold text-primary">{skill.name}</h4>
                            <p className="text-sm text-muted-foreground">{skill.description}</p>
                            <p className="text-xs text-primary/70">{skill.mechanicalEffect}</p>
                        </div>
                        <div className="text-center w-28">
                             {isSkillActive(skill) ? (
                                <div className='flex flex-col items-center gap-1 text-primary'>
                                    <CheckCircle className="h-5 w-5" />
                                    <span className='text-xs font-bold'>ACTIVE</span>
                                </div>
                             ) : (
                                <div className='flex flex-col items-center gap-1 text-muted-foreground'>
                                    <Lock className="h-5 w-5" />
                                    <span className='text-xs font-bold'>Requires {skill.allegianceThreshold}</span>
                                </div>
                             )}
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
});
FactionPerks.displayName = 'FactionPerks';

const SkillNode = memo(({
  skill,
  isUnlocked,
  canUnlock,
  onUnlock,
}: {
  skill: Skill;
  isUnlocked: boolean;
  canUnlock: boolean;
  onUnlock: (skillId: string, cost: number) => void;
}) => {
  return (
    <div className="flex items-start gap-4 p-4 border rounded-md bg-card/50">
      <div className="flex-1 space-y-1">
        <h4 className="font-bold text-primary">{skill.name}</h4>
        <p className="text-sm text-muted-foreground">{skill.description}</p>
        <p className="text-xs text-primary/70">{skill.mechanicalEffect}</p>
      </div>
      <div className="text-center">
        <Button
          variant={isUnlocked ? 'secondary' : 'default'}
          size="sm"
          disabled={isUnlocked || !canUnlock}
          onClick={() => onUnlock(skill.id, skill.cost)}
          className="w-24"
        >
          {isUnlocked ? (
            <>
              <Unlock className="mr-2 h-4 w-4" /> Unlocked
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4" /> Unlock
            </>
          )}
        </Button>
        {!isUnlocked && (
          <p className="text-xs text-muted-foreground mt-1">
            Cost: {skill.cost} SP
          </p>
        )}
      </div>
    </div>
  );
});
SkillNode.displayName = 'SkillNode';

const SkillTree = memo(({
  title,
  description,
  tree,
}: {
  title: string;
  description: string;
  tree: 'Stealth' | 'Tech' | 'Hacking' | 'Ghost';
}) => {
  const { playerState, unlockSkill } = usePlayerState();

  const treeSkills = useMemo(() => allSkills.filter((s) => s.tree === tree), [tree]);
  const tier1Skills = useMemo(() => treeSkills.filter((s) => s.tier === 1), [treeSkills]);
  const tier2Skills = useMemo(() => treeSkills.filter((s) => s.tier === 2), [treeSkills]);
  const tier3Skills = useMemo(() => treeSkills.filter((s) => s.tier === 3), [treeSkills]);
  const tier4Skills = useMemo(() => treeSkills.filter((s) => s.tier === 4), [treeSkills]);
  const ultimateSkill = useMemo(() => treeSkills.find((s) => s.tier === 'ultimate'), [treeSkills]);
  
  const unlockedInTree = useMemo(() => treeSkills.filter(s => playerState.unlockedSkills.includes(s.id)), [treeSkills, playerState.unlockedSkills]);
  const unlockedCount = useMemo(() => unlockedInTree.filter(s => s.tier !== 'ultimate').length, [unlockedInTree]);

  const totalTreeSkills = useMemo(() => treeSkills.filter(s => s.tier !== 'ultimate').length, [treeSkills]);
  const progress = useMemo(() => totalTreeSkills > 0 ? (unlockedCount / totalTreeSkills) * 100 : 0, [unlockedCount, totalTreeSkills]);
  
  const canUnlock = (skill: Skill) => {
    if (playerState.skillPoints < skill.cost) return false;
    if (playerState.unlockedSkills.includes(skill.id)) return false;

    if (skill.tree === 'Ghost') {
        const coreSkills = allSkills.filter(s => s.tree !== 'Ghost' && s.tier !== 'ultimate');
        const unlockedCoreCount = coreSkills.filter(s => playerState.unlockedSkills.includes(s.id)).length;
        if(unlockedCoreCount < coreSkills.length) return false;
    }

    if (skill.tier === 1) return true;
    
    const prevTier = (skill.tier as number) - 1;
    const prevTierSkills = treeSkills.filter(s => s.tier === prevTier);
    const hasPrevTierSkill = prevTierSkills.some(s => playerState.unlockedSkills.includes(s.id));
    
    // For ghost tree, any previously unlocked skill in the ghost tree allows unlocking the next tier
    if(skill.tree === 'Ghost' && prevTier > 0) {
       const unlockedGhostSkills = allSkills.filter(s => s.tree === 'Ghost' && playerState.unlockedSkills.includes(s.id));
       if (unlockedGhostSkills.length > 0) return true;
    }

    return hasPrevTierSkill;
  }


  return (
    <Card className="bg-background/50">
      <CardHeader>
        <CardTitle className="font-headline text-primary">{title}</CardTitle>
        <CardDescription>// {description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2 text-accent">Tier 1</h3>
          <div className="space-y-4">
            {tier1Skills.map((skill) => (
              <SkillNode
                key={skill.id}
                skill={skill}
                isUnlocked={playerState.unlockedSkills.includes(skill.id)}
                canUnlock={canUnlock(skill)}
                onUnlock={unlockSkill}
              />
            ))}
          </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold mb-2 text-accent">Tier 2</h3>
            <div className="space-y-4">
                {tier2Skills.map((skill) => (
                <SkillNode
                    key={skill.id}
                    skill={skill}
                    isUnlocked={playerState.unlockedSkills.includes(skill.id)}
                    canUnlock={canUnlock(skill)}
                    onUnlock={unlockSkill}
                />
                ))}
            </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold mb-2 text-accent">Tier 3</h3>
            <div className="space-y-4">
                {tier3Skills.map((skill) => (
                <SkillNode
                    key={skill.id}
                    skill={skill}
                    isUnlocked={playerState.unlockedSkills.includes(skill.id)}
                    canUnlock={canUnlock(skill)}
                    onUnlock={unlockSkill}
                />
                ))}
            </div>
        </div>

        {tier4Skills.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-2 text-accent">Tier 4</h3>
            <div className="space-y-4">
                {tier4Skills.map((skill) => (
                <SkillNode
                    key={skill.id}
                    skill={skill}
                    isUnlocked={playerState.unlockedSkills.includes(skill.id)}
                    canUnlock={canUnlock(skill)}
                    onUnlock={unlockSkill}
                />
                ))}
            </div>
          </div>
        )}


        {ultimateSkill && (
          <div>
            <h3 className="text-lg font-semibold mb-2 text-accent">Ultimate Ability</h3>
            <p className="text-sm text-muted-foreground mb-2">Unlock all skills in this tree to activate your ultimate.</p>
             <div className="space-y-2 mb-4">
                <Progress value={progress} className="h-2" />
                <p className='text-xs text-muted-foreground text-center'>{unlockedCount} / {totalTreeSkills} skills unlocked</p>
            </div>
            <SkillNode
              skill={ultimateSkill}
              isUnlocked={playerState.unlockedSkills.includes(ultimateSkill.id)}
              canUnlock={progress >= 100 && !playerState.unlockedSkills.includes(ultimateSkill.id)}
              onUnlock={unlockSkill}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
});
SkillTree.displayName = 'SkillTree';

const SkillsPageContent = memo(() => {
  const { playerState } = usePlayerState();
  const [activeTab, setActiveTab] = useState('stealth');
  const [direction, setDirection] = useState(0);
  const { openMobile } = useSidebar();

  const canSeeGhostTree = useMemo(() => {
    const coreSkills = allSkills.filter(s => s.tree !== 'Ghost' && s.tier !== 'ultimate' && s.tree !== 'Faction');
    const unlockedCoreCount = coreSkills.filter(s => playerState.unlockedSkills.includes(s.id)).length;
    return unlockedCoreCount >= coreSkills.length;
  }, [playerState.unlockedSkills]);

  const tabs = useMemo(() => {
    const baseTabs = ['faction', 'stealth', 'tech', 'hacking'];
    if (canSeeGhostTree) {
      baseTabs.push('ghost');
    }
    return baseTabs;
  }, [canSeeGhostTree]);

  const handleDragEnd = (event: any, info: any) => {
    if (openMobile) return;
    const swipeThreshold = 50;
    const swipePower = Math.abs(info.offset.x);

    if (swipePower > swipeThreshold) {
      if (info.offset.x > 0) {
        setDirection(-1);
        const currentIndex = tabs.indexOf(activeTab);
        const nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        setActiveTab(tabs[nextIndex]);
      } else {
        setDirection(1);
        const currentIndex = tabs.indexOf(activeTab);
        const nextIndex = (currentIndex + 1) % tabs.length;
        setActiveTab(tabs[nextIndex]);
      }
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
      <TabsList className="mb-4 grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        <TabsTrigger value="faction">Faction</TabsTrigger>
        <TabsTrigger value="stealth">Stealth</TabsTrigger>
        <TabsTrigger value="tech">Tech</TabsTrigger>
        <TabsTrigger value="hacking">Hacking</TabsTrigger>
        {canSeeGhostTree && (
            <TabsTrigger value="ghost" className='text-purple-400'>
                <Ghost className='mr-2' />
                Ghost
            </TabsTrigger>
        )}
      </TabsList>
      <div className="relative overflow-hidden">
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
            <TabsContent value="faction" forceMount={activeTab === 'faction'}>
                <FactionPerks />
            </TabsContent>
            <TabsContent value="stealth" forceMount={activeTab === 'stealth'}>
                <SkillTree title="Stealth" description="Disappear from the grid." tree="Stealth" />
            </TabsContent>
            <TabsContent value="tech" forceMount={activeTab === 'tech'}>
                <SkillTree title="Tech" description="Enhance your hardware." tree="Tech" />
            </TabsContent>
            <TabsContent value="hacking" forceMount={activeTab === 'hacking'}>
                <SkillTree title="Hacking" description="Bend the digital world to your will." tree="Hacking" />
            </TabsContent>
            {canSeeGhostTree && (
                <TabsContent value="ghost" forceMount={activeTab === 'ghost'}>
                    <SkillTree title="Ghost Tree" description="Mastery tier progression. Unlocks after completing all core trees." tree="Ghost" />
                </TabsContent>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Tabs>
  );
});
SkillsPageContent.displayName = 'SkillsPageContent';

export default function SkillsPage() {
  return <SkillsPageContent />;
}
