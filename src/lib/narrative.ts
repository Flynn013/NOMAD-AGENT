import { type Handler, type ContactType, type RivalPersona, type PlayerState } from '@/hooks/use-player-state';

// UTILITY
const getRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandomString = (length: number) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// TEMPLATE DATA
export const templates = {
  general: {
    targets: ['"Viper"', '"Subject Rho"', '"The Broker"', '"Echo-7"', '"Nightfall"', '"Red Widow"', 'a rogue data analyst', 'a corporate defector'],
    items: ['a Neural Interface Prototype', 'an Encrypted Datashard', 'a Biometric Key', 'a prototype weapon schematic', 'a rival corp\'s payroll data'],
    fileNames: ['Project_Chimera.dat', 'Q3_financials.ledger', 'employee_blackmail.zip', 'illicit_transactions.csv', 'covert_op_fails.log', 'Project_Stardust_failures.dat', 'ARES_SEC_black_site_locations.csv', 'ZenithBioware_illegal_trials.log'],
    networkNames: ['ARES_SEC_MAIN', 'Project_Wyvern_Data', 'OmniCorp_Subnet_7', 'ZENITH_R&D_Server', 'CORP-DATAVAULT-07', 'ProjectChimera_Mainframe'],
    courierNames: ['"The Postman"', '"Data Mule"', '"Cipher"', '"Switch"', '"Vector"'],
    walletNames: ['ARES_FINANCE_RESERVE', 'OMNICORP_EXEC_FUND', 'ZENITH_BLACK_SITE_OPS', 'Project_Goliath_slush_fund', 'Mayhem_Syndicate_ledger'],
    extortionTargets: ['Director Evans', 'Councilor Mikaela', 'Xenocorp CEO', 'a corrupt city official', 'a rival faction lieutenant'],
    ticker: {
      locations: ['Sector 7G', 'the Neon District', 'Ares Spire', 'OmniCorp Plaza', 'the Undercity'],
      agentNames: ['Ghost', 'Viper', 'Raptor', 'Echo', 'Zero', 'Omega', 'Spectre'],
      actions: {
        ORACLE: ['neutralized rival asset', 'secured Network data cache', 'disrupted Collective operation', 'extracted high-value informant'],
        ECHO: ['liquidated non-performing asset', 'acquired competitor prototype', 'sabotaged OmniCorp server farm', 'enforced corporate merger'],
        CR4SH: ['hit a corporate convoy', 'crashed a corpo gala', 'leaked OmniCorp internal memos', 'liberated a shipment of cybernetics']
      }
    }
  },
  handlers: {
    ORACLE: {
        greetings: ["Oracle here.", "We have a contract.", "Signal acquired. New objective available.", "Time to work, Agent."],
        signoffs: ["Oracle out.", "Execute.", "Do not fail.", "We are watching."],
        elimination: (target: string) => `We have a contract on a high-value target designated ${target}. Their continued existence poses a threat to Network stability. Proceed to their last known location and neutralize them.`,
        sabotage: () => `A rival faction's network node is exposed. We require you to disable it. Proceed to the location and deploy the provided EMP device to take it offline.`,
        acquisition: (item: string) => `We need you to acquire a high-value item: ${item}. It's located in a secure container at the target location. Retrieve it.`,
        infiltration: (network: string) => `Infiltrate the secure system at the target location and extract critical intel from the server designated ${network}.`,
        extraction: (file: string) => `We need you to covertly retrieve a specific file, "${file}", from a secure network. Access the physical terminal and run the extraction sequence.`,
        'network-attack': (network: string) => `We need you to plant a virus in a rival's network infrastructure. Access the terminal at the target location and execute the attack sequence on network ID: ${network}.`,
        'network-breach': (network: string) => `Breach the secure corporate network designated ${network} and install a backdoor for future access. Proceed to the physical access point.`,
        'mainframe-blackout': (courier: string) => [`We need a rival mainframe taken down. First, you must acquire a codestring from a courier known as ${courier}. Eliminate the target and secure the data chip.`, `With the codestring, you now have root access. Proceed to the mainframe facility and use the codestring to deploy the killswitch payload.`],
        transport: (file: string) => [`Extract the sensitive file "${file}" from a secure network. This is a standard extraction operation.`, `With the file secured, transport the physical data-chip to the dead drop location for upload. Be advised, you may be tracked.`],
        housecleaning: () => [`A rival cell is operating in this sector. Retrieve their location data from the specified dead drop.`, `Neutralize all hostiles at the compromised location. Leave no trace of their operation or ours.`],
        extortion: (target: string, file: string) => [`We're moving on ${target}. First, you need leverage. Acquire the file "${file}" via a standard extraction.`, `Now that you have the file, use it to blackmail ${target}. Your objective is to make them provide "internal hard documents" as payment.`],
        liquidation: (wallet: string) => [`We've located a rival's slush fund: "${wallet}". You need to acquire the encrypted crypto wallet from a secure terminal. This is a standard extraction.`, `You have the encrypted wallet. Take it to your Decryption Platform and run the liquidation sequence to transfer the assets.`],
        recon: () => [`We need intel. Go to the specified location and use your Signal Scanner to lock onto an unsecured network signal and download the target IP address.`, `With the IP address secured, proceed to the dead drop location and upload the data.`],
        'hunt-nemesis': (name: string) => `Your Nemesis, ${name}, has surfaced. This is your chance to end their interference permanently. We've tracked their location. Go dark, Agent.`,
    },
    ECHO: {
        greetings: ["This is Echo.", "Asset required for operation.", "A new variable has been introduced. Address it.", "Target designated."],
        signoffs: ["Compliance is mandatory.", "Failure is not an acceptable outcome.", "Execute your function.", "End transmission."],
        elimination: (target: string) => `Analysis concludes that target ${target} is a liability to our quarterly projections. Liquidate this asset.`,
        sabotage: () => `A competitor's network node is degrading our market share in this sector. Disrupt its operation immediately. The provided EMP will suffice.`,
        acquisition: (item: string) => `Our projections require the acquisition of ${item}. It is contained in a secure repository. Secure it for The Collective.`,
        infiltration: (network: string) => `Extract all relevant data from network: ${network}. Redundancies are inefficient. Do not be redundant.`,
        extraction: (file: string) => `Asset "${file}" is required for our analysis. Proceed to the terminal and initiate the extraction protocol. Efficiency is expected.`,
        'network-attack': (network: string) => `Network ${network} is a direct competitor. Degrade its performance by deploying the attached payload.`,
        'network-breach': (network: string) => `Install a backdoor on network ${network}. Future data acquisition depends on your success.`,
        'mainframe-blackout': (courier: string) => [`A data courier, designated ${courier}, holds a killswitch codestring. Intercept and retrieve it. Their termination is authorized.`, `The codestring is now in your possession. Proceed to the mainframe and execute the blackout sequence.`],
        transport: (file: string) => [`The file "${file}" contains proprietary competitor data. Extract it.`, `Deliver the data chip to the designated dead drop. Expect resistance. Our assets will monitor your progress.`],
        housecleaning: () => [`A rival cell is operating in this sector. Retrieve their location data from the specified dead drop.`, `Neutralize all hostiles at the compromised location. Leave no trace of their operation or ours.`],
        extortion: (target: string, file: string) => [`Acquire the file "${file}". It contains compromising information on ${target}.`, `Leverage the acquired file. The objective is to secure proprietary documents from ${target}. Do not fail.`],
        liquidation: (wallet: string) => [`We have flagged a rival asset wallet: "${wallet}". Acquire it.`, `You have the wallet. Initiate the liquidation protocol on your Decryption Platform. Transfer all assets to our designated account.`],
        recon: () => [`An unsecured signal has been detected. Scan it and retrieve the source IP address.`, `Deliver the IP data to the designated dead drop. Anonymity is paramount.`],
        'hunt-nemesis': (name: string) => `The variable known as ${name} has exceeded acceptable risk parameters. Your function is to eliminate this variable.`,
    },
    CR4SH: {
        greetings: ["Yo, got a job.", "CR4SH here. You busy?", "Heads up, new gig on the line.", "Time to make some noise."],
        signoffs: ["Later.", "Don't get flatlined.", "CR4SH out.", "Peace."],
        elimination: (target: string) => `Some suit wants ${target} gone. Don't know, don't care. The pay's good. Go make it happen.`,
        sabotage: () => `This corp node is messing with our signal. Go shut it down. EMP should do the trick. Easy money.`,
        acquisition: (item: string) => `Heard there's a shiny new ${item} just sitting in a box. Go grab it before someone else does. Finders keepers.`,
        infiltration: (network: string) => `This network, ${network}, has some juicy data. See what you can find. Don't get caught.`,
        extraction: (file: string) => `There's a file, "${file}", that someone wants real bad. Go to the terminal, yoink it, and get out. Simple.`,
        'network-attack': (network: string) => `Let's mess with the suits. Plant this virus on network ${network} and watch the fireworks.`,
        'network-breach': (network: string) => `Let's open a new door. Get into ${network} and plant a backdoor. We'll use it later.`,
        'mainframe-blackout': (courier: string) => [`This courier, ${courier}, is carrying something important. Take them out and get the chip.`, `You got the codestring? Sweet. Go to the mainframe and pull the plug.`],
        transport: (file: string) => [`Get this file: "${file}". It's hot.`, `Now, get that chip to the dead drop. Watch your six, someone might be listening.`],
        housecleaning: () => [`Rival crew set up shop nearby. Find their spot from this dead drop.`, `Now go crash the party. Take everyone out.`] ,
        extortion: (target: string, file: string) => [`First, grab the file "${file}". It's some serious dirt on ${target}.`, `You got the file? Nice. Now lean on ${target}. Squeeze 'em for some "internal hard documents".`],
        liquidation: (wallet: string) => [`Found a crypto wallet ripe for the picking: "${wallet}". Go get it.`, `Now for the fun part. Crack that wallet on your platform and take the crypto.`],
        recon: () => [`Go to this spot, use your scanner to find an open signal, and download the IP.`, `Got the IP? Cool. Drop it off at this location. Easy peasy.`],
        'hunt-nemesis': (name: string) => `This punk, ${name}, has been a real pain. Time to shut them down for good. Go get 'em.`,
    },
  },
  contacts: {
    Stealth: {
        greetings: ["I have a delicate operation...", "Silence is key for this one.", "A ghost is needed."],
        missions: {
            elimination: "A target needs to disappear, quietly. No witnesses.",
            sabotage: "A subtle touch is required. Disable the target, but leave no trace you were there.",
            acquisition: "This item is well-guarded. A silent extraction is the only way.",
        }
    },
    Hacking: {
        greetings: ["Found a vulnerability...", "Their network is a mess. Let's exploit it.", "Ready to dive into the net?"],
        missions: {
            infiltration: "Their firewall is a joke. Get in, get the data, and get out.",
            'network-attack': "Let's leave a little surprise in their system.",
            'network-breach': "I need a persistent backdoor on this network. Can you handle it?",
        }
    },
    Tech: {
        greetings: ["Got some new hardware for you to test.", "Time for some field diagnostics.", "This requires a technical touch."],
        missions: {
            sabotage: "This equipment is sensitive. A well-placed EMP should do the trick.",
            extraction: "I need a specific firmware file. It's on a secure, air-gapped terminal.",
            recon: "I'm tracking a strange signal. I need you to go to the source and get a read on it."
        }
    },
    Scavenger: {
        greetings: ["Found a score.", "Good salvage in this sector.", "Don't let the good stuff go to waste."],
        missions: {
            acquisition: "Heard a drop went sideways. The package is still out there for the taking.",
            transport: "I recovered a datachip, but it's too hot for me to move. Can you handle the delivery?",
            liquidation: "Found a lost crypto wallet. If you can crack it, the contents are yours."
        }
    },
    Assassin: {
        greetings: ["I have a contract.", "Wetwork.", "Time to make someone a memory."],
        missions: {
            elimination: "The client wants this person gone. No questions, just results.",
            housecleaning: "A rival crew is making a move. Clean them out.",
            extortion: "This target has information we need. Persuade them."
        }
    }
  },
  debriefs: {
    ORACLE: {
        success: ["Good work. The data you've provided gives us a new lead. Stand by.", "Objective complete. Your efficiency has been noted.", "Target neutralized. Well done, Agent."],
        failure: ["This is an unacceptable outcome. We are now on high alert.", "Mission failed. Recalibrate and await further instructions.", "The asset was lost. Do not let it happen again."]
    },
    ECHO: {
        success: ["Performance within acceptable parameters. Await your next directive.", "Objective achieved. The Collective's projections are updated.", "Asset acquired. Processing data."],
        failure: ["Your performance was suboptimal. This failure will be logged.", "Mission parameters not met. A full system diagnostic is required.", "Failure. This outcome is inefficient."]
    },
    CR4SH: {
        success: ["Nice one. Knew you had it in you. The crypto is on its way.", "Solid work. You're making a name for yourself.", "Job's done. Easy as that."],
        failure: ["You dropped the ball. Not a good look.", "You messed up. Try not to do that again.", "That was a bust. Don't expect a call from that client again."]
    },
  },
   loreSnippets: {
    'The Network': {
        titles: ["Field Directive", "SitRep", "Asset Liquidation Order", "Counter-Intel Memo"],
        contents: [
            "Agent, your operational security has been flagged. A rival agency is deploying counter-measures. Maintain vigilance.",
            "Intel confirms The Collective is using shell corporations to funnel dark money into city infrastructure projects. Identify the source.",
            "A Network asset has been compromised. Their dead drop contains a list of our local operatives. Secure it before they do.",
            "The Runners have acquired a piece of our proprietary ICE. We need it back before they can reverse-engineer it."
        ]
    },
    'The Collective': {
        titles: ["Quarterly Projection", "Competitor Analysis", "Asset Acquisition Memo", "R&D Breach Report"],
        contents: [
            "OmniCorp's latest cybernetic prototype is ahead of schedule. Acquire it or sabotage their production line. Failure is not an option.",
            "Ares Security is fielding a new combat drone. We need the schematics. Our R&D department is falling behind.",
            "A data breach in the Zenith Bioware labs has been traced back to The Runners. Make an example of them.",
            "Our profit margins in the downtown sector are down 2.3%. A rival network node is interfering with our market data. Disable it."
        ]
    },
    'The Runners': {
        titles: ["Screamsheet", "Open Channel Intercept", "Fixer's Tip", "Data Haven Log"],
        contents: [
            "Heard OmniCorp is testing a new 'pacification' neurotoxin on the homeless population in Sector 3. Someone should do something.",
            "The Collective is strong-arming local businesses. Time to remind the suits what happens when you push too hard.",
            "A shipment of black-market cybernetics just came in at the docks. High-tier stuff. The seller is known as 'The Broker'.",
            "Word on the street is that a Network agent is operating out of a clinic in the old district. They're a ghost, but they have to have a weak point."
        ]
    },
    'Nemesis': {
        titles: ["Nemesis Sighting", "Nemesis Comms Intercept", "Nemesis Tactical Analysis"],
        contents: [
            "Intel suggests your Nemesis favors energy-based weaponry. Consider equipping gear with EM resistance.",
            "Intercepted comms indicate your Nemesis has a vendetta against a specific corporate exec from ${getRandom(['OmniCorp', 'Ares Security', 'Zenith Bioware'])}. This could be leveraged.",
            "Your Nemesis was spotted using a high-speed cybernetic limb. They will be fast, but likely vulnerable to EMP disruption.",
            "Analysis of past engagements shows your Nemesis has a predictable pattern when retreating. They always fall back to high ground.",
            `A known associate of your Nemesis has been identified. They frequent the old industrial district. Could be a lead.`,
        ]
    }
  },
  quartermasters: {
    K: {
      intro: "You must be the new agent. I'm K. I handle the hardware. Before I open my private inventory, I need to see how you operate. Complete any standard contract on the board. Then we'll talk.",
      complete: "Decent work out there. Alright, you've got my attention. The R&D Lab is now open to you. Let's see if you can put my work to good use. Don't disappoint me.",
    },
    'Unit X1Z': {
      intro: "Query: You are the new asset. I am Unit X1Z, logistics coordinator. To authorize lab access, your operational effectiveness must be verified. Execute a standard mission protocol. I will evaluate the resulting data.",
      complete: "Analysis complete. Your performance is within acceptable parameters. Access to the R&D Lab is now authorized. Do not waste Collective resources.",
    },
    Victor: {
      intro: "So, you're the new blood CR4SH is so excited about. Great. Another rookie to babysit. Look, I don't give my best gear to just anyone. Go pull a job, any job. Show me you're not a total liability, and maybe I'll let you into my workshop.",
      complete: "Huh. You didn't die. Color me impressed. Fine, you're in. The lab's open. Just try not to blow anything up... unless it's something expensive and corporate.",
    },
  },
};

// GENERATOR FUNCTIONS

export function generateTickerMessage(handler: Handler) {
  const { locations, agentNames, actions } = templates.general.ticker;
  const factionActions = actions[handler] || actions.ORACLE; 
  
  const agent = getRandom(agentNames);
  const action = getRandom(factionActions);
  const location = getRandom(locations);

  return `// ${agent} ${action} in ${location} //`;
}

export function generateNarrative(type: string, character: string, playerState?: PlayerState) {
    const handler = character as Handler;
    const contactType = character as ContactType;

    const level = playerState?.level || 1;
    const isVeteran = level > 10;
    const codename = playerState?.codename || 'Agent';

    if (templates.handlers[handler]) {
        const handlerTemplates = templates.handlers[handler];
        const missionTemplateFn = (handlerTemplates as any)[type];

        if (!missionTemplateFn) {
            return { missionBriefing: 'A standard contract has become available. Please accept.', targetName: 'Default Target' };
        }
        
        let briefing = '';
        let extraData: any = {};

        switch (type) {
            case 'elimination': {
                const target = getRandom(templates.general.targets);
                briefing = missionTemplateFn(target);
                extraData = { targetName: target };
                break;
            }
             case 'hunt-nemesis': {
                const nemesisName = playerState?.nemesis?.name || 'your Nemesis';
                briefing = missionTemplateFn(nemesisName);
                extraData = { targetName: nemesisName };
                break;
            }
            case 'sabotage':
                briefing = missionTemplateFn();
                extraData = { empCode: getRandomString(4) };
                break;
            case 'acquisition': {
                const item = getRandom(templates.general.items);
                briefing = missionTemplateFn(item);
                extraData = { itemName: item, decryptionLevel: getRandom([1, 2, 3]) };
                break;
            }
            case 'infiltration': {
                const network = getRandom(templates.general.networkNames);
                briefing = missionTemplateFn(network);
                extraData = { targetName: network, decryptionLevel: getRandom([1, 2, 3]) };
                break;
            }
            case 'extraction': {
                const file = getRandom(templates.general.fileNames);
                briefing = missionTemplateFn(file);
                extraData = { targetFileName: file };
                break;
            }
            case 'network-attack': {
                const network = getRandom(templates.general.networkNames);
                briefing = missionTemplateFn(network);
                extraData = { targetName: network, networkDifficulty: getRandom([1, 2, 3]) };
                break;
            }
            case 'network-breach': {
                const network = getRandom(templates.general.networkNames);
                briefing = missionTemplateFn(network);
                extraData = { targetName: network, networkSecurityLevel: getRandom([1, 2, 3]) };
                break;
            }
            case 'mainframe-blackout': {
                const courier = getRandom(templates.general.courierNames);
                const [part1, part2] = missionTemplateFn(courier);
                return { missionBriefingPart1: part1, missionBriefingPart2: part2, targetName: courier, codestring: getRandomString(6) };
            }
            case 'transport': {
                 const file = getRandom(templates.general.fileNames);
                const [part1, part2] = missionTemplateFn(file);
                return { missionBriefingPart1: part1, missionBriefingPart2: part2, targetFileName: file };
            }
            case 'housecleaning': {
                const [part1, part2] = missionTemplateFn();
                return { missionBriefingPart1: part1, missionBriefingPart2: part2, hostileCount: getRandom([3, 4, 5]) };
            }
            case 'extortion': {
                const target = getRandom(templates.general.extortionTargets);
                const file = getRandom(templates.general.fileNames);
                const [part1, part2] = missionTemplateFn(target, file);
                return { missionBriefingPart1: part1, missionBriefingPart2: part2, targetName: target, targetFileName: file };
            }
            case 'liquidation': {
                 const wallet = getRandom(templates.general.walletNames);
                const [part1, part2] = missionTemplateFn(wallet);
                return { missionBriefingPart1: part1, missionBriefingPart2: part2, targetWalletName: wallet, initialWalletValue: Math.floor(Math.random() * 20001) + 5000 };
            }
            case 'recon': {
                const [part1, part2] = missionTemplateFn();
                return { missionBriefingPart1: part1, missionBriefingPart2: part2 };
            }
        }

        if (isVeteran && !briefing.includes(' veteran')) {
            const prefix = getRandom([`Operational update, veteran. `, `Priority channel, ${codename}. `, `We're escalating. `]);
            briefing = prefix + briefing;
        }

        return { ...extraData, missionBriefing: briefing };

    } else if (templates.contacts[contactType]) {
        const contactTemplates = templates.contacts[contactType];
        const missionTypes = Object.keys(contactTemplates.missions);
        const missionType = getRandom(missionTypes);
        const missionBriefing = (contactTemplates.missions as any)[missionType];
        
        let missionData: any = { missionType, missionBriefing };

        if (missionType === 'elimination') {
            missionData.targetName = getRandom(templates.general.targets);
        } else if (missionType === 'sabotage') {
            missionData.empCode = getRandomString(4);
        } else if (missionType === 'acquisition') {
            missionData.itemName = getRandom(templates.general.items);
            missionData.decryptionLevel = getRandom([1, 2, 3]);
        } else if (missionType === 'infiltration') {
             missionData.targetName = getRandom(templates.general.networkNames);
        } else if (missionType === 'extraction') {
             missionData.targetFileName = getRandom(templates.general.fileNames);
        } else if (missionType === 'network-attack') {
             missionData.targetName = getRandom(templates.general.networkNames);
        } else if (missionType === 'network-breach') {
             missionData.targetName = getRandom(templates.general.networkNames);
        } else if (missionType === 'housecleaning') {
             missionData.hostileCount = getRandom([3, 4, 5]);
        } else if (missionType === 'transport') {
             missionData.targetFileName = getRandom(templates.general.fileNames);
        } else if (missionType === 'liquidation') {
            missionData.targetWalletName = getRandom(templates.general.walletNames);
            missionData.initialWalletValue = Math.floor(Math.random() * 20001) + 5000;
        }

        return {
            conversation: `${getRandom(contactTemplates.greetings)} ${missionBriefing}`,
            ...missionData
        };
    }
    
    return { missionBriefing: 'A standard contract has become available. Please accept.', targetName: 'Default Target' };
}

export function generateDebrief(handler: Handler, missionType: string, wasSuccess: boolean, playerState?: PlayerState) {
    const codename = playerState?.codename || 'Agent';
    const completions = playerState?.narrativeCompletions || 0;

    if (completions === 2 && wasSuccess) {
        return `Your work is effective, ${codename}, but it's creating ripples. You're no longer a ghost. Expect company.`
    }
    
    const debriefTemplates = templates.debriefs[handler];
    if (wasSuccess) {
        return getRandom(debriefTemplates.success);
    } else {
        return getRandom(debriefTemplates.failure);
    }
}

export function generateCannedResponse(handler: Handler, isCriticalMissionAvailable: boolean, activeMissionType?: string) {
    if (isCriticalMissionAvailable) {
        return "That's not our priority, Agent. A critical contract is waiting on the mission board. Get to it.";
    }

    if (activeMissionType && activeMissionType !== 'None') {
        return `Focus on your current objective: ${activeMissionType}. We can discuss other matters once it's complete.`
    }
    
    return 'Stay focused. If you need a contract, check the mission board. Otherwise, I have nothing for you at this time.';
}

export function generateRivalResponse(rivalPersona: RivalPersona, playerCodename: string, relationshipScore: number, playerResponse?: string) {
    const responses: Record<RivalPersona, { taunts: string[], impressed: string[], angry: string[] }> = {
        SILHOUETTE: {
            taunts: [
                `Another clumsy success, ${playerCodename}. Don't mistake luck for skill.`,
                `Predictable. You're leaving a digital trail a child could follow.`,
                `I'm always two steps ahead. You're playing checkers.`,
                `Your movements are... loud. Try to be less of an amateur.`,
            ],
            impressed: [
                `...Unexpected. Perhaps you're not a complete amateur after all.`,
                `A flicker of competence. Don't let it go to your head.`,
            ],
            angry: [
                `Arrogant. I will enjoy dismantling your career.`,
                `Do not mistake my professionalism for patience. You are a gnat.`
            ]
        },
        OVERRIDE: {
            taunts: [
                `I saw your pathetic attempt at a network breach. Cute.`,
                `Is that the best you can do? I'm almost bored.`,
                `Try to keep up, suit. This is my playground.`,
                `Your technique is sloppy. Did you learn to hack from a manual?`,
            ],
            impressed: [
                `Hah! Not bad, script kiddie. You might actually be worth my time.`,
                `Okay, okay, you got one. Don't get cocky.`,
            ],
            angry: [
                `You think you're clever? You're just a tourist in my world.`,
                `Big talk from a corporate puppet. I'll own your entire network before you finish your coffee.`
            ]
        },
        Z: {
            taunts: [
                `Heard you made a little noise downtown, ${playerCodename}. Cute.`,
                `You're not as useless as the other corporate lapdogs.`,
                `Don't worry, I'll clean up your mess. For a price.`,
                `Trying to play in the big leagues? Adorable.`
            ],
            impressed: [
                `Whoa, spicy! I like it. This might actually be fun!`,
                `Heh, alright, you got some teeth. Let's see you bite.`,
            ],
            angry: [
                `Aw, did I hurt your feelings? Good.`,
                `Careful, ${playerCodename}. All fun and games until someone loses an eye. Or a crypto-wallet.`
            ]
        }
    };
    
    if (playerResponse) {
        const { sentimentScore, isAcceptance } = analyzeSentiment(playerResponse);
        if (isAcceptance || sentimentScore > 5) {
             return {
                response: getRandom(responses[rivalPersona].angry),
                isFinalMessage: true,
                relationshipScoreChange: -10,
            };
        } else {
             return {
                response: getRandom(responses[rivalPersona].impressed),
                isFinalMessage: false,
                relationshipScoreChange: 5,
            };
        }
    }
    
    return {
        response: getRandom(responses[rivalPersona].taunts),
        isFinalMessage: true,
        relationshipScoreChange: -5,
    };
}

function analyzeSentiment(text: string): { sentimentScore: number; isAcceptance: boolean } {
    const lowerText = text.toLowerCase();
    
    const positiveWords: Record<string, number> = {
        'accept': 5, 'deal': 5, 'yes': 3, 'fine': 3, 'do it': 5, 'i\'m in': 5,
        'of course': 2, 'sounds good': 2, 'let\'s go': 2, 'gladly': 3, 'definitely': 3,
        'absolutely': 3, 'happy to': 2, 'consider it done': 4, 'on it': 5, 'ok': 3, 'okay': 3,
        'sure': 3, 'ill do it': 5, 'i\'ll take it': 5, 'send me': 4, 'you got it': 4, 'affirmative': 4, 'acknowledge': 2
    };
    
    const negativeWords: Record<string, number> = {
        'no': -3, 'decline': -5, 'not interested': -4, 'can\'t': -2, 'waste of time': -7,
        'pass': -3, 'forget it': -5, 'another time': -2, 'maybe later': -2,
        'get lost': -8, 'piss off': -10
    };

    let sentimentScore = 0;
    let isAcceptance = false;

    const acceptancePhrases = [
        'accept', 'deal', 'yes', 'fine', 'do it', 'i\'m in', "i'm on it", 'on it', 'i am on it', 
        'ill do it', 'i\'ll do it', 'ok', 'okay', 'sure', 'let\'s do it', 'sounds good',
        'i\'ll take it', 'ill take it', 'send me the details', 'send details', 'you got it',
        'affirmative', 'acknowledge', 'acknowledged', 'lets go', 'let\'s go'
    ];
    
    if (acceptancePhrases.some(phrase => lowerText.includes(phrase))) {
        isAcceptance = true;
    }

    for (const word in positiveWords) {
        if (lowerText.includes(word)) {
            sentimentScore += positiveWords[word];
        }
    }

    for (const word in negativeWords) {
        if (lowerText.includes(word)) {
            sentimentScore += negativeWords[word];
        }
    }

    return { sentimentScore, isAcceptance };
}

export function generateContactEvaluation(contactType: ContactType, playerResponse: string, relationshipScore: number) {
    const { sentimentScore, isAcceptance } = analyzeSentiment(playerResponse);
    
    let responseText = '';
    let scoreChange = 0;

    if (isAcceptance) {
        if (sentimentScore > 5) {
            responseText = getRandom(['Enthusiasm noted. The contract is yours.', 'Excellent. I appreciate a professional attitude. Details incoming.']);
            scoreChange = 10;
        } else {
            responseText = getRandom(['Good. Sending you the details now.', 'The contract is yours.', 'Smart move. The data is on its way.']);
            scoreChange = 5;
        }
    } else { 
        if (sentimentScore < -5) {
            responseText = getRandom(['Watch your tone. This is a small network.', 'Fine. I have better agents to call anyway.', 'Don\'t contact me again.']);
            scoreChange = -15;
        } else if (sentimentScore < 0) {
            responseText = getRandom(['Your loss. I\'ll find someone else.', 'Understood. The offer is rescinded.', 'A pity. A lot of crypto was on the line.']);
            scoreChange = -5;
        } else { 
            responseText = getRandom(['Understood. Maybe next time.', 'Acknowledged. The offer is withdrawn.', 'I\'ll keep you in mind for future work.']);
            scoreChange = -2;
        }
    }

     return {
        didAccept: isAcceptance,
        contactResponse: responseText,
        isFinished: true,
        relationshipScoreChange: scoreChange,
    };
}


export function generateSocialEngineeringContent() {
    const targets = [
      { name: 'David Chen', jobTitle: 'Junior Analyst', personality: 'Ambitious but insecure', motivation: 'Career advancement', vulnerability: 'Made a critical mistake on a recent project' },
      { name: 'Maria Flores', jobTitle: 'Project Manager', personality: 'Overworked and cynical', motivation: 'Financial gain', vulnerability: 'Has a gambling problem' },
      { name: 'Ben Carter', jobTitle: 'IT Support Tech', personality: 'Lazy and helpful to a fault', motivation: 'Avoiding work', vulnerability: 'Wants to get back to his game' },
      { name: 'Jessica Riley', jobTitle: 'HR Coordinator', personality: 'Gossip-prone and eager to please', motivation: 'Social status', vulnerability: 'Wants to be in the know' },
    ];
    const objectives = [
        'Convince them to grant you unauthorized access to the Project X server.',
        'Trick them into revealing the password for the R&D network.',
        'Get them to install a "diagnostic tool" (your malware) on their workstation.',
    ];
     const roles = [
        'A disgruntled IT technician from a lower floor.',
        'A new employee who seems lost.',
        'A stressed project manager from another department on a tight deadline.',
    ];
     const openingLines = [
        'Ugh, another network-wide password reset? I can never remember mine.',
        'Sorry to bother you, I\'m new here and I think my security credentials are bugged.',
        'Hey, quick question - my terminal is locked and I\'m on a deadline. Can you help me out?',
    ];

    return {
        targetDossier: getRandom(targets),
        missionObjective: getRandom(objectives),
        playerRole: getRandom(roles),
        openingLine: getRandom(openingLines),
    }
}

export function evaluateSocialEngineeringResponse(playerInput: string, targetDossier: any) {
    const successKeywords = ['access', 'password', 'server', 'credentials', 'grant', 'send me', 'give me', 'log me in'];
    const playerMessage = playerInput.toLowerCase();

    const vulnerabilityKeywords: Record<string, string[]> = {
        'Made a critical mistake on a recent project': ['fix', 'help', 'cover', 'erase'],
        'Has a gambling problem': ['debt', 'cash', 'crypto', 'urgent payment'],
        'Avoiding work': ['quick', 'fast', 'easy', 'get back to'],
        'Wants to be in the know': ['secret', 'rumor', 'heard about', 'inside info'],
    };

    const isVulnerabilityHit = vulnerabilityKeywords[targetDossier.vulnerability]?.some(kw => playerMessage.includes(kw));

    if (isVulnerabilityHit || successKeywords.some(kw => playerMessage.includes(kw))) {
        return {
            success: true,
            isFinished: true,
            targetResponse: getRandom([
                "Alright, fine. Just be quick about it. I'm sending you the temporary access key now. Don't mention this to anyone.",
                "Okay, okay! Here. Just... make this problem go away.",
                "Ugh, whatever gets you out of my hair faster. Here's the access code. Now leave me alone."
            ])
        }
    }
    
    return {
        success: false,
        isFinished: false,
        targetResponse: getRandom([
            "I'm not sure I can help with that. You should probably talk to IT support.",
            "That sounds... above my paygrade. Sorry.",
            "I don't think I have the authorization for that. You'll have to submit a ticket."
        ])
    }
}

export function generateLore(faction: string, nemesis?: { name: string; faction: string; weakness: string | null; }) {
    const isNemesisIntel = nemesis && !nemesis.weakness && Math.random() < 0.2; 

    if (isNemesisIntel) {
        const titles = ["Nemesis Sighting", "Nemesis Comms Intercept", "Nemesis Tactical Analysis"];
        const contents = [
            `Intel suggests ${nemesis!.name} favors energy-based weaponry. Consider equipping gear with EM resistance.`,
            `Intercepted comms indicate ${nemesis!.name} has a vendetta against a specific corporate exec from ${getRandom(['OmniCorp', 'Ares Security', 'Zenith Bioware'])}. This could be leveraged.`,
            `Your Nemesis, ${nemesis!.name}, was spotted using a high-speed cybernetic limb. They will be fast, but likely vulnerable to EMP disruption.`,
            `Analysis of past engagements shows ${nemesis!.name} has a predictable pattern when retreating. They always fall back to high ground.`,
            `A known associate of your Nemesis has been identified. They frequent the old industrial district. Could be a lead.`,
        ];
        return {
            title: getRandom(titles),
            content: getRandom(contents),
            isNemesisIntel: true,
            weakness: getRandom(['EMP', 'Fast', 'Reckless', 'Predictable']) 
        };
    }

    const factionKey = faction as keyof typeof templates.loreSnippets;
    const selectedPool = templates.loreSnippets[factionKey] || templates.loreSnippets['The Network']; 

    return {
        title: getRandom(selectedPool.titles),
        content: getRandom(selectedPool.contents),
        isNemesisIntel: false,
        weakness: null,
    };
}

export function getQuartermasterMissionIntro(quartermaster: Quartermaster) {
  return templates.quartermasters[quartermaster].intro;
}

export function getQuartermasterMissionComplete(quartermaster: Quartermaster) {
  return templates.quartermasters[quartermaster].complete;
}
