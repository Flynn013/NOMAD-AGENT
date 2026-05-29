
export type WeaponBuff = 'crypto' | 'xp' | 'fragments' | 'timer' | 'bypass';
export type SilencerBuff = 'bypass_1' | 'bypass_2' | 'bypass_3' | 'timer_1' | 'timer_2' | 'timer_3' | 'shorter_range' | 'auto_complete_rival_attack' | 'auto_complete_sabotage' | 'auto_complete_hidden_stash' | 'auto_complete_decryption' | 'extra_package';

export type SilencerUpgrade = {
    tier: number;
    description: string;
    buffs: SilencerBuff[];
    cryptoCost: number;
    fragmentCost: number;
};

export type Prototype = {
  id: string;
  name: string;
  description: string;
  mechanicalEffect: string;
  fragmentCost: number; // For crafting or purchasing
  type: 'Weapon' | 'Gear' | 'Mod';
  craftable: boolean;
  rarity?: 'Common' | 'Rare' | 'Prototype' | 'Legendary' | 'Ghost' | 'Blackbox';
  baseWeapon?: boolean;
  buffs?: WeaponBuff[];
};

export const allPrototypes: Prototype[] = [
  // --- BLACKBOX REWARDS (Exclusive to H4K_N3T Crossover) ---
  {
    id: 'blackbox_mod_1',
    name: 'Tachyon Bridge',
    description: 'A neural co-processor that seems to operate slightly outside of normal spacetime, speeding up all system interactions.',
    mechanicalEffect: 'All timed minigames (Decryption, Sabotage, Reaction) have their timers increased by 15%.',
    fragmentCost: 0,
    type: 'Mod',
    craftable: false,
    rarity: 'Blackbox',
  },
  {
    id: 'blackbox_gear_1',
    name: 'Probability Engine',
    description: 'A small, subdermal device that subtly manipulates quantum outcomes to favor the user.',
    mechanicalEffect: 'Grants a flat 5% chance to automatically succeed on any non-narrative mission minigame.',
    fragmentCost: 0,
    type: 'Gear',
    craftable: false,
    rarity: 'Blackbox',
  },
  {
    id: 'blackbox_weapon_1',
    name: 'Glitch-Stream Pistol',
    description: 'A bizarre sidearm that seems to fire bullets corrupted with raw data, causing system failures on impact.',
    mechanicalEffect: 'On a successful Kill Assignment, has a 25% chance to also trigger the rewards of a random Emergent Mission (e.g., Network Attack, Sabotage).',
    fragmentCost: 0,
    type: 'Weapon',
    craftable: false,
    rarity: 'Blackbox',
  },

  // Base Weapons
  {
    id: 'weapon_revolver_t1',
    name: 'Jyanis Revolver',
    description: 'A reliable, high-caliber revolver. Heavy-hitting but slow.',
    mechanicalEffect: 'Standard kinetic damage.',
    fragmentCost: 0,
    type: 'Weapon',
    craftable: false,
    rarity: 'Common',
    baseWeapon: true,
  },
  {
    id: 'weapon_smg_t1',
    name: 'Vector SMG',
    description: 'A compact submachine gun with a high rate of fire.',
    mechanicalEffect: 'Standard kinetic damage.',
    fragmentCost: 0,
    type: 'Weapon',
    craftable: false,
    rarity: 'Common',
    baseWeapon: true,
  },
  {
    id: 'weapon_rifle_t1',
    name: 'Kodiak Rifle',
    description: 'A versatile assault rifle, effective at medium range.',
    mechanicalEffect: 'Standard kinetic damage.',
    fragmentCost: 0,
    type: 'Weapon',
    craftable: false,
    rarity: 'Common',
    baseWeapon: true,
  },
  // --- TECH GEAR ---
  {
    id: 'tech_gear_1',
    name: 'Signal Scrambler',
    description: 'Emits broad-spectrum interference, making your digital footprint harder to pin down. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Reduces the cooldown on your Social Engineering ability by 25%.',
    fragmentCost: 50000,
    type: 'Gear',
    craftable: false,
    rarity: 'Rare',
  },
  {
    id: 'tech_gear_3',
    name: 'Drone Signal Booster',
    description: 'Extends the operational range of your recon drones. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Increases the range of Drone Deployment from 250m to 400m.',
    fragmentCost: 65000,
    type: 'Gear',
    craftable: false,
    rarity: 'Rare',
  },
  {
    id: 'tech_gear_4',
    name: 'Auto-Splicer',
    description: 'An advanced tool that automates simple lock bypass procedures. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Automatically succeeds on Resource Drop and Intel Point minigames.',
    fragmentCost: 80000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  {
    id: 'tech_gear_5',
    name: 'Fabricator Matrix',
    description: 'A portable 3D printer that can replicate basic components from raw fragments. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Reduces the Blueprint Fragment cost of all crafting and upgrades by 1 (minimum 1).',
    fragmentCost: 120000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  // --- STEALTH GEAR ---
  {
    id: 'stealth_gear_1',
    name: 'Audio Dampener',
    description: 'A field generator that muffles sound in a small radius. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Reduces the chance of being detected by rival agents by 5%.',
    fragmentCost: 44000,
    type: 'Gear',
    craftable: false,
    rarity: 'Rare',
  },
  {
    id: 'stealth_gear_2',
    name: 'Trace Scrambler',
    description: 'Corrupts location data, making you harder to track after mission completion. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Reduces the chance of a rival agent attack after a successful mission.',
    fragmentCost: 58000,
    type: 'Gear',
    craftable: false,
    rarity: 'Rare',
  },
  {
    id: 'stealth_gear_3',
    name: 'Mobility Mesh',
    description: 'A silent, high-tension wire for rapid, vertical traversal. This is a passive upgrade.',
    mechanicalEffect: 'Reduces travel time to all mission objectives by 10%.',
    fragmentCost: 72000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  {
    id: 'stealth_gear_4',
    name: 'Holographic Decoy',
    description: 'A deployable device that projects a holographic image of you to distract enemies. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Grants one free failure on a non-narrative mission per day without penalty.',
    fragmentCost: 90000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  {
    id: 'stealth_gear_5',
    name: 'Ghost Signal Emitter',
    description: 'Broadcasts false positive signals to confuse enemy surveillance networks. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Greatly reduces the chance of emergent missions being kill contracts.',
    fragmentCost: 100000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  // --- HACKING GEAR ---
  {
    id: 'hacking_gear_1',
    name: 'Data Tap',
    description: 'A small device that siphons residual data from any network access. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Grants +5 bonus XP for every successful minigame.',
    fragmentCost: 42000,
    type: 'Gear',
    craftable: false,
    rarity: 'Rare',
  },
  {
    id: 'hacking_gear_2',
    name: 'ICE Breaker',
    description: 'A software suite designed to brute-force low-level security. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Grants one extra attempt in Infiltration (password) minigames.',
    fragmentCost: 52000,
    type: 'Gear',
    craftable: false,
    rarity: 'Rare',
  },
  {
    id: 'hacking_gear_3',
    name: 'Daemon Swarm',
    description: 'A cloud of AI daemons that assist in network traversal. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Adds +5 seconds to the timer for Network Breach and Network Attack minigames.',
    fragmentCost: 72000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  {
    id: 'hacking_gear_4',
    name: 'Backdoor Key',
    description: 'A pre-compiled exploit that can bypass one layer of security. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Automatically solves the first sequence in a Network Breach minigame.',
    fragmentCost: 84000,
    type: 'Gear',
    craftable: false,
    rarity: 'Prototype',
  },
  {
    id: 'hacking_gear_5',
    name: 'Neural Link',
    description: 'Directly interfaces your brain with the system, increasing reaction speed. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Adds +0.25 seconds to the timer in Reaction minigames.',
    fragmentCost: 130000,
    type: 'Gear',
    craftable: false,
    rarity: 'Legendary',
  },
  // --- GHOST GEAR ---
  {
    id: 'ghost_gear_1',
    name: 'Singularity Grenade',
    description: 'A terrifying device that collapses reality in a small area. Reusable after a 135-minute cooldown.',
    mechanicalEffect: 'Passive. Grants a 1% chance to instantly complete any non-narrative mission with full rewards upon starting it.',
    fragmentCost: 390000,
    type: 'Gear',
    craftable: false,
    rarity: 'Ghost',
  },
  {
    id: 'ghost_gear_2',
    name: 'Quantum Entangler',
    description: 'A piece of impossible tech that links two points in spacetime. This is a passive upgrade.',
    mechanicalEffect: 'Passive. Allows Drone Deployment to target any node on the map, regardless of distance.',
    fragmentCost: 520000,
    type: 'Gear',
    craftable: false,
    rarity: 'Ghost',
  },
  {
    id: 'ghost_gear_3',
    name: 'Chronos Device',
    description: 'A temporal device that slightly bends time to your will. This is a passive upgrade.',
    mechanicalEffect: 'Passive. All timed events in the game (minigames, cooldowns) are 10% faster or longer in your favor.',
    fragmentCost: 910000,
    type: 'Gear',
    craftable: false,
    rarity: 'Ghost',
  },
  {
    id: 'ghost_gear_4',
    name: 'Reality Anchor',
    description: 'Prevents unwanted shifts in local reality, securing your existence. This is a passive upgrade.',
    mechanicalEffect: 'Passive. You are completely immune to all forms of rival agent attacks and tracking.',
    fragmentCost: 1560000,
    type: 'Gear',
    craftable: false,
    rarity: 'Ghost',
  },
  {
    id: 'ghost_gear_5',
    name: 'The God-Hand',
    description: 'It is not known what this does, or how it works. It is rumored to rewrite fate itself. Reusable after 1 week.',
    mechanicalEffect: 'Passive. Once per week, a failed mission will automatically be turned into a success with full rewards.',
    fragmentCost: 3900000,
    type: 'Gear',
    craftable: false,
    rarity: 'Ghost',
  },
  {
    id: 'ghost_gear_6',
    name: 'Ghost Matrix',
    description: 'An advanced cyberdeck that makes your digital presence completely undetectable.',
    mechanicalEffect: 'You are immune to counter-hacks. Package acquisition is instant. Deception is never detected in social engineering.',
    fragmentCost: 2500000,
    type: 'Gear',
    craftable: false,
    rarity: 'Ghost',
  },
  // Craftable Prototypes
  {
    id: 'proto_weapon_1',
    name: 'Ghostfire SMG',
    description: 'A suppressed submachine gun with a high-capacity thermal clip that guarantees a successful elimination in Reaction Games.',
    mechanicalEffect: 'Bypasses the Reaction Game in Kill Assignments for an automatic success.',
    fragmentCost: 20,
    type: 'Weapon',
    craftable: true,
    rarity: 'Legendary',
  },
   {
    id: 'proto_weapon_2',
    name: 'Neurolink Sniper',
    description: 'A long-range rifle that interfaces directly with the user\'s optic nerves, highlighting critical weak points.',
    mechanicalEffect: 'Adds +1.5 seconds to the Reaction Game timer.',
    fragmentCost: 18,
    type: 'Weapon',
    craftable: true,
    rarity: 'Prototype',
  },
  {
    id: 'proto_gear_1',
    name: 'Chameleon Cloak',
    description: 'An active camouflage system that provides a tactical advantage when initiating an attack. Activated via the Stealth ultimate ability.',
    mechanicalEffect: 'Adds +1.0 seconds to the timer in Reaction Games. This effect is active when your Stealth Ultimate ability is in use.',
    fragmentCost: 10,
    type: 'Gear',
    craftable: true,
    rarity: 'Prototype',
  },
  {
    id: 'proto_mod_1',
    name: 'ICEpick Cy-Deck',
    description: 'A cyberdeck modification loaded with military-grade intrusion software and black market exploits.',
    mechanicalEffect: 'Grants one free mistake during any Decryption Minigame. The first incorrect input will not cause a failure.',
    fragmentCost: 15,
    type: 'Mod',
    craftable: true,
    rarity: 'Prototype',
  },
   {
    id: 'proto_gear_2',
    name: 'Overdrive Injector',
    description: 'A single-use injector that floods the nervous system with combat stimulants.',
    mechanicalEffect: 'PASSIVE: Adds +0.5 seconds to the timer in Reaction Games.',
    fragmentCost: 8,
    type: 'Gear',
    craftable: true,
    rarity: 'Rare',
  },
  // --- TECH MODS ---
  {
    id: 'mod_tech_1', name: 'Scavenger Core',
    description: 'A mod that optimizes resource acquisition protocols.',
    mechanicalEffect: '1) +10% Crypto from Resource Drops. 2) 5% chance for Intel Points to yield 1 Blueprint Fragment. 3) Passively generates 2500 Crypto every 6 hours.',
    fragmentCost: 50000, type: 'Mod', craftable: false, rarity: 'Rare'
  },
  {
    id: 'mod_tech_2', name: 'Workshop Optimizer',
    description: 'Integrates micro-assemblers and salvage algorithms to improve workshop efficiency.',
    mechanicalEffect: '1) Reduces all crafting and upgrade Crypto costs by 15%. 2) Reduces all crafting and upgrade Fragment costs by 1 (min 1). 3) Increases sell price of all items by 10%.',
    fragmentCost: 75000, type: 'Mod', craftable: false, rarity: 'Rare'
  },
  {
    id: 'mod_tech_3', name: 'Drone Dominance Matrix',
    description: 'A complete overhaul of your drone\'s operational and deployment systems.',
    mechanicalEffect: '1) Increases drone range by an additional 100m. 2) Drone deployment has a 10% chance to not be consumed. 3) Drones can collect from Hidden Stashes.',
    fragmentCost: 90000, type: 'Mod', craftable: false, rarity: 'Prototype'
  },
  {
    id: 'mod_tech_4', name: 'Field Mastery Chip',
    description: 'A processor dedicated to optimizing all field interactions.',
    mechanicalEffect: '1) Auto-succeed on Resource Drops. 2) Auto-succeed on Intel Points. 3) Grants a 50% chance to auto-succeed on Hidden Stashes.',
    fragmentCost: 120000, type: 'Mod', craftable: false, rarity: 'Legendary'
  },
  {
    id: 'mod_tech_5',
    name: 'Technomancer\'s Weave',
    description: 'A complex lattice of adaptive circuitry that learns and optimizes all tech-based actions.',
    mechanicalEffect: 'Social Engineering cooldown reduced by 50%.',
    fragmentCost: 200000, type: 'Mod', craftable: false, rarity: 'Legendary'
  },
  // --- STEALTH MODS ---
  {
    id: 'mod_stealth_1', name: 'Ghost Step Module',
    description: 'Integrates audio dampeners and trace scramblers for near-silent operation.',
    mechanicalEffect: '1) Reduces rival agent detection chance by 10%. 2) Reduces node interaction radius to 10m. 3) Increases Proximity Notification Radius by 25m.',
    fragmentCost: 55000, type: 'Mod', craftable: false, rarity: 'Rare'
  },
  {
    id: 'mod_stealth_2', name: 'Vanish Protocol',
    description: 'A suite of evasive maneuvers and misdirection protocols.',
    mechanicalEffect: 'Once per day, aborting a non-narrative mission does not incur an allegiance penalty. Also grants a 10% chance to auto-succeed on Sabotage minigames.',
    fragmentCost: 80000, type: 'Mod', craftable: false, rarity: 'Rare'
  },
  {
    id: 'mod_stealth_3', name: 'Nightshade Kit',
    description: 'Tools designed for infiltration under the deepest cover of digital and physical night.',
    mechanicalEffect: '1) Adds +1.5s to Reaction Game timers. 2) Reduces chance of rival agent attack after a mission by 15%. 3) Grants one free mistake in Decryption minigames.',
    fragmentCost: 100000, type: 'Mod', craftable: false, rarity: 'Prototype'
  },
  {
    id: 'mod_stealth_4',
    name: 'Phantom Rig',
    description: 'A high-tier stealth system that renders your physical presence nearly undetectable.',
    mechanicalEffect: 'All mission generation distances are reduced by 15%.',
    fragmentCost: 150000,
    type: 'Mod',
    craftable: false,
    rarity: 'Legendary',
  },
  // --- HACKING MODS ---
  {
    id: 'mod_hacking_1', name: 'Dataflow Processor',
    description: 'Optimizes data handling for maximum efficiency and gain.',
    mechanicalEffect: '1) Grants +10 bonus XP for every successful minigame. 2) Adds +1 attempt to Infiltration minigames. 3) Adds +1s to Decryption timers.',
    fragmentCost: 60000, type: 'Mod', craftable: false, rarity: 'Rare'
  },
  {
    id: 'mod_hacking_2', name: 'Breach Kit',
    description: 'A toolkit of exploits for network penetration.',
    mechanicalEffect: '1) Adds +5s to Network Attack timers. 2) Adds +5s to Network Breach timers. 3) Auto-solves one sequence in Network Breach minigames.',
    fragmentCost: 85000, type: 'Mod', craftable: false, rarity: 'Rare'
  },
  {
    id: 'mod_hacking_3', name: 'Overlord Cy-Deck',
    description: 'A powerful cyberdeck that interfaces with all hacking sub-systems.',
    mechanicalEffect: '1) Grants 1 free mistake in Decryption. 2) Grants +2 attempts in Infiltration. 3) Reduces Network Attack/Breach difficulty by 1 level.',
    fragmentCost: 110000, type: 'Mod', craftable: false, rarity: 'Prototype'
  },
  {
    id: 'mod_hacking_5',
    name: 'Quantum Siphon',
    description: 'A mod that uses quantum tunneling to duplicate secured data packets upon acquisition.',
    mechanicalEffect: 'Grants an additional secured package upon successful completion of an Acquisition mission.',
    fragmentCost: 250000, type: 'Mod', craftable: false, rarity: 'Legendary'
  },
  // --- GHOST MODS ---
  {
    id: 'mod_ghost_1', name: 'Fate Weave',
    description: 'This mod hums with an impossible energy, subtly altering probability.',
    mechanicalEffect: 'Grants a 1% chance to receive a Weapon Case from any successful mission.',
    fragmentCost: 500000, type: 'Mod', craftable: false, rarity: 'Ghost'
  },
  {
    id: 'mod_ghost_2', name: 'Paradox Engine',
    description: 'A mod that seems to exist outside of normal spacetime.',
    mechanicalEffect: '1) All cooldowns (Gear, Ultimates, Training) are reduced by 20%. 2) Allows one additional activation of each Ultimate Ability before its cooldown is enforced.',
    fragmentCost: 750000, type: 'Mod', craftable: false, rarity: 'Ghost'
  },
  {
    id: 'mod_ghost_3', name: 'Singularity Core',
    description: 'Harnesses a microscopic, stable singularity as a power source.',
    mechanicalEffect: '1) All three Ultimate abilities can be active simultaneously. 2) Doubles all XP and SP gains from all sources.',
    fragmentCost: 1500000, type: 'Mod', craftable: false, rarity: 'Ghost'
  },
  {
    id: 'mod_ghost_4', name: 'System Omniscience',
    description: 'It is not a mod. It is a key.',
    mechanicalEffect: '1) All minigames are one level easier (min 1). 2) All mission rewards are increased by 25%. 3) You are immune to the first rival agent attack each day.',
    fragmentCost: 3000000, type: 'Mod', craftable: false, rarity: 'Ghost'
  }
];

export const silencerBuffs: SilencerUpgrade[] = [
    { tier: 2, description: "Adds a 5% chance to auto-complete Reaction Games.", buffs: ['bypass_1'], cryptoCost: 25000, fragmentCost: 5 },
    { tier: 3, description: "Increases Reaction Game auto-complete chance to 10% and adds +1s to the timer.", buffs: ['bypass_2', 'timer_1'], cryptoCost: 60000, fragmentCost: 10 },
    { tier: 4, description: "Increases Reaction Game timer bonus to +2s and reduces the mission range for Elimination contracts.", buffs: ['bypass_2', 'timer_2', 'shorter_range'], cryptoCost: 125000, fragmentCost: 15 },
    { tier: 5, description: "Increases auto-complete chance to 15% and grants a 10% chance to auto-succeed on Sabotage minigames.", buffs: ['bypass_3', 'timer_2', 'shorter_range', 'auto_complete_sabotage'], cryptoCost: 250000, fragmentCost: 20 },
    { tier: 6, description: "Increases Reaction Game timer bonus to +3s and grants a 10% chance to auto-succeed on Hidden Stash minigames.", buffs: ['bypass_3', 'timer_3', 'shorter_range', 'auto_complete_sabotage', 'auto_complete_hidden_stash'], cryptoCost: 500000, fragmentCost: 25 },
    { tier: 7, description: "Grants a 5% chance to auto-succeed on Rival Agent attacks.", buffs: ['bypass_3', 'timer_3', 'shorter_range', 'auto_complete_sabotage', 'auto_complete_hidden_stash', 'auto_complete_rival_attack'], cryptoCost: 1000000, fragmentCost: 30 },
];

export const weaponBuffs: Record<WeaponBuff, { name: string; description: string }> = {
    crypto: {
        name: "Liquidator",
        description: "+10% Crypto from successful eliminations."
    },
    xp: {
        name: "Headhunter",
        description: "+15% XP from successful eliminations."
    },
    fragments: {
        name: "Scavenger",
        description: "+5% chance to find a Blueprint Fragment on successful elimination."
    },
    timer: {
        name: "Deadeye",
        description: "+0.5s to Reaction Game timer on Kill Assignments."
    },
    bypass: {
        name: "Executioner",
        description: "5% chance to automatically succeed on a Kill Assignment, bypassing the Reaction Game."
    }
}

    