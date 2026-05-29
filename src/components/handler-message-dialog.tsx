
'use client';

import { usePlayerState } from "@/hooks/use-player-state";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bot, AlertTriangle } from "lucide-react";

export function HandlerMessageDialog() {
    const { playerState, clearHandlerMessage } = usePlayerState();

    if (!playerState || !playerState.handlerMessage) {
        return null;
    }

    return (
        <Dialog open={true} onOpenChange={(isOpen) => !isOpen && clearHandlerMessage()}>
            <DialogContent onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="font-headline text-primary flex items-center gap-2">
                       <AlertTriangle /> Incoming Message from {playerState.handler}
                    </DialogTitle>
                    <DialogDescription className="pt-2">
                        A priority message has been received.
                    </DialogDescription>
                </DialogHeader>
                <div className="my-4 space-y-2 text-sm text-muted-foreground italic">
                   <p>"{playerState.handlerMessage}"</p>
                </div>
                <DialogFooter>
                    <Button variant="default" onClick={clearHandlerMessage} className="w-full">
                        Acknowledge
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
