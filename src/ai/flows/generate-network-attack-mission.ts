
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const NetworkAttackMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type NetworkAttackMissionInput = z.infer<
  typeof NetworkAttackMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const NetworkAttackMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  finalObjective: FinalObjectiveSchema,
  networkDifficulty: z.number().min(1).max(3),
  targetName: z.string(),
});

export type NetworkAttackMissionOutput = z.infer<
  typeof NetworkAttackMissionOutputSchema
>;

export async function generateNetworkAttackMission(
  input: NetworkAttackMissionInput
): Promise<Omit<NetworkAttackMissionOutput, 'finalObjective'>> {
  return generateNarrative('network-attack', input.handlerName) as Omit<NetworkAttackMissionOutput, 'finalObjective'>;
}
