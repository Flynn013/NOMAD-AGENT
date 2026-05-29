
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const ReconMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type ReconMissionInput = z.infer<
  typeof ReconMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const ReconMissionOutputSchema = z.object({
  missionBriefingPart1: z.string(),
  missionBriefingPart2: z.string(),
  finalObjective: FinalObjectiveSchema,
});

export type ReconMissionOutput = z.infer<
  typeof ReconMissionOutputSchema
>;

export async function generateReconMission(
  input: ReconMissionInput
): Promise<Omit<ReconMissionOutput, 'finalObjective'>> {
  return generateNarrative('recon', input.handlerName) as Omit<ReconMissionOutput, 'finalObjective'>;
}
