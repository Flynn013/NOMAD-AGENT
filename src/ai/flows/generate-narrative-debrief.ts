
'use server';

import { z } from 'zod';
import { generateDebrief } from '@/lib/narrative';

const NarrativeDebriefInputSchema = z.object({
  handlerName: z.string(),
  faction: z.string(),
  missionType: z.string(),
  wasSuccess: z.boolean(),
  narrativeCompletions: z.number(),
});
export type NarrativeDebriefInput = z.infer<
  typeof NarrativeDebriefInputSchema
>;

const NarrativeDebriefOutputSchema = z.object({
  debrief: z.string(),
});
export type NarrativeDebriefOutput = z.infer<
  typeof NarrativeDebriefOutputSchema
>;

export async function generateNarrativeDebrief(
  input: NarrativeDebriefInput
): Promise<NarrativeDebriefOutput> {
  const debrief = generateDebrief(input.handlerName, input.missionType, input.wasSuccess, input.narrativeCompletions);
  return { debrief };
}
