
'use server';

import { z } from 'zod';
import { generateCannedResponse } from '@/lib/narrative';

const NarrativeResponseInputSchema = z.object({
  playerCodename: z.string(),
  playerFaction: z.string(),
  playerQuery: z.string(),
  recentActions: z.string(),
  handlerName: z.string(),
  isCriticalMissionAvailable: z.boolean(),
  activeMissionType: z.string().optional(),
});
export type NarrativeResponseInput = z.infer<typeof NarrativeResponseInputSchema>;

const NarrativeResponseOutputSchema = z.object({
  response: z.string(),
});
export type NarrativeResponseOutput = z.infer<typeof NarrativeResponseOutputSchema>;

export async function generateNarrativeResponse(
  input: NarrativeResponseInput
): Promise<NarrativeResponseOutput> {
  const response = generateCannedResponse(input.handlerName, input.isCriticalMissionAvailable, input.activeMissionType);
  return { response };
}
