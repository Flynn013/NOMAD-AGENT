
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const InfiltrationMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type InfiltrationMissionInput = z.infer<
  typeof InfiltrationMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});


const InfiltrationMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  finalObjective: FinalObjectiveSchema,
  decryptionLevel: z.number().min(1).max(3),
  targetName: z.string(),
});
export type InfiltrationMissionOutput = z.infer<
  typeof InfiltrationMissionOutputSchema
>;

export async function generateInfiltrationMission(
  input: InfiltrationMissionInput
): Promise<Omit<InfiltrationMissionOutput, 'finalObjective'>> {
  return generateNarrative('infiltration', input.handlerName) as Omit<InfiltrationMissionOutput, 'finalObjective'>;
}
