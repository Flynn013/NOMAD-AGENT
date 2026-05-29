
'use client';

import { usePlayerState } from "@/hooks/use-player-state";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Timer } from "lucide-react";

export function CriticalContractIntroDialog() {
    const { playerState, clearCriticalContractIntro } = usePlayerState();

    if (!playerState || !playerState.showCriticalContractIntro) {
        return null;
    }

    return (
        <Dialog open={true} onOpenChange={(isOpen) => !isOpen && clearCriticalContractIntro()}>
            <DialogContent onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="font-headline text-destructive flex items-center gap-2">
                       <Timer /> Critical Contracts Unlocked
                    </DialogTitle>
                    <DialogDescription className="pt-2">
                        You've reached Level 5 and proven your reliability. You now have access to time-sensitive Critical Contracts.
                    </DialogDescription>
                </DialogHeader>
                <div className="my-4 space-y-2 text-sm text-muted-foreground">
                   <p>
                    These missions are a high-risk, high-reward challenge. They have a strict time limit based on the objective's distance.
                   </p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li><span className="font-bold text-primary">Success:</span> Complete the objective before the timer expires to earn <span className="font-bold text-chart-2">double rewards</span>.</li>
                        <li><span className="font-bold text-destructive">Failure:</span> If the timer runs out, the mission is automatically failed, but you will not suffer an allegiance penalty.</li>
                   </ul>
                   <p>
                    You can request these contracts from the Mission Board at any time. Choose wisely, Agent.
                   </p>
                </div>
                <DialogFooter>
                    <Button variant="default" onClick={clearCriticalContractIntro} className="w-full">
                        Understood
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
