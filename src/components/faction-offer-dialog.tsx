
'use client';

import { usePlayerState } from "@/hooks/use-player-state";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function FactionOfferDialog() {
    const { playerState, respondToFactionOffer } = usePlayerState();

    if (!playerState || !playerState.factionOffer) {
        return null;
    }

    const { to, bonus, handler } = playerState.factionOffer;

    const handleAccept = () => {
        respondToFactionOffer(true);
    };

    const handleDeny = () => {
        respondToFactionOffer(false);
    };

    const offerMessages: Record<string, string> = {
        'ORACLE': `Your performance has been noted, Agent. The Network values results, not sentiment. We can offer you a place where your talents will be properly directed. And compensated.`,
        'ECHO': `The system is failing you. We see it. The Collective offers you a real purpose, not just corporate servitude. Join us, and fight for something that matters.`,
        'CR4SH': `Looks like you're in a bind. The Runners value survivors, not lapdogs. We don't care about your past, only what you can do. There's a place for you with us, if you're smart enough to take it.`
    };

    return (
        <Dialog open={true}>
            <DialogContent onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="font-headline text-primary">// A NEW OFFER</DialogTitle>
                    <DialogDescription>
                        A secure, back-channel message has been intercepted from [{handler}].
                    </DialogDescription>
                </DialogHeader>
                <div className="my-4">
                    <p className="italic text-muted-foreground">"{offerMessages[handler]}"</p>
                    <p className="mt-4 font-bold text-center text-chart-2">
                        Signing Bonus: {bonus.toLocaleString()} Crypto
                    </p>
                </div>
                <DialogFooter className="grid grid-cols-2 gap-4">
                    <Button variant="destructive" onClick={handleDeny}>Deny</Button>
                    <Button variant="default" onClick={handleAccept}>Accept</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
