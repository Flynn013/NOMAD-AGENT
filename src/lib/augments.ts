
export type AugmentSlot = 'Cranial' | 'Ocular' | 'Skeletal' | 'Subdermal';
export type AugmentTree = 'Tech' | 'Hacking' | 'Stealth' | 'Ghost';

export type Augment = {
  id: string;
  name: string;
  slot: AugmentSlot;
  tree: AugmentTree;
  description: string;
  mechanicalEffect: string;
  mechanicalEffect2?: string;
  cryptoCost: number;
  motherboardCost: number;
};

export const allAugments: Augment[] = [
  // --- CRANIAL AUGMENTS ---
  {
    id: 'aug_cranial_tech',
    name: 'Workshop Overdrive',
    slot: 'Cranial',
    tree: 'Tech',
    description: "An advanced fabrication controller that allows for experimental and expedited weapon modification.",
    mechanicalEffect: 'Unlocks the ability to add a third buff to any weapon at the Fabricator and reduces all crafting times by 50%.',
    cryptoCost: 350000,
    motherboardCost: 10,
  },
  {
    id: 'aug_cranial_hacking',
    name: 'Kinesic Corruptor',
    slot: 'Cranial',
    tree: 'Hacking',
    description: "A social engineering tool that subtly projects conflicting biometric data, making targets more susceptible to suggestion.",
    mechanicalEffect: 'In Social Engineering minigames, your first conversational choice is a guaranteed success, regardless of what you pick.',
    cryptoCost: 400000,
    motherboardCost: 12,
  },
  {
    id: 'aug_cranial_stealth',
    name: 'Ghost-in-the-Machine',
    slot: 'Cranial',
    tree: 'Stealth',
    description: "A neural-dampening field that allows you to slip past automated defenses by mimicking system-level processes.",
    mechanicalEffect: 'You are completely immune to all forms of rival agent attacks and tracking when your Optical Cloak Ultimate is active.',
    cryptoCost: 500000,
    motherboardCost: 15,
  },
  {
    id: 'aug_cranial_ghost_master_cipher',
    name: 'Master Cipher Neural-Link',
    slot: 'Cranial',
    tree: 'Ghost',
    description: "A direct neural interface that runs decryption algorithms at subconscious speeds, brute-forcing solutions instantly.",
    mechanicalEffect: 'Permanently enables the "Decryption Master" effect. All Decryption and Resource Drop minigames are instantly successful.',
    mechanicalEffect2: 'When you successfully decrypt a package, there is a 25% chance you will not be traced, preventing a rival agent counter-attack.',
    cryptoCost: 1000000,
    motherboardCost: 25,
  },
   {
    id: 'aug_cranial_ghost_quantum_stabilizer',
    name: 'Quantum Stabilizer',
    slot: 'Cranial',
    tree: 'Ghost',
    description: "A neural implant that stabilizes quantum states, allowing for sustained, traceless connections to remote systems without energy degradation.",
    mechanicalEffect: 'Using the Quantum Computer no longer consumes charges and never enters a cooldown state.',
    cryptoCost: 1250000,
    motherboardCost: 28,
  },
  // --- OCULAR AUGMENTS ---
  {
    id: 'aug_ocular_tech',
    name: 'Salvage Scanner',
    slot: 'Ocular',
    tree: 'Tech',
    description: "An ocular implant that analyzes discarded tech for valuable components, identifying salvageable parts from a distance.",
    mechanicalEffect: 'All rewards from Resource Drop nodes are doubled. All other node types have a 10% chance to also yield Scrap and Electronic Components.',
    cryptoCost: 300000,
    motherboardCost: 8,
  },
  {
    id: 'aug_ocular_hacking',
    name: 'ICE-Breaker Optics',
    slot: 'Ocular',
    tree: 'Hacking',
    description: "A predictive analysis overlay that identifies and exploits vulnerabilities in intrusion countermeasures (ICE).",
    mechanicalEffect: 'Automatically removes 3 dud passwords from the word list in any Infiltration (password) minigame.',
    cryptoCost: 450000,
    motherboardCost: 14,
  },
  {
    id: 'aug_ocular_stealth',
    name: 'Target Priority System',
    slot: 'Ocular',
    tree: 'Stealth',
    description: "Highlights critical weak points on a target in real-time, allowing for ruthlessly efficient neutralization.",
    mechanicalEffect: 'All Reaction Game timers are increased by 2 seconds. The first input in any sequence is automatically successful.',
    cryptoCost: 550000,
    motherboardCost: 16,
  },
  {
    id: 'aug_ocular_ghost',
    name: 'Combat Precognition System',
    slot: 'Ocular',
    tree: 'Ghost',
    description: "An ocular implant that uses predictive algorithms to anticipate enemy movements microseconds before they happen.",
    mechanicalEffect: 'Permanently removes the time limit from all Reaction Game minigames.',
    mechanicalEffect2: 'The first incorrect input in a Reaction Game sequence will not cause a failure.',
    cryptoCost: 800000,
    motherboardCost: 20,
  },
  // --- SKELETAL AUGMENTS ---
  {
    id: 'aug_skeletal_tech',
    name: 'Drone Swarm Controller',
    slot: 'Skeletal',
    tree: 'Tech',
    description: "A distributed command module that allows for the simultaneous operation of multiple autonomous drones.",
    mechanicalEffect: 'Recon Drones are no longer consumed on use and have no cooldown. You can deploy them as often as you like.',
    cryptoCost: 600000,
    motherboardCost: 18,
  },
  {
    id: 'aug_skeletal_hacking',
    name: 'Remote Access Interface',
    slot: 'Skeletal',
    tree: 'Hacking',
    description: 'A cybernetic hand equipped with a suite of retractable interface tools for direct hardware access from a distance.',
    mechanicalEffect: 'Unlocks the ability to remotely complete any Hacking-based minigame (Network Attack, Network Breach) once per day from the Safe House, regardless of distance.',
    cryptoCost: 700000,
    motherboardCost: 22,
  },
  {
    id: 'aug_skeletal_stealth',
    name: '"Wraith" Motion System',
    slot: 'Skeletal',
    tree: 'Stealth',
    description: "Advanced myoelectric limbs that allow for short, controlled bursts of untraceable speed.",
    mechanicalEffect: 'Once per day, you may instantly recharge all of your Ultimate Ability cooldowns.',
    cryptoCost: 650000,
    motherboardCost: 20,
  },
  {
    id: 'aug_skeletal_ghost',
    name: 'N-Hanced Locomotion Servos',
    slot: 'Skeletal',
    tree: 'Ghost',
    description: "Reinforced and overclocked servos in your legs allow for faster, more efficient movement across urban terrain.",
    mechanicalEffect: 'Permanently reduces all mission generation distances by 25%.',
    mechanicalEffect2: 'The Pulse Scanner ability no longer has a cooldown and can be used at will.',
    cryptoCost: 750000,
    motherboardCost: 24,
  },
  // --- SUBDERMAL AUGMENTS ---
  {
    id: 'aug_subdermal_tech',
    name: 'Alchemical Recycler',
    slot: 'Subdermal',
    tree: 'Tech',
    description: "A filtration system that uses proprietary enzymes to break down any gear into its constituent parts.",
    mechanicalEffect: 'Unlocks the "Recycler" in the Workshop. Recycle weapons and mods to reclaim 100% of their material cost and learn their buffs permanently.',
    cryptoCost: 400000,
    motherboardCost: 15,
  },
  {
    id: 'aug_subdermal_hacking',
    name: 'Black ICE Carapace',
    slot: 'Subdermal',
    tree: 'Hacking',
    description: "A defensive layer of 'black ice' code that automatically attacks any incoming intrusion attempts.",
    mechanicalEffect: 'Grants permanent immunity to all rival agent hack attempts. You will never be forced into a Counter-Hack minigame.',
    cryptoCost: 750000,
    motherboardCost: 25,
  },
  {
    id: 'aug_subdermal_stealth',
    name: 'Mission Parameter Spoof',
    slot: 'Subdermal',
    tree: 'Stealth',
    description: "A high-risk system that injects false data into your handler's mission generation matrix.",
    mechanicalEffect: 'Once per day, you may force the Mission Board to generate a mission of a specific type of your choosing (e.g., guarantee an Elimination contract).',
    cryptoCost: 500000,
    motherboardCost: 18,
  },
  {
    id: 'aug_subdermal_ghost',
    name: 'Reality-Bending Weave',
    slot: 'Subdermal',
    tree: 'Ghost',
    description: "Subdermal filaments that blur the line between quantum states, allowing for impossible actions.",
    mechanicalEffect: 'Once per day, you may remotely complete any one non-mission node on the map, instantly gaining its rewards.',
    mechanicalEffect2: 'Unlocks a third Gear slot in your loadout.',
    cryptoCost: 1500000,
    motherboardCost: 30,
  }
];
