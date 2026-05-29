

'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { usePlayerState } from '@/hooks/use-player-state';
import { Bot, Users, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Faction } from '@/hooks/use-player-state';

export default function OnboardingPage() {
  const { setInitialIdentity } = usePlayerState();
  const [codename, setCodename] = useState('');
  const [faction, setFaction] = useState<Faction>('The Network');

  const handleSubmit = () => {
    if (codename.trim()) {
      setInitialIdentity(codename.trim(), faction);
      // The AppShell will handle the redirect
    }
  };

  return (
    <div className="flex flex-col h-dvh overflow-y-auto bg-background p-4">
      <Card className="max-w-2xl w-full mx-auto my-auto shrink-0">
        <CardHeader>
          <CardTitle className="font-headline text-primary flex items-center gap-2">
            <Bot /> AGENT REGISTRATION
          </CardTitle>
          <CardDescription>
            [HANDLER] Welcome, recruit. Your previous identity is irrelevant. Choose the designation you wish to carry into the field and the faction you will align with. Codename Required.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-2">
            <Label htmlFor="codename">Codename</Label>
            <Input
              id="codename"
              placeholder="e.g., GHOST, PHANTOM"
              value={codename}
              onChange={(e) => setCodename(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="space-y-4">
             <Label>Starting Allegiance</Label>
             <RadioGroup value={faction} onValueChange={(value) => setFaction(value as any)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <RadioGroupItem value="The Network" id="network" className="peer sr-only" />
                  <Label htmlFor="network" className={cn(
                      "flex flex-col text-center items-center justify-between rounded-md border-2 border-muted bg-popover p-4 transition-colors h-full",
                      "hover:bg-sky-900/30 hover:border-sky-500/50",
                      "peer-data-[state=checked]:border-sky-500 peer-data-[state=checked]:ring-2 peer-data-[state=checked]:ring-sky-500/50"
                  )}>
                    <Shield className="mb-3 h-6 w-6 text-sky-400" />
                    <span className="font-bold text-sky-400">The Network</span>
                    <span className='text-xs text-center text-muted-foreground mt-2'>A top-secret government agency operating in the shadows to maintain global stability. Handlers are professional and mission-focused.</span>
                  </Label>
                </div>
                 <div>
                  <RadioGroupItem value="The Collective" id="collective" className="peer sr-only" />
                  <Label htmlFor="collective" className={cn(
                    "flex flex-col text-center items-center justify-between rounded-md border-2 border-muted bg-popover p-4 transition-colors h-full",
                    "hover:bg-red-900/30 hover:border-red-500/50",
                    "peer-data-[state=checked]:border-red-500 peer-data-[state=checked]:ring-2 peer-data-[state=checked]:ring-red-500/50"
                  )}>
                    <Users className="mb-3 h-6 w-6 text-red-400" />
                    <span className="font-bold text-red-400">The Collective</span>
                     <span className='text-xs text-center text-muted-foreground mt-2'>A ruthless mega-corporation that uses espionage and sabotage to eliminate competition and establish total market dominance.</span>
                  </Label>
                </div>
                 <div>
                  <RadioGroupItem value="The Runners" id="runners" className="peer sr-only" />
                   <Label htmlFor="runners" className={cn(
                    "flex flex-col text-center items-center justify-between rounded-md border-2 border-muted bg-popover p-4 transition-colors h-full",
                    "hover:bg-green-900/30 hover:border-green-500/50",
                    "peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:ring-2 peer-data-[state=checked]:ring-green-500/50"
                  )}>
                    <Bot className="mb-3 h-6 w-6 text-green-400" />
                    <span className="font-bold text-green-400">The Runners</span>
                     <span className='text-xs text-center text-muted-foreground mt-2'>A decentralized network of anti-establishment hacktivists, mercenaries, and artists fighting corporate tyranny.</span>
                  </Label>
                </div>
             </RadioGroup>
          </div>
          
          <Button onClick={handleSubmit} disabled={!codename.trim()} className="w-full">
            Confirm Identity
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
