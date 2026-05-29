

'use client';

import { useTutorialState } from "@/hooks/use-tutorial-state";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const tourSteps = {
    'tour_dashboard': {
        title: 'Agent Dashboard',
        description: 'This is your main dashboard. Here you can see your current status, level, faction alignment, and get a quick overview of your equipped abilities and gear. Important alerts, like Critical Contract timers, will also appear here.'
    },
    'tour_missions': {
      title: 'Mission Board',
      description: 'Request contracts from your handler. Mission range determines the physical distance to the objective. More advanced and critical missions unlock as you level up.'
    },
    'tour_safe-house': {
        title: 'Safe House Network',
        description: 'Establish Safe Houses at your physical location to create zones of immunity from rival agents. From within a Safe House, you can access advanced terminals for training, drone deployment, and the R&D Lab for crafting and upgrading gear.'
    },
    'tour_skills': {
        title: 'Skill Trees',
        description: 'Spend Skill Points (SP) to unlock powerful passive abilities and active ultimates across three core disciplines: Stealth, Tech, and Hacking. Mastering these trees is key to becoming a formidable agent.'
    },
    'tour_inventory': {
        title: 'Loadout & Inventory',
        description: 'This is your Loadout screen, the main hub for your inventory. Here you can view and manage your equipped Weapon Platform, Gear, and System Mods. You can navigate to sub-pages to manage your stashed weapons and other items.'
    },
    'tour_agent-handler': {
        title: 'Agent Handler Secure Chat',
        description: 'This is your secure communication channel with your handler, now accessible from the Contacts page. Use this AI-powered chat to ask for tactical advice, get information about your objectives, or receive narrative updates on your current operation.'
    },
     'tour_map': {
        title: 'Live Map',
        description: 'The map displays your real-world physical location, active mission objectives, and other points of interest. Use it to navigate the city, track targets, and discover emergent opportunities.'
    },
    'tour_terminal': {
        title: 'Terminal',
        description: 'The Terminal is your direct interface for engaging with the world. All mission objectives and node interactions are handled here, launching the relevant minigame when you are in range and choose to proceed.'
    },
    'tour_deliveries': {
        title: 'Deliveries',
        description: 'This is where you can open acquired Weapon Cases. These cases, often earned from high-risk missions, contain unique weapons with powerful, randomly-assigned buffs.'
    },
    'tour_elimination': {
      title: 'Mission: Elimination',
      description: 'A straightforward contract. Proceed to the target\'s location and neutralize them. Your success will be determined by a quick-time reaction minigame.'
    },
    'tour_sabotage': {
      title: 'Mission: Sabotage',
      description: 'Infiltrate a location and deploy an EMP device. You will need to memorize a 4-digit code and enter it correctly before the timer expires.'
    },
    'tour_acquisition': {
      title: 'Mission: Acquisition',
      description: 'Retrieve a high-value item. The container is protected by a tile-merging lock (2048-style game). Combine tiles to reach the target score and secure the asset.'
    },
    'tour_infiltration': {
      title: 'Mission: Infiltration',
      description: 'Breach a secure terminal and extract critical intel. You must find the correct password hidden within a stream of corrupted data before your intrusion is detected.'
    },
    'tour_network-attack': {
      title: 'Mission: Network Attack',
      description: 'Plant a virus in a rival network. This requires executing a specific sequence of commands in a terminal interface.'
    },
    'tour_network-breach': {
      title: 'Mission: Network Breach',
      description: 'Deploy a backdoor in a secure system. This also requires executing a specific sequence of commands in a terminal interface.'
    },
     'tour_extraction': {
      title: 'Mission: Extraction',
      description: 'Covertly retrieve a specific file from a secure network. This requires accessing a physical terminal and running a sequence of commands, including a file transfer minigame.',
    },
    'tour_transport': {
        title: 'Mission: Transport',
        description: 'A two-part mission. First, extract a sensitive file via the Extraction minigame. Second, transport the data to a secure dead drop and upload it.',
    },
    'tour_housecleaning': {
        title: 'Mission: Housecleaning',
        description: 'A two-part mission. First, find a dead drop to get a rival safehouse location. Second, assault the safehouse and eliminate all hostiles by winning a series of Reaction Games.',
    },
    'tour_mainframe_blackout': {
        title: 'Mission: Mainframe Blackout',
        description: 'A two-part mission. First, eliminate a courier to get a unique codestring. Second, use that codestring in a terminal command sequence to take down a mainframe.',
    },
    'tour_extortion': {
        title: 'Mission: Extortion',
        description: 'A two-part mission. First, acquire blackmail material via an Extraction mission. Second, use the acquired file to extort the target in a unique message-based minigame.',
    },
    'tour_liquidation': {
        title: 'Mission: Liquidation',
        description: 'A two-part mission. First, extract an encrypted crypto wallet. Second, take the package to your Decryption Platform and run a special command sequence to liquidate the assets.',
    },
    'tour_recon': {
        title: 'Mission: Reconnaissance',
        description: 'A two-part mission. First, use a Signal Scanner minigame to find a target IP address. Second, take the data to a dead drop and upload it.',
    }
}


export function GuidedTourDialog() {
    const { tutorialState, advanceTutorial } = useTutorialState();

    const currentStep = tourSteps[tutorialState.stage as keyof typeof tourSteps];
    
    const handleNext = () => {
        advanceTutorial();
    }
    
    if (!currentStep) return null;

    return (
        <Dialog open={true}>
            <DialogContent onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="font-headline text-primary">{currentStep.title}</DialogTitle>
                    <DialogDescription>{currentStep.description}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button onClick={handleNext} className="w-full">
                        Understood, Proceed
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
