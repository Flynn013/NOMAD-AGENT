
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const HousecleaningMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type HousecleaningMissionInput = z.infer<
  typeof HousecleaningMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const HousecleaningMissionOutputSchema = z.object({
  missionBriefingPart1: z.string(),
  missionBriefingPart2: z.string(),
  hostileCount: z.number().min(3).max(5),
  finalObjective: FinalObjectiveSchema,
});

export type HousecleaningMissionOutput = z.infer<
  typeof HousecleaningMissionOutputSchema
>;

export async function generateHousecleaningMission(
  input: HousecleaningMissionInput
): Promise<Omit<HousecleaningMissionOutput, 'finalObjective'>> {
  return generateNarrative('housecleaning', input.handlerName) as Omit<HousecleaningMissionOutput, 'finalObjective'>;
}
