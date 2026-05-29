
'use server';

import { z } from 'zod';
import { generateNarrative } from '@/lib/narrative';

const HeistMissionInputSchema = z.object({
  playerSpecialization: z.enum(['Stealth', 'Tech', 'Hacking', 'None']),
  handlerName: z.string(),
  faction: z.string(),
  playerLevel: z.number(),
});
export type HeistMissionInput = z.infer<typeof HeistMissionInputSchema>;

const HeistMissionOutputSchema = z.object({
  missionBriefing: z.string(),
  empCode: z.string().length(4),
  codestring: z.string().length(6),
  hostileCount: z.number().min(3).max(5),
  payout: z.number(),
});

export type HeistMissionOutput = z.infer<typeof HeistMissionOutputSchema>;

export async function generateHeistMission(
  input: HeistMissionInput
): Promise<HeistMissionOutput> {
  const basePayout = 50000 + (input.playerLevel * 2500);
  const payout = basePayout + Math.floor(Math.random() * 15000);

  return {
    missionBriefing: `This is a high-stakes corporate heist. You will need to bypass multiple security layers to secure a high-value encrypted crypto wallet. First, disable the perimeter alarms. Second, take down the local network mainframe. Finally, clear out the on-site security detail to secure the asset.`,
    empCode: (Math.floor(Math.random() * 9000) + 1000).toString(),
    codestring: Math.random().toString(36).substring(2, 8).toUpperCase(),
    hostileCount: Math.floor(Math.random() * 3) + 3, // 3 to 5 hostiles
    payout,
  };
}
