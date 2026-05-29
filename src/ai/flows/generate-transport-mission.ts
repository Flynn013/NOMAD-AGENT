
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const TransportMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type TransportMissionInput = z.infer<
  typeof TransportMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const TransportMissionOutputSchema = z.object({
  missionBriefingPart1: z.string(),
  missionBriefingPart2: z.string(),
  targetFileName: z.string(),
  finalObjective: FinalObjectiveSchema,
});

export type TransportMissionOutput = z.infer<
  typeof TransportMissionOutputSchema
>;

export async function generateTransportMission(
  input: TransportMissionInput
): Promise<Omit<TransportMissionOutput, 'finalObjective'>> {
  return generateNarrative('transport', input.handlerName) as Omit<TransportMissionOutput, 'finalObjective'>;
}
