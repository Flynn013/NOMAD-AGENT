
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const ExtortionMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type ExtortionMissionInput = z.infer<
  typeof ExtortionMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const ExtortionMissionOutputSchema = z.object({
  missionBriefingPart1: z.string(),
  missionBriefingPart2: z.string(),
  targetName: z.string(),
  targetFileName: z.string(),
  finalObjective: FinalObjectiveSchema,
});

export type ExtortionMissionOutput = z.infer<
  typeof ExtortionMissionOutputSchema
>;

export async function generateExtortionMission(
  input: ExtortionMissionInput
): Promise<Omit<ExtortionMissionOutput, 'finalObjective'>> {
  return generateNarrative('extortion', input.handlerName) as Omit<ExtortionMissionOutput, 'finalObjective'>;
}
