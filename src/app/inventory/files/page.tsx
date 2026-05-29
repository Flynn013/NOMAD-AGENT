

'use client';

import React, { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { usePlayerState } from '@/hooks/use-player-state';
import { Book, BrainCircuit, Cpu, FileText, Ghost, Home, Laptop, Network, Package, ShieldAlert, Waypoints, Bomb, DollarSign, Briefcase, User, Users, Building, Shield, Wrench, HardDrive, Copy, AlertTriangle, Zap } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { allPrototypes } from '@/lib/prototypes';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const minigameCodex = [
    { 
        title: "Reaction Game (Elimination, Stealth)", 
        icon: <ShieldAlert />,
        description: "A sequence of actions (swipe up, down, left, right, or tap) will be displayed. Replicate the sequence before the timer expires to succeed." 
    },
    { 
        title: "Sabotage", 
        icon: <Zap />,
        description: "A 4-digit EMP code will be displayed on-screen. Memorize the code, then enter it into the keypad before the timer runs out to disable the target." 
    },
    { 
        title: "Acquisition", 
        icon: <Package />,
        description: "Merge tiles with the same number by swiping or using arrow keys. Merging tiles adds to your score. Reach the target score to unlock the package." 
    },
    { 
        title: "Infiltration", 
        icon: <BrainCircuit />,
        description: "Find the correct password from the stream of corrupted data. Click on words to guess them. The 'Likeness' score indicates how many characters in your guess match the password at the correct positions. You have a limited number of attempts." 
    },
    {
        title: "Extraction",
        icon: <FileText />,
        description: "A command-line interface to extract a specific file. The required command sequence is: scanport, isolate, extract, wipe. For the 'scanport' command, you must provide the target file name as an argument (e.g., scanport \"file_name.dat\")."
    },
    { 
        title: "Network Attack", 
        icon: <Network />,
        description: "A command-line interface to inject a virus. The required command sequence is: scanport, deploybackdoor, deployvirus, wipe. The 'scanport' command requires the target network ID as an argument (e.g., scanport CORP-DATAVAULT-07)."
    },
    { 
        title: "Network Breach", 
        icon: <Bomb />,
        description: "A command-line interface to deploy a backdoor. The required command sequence is: scanport, deploybackdoor, bypass, wipe. The 'scanport' command requires the target network ID as an argument."
    },
    {
        title: "Mainframe Blackout",
        icon: <Zap />,
        description: "A command-line interface to take down a mainframe using an acquired codestring. The sequence is: scanport, deployrootaccess, deploykillswitch, activate. The 'scanport' command requires the codestring as an argument."
    },
    {
        title: "Housecleaning",
        icon: <Home />,
        description: "A series of Reaction Games. You must successfully complete one sequence for each hostile agent present in the safehouse to secure the location."
    },
    {
        title: "Transport / Extortion / Recon Drop-off",
        icon: <Package />,
        description: "A two-stage minigame. First, unlock the dead drop container by entering a 4-digit sequence on a keypad. Second, upload the file by dragging it to the export folder."
    },
    {
        title: "Liquidation",
        icon: <DollarSign />,
        description: "A command-line interface to liquidate a crypto wallet. The required command sequence is: locatekeyphrase, deployrootaccess, infiltrate, liquidate."
    },
    {
        title: "Recon",
        icon: <Waypoints />,
        description: "Use the slider to find the target frequency. When your signal is locked on, a target icon will appear. Tap the icon to begin the download and secure the target IP address."
    },
    { 
        title: "Counter-Hack", 
        icon: <ShieldAlert />,
        description: "A defensive tile-merging game. Reach the target score within the time limit to repel the rival agent's attack and secure your assets." 
    },
    {
        title: "Training Sims",
        icon: <Laptop />,
        description: "Practice mission minigames from the 'Simulator' tab in your Safe House. The 'Field Protocol' sim uses the Reaction Game, 'Resource Mgmt' uses the Acquisition game, and 'Cipher Logic' uses the Decryption game."
    }
];

const dossierData = {
    handler: {
        ORACLE: { id: 'h-oracle', title: "Handler: ORACLE", description: "The stoic, professional handler for The Network. Believed to be a former field agent of considerable renown. Communications are always mission-focused, betraying no personal information. Primary objective is the dismantlement of 'The Watchman's' intelligence network.", icon: <Briefcase /> },
        ECHO: { id: 'h-echo', title: "Handler: ECHO", description: "A high-level executive within The Collective. ECHO's directives are cold, calculating, and purely transactional. Rumored to be an advanced AI, but this is unconfirmed. Primary objective is corporate dominance through espionage and sabotage.", icon: <Briefcase /> },
        CR4SH: { id: 'h-cr4sh', title: "Handler: CR4SH", description: "A freelance hacktivist and mercenary coordinator for The Runners. Known for a rebellious, anti-establishment attitude and a network of contacts in the city's underbelly. Primary objective is to disrupt the operations of The Collective and other mega-corporations.", icon: <Briefcase /> },
    },
    rival: {
        SILHOUETTE: { id: 'r-silhouette', title: "Rival: SILHOUETTE", description: "A highly-skilled agent from a competing intelligence agency. Cold, professional, and condescending, Silhouette views you as an amateur. Seems intent on proving their agency's superiority by outperforming and demoralizing you.", icon: <User /> },
        OVERRIDE: { id: 'r-override', title: "Rival: OVERRIDE", description: "A brilliant and flamboyant black-hat hacker. They see corporate agents as pawns in a game they have already mastered. Their goal appears to be outsmarting and publicly embarrassing The Collective and its assets.", icon: <User /> },
        Z: { id: 'r-z', title: "Rival: Z", description: "A spunky, unpredictable mercenary with a flair for chaos, currently on retainer with The Collective. Z seems to view the conflict as a game, finding amusement in antagonizing you. Her true motives are unknown, but she appears to have a secret agenda.", icon: <User /> },
    },
    factions: [
        { id: 'f-network', title: "The Network", description: "A clandestine government agency operating in the shadows. Officially, it doesn't exist. Unofficially, it works to maintain global stability against rogue states, corporate armies, and anomalous threats. Agents are expected to be professional, efficient, and above all, loyal.", icon: <Shield /> },
        { id: 'f-collective', title: "The Collective", description: "A ruthless mega-corporation with interests in every sector, from private military to consumer goods. The Collective is known for its aggressive expansion policies, utilizing corporate espionage, sabotage, and assassination to eliminate competition and establish market dominance. Agents are assets, and failure is not an option.", icon: <Users /> },
        { id: 'f-runners', title: "The Runners", description: "A decentralized, anti-establishment network of hacktivists, mercenaries, artists, and idealists. United by a common enemy—corporate tyranny—The Runners operate on the fringes of society, taking on contracts that align with their goal of liberating information and disrupting the corporate machine. They value skill, reputation, and a healthy distrust of authority.", icon: <Ghost /> },
    ],
    corporations: [
        { id: 'c-omni', title: "OmniCorp", description: "A major competitor to The Collective, specializing in cybernetics and private security. Known for their aggressive R&D and a formidable internal security force.", icon: <Building /> },
        { id: 'c-ares', title: "Ares Security", description: "A leading weapons manufacturer and private military contractor. Often hired by corporations for asset protection and black-site security.", icon: <Building /> },
        { id: 'c-zenith-1', title: "Zenith Bioware", description: "A biotech firm at the forefront of genetic engineering and neural interface technology. Frequently a target of corporate espionage for their valuable research.", icon: <Building /> },
    ]
};

const prototypeCodex = {
    "Tech Gear": allPrototypes.filter(p => p.id.startsWith('tech_gear')),
    "Stealth Gear": allPrototypes.filter(p => p.id.startsWith('stealth_gear')),
    "Hacking Gear": allPrototypes.filter(p => p.id.startsWith('hacking_gear')),
    "Ghost Gear": allPrototypes.filter(p => p.id.startsWith('ghost_gear')),
    "Tech Mods": allPrototypes.filter(p => p.id.startsWith('mod_tech')),
    "Stealth Mods": allPrototypes.filter(p => p.id.startsWith('mod_stealth')),
    "Hacking Mods": allPrototypes.filter(p => p.id.startsWith('mod_hacking')),
    "Ghost Mods": allPrototypes.filter(p => p.id.startsWith('mod_ghost')),
}

const prototypeIcons = {
    "Tech Gear": <Wrench />,
    "Stealth Gear": <Ghost />,
    "Hacking Gear": <Cpu />,
    "Ghost Gear": <ShieldAlert />,
    "Tech Mods": <Wrench />,
    "Stealth Mods": <Ghost />,
    "Hacking Mods": <Cpu />,
    "Ghost Mods": <ShieldAlert />,
}

const IntelTabContent = () => {
    const { playerState } = usePlayerState();
    const { toast } = useToast();

    const handleCopyToClipboard = (dataString: string) => {
        navigator.clipboard.writeText(dataString);
        toast({
            title: "Corrupted Data Copied",
            description: "Transfer this string to a decryption suite to analyze.",
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="font-headline text-xl text-primary mb-2">Intel Files</h3>
                {playerState.loreFiles.length === 0 ? (
                    <p className="text-muted-foreground text-center">
                        // No files collected. Find Intel Points on the map.
                    </p>
                ) : (
                    <Accordion type="single" collapsible className="w-full">
                        {playerState.loreFiles.map((file, index) => (
                            <AccordionItem value={`lore-${file.title}-${index}`} key={`lore-${file.title}-${index}`}>
                                <AccordionTrigger>{file.title}</AccordionTrigger>
                                <AccordionContent>
                                    <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                                        {file.content}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                )}
            </div>
            <div>
                <h3 className="font-headline text-xl text-destructive mb-2">Corrupted Data</h3>
                {playerState.corruptedData && playerState.corruptedData.length === 0 ? (
                    <p className="text-muted-foreground text-center">
                        // No corrupted data fragments found.
                    </p>
                ) : (
                    <div className="space-y-2">
                        {playerState.corruptedData.map((dataString, index) => (
                            <div key={`corrupted-${index}`} className="flex items-center gap-2 p-3 bg-black/50 rounded-md border border-input">
                                <AlertTriangle className="text-destructive h-5 w-5"/>
                                <p className="font-mono text-xs flex-1 truncate text-muted-foreground">
                                    {dataString}
                                </p>
                                <Button variant="ghost" size="icon" onClick={() => handleCopyToClipboard(dataString)}>
                                    <Copy className="h-4 w-4"/>
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const CodexTabContent = () => (
    <div className="space-y-6">
        <h3 className="font-headline text-xl text-primary mb-2">Minigame Protocols</h3>
        <Accordion type="single" collapsible className="w-full mb-8">
            {minigameCodex.map((entry) => (
                <AccordionItem value={`minigame-${entry.title}`} key={entry.title}>
                    <AccordionTrigger className="flex items-center gap-2">
                        {entry.icon} {entry.title}
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                            {entry.description}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>

        <h3 className="font-headline text-xl text-primary mb-2">Prototype Schematics</h3>
        <Accordion type="single" collapsible className="w-full">
            {Object.entries(prototypeCodex).map(([category, items]) => (
                <AccordionItem value={`proto-${category}`} key={category}>
                    <AccordionTrigger className="flex items-center gap-2">
                        {prototypeIcons[category as keyof typeof prototypeIcons]} {category}
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-4 p-2">
                            {items.map(item => (
                                <div key={item.id} className="p-4 bg-black/50 rounded-md border border-input">
                                    <h4 className="font-bold text-accent">{item.name} ({item.rarity})</h4>
                                    <p className="text-sm text-muted-foreground italic mt-1">"{item.description}"</p>
                                    <p className="text-xs text-primary/80 mt-2">EFFECT: {item.mechanicalEffect}</p>
                                </div>
                            ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    </div>
);

const DossiersTabContent = () => {
    const { playerState } = usePlayerState();
    return (
        <Accordion type="single" collapsible className="w-full">
            {/* Handler Dossier */}
            {playerState.handler && dossierData.handler[playerState.handler] && (
            <AccordionItem value="dossier-handler" key="dossier-handler">
                <AccordionTrigger className="flex items-center gap-2">
                    {dossierData.handler[playerState.handler].icon} {dossierData.handler[playerState.handler].title}
                </AccordionTrigger>
                <AccordionContent>
                    <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                        {dossierData.handler[playerState.handler].description}
                    </div>
                </AccordionContent>
            </AccordionItem>
            )}
            
            {/* Rival Dossier */}
            {playerState.rival && playerState.rival.hasBeenIntroduced && dossierData.rival[playerState.rival.persona] && (
                <AccordionItem value="dossier-rival" key="dossier-rival">
                    <AccordionTrigger className="flex items-center gap-2">
                        {dossierData.rival[playerState.rival.persona].icon} {dossierData.rival[playerState.rival.persona].title}
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                            {dossierData.rival[playerState.rival.persona].description}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            )}

            {/* Unlocked Contacts */}
            {playerState.unlockedContacts.map(contact => (
                <AccordionItem value={`dossier-contact-${contact.id}`} key={`dossier-contact-${contact.id}`}>
                    <AccordionTrigger className="flex items-center gap-2"><User /> {contact.name}</AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                            Specialty: {contact.type}
                            {'\n'}
                            Relationship: {contact.relationshipScore}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}

            {/* Factions */}
            {dossierData.factions.map(faction => (
                <AccordionItem value={`dossier-faction-${faction.id}`} key={faction.id}>
                    <AccordionTrigger className="flex items-center gap-2">{faction.icon} {faction.title}</AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                            {faction.description}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}

            {/* Corporations */}
            {dossierData.corporations.map(corp => (
                <AccordionItem value={`dossier-corp-${corp.id}`} key={corp.id}>
                    <AccordionTrigger className="flex items-center gap-2">{corp.icon} {corp.title}</AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 bg-black/50 rounded-md border border-input whitespace-pre-wrap font-mono text-sm">
                            {corp.description}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
};

export default function FilesPage() {
    return (
        <Tabs defaultValue="intel" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="intel">Intel</TabsTrigger>
                <TabsTrigger value="codex">Codex</TabsTrigger>
                <TabsTrigger value="dossiers">Dossiers</TabsTrigger>
            </TabsList>
            <TabsContent value="intel" className="pt-6">
                <IntelTabContent />
            </TabsContent>
            <TabsContent value="codex" className="pt-6">
                <CodexTabContent />
            </TabsContent>
            <TabsContent value="dossiers" className="pt-6">
                <DossiersTabContent />
            </TabsContent>
        </Tabs>
    );
}
