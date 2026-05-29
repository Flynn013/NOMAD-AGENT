
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const EliminationInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type EliminationInput = z.infer<typeof EliminationInputSchema>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const EliminationOutputSchema = z.object({
  targetName: z.string(),
  missionBriefing: z.string(),
  finalObjective: FinalObjectiveSchema,
});
export type EliminationOutput = z.infer<typeof EliminationOutputSchema>;

export async function generateEliminationMission(
  input: EliminationInput
): Promise<Omit<EliminationOutput, 'finalObjective'>> {
  return generateNarrative('elimination', input.handlerName) as Omit<EliminationOutput, 'finalObjective'>;
}
