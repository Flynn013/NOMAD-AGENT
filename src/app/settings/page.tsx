
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { usePlayerState } from '@/hooks/use-player-state';
import { cn } from '@/lib/utils';
import { Check, Copy, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

const colorOptions = [
    { name: 'Default', themeClass: '' },
    { name: 'Network Blue', themeClass: 'theme-network' },
    { name: 'Collective Red', themeClass: 'theme-collective' },
    { name: 'Runners Green', themeClass: 'theme-runners' },
    { name: 'Arctic White', themeClass: 'theme-white' },
    { name: 'Onyx Black', themeClass: 'theme-black' },
    { name: 'Synth Pink', themeClass: 'theme-pink' },
    { name: 'Cyber Purple', themeClass: 'theme-purple' },
];

export default function SettingsPage() {
    const { playerState, setSidebarPosition, setUiColor, forceSaveState } = usePlayerState();
    const { toast } = useToast();

    const handleCopyToClipboard = () => {
        if (playerState.walletId) {
            navigator.clipboard.writeText(playerState.walletId);
            toast({
                title: "Wallet ID Copied",
                description: "Your Nomad Agent wallet ID has been copied to your clipboard.",
            })
        }
    }

    const handleManualSave = () => {
        forceSaveState();
        toast({
            title: 'Progress Saved',
            description: 'Your current agent state has been saved to this device.',
        });
    }

    return (
        <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary">Data Management</CardTitle>
                    <CardDescription>// Manage your agent's saved data.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleManualSave} className="w-full">
                        <Save className="mr-2 h-4 w-4" />
                        Manual Save Progress
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                        // Your progress is saved automatically, but you can use this to force an immediate save.
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary">Agent Profile</CardTitle>
                    <CardDescription>// Your unique agent identifiers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label>Nomad Agent Wallet ID</Label>
                        <div className="flex items-center gap-2">
                            <p className="font-mono text-sm p-3 bg-muted rounded-md flex-1">
                                {playerState.walletId || 'N/A'}
                            </p>
                            <Button variant="outline" size="icon" onClick={handleCopyToClipboard} disabled={!playerState.walletId}>
                                <Copy />
                            </Button>
                        </div>
                        <CardDescription className='text-xs'>
                            // Use this ID in compatible applications to transfer crypto to your agent.
                        </CardDescription>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary">Gemini AI Integration</CardTitle>
                    <CardDescription>// Configure your Gemini API access for powerful AI systems natively in the application.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={async () => {
                        if (typeof window !== 'undefined' && (window as any).aistudio?.openSelectKey) {
                            try {
                                await (window as any).aistudio.openSelectKey();
                                toast({
                                    title: "AI Integration Configured",
                                    description: "Your Google Cloud OAuth has been verified and your Gemini API Key set up.",
                                });
                            } catch (e) {
                                console.error('Failed to select API key:', e);
                            }
                        } else {
                            toast({
                                title: "Authentication Unavailable",
                                description: "The API selection dialog is only available when running within AI Studio.",
                                variant: 'destructive',
                            });
                        }
                    }} className="w-full">
                        <Save className="mr-2 h-4 w-4" />
                        Configure Gemini API Access (OAuth)
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                        // Links your Google Cloud account securely using OAuth to power AI elements seamlessly using your own subscription.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary">UI Settings</CardTitle>
                    <CardDescription>// Customize your interface.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div>
                        <Label className="text-lg">Sidebar Position</Label>
                        <CardDescription className='mb-2 text-xs'>// Choose which side of the screen the main sidebar appears on.</CardDescription>
                        <RadioGroup
                            value={playerState.sidebarPosition}
                            onValueChange={(value) => setSidebarPosition(value as 'left' | 'right')}
                            className="grid grid-cols-2 gap-4"
                        >
                             <div>
                                <RadioGroupItem value="left" id="r1" className="peer sr-only" />
                                <Label htmlFor="r1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Left
                                </Label>
                            </div>
                            <div>
                                <RadioGroupItem value="right" id="r2" className="peer sr-only" />
                                <Label htmlFor="r2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Right
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>

                    <div>
                        <Label className="text-lg">UI Color Theme</Label>
                        <CardDescription className='mb-2 text-xs'>// Select a new color scheme for the application interface.</CardDescription>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                           {colorOptions.map(color => (
                                <div key={color.name}>
                                    <button
                                        onClick={() => setUiColor(color.themeClass)}
                                        className={cn(
                                            "w-full h-20 rounded-md border-2 p-2 flex items-end justify-between text-left",
                                            playerState.uiColor === color.themeClass ? 'border-primary ring-2 ring-primary/50' : 'border-muted',
                                            color.themeClass // Apply theme class to the button itself for preview
                                        )}
                                    >
                                       <span className='font-bold text-sm text-primary-foreground bg-primary/70 px-2 py-1 rounded-sm'>{color.name}</span>
                                       {playerState.uiColor === color.themeClass && <Check className="text-primary-foreground bg-primary/70 rounded-full p-1 h-6 w-6" />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
