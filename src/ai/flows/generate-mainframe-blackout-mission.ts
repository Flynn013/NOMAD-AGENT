
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const MainframeBlackoutMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type MainframeBlackoutMissionInput = z.infer<
  typeof MainframeBlackoutMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const MainframeBlackoutMissionOutputSchema = z.object({
  missionBriefingPart1: z.string(),
  missionBriefingPart2: z.string(),
  targetName: z.string(),
  codestring: z.string(),
  finalObjective: FinalObjectiveSchema,
});

export type MainframeBlackoutMissionOutput = z.infer<
  typeof MainframeBlackoutMissionOutputSchema
>;

export async function generateMainframeBlackoutMission(
  input: MainframeBlackoutMissionInput
): Promise<Omit<MainframeBlackoutMissionOutput, 'finalObjective'>> {
  return generateNarrative('mainframe-blackout', input.handlerName) as Omit<MainframeBlackoutMissionOutput, 'finalObjective'>;
}
