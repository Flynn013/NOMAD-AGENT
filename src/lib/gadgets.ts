
export type GadgetTier = 'Common' | 'Uncommon' | 'Rare' | 'Prototype';

export type Gadget = {
  id: string;
  name: string;
  description: string;
  mechanicalEffect: string;
  tier: GadgetTier;
  uses: number;
  cooldownMinutes: number;
};

const gadgetConcepts = [
  {
    baseId: 'gadget_data_spike',
    name: 'Data Spike',
    description: 'A single-use, high-power injection that overloads a system, bypassing its primary security layer.',
    mechanicalEffect: 'Instantly bypasses a hacking-based minigame (Infiltration, Network Attack/Breach).',
  },
  {
    baseId: 'gadget_ice_breaker',
    name: 'ICE Breaker',
    description: 'A program that runs a barrage of low-level exploits, creating a small window of opportunity.',
    mechanicalEffect: 'When used during a hacking minigame, grants one free mistake.',
  },
  {
    baseId: 'gadget_signal_jammer',
    name: 'Signal Jammer',
    description: 'Broadcasts white noise across a wide spectrum, temporarily making you a ghost in the network.',
    mechanicalEffect: 'When activated, protects you from all Rival Agent attacks for 15 minutes.',
  },
  {
    id: 'gadget_flash_bang',
    name: 'Flashbang',
    description: 'An electro-stun device that temporarily disables a target\'s sensory input, slowing their reaction time.',
    mechanicalEffect: 'Removes the timer from a single Reaction Game minigame.',
    baseId: 'gadget_flash_bang',
  },
  {
    baseId: 'gadget_adrenal_pump',
    name: 'Adrenal Pump',
    description: 'A chemical injector that hyper-accelerates your neural functions, making time seem to slow down.',
    mechanicalEffect: 'When activated during a Critical Contract, it pauses the mission timer for 5 minutes.',
  },
  {
    baseId: 'gadget_recalibration_matrix',
    name: 'Recalibration Matrix',
    description: 'Floods your cybernetics with a surge of optimized energy, forcing a rapid system reset.',
    mechanicalEffect: 'Instantly resets the cooldown of one of your equipped Ultimate abilities.',
  },
];

const tiers: { name: GadgetTier, uses: number, cooldown: number, suffix: string }[] = [
  { name: 'Common', uses: 1, cooldown: 30, suffix: ' (C)' },
  { name: 'Uncommon', uses: 2, cooldown: 45, suffix: ' (U)' },
  { name: 'Rare', uses: 3, cooldown: 60, suffix: ' (R)' },
  { name: 'Prototype', uses: 4, cooldown: 90, suffix: ' (P)' },
];

export const allGadgets: Gadget[] = gadgetConcepts.flatMap(concept => 
  tiers.map(tier => ({
    id: `${concept.baseId}_${tier.name.toLowerCase()}`,
    name: `${concept.name}${tier.suffix}`,
    description: concept.description,
    mechanicalEffect: concept.mechanicalEffect,
    tier: tier.name,
    uses: tier.uses,
    cooldownMinutes: tier.cooldown,
  }))
);

    