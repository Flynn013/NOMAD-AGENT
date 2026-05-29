
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const NetworkBreachMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type NetworkBreachMissionInput = z.infer<
  typeof NetworkBreachMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const NetworkBreachMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  finalObjective: FinalObjectiveSchema,
  networkSecurityLevel: z.number().min(1).max(3),
  targetName: z.string(),
});

export type NetworkBreachMissionOutput = z.infer<
  typeof NetworkBreachMissionOutputSchema
>;

export async function generateNetworkBreachMission(
  input: NetworkBreachMissionInput
): Promise<Omit<NetworkBreachMissionOutput, 'finalObjective'>> {
  return generateNarrative('network-breach', input.handlerName) as Omit<NetworkBreachMissionOutput, 'finalObjective'>;
}
