
'use client';

import Link from 'next/link';
import { usePlayerState } from '@/hooks/use-player-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, Zap, Ghost, Cpu, Target, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMissionState } from '@/hooks/use-mission-state';

const contactIcons: Record<string, React.ReactNode> = {
    Stealth: <Ghost />,
    Hacking: <Cpu />,
    Tech: <Zap />,
    Scavenger: <Package />,
    Assassin: <Target />,
};

export default function ContactsPage() {
    const { playerState } = usePlayerState();
    const { contactMission } = useMissionState();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-primary flex items-center gap-2">
                    <Bot /> Faction Contacts
                </CardTitle>
                <CardDescription>// Your network of specialists. Available for new contracts and secure comms.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <Link href="/messages/handler" className="block">
                    <Card className="cursor-pointer hover:border-primary transition-colors border-2 border-primary/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bot /> {playerState.handler} (Handler)
                            </CardTitle>
                            <CardDescription>// Your primary mission handler.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <p className='text-xs text-muted-foreground'>// Secure Comms Channel</p>
                        </CardContent>
                    </Card>
                </Link>

                <h3 className="font-headline text-lg text-primary/80 border-b border-primary/20 pb-1">Field Contacts</h3>
                
                {playerState.unlockedContacts.length === 0 ? (
                    <p className="text-muted-foreground text-center">
                        // No contacts unlocked. Find them in the world to build your network.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {playerState.unlockedContacts.map(contact => {
                             const hasActiveContactMission = !!contactMission;

                            return (
                                <Link 
                                    href={`/messages/${contact.id}`} 
                                    key={contact.id}
                                    className={cn(
                                        "block outline-none",
                                        hasActiveContactMission && "pointer-events-none opacity-50"
                                    )}
                                >
                                    <Card className="cursor-pointer hover:border-primary transition-colors h-full flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                {contactIcons[contact.type]} {contact.name}
                                            </CardTitle>
                                            <CardDescription>// {contact.type}</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            {hasActiveContactMission ? (
                                                <p className='text-xs text-muted-foreground'>
                                                    // Contract Active (Comms Offline)
                                                </p>
                                            ) : (
                                                <p className='text-xs text-primary/70 animate-pulse'>
                                                    {'>'} Connect
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Link>
                            )
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
