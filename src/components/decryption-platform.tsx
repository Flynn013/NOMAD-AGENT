
'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePlayerState } from '@/hooks/use-player-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import DecryptionMinigame, { type Rewards } from './decryption-minigame';
import { useTutorialState } from '@/hooks/use-tutorial-state';
import { Alert, AlertDescription as AlertDescriptionComponent } from '@/components/ui/alert';
import { Package, FileText, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { allPrototypes } from '@/lib/prototypes';
import { useMap } from '@/context/map-provider';
import { Input } from './ui/input';
import { useToast } from '@/hooks/use-toast';
import { getRouteSnappedPoint } from '@/lib/route-snap';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const KeypadButton = ({ number, onClick, disabled }: { number: string; onClick: (num: string) => void, disabled: boolean }) => (
  <Button
    variant="outline"
    size="lg"
    className="h-16 text-2xl font-mono bg-black/50 border-primary/20 hover:bg-primary/10"
    onClick={() => onClick(number)}
    disabled={disabled}
  >
    {number}
  </Button>
);

const PasscodeModal = ({ onEnter }: { onEnter: (passcode: string) => void }) => {
    const [passcodeInput, setPasscodeInput] = useState('');
    const handleKeyPress = (digit: string) => {
        if (passcodeInput.length < 4) {
            setPasscodeInput(prev => prev + digit);
        }
    };
    const handleClear = () => setPasscodeInput('');
    const handleEnter = () => {
        if (passcodeInput.length === 4) {
            onEnter(passcodeInput);
        }
    }

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Enter 4-Digit Passcode</DialogTitle>
                <DialogDescription>A passcode is required to analyze this data string.</DialogDescription>
            </DialogHeader>
            <div className='flex justify-center items-center gap-2 p-4 bg-black/80 rounded-md border border-input h-20 mb-4'>
                <div className='text-primary font-mono text-4xl tracking-widest'>
                    {passcodeInput.padEnd(4, '_')}
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 max-w-xs mx-auto">
                <KeypadButton number="1" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="2" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="3" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="4" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="5" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="6" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="7" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="8" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <KeypadButton number="9" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <Button variant="destructive" size="lg" className="h-16" onClick={handleClear} disabled={passcodeInput.length === 0}>CLR</Button>
                <KeypadButton number="0" onClick={handleKeyPress} disabled={passcodeInput.length >= 4} />
                <Button size="lg" className="h-16" onClick={handleEnter} disabled={passcodeInput.length !== 4}>ENT</Button>
            </div>
        </DialogContent>
    );
};

export const DecryptionPlatform = ({ isTutorial = false, isMinigameOpen = false }: { isTutorial?: boolean, isMinigameOpen?: boolean }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { playerState, addCredits, addSkillPoints, addXp, addBlueprintFragments, addUnlockedPrototype, dropPackage, setPlayerState } = usePlayerState();
  const { tutorialState, advanceTutorial, setTutorialStage } = useTutorialState();
  const { setIsInteractionLocked } = useMap();
  const { toast } = useToast();

  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [corruptedDataInput, setCorruptedDataInput] = useState('');
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);

  const selectedPackage = playerState.packages.find(p => p.id === selectedPackageId);
  
  const handlePackageComplete = useCallback((success: boolean, rewards?: Rewards) => {
    const isInsideSafeHouse = playerState.safeHouses.some(sh => {
        return true; 
    });

    if (success && rewards) {
        addCredits(rewards.credits);
        addSkillPoints(rewards.sp);
        addXp(rewards.xp);
        if (rewards.blueprint) {
            addBlueprintFragments(1);
        }
        if (rewards.mod) {
            const modProto = allPrototypes.find(p => p.name === rewards.mod);
            if (modProto) {
                addUnlockedPrototype(modProto.id);
            } else {
                console.error(`DecryptionPlatform: Could not find prototype for mod name: ${rewards.mod}`);
            }
        }
    }
    
    if(selectedPackageId) {
      dropPackage(selectedPackageId, success, isInsideSafeHouse);
    }
    
    setIsInteractionLocked(false);
    router.replace('/decryption');
  }, [addCredits, addSkillPoints, addXp, addBlueprintFragments, addUnlockedPrototype, dropPackage, selectedPackageId, playerState.safeHouses, setIsInteractionLocked, router]);
  
  const handleStartDecryption = () => {
    if(selectedPackage) {
      if(selectedPackage.isTutorial) {
        setTutorialStage('decryption_inprogress');
      }
      setIsInteractionLocked(true);
      router.push(`/decryption?minigame=open&packageId=${selectedPackage.id}`);
    }
  }

  const handleCorruptedDataAnalysis = async (passcode: string) => {
    setIsPasscodeModalOpen(false);
    if (!corruptedDataInput || passcode.length !== 4) return;

    let payload: any;
    try {
        const jsonString = atob(corruptedDataInput);
        payload = JSON.parse(jsonString);
    } catch (error) {
        toast({ title: 'Analysis Failed', description: 'Invalid or corrupted data string.', variant: 'destructive' });
        return;
    }

    if (payload.type === 'RECOMPILED_DOCTOR_INTEL' && payload.originalId) {
        const originalCorruptedDataIndex = playerState.corruptedData.findIndex(dataString => {
             try {
                const decoded = JSON.parse(atob(dataString));
                return decoded.id === payload.originalId;
            } catch {
                return false;
            }
        });

        if (originalCorruptedDataIndex === -1) {
            toast({ title: 'Analysis Failed', description: 'This key has already been used or is invalid.', variant: 'destructive' });
            return;
        }


        const lastKnownLocationStr = sessionStorage.getItem('lastKnownLocation');
        if (!lastKnownLocationStr) {
            toast({ title: 'Analysis Failed', description: 'Cannot generate coordinates without a current GPS lock.', variant: 'destructive' });
            return;
        }
        const lastKnownLocation = JSON.parse(lastKnownLocationStr);

        const snappedPoint = await getRouteSnappedPoint(lastKnownLocation.lat, lastKnownLocation.lon, Math.random() * 360, 200 + Math.random() * 300);

        if (snappedPoint) {
            const newNode = {
                id: `dynamic-doctor-intel-${Date.now()}`,
                type: 'Intel Point',
                location: snappedPoint,
                description: 'A lead on the missing cybernetics expert.',
                content: 'Doctor Recruitment Quest Stage 2'
            };

            setPlayerState(prevState => {
                const newCorruptedData = [...prevState.corruptedData];
                newCorruptedData.splice(originalCorruptedDataIndex, 1);
                return { ...prevState, corruptedData: newCorruptedData, dynamicNodes: [...prevState.dynamicNodes, newNode] };
            });

            setPlayerState(prevState => ({...prevState, handlerMessage: "Data decrypted. The string contained coordinates for a hidden data cache. I've added them to your map. It also contained a partial security phrase... looks like a question: 'If you want to know a person's true character?' Keep that in mind. It could be important."}));
            toast({ title: 'Data Decrypted', description: 'New coordinates added to your map. Check your Handler messages.' });
            setCorruptedDataInput('');
        } else {
            toast({ title: 'Analysis Failed', description: 'Could not plot a course in the current area.', variant: 'destructive' });
        }
    } else {
        toast({ title: 'Analysis Failed', description: 'This data string does not appear to be part of the Doctor questline.', variant: 'destructive' });
    }
  };

  const minigamePackageId = searchParams.get('packageId');
  const minigamePackage = playerState.packages.find(p => p.id === minigamePackageId);

  if (isMinigameOpen && minigamePackage) {
     return (
        <Card className="mt-4">
            <CardContent className="p-0">
             <DecryptionMinigame 
                 key={minigamePackage.id}
                 packageId={minigamePackage.id}
                 level={minigamePackage.level} 
                 onComplete={handlePackageComplete}
                 isTutorialPackage={minigamePackage.isTutorial}
                 isMissionPackage={!minigamePackage.isTutorial}
             />
           </CardContent>
        </Card>
      )
  }

  return (
    <div className='space-y-6'>
      <Dialog open={isPasscodeModalOpen} onOpenChange={setIsPasscodeModalOpen}>
        <PasscodeModal onEnter={handleCorruptedDataAnalysis} />
      </Dialog>

      <div>
        <Label>Secured Packages ({playerState.packages.length}/10)</Label>
        <CardDescription className='mb-2 text-xs'>Select a package to begin decryption.</CardDescription>
        <div className='grid grid-cols-2 md:grid-cols-5 gap-2 h-32 overflow-y-auto p-2 bg-black/30 rounded-md border'>
          {playerState.packages.length > 0 ? playerState.packages.map(pkg => {
              const rarityColors = {
                  1: 'border-primary/50 text-primary/80',
                  2: 'border-chart-2 text-chart-2',
                  3: 'border-chart-5 text-chart-5',
              }
              const isLiquidation = pkg.type === 'liquidation';

              return (
                 <div
                    key={pkg.id}
                    onClick={() => {
                      setSelectedPackageId(pkg.id);
                    }}
                    className={cn(
                        'p-2 border-2 rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-accent/20 transition-colors',
                        isLiquidation ? 'border-destructive text-destructive' : rarityColors[pkg.level],
                        selectedPackageId === pkg.id ? 'bg-accent/40 ring-2 ring-accent' : ''
                    )}
                 >
                    <Package className="w-8 h-8" />
                    <span className='font-mono text-xs mt-1'>LVL: {pkg.level}</span>
                 </div>
              )
          }) : (
             <p className="col-span-full text-center text-muted-foreground text-sm p-4">
                // No packages requiring decryption.
             </p>
          )}
        </div>
         <Button onClick={handleStartDecryption} className='w-full mt-4' disabled={!selectedPackageId}>
            Initiate Decryption (Level {selectedPackage?.level})
      </Button>
      </div>

       <div className='border-t pt-6'>
          <Label>CyberStrike Data Analysis</Label>
          <CardDescription className='mb-2 text-xs'>Paste a recompiled data string from an external source for analysis.</CardDescription>
           <div className='flex gap-2'>
            <Input 
                value={corruptedDataInput}
                onChange={(e) => setCorruptedDataInput(e.target.value)}
                placeholder='Paste recompiled data string...'
            />
           </div>
           <Button onClick={() => setIsPasscodeModalOpen(true)} disabled={!corruptedDataInput} className='w-full mt-2'>Analyze Data</Button>
           {playerState.corruptedData.length > 0 && (
             <Alert className="mt-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescriptionComponent>
                  You have {playerState.corruptedData.length} corrupted data string(s) in your inventory. Go to your Files to copy them.
                </AlertDescriptionComponent>
            </Alert>
           )}
       </div>
    </div>
  )
}

    