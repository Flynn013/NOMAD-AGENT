
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const LiquidationMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
});
export type LiquidationMissionInput = z.infer<
  typeof LiquidationMissionInputSchema
>;

const FinalObjectiveSchema = z.object({
  hint: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const LiquidationMissionOutputSchema = z.object({
  missionBriefingPart1: z.string(),
  missionBriefingPart2: z.string(),
  targetWalletName: z.string(),
  initialWalletValue: z.number().min(5000).max(25000),
  finalObjective: FinalObjectiveSchema,
});

export type LiquidationMissionOutput = z.infer<
  typeof LiquidationMissionOutputSchema
>;

export async function generateLiquidationMission(
  input: LiquidationMissionInput
): Promise<Omit<LiquidationMissionOutput, 'finalObjective'>> {
  return generateNarrative('liquidation', input.handlerName) as Omit<LiquidationMissionOutput, 'finalObjective'>;
}
