
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const AcquisitionMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type AcquisitionMissionInput = z.infer<
  typeof AcquisitionMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const AcquisitionMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  itemName: z.string(),
  finalObjective: FinalObjectiveSchema,
  decryptionLevel: z.number().min(1).max(3),
});

export type AcquisitionMissionOutput = z.infer<
  typeof AcquisitionMissionOutputSchema
>;

export async function generateAcquisitionMission(
  input: AcquisitionMissionInput
): Promise<Omit<AcquisitionMissionOutput, 'finalObjective'>> {
  return generateNarrative('acquisition', input.handlerName) as Omit<AcquisitionMissionOutput, 'finalObjective'>;
}
