
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const ExtractionMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type ExtractionMissionInput = z.infer<
  typeof ExtractionMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});


const ExtractionMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  finalObjective: FinalObjectiveSchema,
  targetFileName: z.string(),
});
export type ExtractionMissionOutput = z.infer<
  typeof ExtractionMissionOutputSchema
>;

export async function generateExtractionMission(
  input: ExtractionMissionInput
): Promise<Omit<ExtractionMissionOutput, 'finalObjective'>> {
  return generateNarrative('extraction', input.handlerName) as Omit<ExtractionMissionOutput, 'finalObjective'>;
}
