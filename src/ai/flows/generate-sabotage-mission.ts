
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const SabotageMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type SabotageMissionInput = z.infer<typeof SabotageMissionInputSchema>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const SabotageMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  finalObjective: FinalObjectiveSchema,
  empCode: z.string().length(4),
});
export type SabotageMissionOutput = z.infer<typeof SabotageMissionOutputSchema>;

export async function generateSabotageMission(
  input: SabotageMissionInput
): Promise<Omit<SabotageMissionOutput, 'finalObjective'>> {
  return generateNarrative('sabotage', input.handlerName) as Omit<SabotageMissionOutput, 'finalObjective'>;
}
